import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

// ---- DATA ----

const ROUTES = [
  { id: "E09", name: "Escuela Militar", destination: "El Cortijo", color: "#00E5FF", freq: 8, stops: 34, status: "operativo" },
  { id: "210", name: "Maipú", destination: "Plaza Italia", color: "#39FF14", freq: 12, stops: 52, status: "operativo" },
  { id: "D04", name: "Pudahuel", destination: "Las Condes", color: "#FF6B35", freq: 15, stops: 28, status: "demora" },
  { id: "405", name: "La Pintana", destination: "Providencia", color: "#B388FF", freq: 10, stops: 41, status: "operativo" },
  { id: "301", name: "Puente Alto", destination: "Baquedano", color: "#FFD700", freq: 6, stops: 67, status: "operativo" },
  { id: "G08", name: "Lo Barnechea", destination: "Tobalaba", color: "#FF4081", freq: 20, stops: 23, status: "sin servicio" },
  { id: "508", name: "Cerrillos", destination: "Irarrázaval", color: "#00BFA5", freq: 9, stops: 38, status: "operativo" },
];

const STOPS = [
  "Maipú", "Cerrillos", "Central", "San Borja", "Alameda",
  "Portugal", "Baquedano", "Salvador", "Manuel M.", "Tobalaba",
];

const BUSES = [
  { id: "RED-4721", eta: 2, distance: "450 m", capacity: 0.28, plate: "GKRV·21" },
  { id: "RED-1803", eta: 8, distance: "1.2 km", capacity: 0.74, plate: "FJLS·83" },
  { id: "RED-2956", eta: 14, distance: "2.8 km", capacity: 0.91, plate: "BWPQ·56" },
];

// ---- HELPERS ----

function hexToRgb(hex: string): string {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? `${parseInt(r[1], 16)}, ${parseInt(r[2], 16)}, ${parseInt(r[3], 16)}` : "255,255,255";
}

const STATUS_COLOR: Record<string, string> = {
  operativo: "#39FF14",
  demora: "#FFB800",
  "sin servicio": "#FF4444",
};

const SG: React.CSSProperties = { fontFamily: "'Space Grotesk', sans-serif" };

// ---- GLASS CARD ----

function glassStyle(color: string, intensity = 1): React.CSSProperties {
  return {
    background: "rgba(255,255,255,0.04)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: `1px solid rgba(${hexToRgb(color)}, ${0.18 * intensity})`,
    boxShadow: `0 0 32px rgba(${hexToRgb(color)}, ${0.07 * intensity}), inset 0 1px 0 rgba(255,255,255,0.06)`,
  };
}

// ---- ROUTE CARD ----

function RouteCard({ route, onClick }: { route: typeof ROUTES[0]; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.975 }}
      className="w-full text-left group"
    >
      <div className="relative rounded-2xl p-4 transition-all duration-300 group-hover:scale-[1.01]" style={glassStyle(route.color, 1.2)}>
        <div className="flex items-center gap-3">

          {/* Route badge */}
          <div
            className="flex-shrink-0 w-[52px] h-[52px] rounded-xl flex items-center justify-center font-bold text-base"
            style={{
              background: `linear-gradient(135deg, rgba(${hexToRgb(route.color)}, 0.14), rgba(${hexToRgb(route.color)}, 0.08))`,
              border: `2px solid ${route.color}`,
              color: route.color,
              ...SG,
              letterSpacing: "-0.02em",
              boxShadow: `0 0 16px rgba(${hexToRgb(route.color)}, 0.3)`,
            }}
          >
            {route.id}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-white font-semibold text-sm leading-tight truncate" style={SG}>
                  {route.name}
                </p>
                <p className="text-white/40 text-xs mt-0.5 truncate" style={SG}>
                  ↗ {route.destination}
                </p>
              </div>

              {/* Status pill */}
              <div
                className="flex-shrink-0 flex items-center gap-1.5 px-2 py-0.5 rounded-full mt-0.5"
                style={{
                  background: `rgba(${hexToRgb(STATUS_COLOR[route.status])}, 0.1)`,
                  border: `1px solid rgba(${hexToRgb(STATUS_COLOR[route.status])}, 0.25)`,
                }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: STATUS_COLOR[route.status],
                    boxShadow: `0 0 5px ${STATUS_COLOR[route.status]}`,
                  }}
                />
                <span className="text-[10px] font-medium capitalize" style={{ color: STATUS_COLOR[route.status], ...SG }}>
                  {route.status}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 mt-2.5">
              {/* Frequency */}
              <div className="flex items-center gap-1.5">
                {/* Geometric pulse shape */}
                <div className="flex gap-0.5 items-end">
                  {[3, 5, 4, 6, 3].map((h, i) => (
                    <div key={i} className="w-0.5 rounded-full bg-white/25" style={{ height: h }} />
                  ))}
                </div>
                <span className="text-white/45 text-xs" style={SG}>c/{route.freq}min</span>
              </div>

              {/* Stops counter */}
              <div className="flex items-center gap-1.5">
                <div className="flex gap-0.5 items-center">
                  <div className="w-1 h-1 rounded-full bg-white/25" />
                  <div className="w-4 h-px bg-white/15" />
                  <div className="w-1 h-1 rounded-full border border-white/25" />
                </div>
                <span className="text-white/45 text-xs" style={SG}>{route.stops} parad.</span>
              </div>
            </div>
          </div>

          {/* Chevron */}
          <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
            <div className="w-2 h-2 border-r-[2px] border-t-[2px] border-white/25 rotate-45 group-hover:border-white/60 transition-colors duration-200" />
          </div>
        </div>
      </div>
    </motion.button>
  );
}

