export function updateAdminLocation(changes: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }

  if (url.href !== window.location.href) {
    window.history.pushState(null, "", url);
  }
}
