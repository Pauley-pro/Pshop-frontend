export const server: string =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v2";

// Legacy CRA import name used by some migrated components (originally
// `undefined` in CRA too — maps to the API host root here).
export const backend_url: string =
  process.env.NEXT_PUBLIC_BACKEND_URL ??
  server.replace(/\/api\/v2$/, "");
