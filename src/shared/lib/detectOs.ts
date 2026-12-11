export type VisitorOS = "android" | "windows" | "apple" | "other";

export function detectVisitorOS(userAgent?: string): VisitorOS {
  const ua = (
    userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "")
  ).toLowerCase();

  if (ua.includes("android")) {
    return "android";
  }

  if (ua.includes("windows")) {
    return "windows";
  }

  // iPhone, iPad (в т.ч. iPadOS с десктопным UA) и Mac
  if (/iphone|ipad|ipod|macintosh|mac os x/.test(ua)) {
    return "apple";
  }

  return "other";
}
