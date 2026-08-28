# Registro genealógico

Frontend React + Vite conectado a Supabase (proyecto `genealogia`, `sonzdfaperakttfvtbtd`).

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # la publishable key es segura de exponer, protegida por RLS
npm run dev
```

## Estructura

- `src/components/Personas.jsx` — CRUD de personas
- `src/components/Uniones.jsx` — matrimonios / parejas
- `src/components/Filiaciones.jsx` — enlaces padre/madre → hijo
- `src/components/Calculadora.jsx` — llama a `calcular_parentesco` + `nombre_relacion_completo` (funciones SQL en Supabase)

## Base de datos

Todo el schema, triggers (anti-ciclos, máx. 2 padres) y el motor de parentesco viven en Postgres como funciones SQL,
no en el frontend. Ver funciones `ancestros_con_distancia`, `consanguineos_de`, `calcular_parentesco` y
`nombre_relacion_completo` en el proyecto Supabase.

## Despliegue

Conectado a Vercel vía Git — cada push a la rama principal despliega automáticamente.
Variables de entorno (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) configuradas en Vercel, no en el repo.
