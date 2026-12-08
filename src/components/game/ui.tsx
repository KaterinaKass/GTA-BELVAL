import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const actionVariants = cva(
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-[0.25rem] px-6 py-3 font-display text-xl font-black uppercase tracking-wider transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 [&>svg.lucide-arrow-right]:size-[1em] [&>svg.lucide-arrow-right]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-action text-action-foreground shadow-action enabled:hover:bg-paper enabled:hover:text-paper-foreground",
        ghost: "border-2 border-border bg-scrim/85 text-secondary-foreground hover:border-primary",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export function ActionButton({
  className,
  variant,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof actionVariants>) {
  return <button type="button" className={cn(actionVariants({ variant }), className)} {...props} />;
}

/** A short, user-triggered count-up; never loops or changes the final metric. */
export function CountUp({ from, to, active }: { from: number; to: number; active: boolean }) {
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (!active) {
      setValue(from);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1600);
      setValue(Math.round(from + (to - from) * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to, active]);
  return <span className="tabular-nums" aria-label={to.toLocaleString("en-US")}>{value.toLocaleString("en-US")}</span>;
}

export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("hud-label text-primary", className)}>{children}</p>;
}

export function Title({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1
      className={cn(
        "text-poster font-display text-6xl leading-[0.9] font-black uppercase text-balance sm:text-8xl",
        className,
      )}
    >
      {children}
    </h1>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-sm glass-panel border-2 border-border border-l-4 border-l-primary p-5 text-card-foreground shadow-panel backdrop-blur-md sm:p-8",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Full-screen photographic backdrop with a slow camera drift and a readable scrim. */
export function Backdrop({
  src,
  priority = false,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
  focus = "center",
  tone = "bottom",
  intro = true,
  drift = true,
  video,
  videoLoop = true,
  videoMuted = true,
  videoRef,
  soften = false,
  softenLeft = false,
  videoAtRest = false,
  onVideoEnded,
}: {
  src: string;
  /** Optional clip shown instead of the still; `src` stays as its poster. */
  video?: string;
  /** Disable looping for an intro that should rest on its final frame. */
  videoLoop?: boolean;
  videoMuted?: boolean;
  videoRef?: Ref<HTMLVideoElement>;
  soften?: boolean;
  softenLeft?: boolean;
  videoAtRest?: boolean;
  onVideoEnded?: () => void;
  priority?: boolean;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  intro?: boolean;
  drift?: boolean;
  focus?: "center" | "top" | "right" | "right-soft" | "approach";
  tone?: "bottom" | "full" | "left" | "soft" | "dim" | "portrait";
}) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-scrim" aria-hidden="true">
      <div
        key={src}
        className={cn(
          "size-full transition-transform duration-[1400ms] ease-out",
          intro && "backdrop-in",
        )}
        style={{ transform: `translate(${offsetX}%, ${offsetY}%) scale(${scale})`, transformOrigin: focus === "right" ? "right center" : "center" }}
      >
        {video ? (
          <video
            ref={videoRef}
            src={video}
            poster={src}
            autoPlay
            loop={videoLoop}
            muted={videoMuted}
            playsInline
            preload="auto"
            onEnded={onVideoEnded}
            className={cn(
              "size-full object-cover",
              "intro-film",
              videoAtRest && "intro-film-rest",
              focus === "top" && "object-top",
              focus === "right" && "object-right",
              focus === "right-soft" && "object-[80%_50%]",
              focus === "approach" && "object-[32%_50%]",
            )}
          />
        ) : (
          <img
            src={src}
            alt=""
            width={1920}
            height={1080}
            fetchPriority={priority ? "high" : "auto"}
            className={cn(
              "size-full object-cover",
              drift && "camera-drift",
              soften && "scene-soft-focus scale-105",
              focus === "top" && "object-top",
              focus === "right" && "object-right",
              focus === "right-soft" && "object-[80%_50%]",
              focus === "approach" && "object-[32%_50%]",
            )}
          />
        )}
      </div>
      {tone !== "portrait" && <div className="bg-site-tint absolute inset-0" />}
      <div
        className={cn(
          "absolute inset-0",
          tone === "bottom" && "bg-linear-to-t from-scrim/90 via-scrim/20 to-transparent",
          tone === "full" && "bg-scrim/50",
          // Dark and blurred: the picture only sets a mood, the content on top gets the attention.
          tone === "dim" && "bg-scrim/75 backdrop-blur-lg",
          tone === "soft" && "bg-linear-to-t from-scrim/60 via-transparent to-transparent",
          tone === "left" && "bg-linear-to-r from-scrim/90 via-scrim/60 to-scrim/10",
          tone === "portrait" && "bg-linear-to-r from-scrim/85 via-scrim/20 via-40% to-transparent to-65%",
        )}
      />
      {softenLeft && <div className="portrait-text-focus absolute inset-0" />}
      {/* Darkens the top of the picture so the logo and the five steps read directly on it. */}
      <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-scrim/65 via-scrim/25 to-transparent" />
    </div>
  );
}

