import { useEffect, useMemo, useState } from 'react';
import { useGameStore } from '../state/gameStore';
import { CITIES, type CityDef } from '../../shared/cities';

/**
 * In-game travel. The 🗺 button (or M) opens a panel with two views:
 *  - Map: a real coastline map of the Hellenic world (Natural Earth land data,
 *    equirectangular projection) with portals at true lat/long. Dense areas
 *    (Attica) are clustered so labels never overlap; click a cluster to expand.
 *  - List: the quick "Where to?" list of zones.
 */
export function TravelControls() {
  const worlds = useGameStore((s) => s.worlds);
  const selectedCityId = useGameStore((s) => s.selectedCityId);
  const travelTo = useGameStore((s) => s.travelTo);
  const traveling = useGameStore((s) => s.traveling);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'map' | 'list'>('map');

  const current = selectedCityId ? worlds[selectedCityId] : null;
  const era = current?.era ?? 'greece';
  const zones = CITIES.filter((c) => c.era === era);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM' && !activeNpcId) setOpen((o) => !o);
      if (e.code === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeNpcId]);

  useEffect(() => {
    if (open) document.exitPointerLock?.();
  }, [open]);

  const go = (id: string) => {
    if (!worlds[id]) return;
    setOpen(false);
    travelTo(id);
  };

  return (
    <>
      {traveling && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'radial-gradient(ellipse at center, #2a1a08 0%, #000 100%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          color: '#f5e9c8', fontFamily: 'Georgia, serif',
        }}>
          <div style={{
            width: 40, height: 40, marginBottom: 16,
            border: '3px solid rgba(245,233,200,0.25)', borderTopColor: '#f5cf7d', borderRadius: '50%',
            animation: 'cod-spin 0.9s linear infinite',
          }} />
          <div style={{ fontSize: 20 }}>Traveling to {current?.name ?? '…'}</div>
          <style>{`@keyframes cod-spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {!activeNpcId && (
        <button
          onClick={() => setOpen((o) => !o)}
          style={{
            position: 'fixed', bottom: 16, left: 16, zIndex: 40,
            padding: '8px 14px', background: 'rgba(20,14,8,0.85)', color: '#f5e9c8',
            border: '1px solid #8a6f3f', borderRadius: 6, cursor: 'pointer',
            fontFamily: 'Georgia, serif', fontSize: 14,
          }}
        >
          🗺 Map &amp; Travel (M)
        </button>
      )}

      {open && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 45,
          background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }} onClick={() => setOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'rgba(20,14,8,0.96)', border: '1px solid #8a6f3f', borderRadius: 12,
              padding: 20, color: '#f5e9c8', fontFamily: 'Georgia, serif', maxHeight: '94vh', overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 22, letterSpacing: 1 }}>The Hellenic World</h2>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {(['map', 'list'] as const).map((v) => (
                  <button key={v} onClick={() => setView(v)} style={{
                    padding: '4px 12px', borderRadius: 6, cursor: 'pointer', fontFamily: 'Georgia, serif', fontSize: 13,
                    background: view === v ? '#8a6f3f' : 'transparent', color: view === v ? '#1a1208' : '#f5e9c8',
                    border: '1px solid #8a6f3f', fontWeight: view === v ? 700 : 400,
                  }}>{v === 'map' ? 'Map' : 'Where to?'}</button>
                ))}
                <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#f5e9c8', cursor: 'pointer', fontSize: 18, marginLeft: 4 }}>✕</button>
              </div>
            </div>

            {view === 'map'
              ? <MapView zones={zones} worlds={worlds} current={selectedCityId} onGo={go} />
              : <ListView zones={zones} worlds={worlds} current={selectedCityId} onGo={go} />}
          </div>
        </div>
      )}
    </>
  );
}

// ───────────────────────── Map ─────────────────────────

// Geographic window covering all our zones (Sicily → Ionia, Crete → Macedon).
const REGION = { latMin: 34.3, latMax: 41.6, lngMin: 13.9, lngMax: 29.4 };
const MID = ((REGION.latMin + REGION.latMax) / 2) * (Math.PI / 180);
const COSLAT = Math.cos(MID);
const LNG_SPAN = (REGION.lngMax - REGION.lngMin) * COSLAT;
const LAT_SPAN = REGION.latMax - REGION.latMin;
const VBW = 1000;
const VBH = Math.round((VBW * LAT_SPAN) / LNG_SPAN);

function project(lng: number, lat: number): [number, number] {
  const x = ((lng - REGION.lngMin) * COSLAT) / LNG_SPAN * VBW;
  const y = ((REGION.latMax - lat) / LAT_SPAN) * VBH;
  return [x, y];
}

// Natural Earth 50m land (GeoJSON), cached across opens. Falls back gracefully.
const LAND_URL = 'https://raw.githubusercontent.com/martynafford/natural-earth-geojson/master/50m/physical/ne_50m_land.json';
let LAND_CACHE: { d: string } | null = null;
let landPromise: Promise<{ d: string } | null> | null = null;

function inRegion(lng: number, lat: number) {
  return lng > REGION.lngMin - 1.5 && lng < REGION.lngMax + 1.5 && lat > REGION.latMin - 1.5 && lat < REGION.latMax + 1.5;
}
function ringPath(ring: number[][]) {
  let d = '';
  for (let i = 0; i < ring.length; i++) {
    const [x, y] = project(ring[i][0], ring[i][1]);
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d + 'Z ';
}
function buildLandPath(geo: any): string {
  const polys: number[][][][] = [];
  for (const f of geo.features ?? []) {
    const g = f.geometry;
    if (!g) continue;
    if (g.type === 'Polygon') polys.push(g.coordinates);
    else if (g.type === 'MultiPolygon') for (const p of g.coordinates) polys.push(p);
  }
  let d = '';
  for (const poly of polys) {
    const outer = poly[0];
    if (!outer.some(([lng, lat]) => inRegion(lng, lat))) continue;
    for (const ring of poly) d += ringPath(ring);
  }
  return d;
}
function loadLand(): Promise<{ d: string } | null> {
  if (LAND_CACHE) return Promise.resolve(LAND_CACHE);
  if (!landPromise) {
    landPromise = fetch(LAND_URL)
      .then((r) => r.json())
      .then((geo) => { LAND_CACHE = { d: buildLandPath(geo) }; return LAND_CACHE; })
      .catch(() => { LAND_CACHE = { d: '' }; return LAND_CACHE; }); // graceful: show sea + pins
  }
  return landPromise;
}

const SEA_LABELS: { t: string; lng: number; lat: number; size: number }[] = [
  { t: 'A E G E A N   S E A', lng: 25.2, lat: 38.2, size: 22 },
  { t: 'IONIAN SEA', lng: 18.6, lat: 37.6, size: 18 },
  { t: 'SEA OF CRETE', lng: 24.8, lat: 35.9, size: 14 },
  { t: 'IONIA', lng: 28.2, lat: 38.7, size: 14 },
  { t: 'MACEDON', lng: 22.6, lat: 41.1, size: 14 },
];

function MapView({ zones, worlds, current, onGo }: {
  zones: CityDef[]; worlds: Record<string, any>; current: string | null; onGo: (id: string) => void;
}) {
  const [land, setLand] = useState<{ d: string } | null>(LAND_CACHE);
  const [expanded, setExpanded] = useState<number | null>(null);
  useEffect(() => { let on = true; loadLand().then((l) => on && setLand(l)); return () => { on = false; }; }, []);

  // Project + cluster zones that fall within ~30 viewBox units of each other.
  const clusters = useMemo(() => {
    const pts = zones.map((z) => { const [x, y] = project(z.coords[1], z.coords[0]); return { z, x, y }; });
    const cl: { x: number; y: number; items: typeof pts }[] = [];
    for (const p of pts) {
      const c = cl.find((c) => Math.hypot(c.x - p.x, c.y - p.y) < 30);
      if (c) { c.items.push(p); c.x = c.items.reduce((s, i) => s + i.x, 0) / c.items.length; c.y = c.items.reduce((s, i) => s + i.y, 0) / c.items.length; }
      else cl.push({ x: p.x, y: p.y, items: [p] });
    }
    return cl;
  }, [zones]);

  const DISPLAY_W = Math.min(820, window.innerWidth - 80);
  const scale = DISPLAY_W / VBW;

  return (
    <div style={{ position: 'relative', width: DISPLAY_W, height: VBH * scale }}>
      <svg viewBox={`0 0 ${VBW} ${VBH}`} width={DISPLAY_W} height={VBH * scale}
        style={{ borderRadius: 10, border: '1px solid #8a6f3f', background: '#24506a', display: 'block' }}>
        <rect x={0} y={0} width={VBW} height={VBH} fill="#24506a" />
        {land
          ? <path d={land.d} fillRule="evenodd" fill="#cdbb8e" stroke="#8a6f3f" strokeWidth={1.2} />
          : <text x={VBW / 2} y={VBH / 2} fill="#f5e9c8" fontSize={18} textAnchor="middle" opacity={0.7}>charting the coastlines…</text>}
        {SEA_LABELS.map((s) => {
          const [x, y] = project(s.lng, s.lat);
          return <text key={s.t} x={x} y={y} fill="#e8eff4" opacity={0.4} fontSize={s.size} textAnchor="middle"
            fontFamily="Georgia, serif" fontStyle="italic">{s.t}</text>;
        })}
        {clusters.map((c, i) => {
          const isCluster = c.items.length > 1;
          const item = c.items[0];
          const baked = isCluster ? c.items.some((it) => worlds[it.z.id]) : !!worlds[item.z.id];
          const here = c.items.some((it) => it.z.id === current);
          const r = here ? 9 : 7;
          return (
            <g key={i} style={{ cursor: baked ? 'pointer' : 'default' }}
              onClick={() => { if (isCluster) setExpanded(expanded === i ? null : i); else onGo(item.z.id); }}>
              <circle cx={c.x} cy={c.y} r={r}
                fill={here ? '#fff3c4' : baked ? '#f5cf7d' : 'rgba(245,233,200,0.35)'}
                stroke={here ? '#fff' : '#7a5f2f'} strokeWidth={2} />
              {isCluster && <text x={c.x} y={c.y + 3.5} textAnchor="middle" fontSize={9} fontWeight={700} fill="#1a1208">{c.items.length}</text>}
              {!isCluster && (
                <text x={c.x + 11} y={c.y + 4} fontSize={13} fontFamily="Georgia, serif"
                  fill={baked ? '#fff8e6' : 'rgba(245,233,200,0.5)'} stroke="#1a1208" strokeWidth={0.5} paintOrder="stroke">
                  {item.z.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Cluster expand popup */}
      {expanded != null && clusters[expanded] && (
        <div style={{
          position: 'absolute',
          left: Math.min(clusters[expanded].x * scale + 14, DISPLAY_W - 200),
          top: Math.min(clusters[expanded].y * scale, VBH * scale - 40),
          background: 'rgba(12,8,4,0.97)', border: '1px solid #8a6f3f', borderRadius: 8, padding: 8,
          minWidth: 180, zIndex: 5,
        }}>
          <div style={{ fontSize: 11, opacity: 0.6, padding: '2px 6px 6px' }}>Attica &amp; nearby</div>
          {clusters[expanded].items.map((it) => {
            const baked = !!worlds[it.z.id]; const here = it.z.id === current;
            return (
              <div key={it.z.id} onClick={() => baked && !here && onGo(it.z.id)}
                style={{
                  padding: '5px 8px', borderRadius: 5, fontSize: 13, cursor: baked && !here ? 'pointer' : 'default',
                  color: baked ? '#f5e9c8' : 'rgba(245,233,200,0.45)', background: here ? 'rgba(138,111,63,0.4)' : 'transparent',
                }}
                onMouseEnter={(e) => { if (baked && !here) e.currentTarget.style.background = 'rgba(138,111,63,0.3)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = here ? 'rgba(138,111,63,0.4)' : 'transparent'; }}>
                {it.z.name}{here ? ' · here' : baked ? '' : ' · generating'}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: 8, fontSize: 11, opacity: 0.6, textAlign: 'center' }}>
        Click a glowing portal to travel · numbered circles are clusters — click to expand
      </div>
    </div>
  );
}

function ListView({ zones, worlds, current, onGo }: {
  zones: CityDef[]; worlds: Record<string, any>; current: string | null; onGo: (id: string) => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 820, maxHeight: 470, overflowY: 'auto' }}>
      {zones.map((z) => {
        const w = worlds[z.id]; const baked = !!w; const here = z.id === current;
        return (
          <button key={z.id} disabled={!baked || here} onClick={() => onGo(z.id)} style={{
            width: 230, textAlign: 'left', cursor: baked && !here ? 'pointer' : 'default',
            background: here ? 'rgba(138,111,63,0.3)' : 'rgba(0,0,0,0.4)', color: '#f5e9c8',
            border: `1px solid ${here ? '#f5cf7d' : '#8a6f3f'}`, borderRadius: 10, overflow: 'hidden',
            padding: 0, fontFamily: 'Georgia, serif', opacity: baked ? 1 : 0.5,
          }}>
            <div style={{
              height: 110, background: '#0c1418',
              backgroundImage: w?.thumbnail ? `url(${w.thumbnail})` : undefined,
              backgroundSize: 'cover', backgroundPosition: 'center',
            }} />
            <div style={{ padding: 10 }}>
              <div style={{ fontSize: 15 }}>{z.name}{here && ' · here'}</div>
              <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>{z.region}{baked ? '' : ' · generating…'}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
