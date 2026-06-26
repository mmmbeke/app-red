import type { BusRoute, HomeTab, RouteDto, RouteStatus, Stop } from "../types";

/** Derive UI metadata from GTFS route code */
export function enrichRoute(dto: RouteDto): BusRoute {
  const numeric = Number.parseInt(dto.code.replace(/\D/g, ""), 10) || 10;

  return {
    ...dto,
    freq: numeric < 200 ? 8 : numeric < 400 ? 10 : numeric < 600 ? 12 : 15,
    stops: Math.min(65, Math.max(18, 20 + (numeric % 40))),
    status: deriveStatus(dto.code),
  };
}

function deriveStatus(code: string): RouteStatus {
  const mod = Math.abs(code.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0)) % 11;
  if (mod === 0) return "demora";
  if (mod === 1) return "sin servicio";
  return "operativo";
}

/** Mock arrivals for demo PoC (replace with RED API in production) */
export function mockArrivals(route: BusRoute) {
  const seed = route.code.length;
  return [
    {
      id: `RED-${1000 + seed * 3}`,
      etaMinutes: 2 + (seed % 4),
      distance: `${300 + seed * 40} m`,
      capacity: 0.25 + (seed % 5) * 0.1,
      plate: "GKRV·21",
    },
    {
      id: `RED-${2000 + seed * 2}`,
      etaMinutes: 7 + (seed % 5),
      distance: `${900 + seed * 60} m`,
      capacity: 0.45 + (seed % 4) * 0.1,
      plate: "FJLS·83",
    },
    {
      id: `RED-${3000 + seed}`,
      etaMinutes: 13 + (seed % 6),
      distance: `${2 + (seed % 3)}.${seed % 9} km`,
      capacity: 0.65 + (seed % 3) * 0.1,
      plate: "BWPQ·56",
    },
  ];
}

export function schematicStopNames(route: BusRoute): string[] {
  const count = Math.min(10, Math.max(6, Math.floor(route.stops / 5)));
  return Array.from({ length: count }, (_, index) => {
    if (index === 0) return route.name.slice(0, 14);
    if (index === count - 1) return route.destination.slice(0, 14);
    if (index === Math.floor(count / 2)) return "Central";
    return `Parada ${index + 1}`;
  });
}
