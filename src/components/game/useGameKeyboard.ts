import { useEffect, useRef, type RefObject } from "react";

/** Navigate actual controls, never bypass a scene's disabled actions or click handlers. */
export function useGameKeyboard(slideRef: RefObject<HTMLDivElement | null>, step: string) {
  const keyboardMode = useRef(false);

  useEffect(() => {
    const slide = slideRef.current;
    if (!slide) return;
    slide.dataset["keyboardReady"] = "true";
    const controls = () => Array.from(slide.querySelectorAll<HTMLElement>(
      'button, a[href], input, select, textarea, [tabindex="0"]',
    )).filter((element) =>
      !element.matches(':disabled, [aria-disabled="true"], [data-action="close-presentation"]') &&
      !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility !== "hidden",
    );
    const markKeyboard = () => {
      keyboardMode.current = true;
      slide.dataset["keyboard"] = "true";
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      const target = event.target;
      if (target instanceof HTMLElement && target !== document.body && !slide.contains(target)) return;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === "Tab") {
        markKeyboard();
        return;
      }
      const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
      const backward = event.key === "ArrowLeft" || event.key === "ArrowUp";
      if (!forward && !backward && event.key !== "Enter") return;
      markKeyboard();
      const available = controls();
      const index = available.findIndex((element) => element === document.activeElement);
      if (event.key === "Enter") {
        // Focused buttons/links retain native Enter activation (and browser user gestures).
        if (index >= 0) return;
        event.preventDefault();
        if (!event.repeat) {
          const first = available[0];
          first?.focus();
          first?.click();
        }
        return;
      }
      event.preventDefault();
      if (!available.length) return;
      if (event.key === "ArrowDown" && target instanceof HTMLElement && target.hasAttribute("data-player-card")) {
        const action = available.find((control) => control.matches("button") && control.closest("main") && !control.hasAttribute("data-player-card"));
        if (action) { action.focus(); return; }
      }
      const next = index < 0 ? (forward ? 0 : available.length - 1)
        : (index + (forward ? 1 : -1) + available.length) % available.length;
      const nextControl = available[next];
      nextControl?.focus();
      if (nextControl?.hasAttribute("data-player-card")) nextControl.click();
    };
    const onPointerDown = () => {
      keyboardMode.current = false;
      delete slide.dataset["keyboard"];
    };
    document.addEventListener("keydown", onKeyDown);
    slide.addEventListener("pointerdown", onPointerDown);
    return () => {
      delete slide.dataset["keyboardReady"];
      document.removeEventListener("keydown", onKeyDown);
      slide.removeEventListener("pointerdown", onPointerDown);
    };
  }, [slideRef]);

  useEffect(() => {
    if (!keyboardMode.current) return;
    // Automatic interludes have no action; the following scene receives focus instead.
    const first = slideRef.current?.querySelector<HTMLElement>(
      'main button:not(:disabled), main a[href]',
    );
    first?.focus({ preventScroll: true });
  }, [slideRef, step]);
}