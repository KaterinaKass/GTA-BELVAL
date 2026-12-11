// The game can run inside the Belval Digital site (an iframe opened by the banner's Press start).
// The site loads it with ?embed=1. Use these helpers for the game's Close and Full screen buttons.

/** True when the game runs inside the site, not on its own page. */
export function isEmbedded(): boolean {
  if (typeof window === "undefined") return false;
  return window.self !== window.top || new URLSearchParams(window.location.search).has("embed");
}

/** Close button: asks the site to close the game panel. Returns false on the game's own page. */
export function closeGame(): boolean {
  if (typeof window === "undefined" || window.self === window.top) return false;
  window.parent.postMessage({ type: "belval-game:close" }, "*");
  return true;
}

/** Final "Book a Discovery Call": on the site, closes the game and opens the site's booking form. Returns true if the site handles it. */
export function bookCall(): boolean {
  if (typeof window === "undefined" || window.self === window.top) return false;
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  window.parent.postMessage({ type: "belval-game:book" }, "*");
  return true;
}

/** Link to share: on the site, the site page at the game block; on its own, this page without ?embed. */
export function gameShareUrl(): string {
  if (typeof window === "undefined") return "";
  if (window.self !== window.top) {
    try {
      const top = window.top!.location;
      return `${top.origin}${top.pathname}#play`;
    } catch {
      return `${window.location.origin}/#play`;
    }
  }
  const url = new URL(window.location.href);
  url.searchParams.delete("embed");
  return url.toString();
}

/** Full screen button: enters full screen, or leaves it if already on. */
export async function toggleFullscreen(): Promise<void> {
  if (typeof document === "undefined") return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // Some browsers (older iPhone Safari) do not allow full screen; the game still works.
  }
}
