export function registerAssetCache(path) {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(path).catch(() => {});
  }
}
