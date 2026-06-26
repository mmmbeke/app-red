#!/usr/bin/env python3
"""
Genera datos optimizados para RED Cerca desde GTFS.
Salida:
  - android/app/src/main/assets/redcerca.db  (SQLite con FTS5 para búsqueda)
  - android/app/src/main/assets/routes.json  (rutas compactas)
"""
from __future__ import annotations

import csv
import json
import re
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GTFS_DIR = ROOT.parent.parent / "gtf" / "GTFS_20260530_v2"
OUT_DB = ROOT / "android" / "app" / "src" / "main" / "assets" / "redcerca.db"
OUT_ROUTES = ROOT / "android" / "app" / "src" / "main" / "assets" / "routes.json"
OUT_ROUTES_MOBILE = ROOT / "mobile" / "assets" / "data" / "routes.json"
OUT_STOPS_MOBILE = ROOT / "mobile" / "assets" / "data" / "stops.json"


def clean_stop_name(raw: str) -> str:
    """PE158-Parada / Colegio José A. Lecaros -> Colegio José A. Lecaros"""
    if "-" in raw:
        return raw.split("-", 1)[1].strip()
    return raw.strip()


def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower().strip())


def parse_stops(stops_path: Path) -> list[tuple]:
    rows = []
    with stops_path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            stop_id = row["stop_id"].strip()
            if not stop_id:
                continue
            raw_name = row["stop_name"].strip()
            if not raw_name:
                continue
            lat_raw = row["stop_lat"].strip()
            lon_raw = row["stop_lon"].strip()
            if not lat_raw or not lon_raw:
                continue
            name = clean_stop_name(raw_name)
            lat = float(lat_raw)
            lon = float(lon_raw)
            rows.append((stop_id, name, lat, lon, normalize(name), normalize(stop_id)))
    return rows


def parse_routes(routes_path: Path) -> list[dict]:
    routes = []
    with routes_path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            short = row["route_short_name"].strip()
            long_name = row["route_long_name"].strip()
            color = row.get("route_color", "AF2B1E").strip() or "AF2B1E"
            if not color.startswith("#"):
                color = f"#{color}"
            parts = long_name.split(" - ", 1)
            origin = parts[0].strip()
            destination = parts[1].strip() if len(parts) > 1 else long_name
            routes.append(
                {
                    "id": row["route_id"].strip(),
                    "code": short,
                    "name": origin,
                    "destination": destination,
                    "color": color.upper(),
                }
            )
    routes.sort(key=lambda r: r["code"].lower())
    return routes


def build_database(stops: list[tuple], db_path: Path) -> None:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    if db_path.exists():
        db_path.unlink()

    conn = sqlite3.connect(db_path)
    cur = conn.cursor()

    cur.executescript(
        """
        PRAGMA journal_mode=OFF;
        PRAGMA synchronous=OFF;

        CREATE TABLE stops (
            stop_id TEXT PRIMARY KEY NOT NULL,
            name TEXT NOT NULL,
            lat REAL NOT NULL,
            lon REAL NOT NULL,
            name_norm TEXT NOT NULL,
            id_norm TEXT NOT NULL
        );

        CREATE INDEX idx_stops_name_norm ON stops(name_norm);
        CREATE INDEX idx_stops_id_norm ON stops(id_norm);
        CREATE INDEX idx_stops_lat_lon ON stops(lat, lon);

        CREATE VIRTUAL TABLE stops_fts USING fts5(
            stop_id UNINDEXED,
            name,
            tokenize = 'unicode61 remove_diacritics 2'
        );
        """
    )

    cur.executemany(
        "INSERT INTO stops VALUES (?, ?, ?, ?, ?, ?)",
        stops,
    )
    cur.executemany(
        "INSERT INTO stops_fts(stop_id, name) VALUES (?, ?)",
        [(s[0], s[1]) for s in stops],
    )

    conn.commit()
    conn.execute("VACUUM")
    conn.close()


def main() -> int:
    stops_path = GTFS_DIR / "stops.txt"
    routes_path = GTFS_DIR / "routes.txt"

    if not stops_path.exists():
        print(f"ERROR: No se encontró {stops_path}", file=sys.stderr)
        return 1

    print(f"Leyendo paraderos desde {stops_path}...")
    stops = parse_stops(stops_path)
    print(f"  {len(stops)} paraderos")

    print(f"Generando SQLite en {OUT_DB}...")
    build_database(stops, OUT_DB)
    size_kb = OUT_DB.stat().st_size / 1024
    print(f"  redcerca.db: {size_kb:.1f} KB")

    print(f"Generando rutas en {OUT_ROUTES}...")
    routes = parse_routes(routes_path)
    OUT_ROUTES.parent.mkdir(parents=True, exist_ok=True)
    with OUT_ROUTES.open("w", encoding="utf-8") as f:
        json.dump(routes, f, ensure_ascii=False, separators=(",", ":"))
    routes_kb = OUT_ROUTES.stat().st_size / 1024
    print(f"  routes.json: {len(routes)} rutas, {routes_kb:.1f} KB")

    print(f"Generando datos Expo en {OUT_ROUTES_MOBILE.parent}...")
    OUT_ROUTES_MOBILE.parent.mkdir(parents=True, exist_ok=True)
    with OUT_ROUTES_MOBILE.open("w", encoding="utf-8") as f:
        json.dump(routes, f, ensure_ascii=False, separators=(",", ":"))

    stops_mobile = [
        {"id": s[0], "name": s[1], "lat": s[2], "lon": s[3]}
        for s in stops
    ]
    with OUT_STOPS_MOBILE.open("w", encoding="utf-8") as f:
        json.dump(stops_mobile, f, ensure_ascii=False, separators=(",", ":"))
    stops_kb = OUT_STOPS_MOBILE.stat().st_size / 1024
    print(f"  stops.json: {len(stops_mobile)} paraderos, {stops_kb:.1f} KB")

    print("Listo.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
