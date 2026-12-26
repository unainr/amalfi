export type ExteriorFinish = {
  id: string;
  name: string;
  code: string;
  hex: string;
  surfaceTint: string;
  finishType: string;
  notes: string;
};

export type SpecCategoryId = "powertrain" | "aerodynamics" | "chassis";

export type SpecItem = {
  label: string;
  value: string;
  detail: string;
};

export type SpecCategory = {
  id: SpecCategoryId;
  label: string;
  summary: string;
  items: SpecItem[];
};

export const HERO_FRAME_BASE_URL =
  "https://raw.githubusercontent.com/duthiljean/ferrari-hero-demo/main";
export const HERO_FRAME_COUNT = 300;

export const GENERATED_ASSETS = {
  heroPoster: "/src/assets/images/amalfi_hero_poster_1798187327785.jpg",
  atelierStudioCoupe: "/src/assets/images/atelier_studio_coupe_1798256676477.jpg",
  v8Engine: "/src/assets/images/engineering_v8_engine_1798256676988.jpg",
  wheelCaliper: "/src/assets/images/engineering_wheel_caliper_1798256677585.jpg",
  profileDetail: "/src/assets/images/amalfi_profile_detail_1798187327835.jpg",
  interiorCockpit: "/src/assets/images/amalfi_interior_cockpit_1798187326691.jpg",
  rearDiffuser: "/src/assets/images/amalfi_rear_diffuser_1798187329884.jpg",
} as const;

export const HEADLINE_METRICS = [
  { label: "Max Output", value: "640 cv", note: "Twin-turbo 3.9L V8 at 7,500 rpm" },
  { label: "0–100 km/h", value: "3.3 s", note: "8-speed dual-clutch launch" },
  { label: "Top Speed", value: "320 km/h", note: "Active rear diffuser low-drag mode" },
  { label: "Dry Weight", value: "1,470 kg", note: "49 / 51 front-rear distribution" },
] as const;

export const EXTERIOR_FINISHES: ExteriorFinish[] = [
  {
    id: "verde-amalfi",
    name: "Verde Amalfi",
    code: "PNT-2026-VA",
    hex: "#3a9b8a",
    surfaceTint: "#205a50",
    finishType: "Triple-layer metallic",
    notes: "Signature launch lacquer shifting from deep coastal slate to sunlit emerald.",
  },
  {
    id: "rosso-corsa",
    name: "Rosso Corsa",
    code: "PNT-2026-RC",
    hex: "#b82328",
    surfaceTint: "#611317",
    finishType: "Historic gloss lacquer",
    notes: "Unmistakable Maranello crimson tuned for vivid clearcoat highlights over sculpted fenders.",
  },
  {
    id: "blu-corsa",
    name: "Blu Tour de France",
    code: "PNT-2026-BF",
    hex: "#254e7a",
    surfaceTint: "#162f4a",
    finishType: "Deep mica clearcoat",
    notes: "Heritage grand touring navy tuned to accentuate crisp beltline reflections.",
  },
  {
    id: "grigio-ingrid",
    name: "Grigio Ingrid",
    code: "PNT-2026-GI",
    hex: "#6e685f",
    surfaceTint: "#3e3a34",
    finishType: "Warm liquid metallic",
    notes: "Muted titanium-champagne mineral finish with low specular glare.",
  },
  {
    id: "nero-daytona",
    name: "Nero Daytona",
    code: "PNT-2026-ND",
    hex: "#2a2d32",
    surfaceTint: "#141618",
    finishType: "Obsidian pearl metallic",
    notes: "High-contrast nocturnal lacquer that isolates the horizontal light blades.",
  },
];

export const SPEC_CATEGORIES: SpecCategory[] = [
  {
    id: "powertrain",
    label: "Powertrain",
    summary: "Front-mid mounted twin-turbo V8 calibrated for immediate throttle linearity across every gear ratio.",
    items: [
      { label: "Configuration", value: "90° V8, Twin-Turbo", detail: "Flat-plane crankshaft, dry sump" },
      { label: "Displacement", value: "3,855 cc", detail: "Bore 86.5 mm × Stroke 82.0 mm" },
      { label: "Maximum Power", value: "640 cv (471 kW)", detail: "At 7,500 rpm" },
      { label: "Peak Torque", value: "760 Nm", detail: "Between 3,000 and 5,750 rpm" },
      { label: "Transmission", value: "8-Speed F1 DCT", detail: "Wet dual-clutch transaxle" },
      { label: "Redline", value: "7,600 rpm", detail: "Variable Boost Management" },
    ],
  },
  {
    id: "aerodynamics",
    label: "Aerodynamics",
    summary: "Clean fastback proportions free of fixed wings, generating downforce entirely through underbody management.",
    items: [
      { label: "Active Rear Wing", value: "3-Stage Integrated", detail: "Low Drag, Medium, High Downforce" },
      { label: "Front Splitter", value: "Carbon Venturi", detail: "Channels airflow over wheel wells" },
      { label: "Peak Downforce", value: "+110 kg at 250 km/h", detail: "High Downforce configuration" },
      { label: "Rear Diffuser", value: "Dual-Channel Carbon", detail: "Paired with titanium exhaust exits" },
      { label: "Drag Efficiency", value: "0.29 Cd", detail: "Closed active grille shutters" },
      { label: "Brake Cooling", value: "Dedicated Air Ducts", detail: "Integrated in front fender crease" },
    ],
  },
  {
    id: "chassis",
    label: "Chassis & Interior",
    summary: "All-aluminum modular spaceframe tuned for long-distance composure and razor-sharp coastal switchbacks.",
    items: [
      { label: "Dry Weight", value: "1,470 kg", detail: "With lightweight forged wheels" },
      { label: "Weight Balance", value: "49% F / 51% R", detail: "Transaxle rear layout" },
      { label: "Braking System", value: "Carbon-Ceramic", detail: "390 mm front / 360 mm rear discs" },
      { label: "100–0 km/h Stop", value: "30.8 m", detail: "Brake-by-wire ABS Evo controller" },
      { label: "Wheelbase", value: "2,670 mm", detail: "Overall length 4,660 mm" },
      { label: "Cabin Trim", value: "Full-Grain Leather", detail: "Alcantara inserts & anodized aluminum" },
    ],
  },
];

export const SHOWROOM_LOCATIONS = [
  "Milan — Via Solferino",
  "Monaco — Boulevard Princesse Charlotte",
  "London — Berkeley Square",
  "New York — Park Avenue",
  "Tokyo — Minami-Aoyama",
] as const;
