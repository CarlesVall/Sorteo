# Especificación para Codex: Aplicación Web de Sorteos

## 1. Objetivo del proyecto

Desarrollar una aplicación web de sorteos que permita al usuario realizar dos tipos principales de operaciones:

1. **Ruleta de sorteo**: seleccionar una o varias opciones ganadoras a partir de una lista de participantes/opciones.
2. **Creación de equipos**: repartir una lista de participantes en equipos configurables.

La aplicación debe estar pensada como proyecto de portfolio: limpia, mantenible, visualmente atractiva, fácil de probar y preparada para ser desplegada en el futuro como página web estática.

---

## 2. Stack técnico elegido

Usar el siguiente stack:

- **Lenguaje**: TypeScript.
- **Framework/Librería UI**: React.
- **Build tool**: Vite.
- **Estilos**: Tailwind CSS.
- **Gestión de estado**: estado local con hooks de React. No usar Redux ni Zustand salvo necesidad real.
- **Persistencia inicial**: `localStorage` para guardar configuraciones recientes y último sorteo/equipos generados.
- **Testing**: Vitest + React Testing Library para lógica crítica.
- **Hosting futuro**: Vercel, Netlify o GitHub Pages.

### Motivo de elección

La aplicación no necesita backend en su primera versión. React + Vite + TypeScript permite crear una SPA rápida, sencilla de desplegar y suficientemente profesional para portfolio. TypeScript ayuda a definir bien los modelos de sorteo, participantes, configuración y resultados.

---

## 3. Alcance funcional

La aplicación tendrá dos módulos principales:

1. **Ruleta**
2. **Creación de equipos**

Debe tener una navegación sencilla entre ambos módulos.

Opcionalmente puede tener una pantalla inicial tipo dashboard con tarjetas para entrar a cada modo.

---

## 4. Requisitos generales de UX/UI

La interfaz debe ser clara, moderna y usable desde escritorio y móvil.

### Requisitos visuales

- Diseño responsive.
- Layout centrado con ancho máximo razonable.
- Tarjetas para separar secciones.
- Botones claros para acciones principales y secundarias.
- Estados vacíos bien definidos.
- Mensajes de error y validación visibles.
- Animación simple en la ruleta cuando se sortea, sin complicar demasiado la implementación.

### Navegación

Crear rutas o navegación interna para:

- `/` Inicio
- `/roulette` Ruleta
- `/teams` Creación de equipos

Si se prefiere evitar router al inicio, puede hacerse con estado local, pero se recomienda usar `react-router-dom` para que el proyecto sea más realista.

---

## 5. Modelo de datos

Crear tipos TypeScript claros en `src/types`.

### Participante / opción

```ts
export type Entry = {
  id: string;
  name: string;
};
```

### Configuración de ruleta

```ts
export type RouletteDrawMode = 'single-spin' | 'multiple-spins';

export type RouletteConfig = {
  winnerCount: number;
  drawMode: RouletteDrawMode;
  allowRepeatedWinners: boolean;
};
```

Interpretación:

- `single-spin`: se realiza una tirada y se devuelven todos los ganadores en un único resultado.
- `multiple-spins`: se hacen varias tiradas sucesivas, una por cada ganador.
- `allowRepeatedWinners`: permite o impide que una misma opción pueda ganar más de una vez. Por defecto debe estar en `false`.

### Resultado de ruleta

```ts
export type RouletteResult = {
  winners: Entry[];
  createdAt: string;
  config: RouletteConfig;
};
```

### Configuración de equipos

```ts
export type TeamSizeMode = 'number-of-teams' | 'custom-team-sizes';

export type TeamConfig = {
  mode: TeamSizeMode;
  teamCount: number;
  customTeamSizes: number[];
  allowUnassigned: boolean;
};
```

Interpretación:

- `number-of-teams`: el usuario elige cuántos equipos quiere y la app reparte los participantes de forma equilibrada.
- `custom-team-sizes`: el usuario define el tamaño de cada equipo, por ejemplo `[3, 3, 4]`.
- `allowUnassigned`: permite que algunos participantes se queden fuera si no caben exactamente en los equipos configurados.

### Resultado de equipos

```ts
export type Team = {
  id: string;
  name: string;
  members: Entry[];
};

export type TeamGenerationResult = {
  teams: Team[];
  unassigned: Entry[];
  createdAt: string;
  config: TeamConfig;
};
```

---

## 6. Reglas de negocio

## 6.1. Entrada de opciones/participantes

Debe existir un componente reutilizable para introducir listas de opciones.

Funcionalidades:

- Añadir opción manualmente mediante input.
- Añadir varias opciones pegando texto multilinea.
- Eliminar opción.
- Editar nombre de opción.
- Limpiar lista completa.
- Evitar entradas vacías.
- Opcional: detectar duplicados y mostrar aviso.

Componente sugerido:

```txt
src/components/EntryListEditor.tsx
```

---

## 6.2. Ruleta

### Configuración disponible

El usuario debe poder elegir:

- Lista de opciones.
- Número de ganadores.
- Modo de sorteo:
  - Una tirada.
  - Múltiples tiradas.
