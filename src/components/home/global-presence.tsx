"use client";

import {useState} from "react";
import type {KeyboardEvent} from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Line,
  Marker,
} from "react-simple-maps";
import {Building2, Factory, MapPin, MoveRight} from "lucide-react";
import {useTranslations} from "next-intl";

import {Reveal} from "../shared/reveal";
import {SectionHeading} from "../shared/section-heading";

const locations = [
  {key: "uzbekistan", id: "860", coordinates: [69.24, 41.3], kind: "headquarters"},
  {key: "kazakhstan", id: "398", coordinates: [76.89, 43.24], kind: "office"},
  {key: "kyrgyzstan", id: "417", coordinates: [74.6, 42.87], kind: "office"},
  {key: "tajikistan", id: "762", coordinates: [68.78, 38.56], kind: "office"},
  {key: "azerbaijan", id: "031", coordinates: [49.87, 40.41], kind: "partner"},
  {key: "uae", id: "784", coordinates: [55.27, 25.2], kind: "partner"},
  {key: "ghana", id: "288", coordinates: [-0.19, 5.56], kind: "partner"},
  {key: "philippines", id: "608", coordinates: [120.98, 14.6], kind: "partner"},
] as const;

type LocationKey = (typeof locations)[number]["key"];

type Coordinate = readonly [number, number];
type LandFeature = {
  type: "Feature";
  properties: {key: string};
  geometry: {
    type: "Polygon";
    coordinates: readonly Coordinate[][];
  };
};

type LandFeatureCollection = {
  type: "FeatureCollection";
  features: LandFeature[];
};

function polygon(key: string, coordinates: Coordinate[]): LandFeature {
  return {
    type: "Feature",
    properties: {key},
    geometry: {
      type: "Polygon",
      coordinates: [coordinates],
    },
  } as LandFeature;
}

const landMasses = [
  polygon("north-america", [
    [-168, 72], [-52, 72], [-50, 48], [-78, 20], [-112, 16], [-160, 45], [-168, 72],
  ]),
  polygon("south-america", [
    [-82, 13], [-36, 9], [-42, -54], [-72, -56], [-82, -12], [-82, 13],
  ]),
  polygon("eurasia", [
    [-12, 70], [145, 70], [156, 34], [122, 7], [74, 5], [44, 20], [18, 35], [-12, 38], [-12, 70],
  ]),
  polygon("africa", [
    [-18, 35], [52, 33], [46, -34], [15, -36], [-15, 2], [-18, 35],
  ]),
  polygon("australia", [
    [110, -10], [154, -11], [153, -43], [113, -44], [110, -10],
  ]),
] satisfies LandFeature[];

const geography: LandFeatureCollection = {
  type: "FeatureCollection",
  features: landMasses,
};

type PresenceMapProps = {
  hovered: LocationKey | null;
  selected: LocationKey | null;
  mode: "mobile" | "desktop";
  selectLocation: (key: LocationKey) => void;
  setHovered: (key: LocationKey | null) => void;
  t: ReturnType<typeof useTranslations<"Home.global">>;
};

function PresenceMap({
  hovered,
  selected,
  mode,
  selectLocation,
  setHovered,
  t,
}: PresenceMapProps) {
  const isMobile = mode === "mobile";
  const projectionConfig = isMobile
    ? {scale: 250, center: [58, 24] as Coordinate}
    : {scale: 155, center: [14, 8] as Coordinate};

  return (
    <ComposableMap
      width={900}
      height={490}
      projection="geoNaturalEarth1"
      projectionConfig={projectionConfig}
      aria-label={t("mapLabel")}
      className={`size-full select-none ${isMobile ? "lg:hidden" : "hidden lg:block"}`}
    >
      <defs>
        <linearGradient id={`active-country-${mode}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#6175e8" />
          <stop offset="1" stopColor="#2b4fc2" />
        </linearGradient>
        <filter id={`marker-glow-${mode}`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <Geographies geography={geography}>
        {({geographies}: {geographies: Array<{rsmKey: string}>}) =>
          geographies.map((geo) => (
            <Geography
              key={geo.rsmKey}
              geography={geo}
              tabIndex={-1}
              fill="#151a61"
              stroke="#6973b8"
              strokeOpacity={0.3}
              strokeWidth={0.7}
              style={{
                default: {outline: "none"},
                hover: {outline: "none"},
                pressed: {outline: "none"},
              }}
            />
          ))
        }
      </Geographies>

      {!isMobile
        ? locations.slice(1).map((location) => (
            <Line
              key={`route-${location.key}`}
              from={locations[0].coordinates}
              to={location.coordinates}
              stroke={selected === location.key ? "#f3f6ff" : "#748cf4"}
              strokeOpacity={selected === location.key ? 0.9 : 0.28}
              strokeWidth={selected === location.key ? 2 : 1}
              strokeDasharray="5 7"
              className="transition duration-300"
            />
          ))
        : null}

      {locations.map((location) => {
        const isActive = selected === location.key || hovered === location.key;
        const isHub = location.key === "uzbekistan";

        return (
          <Marker
            key={location.key}
            coordinates={location.coordinates}
            role="button"
            tabIndex={0}
            aria-label={t(`locations.${location.key}.country`)}
            onClick={() => selectLocation(location.key)}
            onMouseEnter={() => setHovered(location.key)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(location.key)}
            onBlur={() => setHovered(null)}
            onKeyDown={(event: KeyboardEvent<SVGGElement>) => {
              if (event.key === "Enter" || event.key === " ") selectLocation(location.key);
            }}
            className="cursor-pointer outline-none"
          >
            {isActive ? <circle r="18" fill={isHub ? "#ef4444" : "#5c78f2"} opacity="0.18" /> : null}
            <circle
              r={isActive ? 8 : 6}
              fill={isHub ? "#ef4444" : "#8fa3ff"}
              stroke="#fff"
              strokeWidth="2.5"
              filter={`url(#marker-glow-${mode})`}
              className="transition-all duration-300"
            />
            {isActive && !isMobile ? (
              <g transform="translate(0 -24)">
                <rect x="-52" y="-17" width="104" height="28" rx="14" fill="#fff" />
                <text y="2" textAnchor="middle" fill="#10172b" fontSize="11" fontWeight="700">
                  {t(`locations.${location.key}.country`)}
                </text>
              </g>
            ) : null}
          </Marker>
        );
      })}
    </ComposableMap>
  );
}

