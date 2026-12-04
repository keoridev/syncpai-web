export type VisitorOS = "android" | "windows" | "other";

export function detectVisitorOS(userAgent?: string): VisitorOS {
  const ua = (
    userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "")
  ).toLowerCase();

  if (ua.includes("android")) {
    return "android";
  }

  if (ua.includes("win") || ua.includes("windows")) {
    return "windows";
  }

  return "other";
}