- Si se permiten ganadores repetidos.

### Validaciones

- Debe haber al menos 2 opciones.
- El número de ganadores debe ser como mínimo 1.
- Si no se permiten repetidos, el número de ganadores no puede superar el número de opciones.
- Si se permiten repetidos, el número de ganadores puede superar el número de opciones.

### Comportamiento esperado

#### Caso A: una tirada

La app mezcla aleatoriamente las opciones y selecciona `winnerCount` ganadores.

Si `allowRepeatedWinners` es `false`, no puede repetirse ningún ganador.

Si `allowRepeatedWinners` es `true`, cada ganador se puede elegir de forma independiente.

#### Caso B: múltiples tiradas

La app debe mostrar una secuencia de resultados, por ejemplo:

```txt
Tirada 1: Ana
Tirada 2: Carlos
Tirada 3: María
```

Si no se permiten repetidos, cada ganador debe eliminarse del pool de opciones antes de la siguiente tirada.

### Animación

Implementar una animación visual simple:

- Durante 1-2 segundos mostrar nombres cambiando rápidamente.
- Al terminar mostrar ganador o lista de ganadores.
- No bloquear la lógica ni hacerla difícil de testear.

La lógica de selección aleatoria debe estar separada de la animación.

---

## 6.3. Creación de equipos

### Configuración disponible

El usuario debe poder elegir:

1. Lista de participantes.
2. Modo de creación:
   - Por cantidad de equipos.
   - Por tamaños personalizados.
3. Si se permite dejar participantes fuera.

### Modo: cantidad de equipos

El usuario introduce `teamCount`.

La app debe:

- Mezclar participantes aleatoriamente.
- Repartirlos de forma equilibrada.
- Si hay sobrantes, repartirlos uno a uno entre los primeros equipos.

Ejemplo:

```txt
Participantes: 10
Equipos: 3
Resultado: 4, 3, 3
```

En este modo normalmente no deberían quedar participantes fuera, salvo que se decida implementar una opción adicional de tamaño máximo por equipo en el futuro.

### Modo: tamaños personalizados

El usuario define varios tamaños de equipo.

Ejemplo:

```txt
Equipo 1: 3 personas
Equipo 2: 3 personas
Equipo 3: 4 personas
```

La app debe:

- Mezclar participantes.
- Llenar cada equipo según el tamaño definido.
- Si hay más participantes que plazas:
  - Si `allowUnassigned` es `true`, los sobrantes van a `unassigned`.
  - Si `allowUnassigned` es `false`, mostrar error antes de generar.
- Si hay menos participantes que plazas, generar equipos parcialmente completos y mostrar aviso.

### Validaciones

- Debe haber al menos 2 participantes.
- `teamCount` debe ser como mínimo 2.
- No puede haber tamaños de equipo menores que 1.
- En modo tamaños personalizados debe existir al menos un equipo.
- Si `allowUnassigned` es `false`, las plazas totales personalizadas deben ser suficientes para todos los participantes.

---

## 7. Algoritmos esperados

Crear funciones puras en `src/utils/random.ts` o `src/lib/random.ts`.

### Mezcla aleatoria

Implementar Fisher-Yates:

```ts
export function shuffleEntries(entries: Entry[]): Entry[];
```

No mutar el array original.

### Selección de ganadores

```ts
export function drawWinners(
  entries: Entry[],
  config: RouletteConfig
): Entry[];
```

Debe cubrir:

- Con repetidos.
- Sin repetidos.
- Una tirada.
- Múltiples tiradas.

Aunque visualmente haya dos modos, la lógica puede devolver siempre una lista ordenada de ganadores.

### Generación de equipos

```ts
export function generateTeams(
  entries: Entry[],
  config: TeamConfig
): TeamGenerationResult;
```

Debe cubrir:

- Reparto equilibrado por número de equipos.
- Reparto por tamaños personalizados.
- Participantes no asignados.

---

## 8. Estructura de carpetas sugerida

```txt
src/
  app/
    App.tsx
    router.tsx
  components/
    EntryListEditor.tsx
    Layout.tsx
    Navbar.tsx
    Card.tsx
    Button.tsx
    EmptyState.tsx
  features/
    roulette/
      RoulettePage.tsx
      RouletteConfigForm.tsx
      RouletteResultView.tsx
      RouletteWheel.tsx
    teams/
      TeamsPage.tsx
      TeamConfigForm.tsx
      TeamResultView.tsx
  hooks/
    useLocalStorage.ts
  lib/
    random.ts
    validation.ts
    storage.ts
  types/
    entries.ts
    roulette.ts
    teams.ts
  tests/
    random.test.ts
    teams.test.ts
  main.tsx
  index.css
```

---

## 9. Pantallas

## 9.1. Inicio

Debe mostrar:

- Nombre de la aplicación.
- Descripción breve.
- Dos tarjetas principales:
  - Ruleta.
  - Crear equipos.

Ejemplo de copy:

```txt
Sorteos rápidos, claros y configurables.
Crea una ruleta de ganadores o reparte participantes en equipos aleatorios.
```

