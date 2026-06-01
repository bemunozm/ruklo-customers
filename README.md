# Ruklo — Servicio de clientes

API mínima (NestJS + Prisma + SQLite) para crear y buscar clientes de un
sistema de fidelización, normalizando e deduplicando data de producción.

> El razonamiento, las decisiones de criterio y el EDA están en **`notes.pdf`**
> (cuaderno cronológico) y en `EDA_findings.md`. Este README es solo el arranque.

## Quickstart

```bash
npm install
npx prisma migrate dev      # crea la BD SQLite y aplica el schema
npm run db:seed             # ingesta del CSV (271 filas -> 229 clientes)
npm run start:dev           # http://localhost:3000
```

## Endpoints

- `POST /customers` — crea un cliente (normaliza, valida y deduplica por
  identidad: email, o teléfono si no hay email).
- `GET /customers` — busca por `q` (texto en nombre/email), `email`, `phone`,
  `dni`; `includeTest=true` para incluir cuentas de prueba.

## Tests

```bash
npm test          # unitarios (normalización)
npm run test:e2e  # e2e (endpoints)
npm run lint
```
