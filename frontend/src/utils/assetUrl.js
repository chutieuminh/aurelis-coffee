const demo = import.meta.env.VITE_DEMO_MODE === 'true';
const assetBaseUrl = demo
  ? new URL(import.meta.env.BASE_URL, window.location.origin).href
  : import.meta.env.VITE_ASSET_URL || 'http://localhost:5000';

export const assetUrl = (path, fallback = null) => {
  if (!path) return fallback;
  const base = assetBaseUrl.replace(/\/+$/, '') + '/';
  const cleanPath = String(path).replace(/^\/(?!\/)/, '');
  return new URL(cleanPath, base).href;
};
