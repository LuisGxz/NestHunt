/**
 * Listing photos are rendered as styled gradient placeholders (no image hosting
 * — keeps the demo free and on-brand with the design mockup). Each `gradient`
 * key maps to a warm, distinct CSS gradient; unknown keys fall back gracefully.
 */
const GRADIENTS: Record<string, string> = {
  porch: "linear-gradient(140deg,#D9B49A 0%,#A77B5B 55%,#6E5036 100%)",
  garden: "linear-gradient(140deg,#B9C4AE 0%,#73876D 60%,#44503F 100%)",
  kitchen: "linear-gradient(140deg,#E3C9B0 0%,#C08F68 55%,#7E5B3C 100%)",
  living: "linear-gradient(150deg,#EAD7C4 0%,#C9A883 55%,#8A6A47 100%)",
  brick: "linear-gradient(145deg,#D79A7E 0%,#B26B4E 55%,#7C4631 100%)",
  hillside: "linear-gradient(150deg,#C9CFD9 0%,#8B97AB 60%,#525C6E 100%)",
  facade: "linear-gradient(135deg,#C4CBBE 0%,#94A089 55%,#5C6650 100%)",
  deck: "linear-gradient(150deg,#E0C9B4 0%,#B08E6E 55%,#73533A 100%)",
  bedroom: "linear-gradient(140deg,#E6D2C6 0%,#C2A091 55%,#856457 100%)",
  bath: "linear-gradient(150deg,#CCD6D4 0%,#92A6A3 60%,#566B68 100%)",
};

const FALLBACK = "linear-gradient(140deg,#E0CDBB 0%,#B89476 55%,#7E5B3C 100%)";

export const GRADIENT_KEYS = Object.keys(GRADIENTS);

export function gradientFor(key: string): string {
  return GRADIENTS[key] ?? FALLBACK;
}
