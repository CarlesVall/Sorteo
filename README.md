# Sorteo

Aplicacion web de sorteos para crear una ruleta de ganadores o repartir participantes en equipos aleatorios.

## Stack

- React + TypeScript
- Vite
- Tailwind CSS
- React Router
- Vitest

## Comandos

```bash
npm install
npm run dev
npm run build
npm run test
```

## Pantallas

- `/` inicio
- `/roulette` ruleta de sorteo
- `/teams` creacion de equipos

## Persistencia

La app guarda listas, configuraciones y ultimos resultados en `localStorage`.

Tambien puede cargar fichas locales versionadas desde `public/data/fichas-locales.json`.
Las imagenes de esas fichas se pueden guardar en `public/images/entries/` y referenciar como `/images/entries/nombre.jpg`.

Ejemplo de ficha local:

```json
[
  {
    "name": "Ana",
    "avatarUrl": "/images/entries/ana.jpg"
  }
]
```
