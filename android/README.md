# RED Cerca — Android (Kotlin + Jetpack Compose)

App nativa de consulta de recorridos y paraderos RED para Santiago.

## Abrir en Android Studio

1. **File → Open** y selecciona la carpeta `android/`
2. Espera la sincronización de Gradle
3. Ejecuta en emulador o dispositivo (minSdk 26)

## Datos GTFS

Los paraderos se generan desde el GTFS oficial con:

```bash
python tools/generate_gtfs_data.py
```

Esto produce:

| Archivo | Descripción | Tamaño aprox. |
|---------|-------------|---------------|
| `app/src/main/assets/redcerca.db` | SQLite + FTS5 para búsqueda rápida | ~3.7 MB |
| `app/src/main/assets/routes.json` | 427 recorridos compactos | ~41 KB |

### Formato optimizado de paraderos

La base SQLite incluye:

- **`stops`**: id, nombre, lat, lon, campos normalizados para búsqueda
- **`stops_fts`**: índice FTS5 con tokenización unicode (sin acentos)

Consultas soportadas:

- Búsqueda por texto: `"Baquedano"`, `"PE158"`, `"Macul"`
- Paraderos cercanos por coordenadas (bounding box + Haversine)

## Recomendaciones para app liviana y fluida

1. **SQLite + FTS5** (implementado) — mejor que JSON plano para 12k+ paraderos con búsqueda
2. **LazyColumn** con `key` estable — listas virtualizadas sin recrear items
3. **Debounce 250 ms** en búsqueda — evita consultas excesivas al escribir
4. **Sin Room** en esta versión — menos overhead; SQLite directo sobre DB pregenerada
5. **Assets precompilados** — cero parsing en runtime al iniciar
6. **Próximos pasos opcionales**:
   - Integrar API RED/Microservicios para ETA real (reemplaza datos simulados)
   - Room + Paging 3 si crece el dataset
   - MapLibre/OSMDroid solo en pantalla de mapa (carga diferida)
   - R8/ProGuard en release (ya configurado)
   - Baseline Profiles para arranque más rápido

## Estructura

```
android/app/src/main/java/cl/redcerca/app/
├── data/           # Repositorio + SQLite
├── ui/             # Compose screens y componentes
├── viewmodel/      # Estado de pantallas
└── MainActivity.kt
```

## Notas

- Los tiempos de llegada de buses son **simulados** (como el prototipo React)
- Colores de recorrido provienen del GTFS (`route_color`)
- Diseño inspirado en RED: rojo `#E30613`, acentos cyan, cards glassmorphism
