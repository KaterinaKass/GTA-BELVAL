import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const actionVariants = cva(
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3 font-display text-lg font-black uppercase tracking-wider transition-all focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
  {
    variants: {
      variant: {
        primary: "bg-linear-to-r from-brand-pink to-brand-orange text-primary-foreground shadow-glow hover:brightness-110 active:scale-[0.98]",
        ghost: "border border-border bg-secondary text-secondary-foreground backdrop-blur-md hover:border-primary",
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

export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("hud-label text-primary", className)}>{children}</p>;
}

export function Title({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1
      className={cn(
        "text-poster font-display text-5xl leading-[0.9] font-black uppercase text-balance sm:text-7xl",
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
        "rounded-lg glass-panel border border-border p-4 text-card-foreground shadow-panel backdrop-blur-xl sm:p-6",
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
  focus = "center",
  tone = "bottom",
}: {
  src: string;
  priority?: boolean;
  scale?: number;
  focus?: "center" | "top" | "right";
  tone?: "bottom" | "full" | "left";
}) {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-scrim" aria-hidden="true">
      <div
        key={src}
        className="backdrop-in size-full transition-transform duration-[1400ms] ease-out"
        style={{ transform: `scale(${scale})` }}
      >
        <img
          src={src}
          alt=""
          width={1920}
          height={1080}
          fetchPriority={priority ? "high" : "auto"}
          className={cn(
            "camera-drift size-full object-cover",
            focus === "top" && "object-top",
            focus === "right" && "object-right",
          )}
        />
      </div>
      <div className="bg-site-tint absolute inset-0" />
      <div
        className={cn(
          "absolute inset-0",
          tone === "bottom" && "bg-linear-to-t from-scrim via-scrim/45 to-scrim/35",
          tone === "full" && "bg-scrim/75",
          tone === "left" && "bg-linear-to-r from-scrim via-scrim/70 to-scrim/20",
        )}
      />
    </div>
  );
}

export function Scene({
  children,
  className,
  align = "end",
}: {
  children: ReactNode;
  className?: string;
  align?: "end" | "center";
}) {
  return (
    <div className="h-full overflow-y-auto">
      <div
        className={cn(
          "scene-in mx-auto flex min-h-full w-full max-w-6xl flex-col px-4 pt-4 pb-10 sm:px-8",
          align === "end" ? "justify-end" : "justify-center",
          className,
        )}
      >
        {children}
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
      className={cn("size-12 shrink-0 rounded-full border-2 border-primary object-cover object-top", className)}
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
          <p className="font-display text-2xl leading-none font-black uppercase text-primary">{speaker}</p>
          {role ? <p className="hud-label mt-1 text-muted-foreground">{role}</p> : null}
        </div>
      </div>
      <div className="type-in mt-3 text-lg leading-snug sm:text-xl" aria-live="polite">
        {children}
      </div>
      {footer ? <div className="mt-4">{footer}</div> : null}
    </Panel>
  );
}
