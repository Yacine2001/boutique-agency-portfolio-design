/** Resolve the browser icon without treating an empty database field as a URL. */
export function activeFavicon(settings?: { faviconUrl?: string | null; logoUrl?: string | null }): string {
  return settings?.faviconUrl || settings?.logoUrl || "/icon.png";
}