export function GlobalPresence() {
  const t = useTranslations("Home.global");
  const [selected, setSelected] = useState<LocationKey | null>(null);
  const [hovered, setHovered] = useState<LocationKey | null>(null);

  const activeLocation = locations.find((location) => location.key === selected);

  const selectLocation = (key: LocationKey) => {
    setSelected((current) => current === key ? null : key);
  };

  return (
    <section className="relative isolate overflow-hidden bg-[#eef3ff] py-12 sm:py-24 lg:py-28">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_15%,rgba(99,102,241,0.18),transparent_32%),radial-gradient(circle_at_12%_88%,rgba(37,99,235,0.10),transparent_30%)]" />
      <div className="container-shell">
        <div className="grid gap-6 sm:gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-center xl:gap-16">
          <Reveal>
            <div className="[&>div>p:last-child]:hidden sm:[&>div>p:last-child]:block">
              <SectionHeading
                eyebrow={t("eyebrow")}
                title={t("title")}
                description={t("description")}
              />
            </div>

            <div className="mt-8 hidden max-w-md grid-cols-2 gap-3 sm:grid">
              <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm backdrop-blur sm:rounded-3xl sm:p-5">
                <p className="text-2xl font-extrabold text-blue-800 sm:text-3xl">30+</p>
                <p className="mt-1 hidden text-xs font-bold leading-5 text-slate-500 sm:block">{t("markets")}</p>
              </div>
              <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm backdrop-blur sm:rounded-3xl sm:p-5">
                <p className="text-2xl font-extrabold text-red-500 sm:text-3xl">24</p>
                <p className="mt-1 hidden text-xs font-bold leading-5 text-slate-500 sm:block">{t("partners")}</p>
              </div>
            </div>

            <div className="mt-5 flex gap-2 overflow-x-auto pb-2 sm:mt-7 lg:flex-wrap lg:overflow-visible">
              {locations.map((location) => (
                <button
                  key={location.key}
                  type="button"
                  onClick={() => selectLocation(location.key)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 ${
                    selected === location.key
                      ? "border-blue-700 bg-blue-700 text-white shadow-lg shadow-blue-900/15"
                      : "border-slate-200 bg-white/80 text-slate-600 hover:border-blue-300 hover:text-blue-700"
                  }`}
                >
                  {t(`locations.${location.key}.country`)}
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative overflow-hidden rounded-[1.25rem] border border-white/70 bg-[#080a4b] shadow-[0_30px_80px_-32px_rgba(8,10,75,0.65)] sm:rounded-[2rem]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_55%_45%,rgba(57,92,204,0.35),transparent_45%)]" />
              <div className="relative h-[260px] w-full sm:h-[360px] lg:h-auto lg:aspect-[1.65/1]">
                <PresenceMap
                  hovered={hovered}
                  selected={selected}
                  mode="mobile"
                  selectLocation={selectLocation}
                  setHovered={setHovered}
                  t={t}
                />
                <PresenceMap
                  hovered={hovered}
                  selected={selected}
                  mode="desktop"
                  selectLocation={selectLocation}
                  setHovered={setHovered}
                  t={t}
                />
              </div>

              {activeLocation && selected ? <div className="relative grid gap-4 border-t border-white/10 bg-white/[0.07] p-4 backdrop-blur-md sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
                <div className="flex items-start gap-4">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${selected === "uzbekistan" ? "bg-red-500 text-white" : "bg-blue-100 text-blue-800"}`}>
                    {selected === "uzbekistan" ? <Factory className="size-5" /> : <Building2 className="size-5" />}
                  </span>
                  <div>
                    <p className="hidden text-xs font-bold uppercase tracking-[0.16em] text-blue-200 sm:block">{t(`types.${activeLocation.kind}`)}</p>
                    <h3 className="text-lg font-extrabold text-white sm:mt-1 sm:text-xl">{t(`locations.${selected}.country`)}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-blue-100/65"><MapPin className="size-3.5" />{t(`locations.${selected}.city`)}</p>
                  </div>
                </div>
                <p className="hidden items-center gap-2 text-xs font-bold text-blue-100/70 sm:flex sm:max-w-48 sm:text-right">
                  {t(`locations.${selected}.region`)} <MoveRight className="hidden size-4 shrink-0 sm:block" />
                </p>
              </div> : null}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
