const assetBaseUrl =
  import.meta.env.VITE_ASSET_URL ||
  (import.meta.env.PROD
    ? new URL(import.meta.env.BASE_URL, window.location.origin).href
    : "http://localhost:5000");

export const assetUrl = (path, fallback = null) => {
  if (!path) return fallback;

  const base = assetBaseUrl.replace(/\/+$/, "") + "/";
  const cleanPath = path.replace(/^\/(?!\/)/, "");

  return new URL(cleanPath, base).href;
};
