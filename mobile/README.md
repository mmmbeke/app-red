# RED Cerca — React Native + Expo + TypeScript

App móvil para el **Caso 3: "¿Dónde está mi Micro?" · Buscador de Recorridos RED** (Trabajo 3 INFO8).

## Ejecutar

```bash
cd mobile
npm install
npx expo start
```

Escanea el QR con **Expo Go** en tu Samsung S23, o presiona `a` para Android emulator.

## Cómo cumple la rúbrica

| Criterio UTEM | Implementación en este proyecto |
|---|---|
| Caso 3: búsqueda en vivo | `SearchBar` + `filterRoutes()` / `filterStops()` |
| `.filter()` y `.find()` | `src/utils/search.ts` |
| `useState` | Query, tabs, favoritos en `useTransportData.ts` |
| `useEffect` | Carga inicial GTFS + reloj en detalle |
| `fetch` + `async/await` + `try/catch` | `src/services/dataService.ts` |
| `AsyncStorage` | Favoritos y búsquedas recientes |
| TypeScript | Interfaces en `src/types/index.ts` |
| Componentización props/state | `RouteCard`, `StopCard`, `BusCard`, etc. |
| `FlatList` | Listas de recorridos y paraderos |
| TextInput controlado | `SearchBar.tsx` |

## Archivos clave para el informe / video pitch

- `src/utils/search.ts` — `.filter()` y `.find()` (requisito del caso 3)
- `src/hooks/useTransportData.ts` — `useState`, `useEffect`, estado inmutable
- `src/services/dataService.ts` — `fetch` async con manejo de errores
- `src/services/storageService.ts` — `AsyncStorage` para favoritos
- `src/components/RouteCard.tsx` — componente reutilizable con `props`

## Datos GTFS

Regenerar desde la raíz del proyecto:

```bash
python tools/generate_gtfs_data.py
```

Genera `mobile/assets/data/routes.json` (427 recorridos) y `stops.json` (12.841 paraderos).

## Nota para la defensa oral

> "Al escribir en el TextInput, `onChangeText` actualiza el `state` query; React re-renderiza la FlatList filtrada con `.filter()` sobre el arreglo de recorridos/paraderos. Los favoritos se guardan con AsyncStorage y persisten al cerrar la app."

## Estructura

```
mobile/
├── App.tsx
├── src/
│   ├── components/     # UI reutilizable (props)
│   ├── hooks/          # useTransportData (state + effects)
│   ├── services/       # fetch + AsyncStorage
│   ├── utils/search.ts # .filter() / .find()
│   ├── screens/        # Home, RouteDetail, StopDetail
│   └── types/          # TypeScript interfaces
└── assets/data/        # GTFS JSON
```
