import type { Config } from "@netlify/server";
import { createHash } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { syncStates } from "../../db/schema.js";

// Sync API for Nómina Bomberos.
//
// Every request carries the device's sync code in the `x-sync-key` header. Devices that
// share a code share one saved state. The state is versioned: a write must name the
// version it was based on, so a device with stale data can never overwrite newer changes
// made on another device (it receives 409 with the current state instead).

const MAX_BYTES = 2_000_000;
const NO_STORE = { "cache-control": "no-store" };

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: NO_STORE });
}

function spaceId(req: Request): string | null {
  const raw = (req.headers.get("x-sync-key") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (raw.length < 16 || raw.length > 64) return null;
  return createHash("sha256").update("nomina-bomberos:" + raw).digest("hex");
}

async function current(id: string) {
  const [row] = await db
    .select({ version: syncStates.version, data: syncStates.data, updatedAt: syncStates.updatedAt })
    .from(syncStates)
    .where(eq(syncStates.id, id));
  return row;
}

export default async (req: Request) => {
  const url = new URL(req.url);
  if (url.pathname !== "/api/state") return json({ error: "No encontrado" }, 404);

  const id = spaceId(req);
  if (!id) return json({ error: "Código de sincronización no válido" }, 400);

  if (req.method === "GET") {
    const row = await current(id);
    if (!row) return json({ version: 0, json: null });
    const known = Number(url.searchParams.get("v") || -1);
    if (known === row.version) return new Response(null, { status: 204, headers: NO_STORE });
    return json({ version: row.version, json: row.data, t: row.updatedAt.getTime() });
  }

  if (req.method === "PUT") {
    const text = await req.text();
    if (text.length > MAX_BYTES) return json({ error: "Datos demasiado grandes" }, 413);
    let body: { json?: unknown; base?: unknown };
    try {
      body = JSON.parse(text);
    } catch {
      return json({ error: "JSON no válido" }, 400);
    }
    const data = body.json;
    const base = Number(body.base);
    if (typeof data !== "string" || !Number.isInteger(base) || base < 0) {
      return json({ error: "Petición no válida" }, 400);
    }
    try {
      JSON.parse(data);
    } catch {
      return json({ error: "Estado no válido" }, 400);
    }

    let saved: { version: number }[];
    if (base === 0) {
      saved = await db
        .insert(syncStates)
        .values({ id, data, version: 1 })
        .onConflictDoNothing()
        .returning({ version: syncStates.version });
    } else {
      saved = await db
        .update(syncStates)
        .set({ data, version: sql`${syncStates.version} + 1`, updatedAt: new Date() })
        .where(and(eq(syncStates.id, id), eq(syncStates.version, base)))
        .returning({ version: syncStates.version });
    }

    if (saved.length) return json({ version: saved[0].version });

    // Someone else wrote first: hand back what is on the server.
    const row = await current(id);
    if (!row) return json({ error: "conflict", version: 0, json: null }, 409);
    return json({ error: "conflict", version: row.version, json: row.data }, 409);
  }

  return json({ error: "Método no permitido" }, 405);
};

export const config: Config = { path: "/api/*" };
