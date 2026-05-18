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

## GitHub Pages

El repositorio incluye un workflow en `.github/workflows/deploy-pages.yml`.
En GitHub, activa Pages desde **Settings > Pages** y selecciona **GitHub Actions** como fuente.
Cada push a `main` construira la app y publicara `dist`.

## Pantallas

- `/` inicio
- `/roulette` ruleta de sorteo
- `/teams` creacion de equipos

## Persistencia

La app guarda listas, configuraciones y ultimos resultados en `localStorage`.

Tambien puede cargar fichas locales desde `public/data/fichas-locales.json`.
Las imagenes de esas fichas se pueden guardar en `public/images/entries/` y referenciar como `/images/entries/nombre.jpg`.
Ese archivo y sus imagenes estan ignorados por Git para que cada persona pueda tener sus propias fichas locales.
Hay una plantilla en `public/data/fichas-locales.example.json`.

Ejemplo de ficha local:

```json
[
  {
    "name": "Ana",
    "avatarUrl": "/images/entries/ana.jpg"
  }
]
```