// ---- SCHEMATIC MAP ----

function SchematicMap({ route, currentStop = 5 }: { route: typeof ROUTES[0]; currentStop?: number }) {
  const total = STOPS.length;
  const busPositions = [2.5, 4.8, 7.3];

  return (
    <div className="rounded-2xl overflow-hidden" style={glassStyle(route.color)}>
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-5 h-5 rounded flex items-center justify-center"
            style={{ background: `rgba(${hexToRgb(route.color)}, 0.15)` }}
          >
            <div className="w-2.5 h-1.5 rounded-sm" style={{ background: route.color, opacity: 0.9 }} />
          </div>
          <span className="text-white/50 text-xs font-medium tracking-widest uppercase" style={SG}>
            Recorrido {route.id}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#39FF14", boxShadow: "0 0 6px #39FF14", animation: "pulse 1.5s ease-in-out infinite" }} />
          <span className="text-[11px] font-semibold" style={{ color: "#39FF14", ...SG }}>EN VIVO</span>
        </div>
      </div>

      <div className="px-4 pb-4">
        <svg width="100%" viewBox="0 0 320 96" className="overflow-visible">
          {/* Track bg */}
          <line x1="20" y1="48" x2="300" y2="48" stroke="rgba(255,255,255,0.06)" strokeWidth="3" strokeLinecap="round" />
          {/* Progress track */}
          <line
            x1="20" y1="48"
            x2={20 + (280 * currentStop / (total - 1))}
            y2="48"
            stroke={route.color}
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Stop nodes */}
          {STOPS.map((stop, i) => {
            const x = 20 + (280 * i / (total - 1));
            const passed = i <= currentStop;
            const current = i === currentStop;

            return (
              <g key={i}>
                {current && (
                  <>
                    <circle cx={x} cy={48} r={14} fill="none" stroke={route.color} strokeWidth="0.5" opacity="0.25" />
                    <circle cx={x} cy={48} r={10} fill="none" stroke={route.color} strokeWidth="1" opacity="0.4" />
                  </>
                )}
                <circle
                  cx={x} cy={48}
                  r={current ? 6 : 4}
                  fill={current ? route.color : passed ? `rgba(${hexToRgb(route.color)}, 0.45)` : "rgba(255,255,255,0.12)"}
                  stroke={current ? "rgba(255,255,255,0.9)" : "none"}
                  strokeWidth={current ? 1.5 : 0}
                />
                {i % 2 === 0 && (
                  <text
                    x={x} y={68}
                    textAnchor="middle"
                    fill={current ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.3)"}
                    fontSize="6.5"
                    fontFamily="'Space Grotesk', sans-serif"
                    fontWeight={current ? "700" : "400"}
                  >
                    {stop.length > 8 ? stop.slice(0, 7) + "." : stop}
                  </text>
                )}
              </g>
            );
          })}

          {/* Bus markers */}
          {busPositions.map((pos, i) => {
            const x = 20 + (280 * pos / (total - 1));
            const busColors = [route.color, "#FFB800", "#FF6B35"];
            const c = busColors[i] || route.color;
            return (
              <g key={i}>
                {/* Triangle bus marker */}
                <polygon
                  points={`${x},${32} ${x - 5.5},${43} ${x + 5.5},${43}`}
                  fill={c}
                  opacity={0.9}
                />
                <text
                  x={x} y={27}
                  textAnchor="middle"
                  fill={c}
                  fontSize="6"
                  fontFamily="'Space Mono', monospace"
                  fontWeight="700"
                >
                  {BUSES[i].eta}m
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex justify-between mt-1">
          <span className="text-white/25 text-[10px]" style={SG}>{STOPS[0]}</span>
          <span className="text-white/25 text-[10px]" style={SG}>{STOPS[total - 1]}</span>
        </div>
      </div>
    </div>
  );
}

// ---- BUS CARD ----

function BusCard({ bus, routeColor }: { bus: typeof BUSES[0]; routeColor: string }) {
  const cap = bus.capacity;
  const capColor = cap < 0.5 ? "#39FF14" : cap < 0.8 ? "#FFB800" : "#FF4444";
  const capLabel = cap < 0.5 ? "Libre" : cap < 0.8 ? "Lleno" : "Saturado";
  const capPct = Math.round(cap * 100);

  return (
    <div
      className="rounded-xl p-3.5"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          {/* Geometric bus icon */}
          <div
            className="w-9 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: `rgba(${hexToRgb(routeColor)}, 0.12)`,
              border: `1px solid rgba(${hexToRgb(routeColor)}, 0.28)`,
            }}
          >
            <div className="flex flex-col gap-[3px] items-center">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-[2px]" style={{ background: routeColor, opacity: 0.85 }} />
                <div className="w-1.5 h-1.5 rounded-[2px]" style={{ background: routeColor, opacity: 0.85 }} />
              </div>
              <div className="w-5 h-0.5 rounded-full" style={{ background: routeColor, opacity: 0.5 }} />
            </div>
          </div>
          <div>
            <p className="text-white text-sm font-semibold leading-tight" style={SG}>{bus.id}</p>
            <p className="text-white/35 text-[10px] mt-0.5 font-mono">{bus.plate}</p>
          </div>
        </div>

        <div className="text-right">
          <p
            className="font-bold text-2xl leading-none"
            style={{ color: routeColor, ...SG, letterSpacing: "-0.03em" }}
          >
            {bus.eta}
            <span className="text-sm font-normal ml-0.5" style={{ color: `rgba(${hexToRgb(routeColor)}, 0.7)` }}>min</span>
          </p>
          <p className="text-white/35 text-[10px] mt-0.5" style={SG}>{bus.distance}</p>
        </div>
      </div>

      {/* Capacity bar */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <div className="flex items-center gap-1.5">
            {/* Geometric people indicators */}
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center gap-px"
                >
                  <div
                    className="w-1 h-1 rounded-full"
                    style={{
                      background: i < Math.round(cap * 5) ? capColor : "rgba(255,255,255,0.12)",
                    }}
                  />
                  <div
                    className="w-0.5 h-1.5 rounded-full"
                    style={{
                      background: i < Math.round(cap * 5) ? `rgba(${hexToRgb(capColor)}, 0.5)` : "rgba(255,255,255,0.07)",
                    }}
                  />
                </div>
              ))}
            </div>
            <span className="text-white/35 text-[10px]" style={SG}>Ocupación</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-white/40">{capPct}%</span>
            <span
              className="text-[10px] font-semibold"
              style={{ color: capColor, ...SG }}
            >
              {capLabel}
            </span>
          </div>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${capPct}%`,
              background: `linear-gradient(90deg, rgba(${hexToRgb(capColor)}, 0.6), ${capColor})`,
              boxShadow: `0 0 8px rgba(${hexToRgb(capColor)}, 0.5)`,
              transition: "width 0.8s ease",
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ---- HOME SCREEN ----

function HomeScreen({ onSelectRoute }: { onSelectRoute: (r: typeof ROUTES[0]) => void }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"todos" | "operativo" | "favoritos">("todos");

  const filtered = ROUTES.filter((r) => {
    const q = query.toLowerCase();
    const matchQ = !q || r.id.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || r.destination.toLowerCase().includes(q);
    const matchF = filter === "todos" || (filter === "operativo" && r.status === "operativo");
    return matchQ && matchF;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-14 pb-4 flex-shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-2.5 mb-1">
              <div className="relative w-7 h-7 flex items-center justify-center">
                {/* Diamond shape */}
                <div
                  className="absolute w-5 h-5 rotate-45 rounded-[4px]"
                  style={{ background: "linear-gradient(135deg, #00E5FF, #007ACC)" }}
                />
                <div
                  className="absolute w-2.5 h-2.5 rotate-45 rounded-[2px]"
                  style={{ background: "#0A0F1E" }}
                />
                <div className="absolute w-1.5 h-1.5 rounded-full" style={{ background: "#00E5FF" }} />
              </div>
              <span className="text-white font-bold text-xl tracking-tight" style={SG}>
                RED<span style={{ color: "#00E5FF" }}>Cerca</span>
              </span>
            </div>
            <p className="text-white/35 text-xs pl-9" style={SG}>Santiago · Tiempo real</p>
          </div>

          {/* Notification bell - geometric */}
          <button
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={glassStyle("#FFFFFF", 0.5)}
          >
            <div className="relative w-4 h-4 flex flex-col items-center justify-center gap-0">
              <div className="w-3.5 h-2.5 rounded-t-full border-[1.5px] border-white/40 relative mt-1" />
              <div className="w-2 h-px bg-white/40 -mt-px" />
              <div className="w-1 h-1 rounded-full border-[1.5px] border-white/40 -mt-0.5" />
            </div>
          </button>
        </div>

        {/* Search bar */}
        <div
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.07)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(0,229,255,0.3)",
            boxShadow: "0 0 48px rgba(0,229,255,0.1), 0 8px 32px rgba(0,0,0,0.3)",
          }}
        >
          <div className="flex items-center gap-3 px-4 py-3.5">
            {/* Search shape */}
            <div className="w-4 h-4 relative flex-shrink-0 opacity-50">
              <div className="w-3 h-3 rounded-full border-[1.5px] border-white absolute top-0 left-0" />
              <div className="absolute bottom-0 right-0 w-1.5 h-0.5 bg-white rotate-[45deg] origin-right rounded-full" />
            </div>

            <input
              type="text"
              placeholder="Línea, paradero o destino..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent text-white placeholder-white/30 text-sm outline-none"
              style={SG}
            />

            {query && (
              <button onClick={() => setQuery("")} className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                <div className="w-3 h-3 relative opacity-50">
                  <div className="absolute inset-0 top-1/2 -translate-y-1/2 h-px bg-white rotate-45" />
                  <div className="absolute inset-0 top-1/2 -translate-y-1/2 h-px bg-white -rotate-45" />
                </div>
              </button>
            )}
          </div>
          <div
            className="h-px"
            style={{ background: "linear-gradient(90deg, transparent, rgba(0,229,255,0.6), transparent)" }}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 mt-3">
          {(["todos", "operativo", "favoritos"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="flex-shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-all duration-200"
              style={{
                ...SG,
                background: filter === f ? "rgba(0,229,255,0.12)" : "rgba(255,255,255,0.04)",
                border: filter === f ? "1px solid rgba(0,229,255,0.45)" : "1px solid rgba(255,255,255,0.08)",
                color: filter === f ? "#00E5FF" : "rgba(255,255,255,0.45)",
                boxShadow: filter === f ? "0 0 12px rgba(0,229,255,0.15)" : "none",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Count + sort */}
      <div className="px-5 mb-2.5 flex items-center justify-between flex-shrink-0">
        <span className="text-white/30 text-xs" style={SG}>
          {filtered.length} recorrido{filtered.length !== 1 ? "s" : ""}
        </span>
        <button className="flex items-center gap-1.5 text-white/30 text-xs" style={SG}>
          <div className="flex flex-col gap-0.5">
            <div className="w-3.5 h-px bg-white/25 rounded" />
            <div className="w-2.5 h-px bg-white/25 rounded" />
            <div className="w-1.5 h-px bg-white/25 rounded" />
          </div>
          Ordenar
        </button>
      </div>

      {/* Route list */}
      <div className="flex-1 overflow-y-auto px-5 pb-6 space-y-3 scrollbar-hide">
        <AnimatePresence mode="popLayout">
          {filtered.map((route, i) => (
            <motion.div
              key={route.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ delay: i * 0.04, duration: 0.22, ease: "easeOut" }}
            >
              <RouteCard route={route} onClick={() => onSelectRoute(route)} />
            </motion.div>
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center pt-14 gap-3"
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
            >
              <div className="w-7 h-4 rounded border-2 border-white/20 opacity-50" />
            </div>
            <div className="text-center">
              <p className="text-white/40 text-sm" style={SG}>Sin resultados</p>
              <p className="text-white/20 text-xs mt-1" style={SG}>"{query}"</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ---- DETAIL SCREEN ----

function DetailScreen({ route, onBack }: { route: typeof ROUTES[0]; onBack: () => void }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const currentStop = 5;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-14 pb-4 flex-shrink-0">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 active:scale-90"
            style={glassStyle("#FFFFFF", 0.5)}
          >
            <div className="w-2 h-2 border-l-[2px] border-b-[2px] border-white/55 rotate-45 ml-0.5" />
          </button>

          <div
            className="flex-shrink-0 px-3 py-1 rounded-lg text-sm font-bold"
            style={{
              background: `rgba(${hexToRgb(route.color)}, 0.14)`,
              border: `1.5px solid ${route.color}`,
              color: route.color,
              ...SG,
              boxShadow: `0 0 14px rgba(${hexToRgb(route.color)}, 0.25)`,
            }}
          >
            {route.id}
          </div>
          <p className="text-white font-semibold text-sm truncate" style={SG}>
            {route.name} <span className="text-white/40">→</span> {route.destination}
          </p>
        </div>

        {/* Current stop hero */}
        <div
          className="rounded-2xl p-4"
          style={{
            background: `linear-gradient(145deg, rgba(${hexToRgb(route.color)}, 0.1), rgba(${hexToRgb(route.color)}, 0.03))`,
            border: `1px solid rgba(${hexToRgb(route.color)}, 0.28)`,
            boxShadow: `0 0 48px rgba(${hexToRgb(route.color)}, 0.08)`,
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/40 text-[10px] font-semibold tracking-widest uppercase mb-1" style={SG}>
                Paradero actual
              </p>
              <p
                className="text-white font-bold text-2xl leading-tight"
                style={{ ...SG, letterSpacing: "-0.025em" }}
              >
                {STOPS[currentStop]}
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <div
                  className="px-2 py-0.5 rounded text-[10px] font-medium"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.5)",
                    ...SG,
                  }}
                >
                  Parada {currentStop + 1}/{STOPS.length}
                </div>
              </div>
            </div>

            <div className="text-right">
              <p className="text-white/40 text-[10px] font-semibold tracking-widest uppercase mb-1" style={SG}>
                Hora local
              </p>
              <p
                className="font-bold leading-none"
                style={{ color: route.color, ...SG, fontSize: 28, letterSpacing: "-0.04em" }}
              >
                {time.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}
              </p>
              <p className="text-white/30 text-xs mt-1 font-mono">
                :{time.getSeconds().toString().padStart(2, "0")}
              </p>
            </div>
          </div>

          {/* Mini stats row */}
          <div
            className="flex items-center gap-4 mt-3 pt-3"
            style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
          >
            {[
              { label: "Frecuencia", value: `${route.freq} min` },
              { label: "Total paradas", value: `${route.stops}` },
              { label: "Estado", value: route.status, color: STATUS_COLOR[route.status] },
            ].map((s, i) => (
              <div key={i} className="flex-1">
                <p className="text-white/30 text-[9px] uppercase tracking-wide mb-0.5" style={SG}>{s.label}</p>
                <p
                  className="text-sm font-semibold capitalize"
                  style={{ color: s.color || "white", ...SG }}
                >
                  {s.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-5 pb-6 space-y-4 scrollbar-hide">
        <SchematicMap route={route} currentStop={currentStop} />

        {/* Buses section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-white font-semibold text-sm" style={SG}>Próximos buses</p>
            <div className="flex items-center gap-1.5">
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "#39FF14", boxShadow: "0 0 6px #39FF14", animation: "pulse 1.5s ease-in-out infinite" }}
              />
              <span className="text-[11px]" style={{ color: "#39FF14", ...SG }}>Actualizado ahora</span>
            </div>
          </div>

          <div className="space-y-2.5">
            {BUSES.map((bus) => (
              <BusCard key={bus.id} bus={bus} routeColor={route.color} />
            ))}
          </div>
        </div>

        {/* Alerts row */}
        {route.status === "demora" && (
          <div
            className="rounded-xl p-3.5 flex items-center gap-3"
            style={{
              background: "rgba(255,184,0,0.06)",
              border: "1px solid rgba(255,184,0,0.2)",
            }}
          >
            {/* Warning diamond */}
            <div
              className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-lg"
              style={{ background: "rgba(255,184,0,0.12)" }}
            >
              <div
                className="w-4 h-4 rotate-45 rounded-[3px] flex items-center justify-center"
                style={{ background: "#FFB800" }}
              >
                <div
                  className="-rotate-45 text-black font-black"
                  style={{ fontSize: 10, lineHeight: 1 }}
                >!</div>
              </div>
            </div>
            <div>
              <p className="text-[#FFB800] text-xs font-semibold" style={SG}>Demora en recorrido</p>
              <p className="text-white/40 text-[10px] mt-0.5" style={SG}>Incidencia en Av. Grecia. +5 min est.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- ROOT ----

export default function App() {
  const [screen, setScreen] = useState<"home" | "detail">("home");
  const [selectedRoute, setSelectedRoute] = useState<typeof ROUTES[0] | null>(null);

  const handleSelect = (r: typeof ROUTES[0]) => {
    setSelectedRoute(r);
    setScreen("detail");
  };

  const handleBack = () => {
    setScreen("home");
    setSelectedRoute(null);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "#070C1A",
        backgroundImage:
          "radial-gradient(ellipse at 15% 40%, rgba(0,229,255,0.07) 0%, transparent 55%), radial-gradient(ellipse at 85% 10%, rgba(57,255,20,0.05) 0%, transparent 50%)",
      }}
    >
      {/* Phone frame */}
      <div
        className="relative w-[390px] h-[844px] rounded-[44px] overflow-hidden flex-shrink-0"
        style={{
          background: "#0A0F1E",
          boxShadow:
            "0 0 0 1px rgba(255,255,255,0.07), 0 40px 80px rgba(0,0,0,0.65), 0 0 80px rgba(0,229,255,0.06)",
        }}
      >
        {/* Background dot grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.055) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            opacity: 0.9,
          }}
        />

        {/* Status bar */}
        <div className="absolute top-0 left-0 right-0 h-12 flex items-center justify-between px-8 pt-2 z-20 pointer-events-none">
          <span className="text-white/50 text-xs font-semibold" style={{ fontFamily: "'Space Mono', monospace" }}>
            9:41
          </span>
          <div className="flex items-center gap-1.5">
            {/* Signal bars */}
            <div className="flex items-end gap-0.5">
              {[3, 5, 7, 9].map((h, i) => (
                <div
                  key={i}
                  className="w-1 rounded-sm"
                  style={{ height: h, background: i < 3 ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.2)" }}
                />
              ))}
            </div>
            {/* Wifi dots */}
            <div className="flex gap-0.5 items-center">
              {[4, 6, 8].map((s, i) => (
                <div
                  key={i}
                  className="rounded-full"
                  style={{
                    width: s,
                    height: s,
                    background: "rgba(255,255,255,0.4)",
                    opacity: i === 2 ? 1 : 0.4,
                  }}
                />
              ))}
            </div>
            {/* Battery */}
            <div className="flex items-center gap-0.5">
              <div
                className="w-6 h-3.5 rounded-[3px] border border-white/35 relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-4/5 rounded-[2px]" style={{ background: "rgba(255,255,255,0.5)" }} />
              </div>
              <div className="w-0.5 h-1.5 rounded-r-sm" style={{ background: "rgba(255,255,255,0.35)" }} />
            </div>
          </div>
        </div>

        {/* Screen content */}
        <AnimatePresence mode="wait">
          {screen === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <HomeScreen onSelectRoute={handleSelect} />
            </motion.div>
          ) : (
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="absolute inset-0"
            >
              {selectedRoute && <DetailScreen route={selectedRoute} onBack={handleBack} />}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Home indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full bg-white/20 z-20" />
      </div>
    </div>
  );
}
