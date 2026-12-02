# Nómina Bomberos

Calculadora de nómina, calendario de turnos y nóminas guardadas para bomberos. La app es una sola página
(`public/index.html`) y guarda sus datos en el servidor para que el ordenador y el móvil estén siempre sincronizados:
lo que escribes o cambias en un dispositivo aparece en el otro en unos segundos.

## Bolsas de horas

En **Nómina**, la bolsa amarilla reúne las localizaciones y los conceptos pendientes. Debajo, la bolsa RED
reúne las horas RED, los retenes y sus suplementos. Los cobros parciales o completos se registran por separado.
En cada cartel, **Personalizar color** permite elegir un color o volver al original. Los colores se sincronizan
con los otros dispositivos del mismo modo que los del calendario.

## Colores del calendario

En **Calendario → Personalizar colores** puedes cambiar los colores de **Libranzas**, **Baja laboral** y
**Vacaciones adicionales**, igual que los demás tipos de día. Los cambios se sincronizan y puedes restaurar el color original de cada tipo.

## Saldos de permisos

En **Permisos → Ajustes de permisos** puedes indicar la fecha de antigüedad reconocida y el cupo base de cada año.
La app suma el extra del último tramo alcanzado, sin acumular los anteriores: en asuntos propios, 16 h en el 6.º
y el 7.º trienio, y 24, 32, 40, 48, 56 y 64 h del 8.º al 13.º (64 h desde entonces). Las **Vacaciones adicionales**
tienen un cupo separado de las vacaciones ordinarias: 8, 16, 24 o 32 h al alcanzar 15, 20, 25 o 30 años, respectivamente.
Se pueden marcar por días u horas. No hace falta fijarles un cupo base para usar el extra por antigüedad. El ajuste
manual anual, si existe, sustituye al extra automático. Los registros anteriores de vacaciones siguen siendo ordinarios;
si alguno era adicional, se puede quitar y volver a marcar con el nuevo tipo.

Cada tarjeta muestra el uso frente al cupo y el saldo disponible, en días y horas. Asuntos propios, vacaciones y vacaciones
adicionales usan 8 h por día si no se indica otra equivalencia. Para los demás permisos se usa la equivalencia configurada. Cada día de
baja reduce el cupo de libranzas en 1,1 h y se muestra aparte de las libranzas usadas.

## Cómo funciona la sincronización

- La primera vez que abres la app se crea un **código de sincronización** privado (p. ej. `K7QM-…`).
- Pulsa el indicador de estado de la cabecera («sincronizado») o **Ajustes → Datos → Sincronizar dispositivos**.
- En el móvil, escanea el código QR o abre el enlace copiado. También puedes escribir el código a mano.
- A partir de ahí, cada cambio se guarda en el servidor y los demás dispositivos lo reciben automáticamente
  (cada 4 segundos y al volver a la app).
- Si un dispositivo estaba sin conexión, guarda una copia local y la sube al volver la conexión. Si mientras tanto otro
  dispositivo ya había guardado cambios más nuevos, se queda la versión del servidor, que es la más reciente.
- El color de fondo se guarda en cada dispositivo por separado, así puedes usar un tema distinto en el móvil.

## Tecnologías

- HTML/CSS/JS sin paso de compilación (`public/`)
- Netlify Server (`netlify/server/index.ts`) para la API `/api/state`
- Netlify Database (Postgres) con Drizzle ORM (`db/schema.ts`, migraciones en `netlify/database/migrations/`)

## Desarrollo local

```bash
npm install
npx netlify dev --port 8889
```

Abre http://localhost:8889. Si cambias `db/schema.ts`, genera una migración con
`npx drizzle-kit generate --name <cambio>`. Netlify aplica las migraciones al desplegar.