---

## 9.2. Ruleta

Secciones:

1. Editor de opciones.
2. Configuración de sorteo.
3. Botón principal: `Realizar sorteo`.
4. Visualización animada de la ruleta.
5. Resultado final.
6. Historial local opcional de últimos sorteos.

---

## 9.3. Creación de equipos

Secciones:

1. Editor de participantes.
2. Configuración de equipos.
3. Botón principal: `Crear equipos`.
4. Resultado con tarjetas por equipo.
5. Sección de participantes sin asignar si existen.
6. Botón para volver a generar con la misma configuración.

---

## 10. Persistencia local

Usar `localStorage` para guardar:

- Última lista de opciones de ruleta.
- Última configuración de ruleta.
- Último resultado de ruleta.
- Última lista de participantes para equipos.
- Última configuración de equipos.
- Último resultado de equipos.

Crear un hook reutilizable:

```ts
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void];
```

El hook debe manejar errores de parseo y fallback a `initialValue`.

---

## 11. Validaciones y errores

Crear funciones separadas:

```ts
export function validateRoulette(entries: Entry[], config: RouletteConfig): string[];
export function validateTeams(entries: Entry[], config: TeamConfig): string[];
```

La UI debe mostrar los errores antes de ejecutar el sorteo o la generación de equipos.

---

## 12. Testing mínimo

Añadir tests para:

### Ruleta

- No muta la lista original.
- Devuelve el número correcto de ganadores.
- Sin repetidos no devuelve duplicados.
- Con repetidos permite más ganadores que entradas.

### Equipos

- Reparte todos los participantes en modo cantidad de equipos.
- Genera tamaños equilibrados.
- Respeta tamaños personalizados.
- Coloca sobrantes en `unassigned` cuando está permitido.
- Devuelve error o impide generación cuando sobran participantes y no se permiten fuera.

---

## 13. Accesibilidad

- Inputs con `label` asociado.
- Botones con texto claro.
- No depender únicamente del color para errores.
- Estados de carga/animación comunicados visualmente.
- Resultado final claramente visible.

---

## 14. Criterios de aceptación

La implementación se considera correcta cuando:

- La app arranca con `npm run dev`.
- Existen las pantallas de inicio, ruleta y creación de equipos.
- Se pueden añadir, editar y eliminar opciones/participantes.
- La ruleta permite seleccionar uno o varios ganadores.
- La ruleta soporta una tirada y múltiples tiradas.
- La ruleta valida correctamente ganadores repetidos/no repetidos.
- La creación de equipos permite reparto equilibrado por número de equipos.
- La creación de equipos permite tamaños personalizados.
- La creación de equipos gestiona participantes sin asignar si se permite.
- La lógica crítica está separada en funciones puras.
- Hay tests básicos para algoritmos de sorteo y equipos.
- El proyecto está listo para desplegar como SPA.

---

## 15. Comandos esperados

Crear el proyecto con Vite:

```bash
npm create vite@latest sorteos-app -- --template react-ts
cd sorteos-app
npm install
npm install react-router-dom
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
npm install tailwindcss @tailwindcss/vite
```

Configurar Tailwind siguiendo la documentación actual para Vite.

Comandos finales esperados:

```bash
npm run dev
npm run build
npm run test
```

---

## 16. Requisitos de calidad de código

- Usar TypeScript de forma estricta siempre que sea posible.
- Evitar componentes demasiado grandes.
- Separar lógica de negocio y UI.
- No usar `Math.random()` directamente dentro de componentes si puede evitarse; centralizar aleatoriedad en funciones utilitarias.
- Evitar mutaciones accidentales.
- Nombrado claro de tipos, funciones y componentes.
- Mantener estilos consistentes con Tailwind.

---

## 17. Posibles mejoras futuras, no implementar en la primera versión salvo que sobre tiempo

- Exportar resultados como imagen o PDF.
- Compartir resultado mediante enlace.
- Guardar plantillas de participantes.
- Modo torneo/eliminatoria.
- Historial avanzado de sorteos.
- Animación de ruleta física real con segmentos.
- Importar participantes desde CSV.
- PWA para uso offline.

---

## 18. Orden recomendado de implementación para Codex

1. Crear proyecto base con React + Vite + TypeScript + Tailwind.
2. Crear estructura de carpetas.
3. Definir tipos TypeScript.
4. Implementar funciones puras de random, sorteo y equipos.
5. Añadir tests de lógica.
6. Crear layout y navegación.
7. Crear `EntryListEditor` reutilizable.
8. Implementar pantalla de ruleta.
9. Implementar pantalla de equipos.
10. Añadir persistencia con `localStorage`.
11. Pulir UI responsive.
12. Revisar validaciones y estados vacíos.
13. Ejecutar `npm run build` y corregir errores.

---

## 19. Instrucción principal para Codex

Implementa esta aplicación de forma incremental, manteniendo la lógica crítica en funciones puras y testeables. Prioriza una primera versión funcional, limpia y desplegable frente a animaciones complejas. No añadas backend ni base de datos en esta versión.
