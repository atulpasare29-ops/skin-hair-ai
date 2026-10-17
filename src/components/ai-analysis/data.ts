export type ConcernKey =
  | "wrinkles"
  | "droopy_upper_eyelid"
  | "droopy_lower_eyelid"
  | "firmness"
  | "acne"
  | "moisture"
  | "eye_bags"
  | "dark_circles"
  | "age_spots"
  | "radiance"
  | "redness"
  | "oiliness"
  | "pores"
  | "texture"
  | "tear_trough"
  | "skin_type";

export type Concern = {
  key: ConcernKey;
  label: string;
  desc: string;
};

export const SKIN_CONCERNS: Concern[] = [
  { key: "wrinkles", label: "Wrinkles", desc: "General wrinkle analysis." },
  {
    key: "droopy_upper_eyelid",
    label: "Droopy Upper Eyelid",
    desc: "Measures upper eyelid drooping severity.",
  },
  {
    key: "droopy_lower_eyelid",
    label: "Droopy Lower Eyelid",
    desc: "Measures lower eyelid drooping severity.",
  },
  {
    key: "firmness",
    label: "Firmness",
    desc: "Evaluates skin firmness and elasticity.",
  },
  { key: "acne", label: "Acne", desc: "Evaluates acne presence." },
  { key: "moisture", label: "Moisture", desc: "Measures skin hydration." },
  { key: "eye_bags", label: "Eye Bags", desc: "Detects eye bags." },
  {
    key: "dark_circles",
    label: "Dark Circles",
    desc: "Analyzes dark circles.",
  },
  { key: "age_spots", label: "Age Spots", desc: "Detects age spots." },
  { key: "radiance", label: "Radiance", desc: "Evaluates skin brightness." },
  { key: "redness", label: "Redness", desc: "Measures skin redness." },
  { key: "oiliness", label: "Oiliness", desc: "Determines skin oiliness." },
  { key: "pores", label: "Pores", desc: "Measures pore visibility." },
  { key: "texture", label: "Texture", desc: "Analyzes overall skin texture." },
  { key: "tear_trough", label: "Tear Trough", desc: "Detects tear trough." },
  {
    key: "skin_type",
    label: "Skin Type",
    desc: "Evaluates skin type (Normal, Oily, Dry, Combination, etc.) across whole, T-zone and U-zone.",
  },
];

export const INSTRUCTIONS = [
  "Use bright, even light (avoid backlight).",
  "Keep face centered and fully visible.",
  "Remove heavy makeup; tie hair away from face.",
  "Wipe the camera lens; keep the phone steady.",
  "Remove glasses if possible.",
];

export const MAIN_CONCERNS = [
  "Hair fall",
  "Thinning",
  "Dandruff",
  "Baldness",
  "Weak roots",
  "Low density",
  "Other",
];

export const SCALP_TYPES = [
  "Normal",
  "Oily",
  "Dry",
  "Combination",
  "Sensitive",
];

export const SINCE_WHEN = [
  "Less than 1 month",
  "1–3 months",
  "3–6 months",
  "6–12 months",
  "More than 1 year",
];

export const RECENT_TREATMENTS = [
  "None",
  "Shampoo / topical only",
  "Minoxidil / topical serum",
  "PRP / GFC / Exosome",
  "Hair transplant",
  "Other",
];
