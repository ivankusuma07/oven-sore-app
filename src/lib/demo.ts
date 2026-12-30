export const MODE_DEMO = process.env.DEMO_MODE === "true";
export const SITUS = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
