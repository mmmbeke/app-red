# RED Cerca

Aplicación móvil para el caso **"¿Dónde está mi Micro?" · Buscador de Recorridos RED**.

## Proyecto principal para la entrega

La versión alineada con la rúbrica UTEM está en:

```bash
mobile/
```

Usa **React Native + Expo + TypeScript**, con búsqueda en vivo usando `.filter()` y `.find()`, `useState`, `useEffect`, `fetch`, `try/catch` y `AsyncStorage`.

## Ejecutar con Expo

```bash
cd mobile
npm install
npx expo start
```

Luego escanea el QR con **Expo Go** en el celular.

## Datos

Los datos GTFS procesados están en:

- `mobile/assets/data/routes.json`
- `mobile/assets/data/stops.json`

El proyecto también conserva una versión Android nativa en `android/` y el prototipo web original en `src/`.
