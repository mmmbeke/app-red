export type RouteStatus = "operativo" | "demora" | "sin servicio";

export type HomeTab = "todos" | "operativo" | "paraderos" | "favoritos";

/** GTFS route shape loaded from bundled JSON */
export interface RouteDto {
  id: string;
  code: string;
  name: string;
  destination: string;
  color: string;
}

/** Route enriched with UI metadata for the app */
export interface BusRoute extends RouteDto {
  freq: number;
  stops: number;
  status: RouteStatus;
}

export interface Stop {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface BusArrival {
  id: string;
  etaMinutes: number;
  distance: string;
  capacity: number;
  plate: string;
}

export type RootStackParamList = {
  Home: undefined;
  RouteDetail: { routeId: string };
  StopDetail: { stopId: string };
};