/** Matches the desktop slide mode of `slide-frame` in styles.css. */
const SLIDE_QUERY = "(min-width: 60rem) and (min-aspect-ratio: 5/4)";

/**
 * Lays a scene out on the slide. On desktop the whole scene is scaled down, when needed, so it
 * always fits the slide with no scrolling; on phones it keeps its size and scrolls.
 */
export function Scene({
  children,
  className,
  align = "end",
}: {
  children: ReactNode;
  className?: string;
  align?: "end" | "center";
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const fit = fitRef.current;
    const content = contentRef.current;
    if (!outer || !fit || !content) return;
    const media = window.matchMedia(SLIDE_QUERY);

    const apply = () => {
      if (!media.matches) {
        fit.style.cssText = "";
        content.style.minHeight = "";
        outer.dataset["fit"] = "1";
        return;
      }
      const styles = getComputedStyle(outer);
      const room =
        outer.clientHeight - parseFloat(styles.paddingTop) - parseFloat(styles.paddingBottom);
      let z = 1;
      for (let i = 0; i < 6; i++) {
        fit.style.width = `${100 / z}%`;
        content.style.minHeight = "0px";
        const h = content.offsetHeight;
        if (h * z <= room + 1) break;
        z = Math.max(0.5, Math.min(z * 0.97, room / h));
      }
      fit.style.transform = z < 1 ? `scale(${z})` : "";
      fit.style.transformOrigin = "top left";
      fit.style.height = `${room}px`;
      content.style.minHeight = `${room / z}px`;
      outer.dataset["fit"] = z.toFixed(2);
    };

    let frame: number | null = null;
    let active = true;
    const schedule = () => {
      if (!active || frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        apply();
      });
    };

    apply();
    const observer = new ResizeObserver(schedule);
    observer.observe(outer);
    observer.observe(content);
    for (const child of content.children) observer.observe(child);
    const mutations = new MutationObserver(schedule);
    mutations.observe(content, { childList: true, subtree: true, characterData: true });
    media.addEventListener("change", schedule);
    void document.fonts?.ready.then(schedule);
    return () => {
      active = false;
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      mutations.disconnect();
      media.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div
      ref={outerRef}
      data-scene
      className="slide-scene h-full overflow-x-hidden overflow-y-auto pt-24 lg:pt-16"
    >
      <div ref={fitRef}>
        <div
          ref={contentRef}
          className={cn(
            "scene-in mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pt-4 pb-8 sm:px-12",
            align === "end" ? "justify-end" : "justify-center",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function Avatar({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={96}
      height={96}
      loading="lazy"
      className={cn(
        "size-16 shrink-0 rounded-full border-2 border-primary object-cover object-top",
        className,
      )}
    />
  );
}

export function DialogueBox({
  speaker,
  role,
  avatar,
  children,
  footer,
}: {
  speaker: string;
  role?: string;
  avatar?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Panel className="w-full">
      <div className="flex items-center gap-3">
        {avatar ? <Avatar src={avatar} alt="" /> : null}
        <div className="min-w-0">
          <p className="text-poster font-display text-3xl leading-none font-black uppercase text-primary">
            {speaker}
          </p>
          {role ? <p className="hud-label mt-1 text-muted-foreground">{role}</p> : null}
        </div>
      </div>
      <div className="type-in mt-4 text-xl leading-normal sm:text-2xl" aria-live="polite">
        {children}
      </div>
      {footer ? <div className="mt-4">{footer}</div> : null}
    </Panel>
  );
}
