// Shared constants for MIPER Campus Portal
// Keep in sync with firestore.rules (SLOTS and inTime function)

/** India Standard Time offset in milliseconds (UTC+5:30) */
export const IST_OFFSET_MS = 19_800_000;

/** Class timing slots in minutes from midnight IST
 *  Must match the `slots` object in firestore.rules:inTime() */
export const SLOTS = {
  "09.30AM-10.50AM": [570, 650],
  "11.10AM-12.30PM": [670, 750],
  "01.30PM-02.50PM": [810, 890],
  "03.10PM-04.30PM": [910, 990],
  "09.30AM-12.30PM": [570, 750],
  "01.30PM-04.30PM": [810, 990],
};

/** Get current date and seconds in IST */
export function indiaNow() {
  const d = new Date(Date.now() + IST_OFFSET_MS);
  return {
    date: d.toISOString().slice(0, 10),
    secs: d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds(),
  };
}

/** Format seconds as human-readable duration */
export function formatDuration(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return (h ? h + "h " : "") + m + "m " + s + "s";
}

/** Check if a class timing window is currently open */
export function getClassWindow(classData) {
  const slot = SLOTS[classData?.timing];
  const now = indiaNow();
  if (!slot) return { state: "none" };
  if (classData.date !== now.date) return { state: "otherDay" };
  const from = slot[0] * 60, to = slot[1] * 60;
  return now.secs < from
    ? { state: "before", wait: from - now.secs }
    : now.secs < to
      ? { state: "open", left: to - now.secs }
      : { state: "over", past: now.secs - to };
}

/** Normalize roll number: remove all whitespace, uppercase */
export function normalizeRoll(roll) {
  return String(roll ?? "").replace(/\s+/g, "").toUpperCase();
}

/** Course/year combinations for dropdowns */
export const CLASS_COMBINATIONS = [
  ["B.Pharm", 4],
  ["Pharm.D", 6],
  ["M.Pharm", 2],
].flatMap(([course, years]) => Array.from({ length: years }, (_, i) => [
  `${course}|${i + 1}`,
  `${course} · Year ${i + 1}`,
]));