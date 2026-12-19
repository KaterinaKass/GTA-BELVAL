import { useCallback, useEffect, useRef, type RefObject } from "react";

const volumeKeys = new Set(["AudioVolumeUp", "AudioVolumeDown", "VolumeUp", "VolumeDown"]);
const silentKeys = new Set(["Tab", "Escape", "Shift", "Control", "Alt", "Meta", "CapsLock", "Fn"]);

/**
 * Sound of the title film.
 * Many computers (every Mac) never tell a web page that a volume key was pressed, so the music starts
 * as soon as the title is in view and the volume keys simply work. If the browser refuses sound before
 * the first tap or key, the film stays muted and a key press turns the sound on.
 * Returns a function to call when the player uses the sound button: only a volume key overrides that choice.
 */
export function useIntroSound(
  slideRef: RefObject<HTMLDivElement | null>,
  onTitle: boolean,
  sound: boolean,
  turnOn: () => void,
) {
  const chosen = useRef(false);
  const tried = useRef(false);

  const unmute = useCallback(() => {
    const video = slideRef.current?.querySelector("video");
    if (!video || video.ended) {
      turnOn();
      return;
    }
    video.muted = false;
    video.play().then(turnOn, () => {
      video.muted = true;
      void video.play().catch(() => {});
    });
  }, [slideRef, turnOn]);

  useEffect(() => {
    const slide = slideRef.current;
    if (!onTitle || sound || tried.current || !slide || typeof IntersectionObserver === "undefined")
      return;
    // On the site the game loads behind a loading bar: wait until the player can see it.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        tried.current = true;
        if (!chosen.current) unmute();
      },
      { threshold: 0.3 },
    );
    observer.observe(slide);
    return () => observer.disconnect();
  }, [slideRef, onTitle, sound, unmute]);

  useEffect(() => {
    if (!onTitle || sound) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (!volumeKeys.has(event.key)) {
        if (
          chosen.current ||
          silentKeys.has(event.key) ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey
        )
          return;
        // Enter or Space on the sound button already toggles it.
        if (event.target instanceof Element && event.target.closest("[data-action='sound']"))
          return;
      }
      unmute();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onTitle, sound, unmute]);

  return useCallback(() => {
    chosen.current = true;
  }, []);
}
