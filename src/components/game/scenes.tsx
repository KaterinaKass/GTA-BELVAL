import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { bookCall, gameShareUrl } from "@/lib/game/embed";
import { ArrowRight, Check, DoorOpen, RotateCcw, Search, Share2 } from "lucide-react";
import { asset } from "@/lib/game/assets";
import {
  cityProblems,
  crew,
  crewTasks,
  howItWorks,
  manager,
  scenarios,
  selectPortraitOffsetY,
  selectPortraitZoom,
  statLevel,
  type CharacterId,
  type CrewId,
  type Scenario,
} from "@/lib/game/scenarios";
import { playCrewCue, playCue, playResultsCue, preloadPenSound } from "@/lib/game/sound";
import { cn } from "@/lib/utils";
import { ActionButton, Backdrop, CountUp, DialogueBox, Kicker, Panel, Scene, Title } from "./ui";

type SceneProps = { scenario: Scenario; onNext: () => void };

/** "Step 2 of 5 · Plan": tells the player where they are in the five steps. */
function StageKicker({ n, note }: { n: number; note?: string }) {
  const stage = howItWorks[n - 1];
  return (
    <Kicker>
      Step {n} of 5 · {stage?.name}
      {note ? ` · ${note}` : ""}
    </Kicker>
  );
}

export function TitleScene({ onStart, soundOn = false }: { onStart: () => void; soundOn?: boolean }) {
  const [shareStatus, setShareStatus] = useState<"shared" | "copied" | null>(null);
  const introVideo = useRef<HTMLVideoElement>(null);
  const [introBlocked, setIntroBlocked] = useState(false);
  const [introAtRest, setIntroAtRest] = useState(false);

  const replayIntro = () => {
    const video = introVideo.current;
    if (!video) return;
    video.muted = !soundOn;
    video.defaultMuted = !soundOn;
    video.playsInline = true;
    video.currentTime = 0;
    setIntroBlocked(false);
    setIntroAtRest(false);
    void video.play().catch(() => setIntroBlocked(true));
  };

  useEffect(() => {
    const video = introVideo.current;
    if (!video) return;
    // Restart after hydration so the flight cannot finish before the game is interactive.
    video.muted = !soundOn;
    video.defaultMuted = !soundOn;
    video.playsInline = true;
    video.currentTime = 0;
    void video.play().catch(() => setIntroBlocked(true));
  }, []);

  const copyPresentationLink = async () => {
    try {
      await navigator.clipboard.writeText(gameShareUrl());
    } catch {
      const field = document.createElement("textarea");
      field.value = gameShareUrl();
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setShareStatus("copied");
  };

  const sharePresentation = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Belval Digital — Interactive Presentation",
          text: "Step into Belval Digital and play through your own digital growth story.",
          url: gameShareUrl(),
        });
        setShareStatus("shared");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copyPresentationLink();
  };

  return (
    <>
      <Backdrop
        videoRef={introVideo}
        src={asset("title-video-poster")}
        video={asset("title-belval-drone")}
        videoMuted={!soundOn}
        videoLoop={false}
        videoAtRest={introAtRest}
        onVideoEnded={() => setIntroAtRest(true)}
        intro={false}
        priority
      />
      <Scene>
        <Kicker className="self-start rounded-sm bg-scrim/85 px-2.5 py-1 text-xs text-foreground">
          Belval Hustle · Small business edition
        </Kicker>
        <Title className="mt-3 text-7xl sm:text-9xl">
          Belval <span className="text-brand-gradient">Digital</span>
        </Title>
        <p className="mt-4 max-w-xl text-legible text-xl text-foreground">
          Your business online. A digital agency in Belval, Luxembourg.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <ActionButton onClick={onStart}>
            Press start <ArrowRight className="size-5" />
          </ActionButton>
          <ActionButton variant="ghost" onClick={sharePresentation}>
            Share the game <Share2 className="size-5" />
          </ActionButton>
          <span className="hud-label text-muted-foreground" aria-live="polite">
            {shareStatus === "shared" ? "Game shared" : shareStatus === "copied" ? "Link copied" : "Five steps · three minutes"}
          </span>
        </div>
        <button
          type="button"
          onClick={replayIntro}
          className="mt-4 inline-flex self-start items-center gap-2 text-sm text-foreground cursor-pointer transition-colors hover:text-primary"
        >
          <RotateCcw className="size-4" /> Replay intro
        </button>
        {introBlocked && (
          <p role="status" className="mt-2 text-sm text-foreground">
            Press Replay intro to start the flight.
          </p>
        )}
      </Scene>
    </>
  );
}

export function ProblemScene({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Backdrop src={asset("belval-dusk")} soften drift={false} scale={1.1} offsetY={4} tone="portrait" />
      <Scene align="center" className="pb-12">
        <Kicker>The problem</Kicker>
        <Title className="mt-2">
          The city has <span className="text-accent">a problem</span>
        </Title>
        <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {cityProblems.map((p) => (
            <li key={p.tag}>
              <Panel className="h-full sm:p-5">
                <p className="hud-label text-primary">{p.tag}</p>
                <p className="mt-1 font-display text-5xl leading-none font-black">{p.value}</p>
                <p className="mt-1 text-base text-foreground/90">{p.text}</p>
                <p className="hud-label mt-1 text-muted-foreground">{p.source}</p>
              </Panel>
            </li>
          ))}
        </ul>
        <ActionButton className="mt-6 min-h-16 self-start px-8 py-4 text-2xl" onClick={onNext}>
          Choose who you play <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

export function SelectScene({
  selected,
  onSelect,
  onNext,
}: {
  selected: CharacterId | null;
  onSelect: (id: CharacterId) => void;
  onNext: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const confirmTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (confirmTimer.current !== null) window.clearTimeout(confirmTimer.current);
  }, []);
  return (
    <>
      <Backdrop src={asset("title-belval")} tone="full" drift={false} intro={false} />
      <Scene>
        <Kicker>You are the client</Kicker>
        <Title className="mt-2">Choose who you play</Title>
        {/* One subtitle, one size. */}
        <p className="mt-2 max-w-4xl text-legible text-lg text-foreground">
          Pick a business owner. You go through Belval Digital as them, in five steps:{" "}
          {howItWorks.map((h) => h.name).join(", ")}.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {scenarios.map((s) => {
            const active = selected === s.id;
            return (
              <button
                key={s.id}
                type="button"
                data-player-card
                onClick={() => onSelect(s.id)}
                disabled={confirmed}
                aria-pressed={active}
                className={cn(
                  "group relative aspect-[2/3] cursor-pointer lg:aspect-[4/5] overflow-hidden rounded-lg border-2 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                  active ? confirmed ? "border-success player-confirm-glow" : "border-primary shadow-glow" : "border-border",
                  selected && !active && "opacity-85",
                )}
              >
                {/* A soft full-bleed copy fills the sides when Nadia's portrait is zoomed out. */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 scale-110 bg-cover bg-top blur-md"
                  style={{ backgroundImage: `url(${s.images.portrait})` }}
                />
                <div
                  role="img"
                  aria-label={`${s.name}, ${s.type.toLowerCase()}`}
                  className="select-portrait relative size-full bg-scrim"
                  style={
                    {
                      backgroundImage: `url(${s.images.portrait})`,
                      "--select-zoom": selectPortraitZoom[s.id],
                      "--select-y": selectPortraitOffsetY[s.id],
                    } as CSSProperties
                  }
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-scrim to-transparent p-3 pt-12">
                  <span className={cn("hud-label block transition-colors", active && confirmed ? "text-success" : "text-primary")}>{s.type}</span>
                  <span className="block font-display text-2xl leading-none font-black uppercase">{s.name}</span>
                </span>
                {active ? (
                  <span className={cn("hud-label absolute top-2 left-2 rounded-sm px-2 py-1 text-primary-foreground transition-colors", confirmed ? "bg-success player-badge-glow" : "bg-primary")}>
                    Player 1
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        {/* Start, with a nudge for everyone whose trade is not in the lineup. */}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <ActionButton className="shrink-0" disabled={!selected || confirmed} onClick={() => {
          if (!selected || confirmed) return;
          setConfirmed(true);
          confirmTimer.current = window.setTimeout(onNext, 500);
        }}>
          Start <ArrowRight className="size-5" />
        </ActionButton>
          <p className="max-w-xl text-legible text-lg text-foreground">
            Bakery? Plumber? Yoga studio? We work with every small business, our cast is just on a budget.
          </p>
        </div>
      </Scene>
    </>
  );
}

export function ProfileScene({ scenario: s, onNext }: SceneProps) {
  useEffect(() => {
    const preload = new Image();
    preload.src = s.images.approach;
    // Fetch the walk clip ahead of time so it plays from its first frame.
    const clip = document.createElement("video");
    clip.muted = true;
    clip.preload = "auto";
    clip.src = s.images.approachWalk;
  }, [s.images.approach, s.images.approachWalk]);

  return (
    <>
      <Backdrop src={s.images.problem} tone="portrait" />
      <Scene>
        <Panel className="max-w-xl">
          <Kicker>You play as</Kicker>
          <h1 className="mt-1 font-display text-5xl leading-none font-black uppercase">{s.name}</h1>
          <p className="mt-1 text-muted-foreground">{s.role}</p>
          <dl className="mt-4 space-y-2">
            {s.stats.map((st, i) => (
              <div key={st.label} className="grid grid-cols-[7rem_minmax(0,1fr)_3rem] items-center gap-3">
                <dt className={cn("hud-label", st.value === "Max" ? "text-success" : st.value === "Low" || st.value === "None" ? "text-destructive" : "text-foreground")}>{st.label}</dt>
                <div className="h-3 overflow-hidden rounded-full border border-foreground/35 bg-foreground/20">
                  <div className={cn("profile-bar h-full", st.value === "Max" ? "bg-success" : st.value === "Low" || st.value === "None" ? "bg-destructive" : "bg-foreground")} style={{ width: `${statLevel[st.value] ?? 50}%`, animationDelay: `${i * 120}ms` }} />
                </div>
                <dd className={cn("profile-value text-right text-lg font-black", st.value === "Max" ? "text-success" : st.value === "Low" || st.value === "None" ? "text-destructive" : "text-foreground")} style={{ animationDelay: `${i * 120}ms` }}>{st.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="hud-label text-muted-foreground">Budget</p>
              <p className="budget-glint inline-block font-display text-2xl font-black text-primary">{s.budget}</p>
            </div>
            <div>
              <p className="hud-label text-muted-foreground">{s.extra.label}</p>
              <p className="font-display text-2xl font-black">{s.extra.value}</p>
            </div>
          </div>
          <p className="hud-label mt-4 text-accent">What is not working today</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-base">
            {s.problems.map((p) => (
              <li key={p.short}>{p.full}</li>
            ))}
          </ul>
          <p className="mt-4 border-l-2 border-primary pl-3 text-xl italic">“{s.quote}”</p>
        </Panel>
        <ActionButton className="mt-5 self-start" onClick={onNext}>
          Go to Belval Digital <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

export const APPROACH_DURATION_MS = 2000;

/** A short non-interactive third-person walk before the arrival slide. */
export function ApproachScene({ scenario: s, onNext }: SceneProps) {
  useEffect(() => {
    const timer = window.setTimeout(onNext, APPROACH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [onNext]);

  return (
    <>
      {/* The still is the clip's first frame, so the walk starts without a jump. */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-scrim" aria-hidden="true">
        <video
          src={s.images.approachWalk}
          poster={s.images.approach}
          autoPlay
          muted
          playsInline
          preload="auto"
          className="size-full object-cover object-[32%_50%]"
        />
        <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-scrim/65 via-scrim/25 to-transparent" />
      </div>
      <p className="sr-only">{s.firstName} walks toward Belval Digital.</p>
    </>
  );
}

export function StreetScene({ scenario: s, onNext }: SceneProps) {
  return (
    <>
      <Backdrop src={asset("technoport")} />
      <Scene>
        <button
          type="button"
          onClick={onNext}
          className="pulse-ring mx-auto mb-10 flex cursor-pointer items-center gap-2 rounded-full bg-primary px-6 py-4 font-display text-xl font-black uppercase text-primary-foreground transition-colors hover:bg-paper hover:text-paper-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
        >
          <DoorOpen className="size-6" /> Enter Belval Digital
        </button>
        {/* The photo takes its height from the dialogue box, so the two always line up. */}
        <div className="flex items-stretch gap-3">
          <div className="relative w-24 shrink-0 overflow-hidden rounded-lg border-2 border-primary shadow-panel sm:w-40">
            <img
              src={s.images.arrival}
              alt={s.name}
              width={640}
              height={640}
              className="absolute inset-0 size-full object-cover object-top"
            />
          </div>
          <DialogueBox speaker={s.firstName} role="Arrived · Technoport, Belval">
            “{s.quote}” Belval Digital is behind this door. First step: a call with the manager.
          </DialogueBox>
        </div>
      </Scene>
    </>
  );
}

export function CrewScene({ scenario: s, onNext, soundOn = true }: SceneProps & { soundOn?: boolean }) {
  const [met, setMet] = useState<CrewId[]>([]);
  const [active, setActive] = useState<CrewId | null>(null);
  const [hovered, setHovered] = useState<CrewId | null>(null);
  const crewSounds = useRef(new Map<CrewId, () => void>());
  useEffect(() => {
    const sounds = crewSounds.current;
    return () => {
      for (const stop of sounds.values()) stop();
      sounds.clear();
    };
  }, []);
  return (
    <>
      <Backdrop src={asset("office-interior")} />
      <Scene>
        <StageKicker n={3} note="Contract signed" />
        <Title className="mt-2">Your team gets to work</Title>
        <p className="text-legible mt-2 text-foreground">
          Four people. {manager.name} is your one contact. Tick each person to see what they do for you.
        </p>
        <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4">
          {crew.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                playCue("crew");
                // Tapping a ticked person unticks them; ticking again replays their clip once.
                const ticked = met.includes(c.id);
                crewSounds.current.get(c.id)?.();
                crewSounds.current.delete(c.id);
                if (!ticked) crewSounds.current.set(c.id, playCrewCue(c.id));
                setActive(ticked ? (active === c.id ? null : active) : c.id);
                if (ticked) setHovered(null);
                setMet((m) => (ticked ? m.filter((id) => id !== c.id) : [...m, c.id]));
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHovered(c.id);
              }}
              onPointerLeave={() => setHovered((h) => (h === c.id ? null : h))}
              aria-pressed={met.includes(c.id)}
              className={cn(
                "relative cursor-pointer overflow-hidden rounded-lg border-2 text-left transition-[border-color,box-shadow] duration-300 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                active === c.id ? "border-primary shadow-glow" : "border-border",
              )}
            >
              <img src={c.photo} alt={`${c.name}, ${c.role.toLowerCase()}`} width={1032} height={1200} className="aspect-[4/5] w-full object-cover object-top lg:aspect-[6/5]" />
              {c.motion && (met.includes(c.id) || hovered === c.id) ? (
                // Mounted while hovered (silent) or ticked: plays once and rests on its last frame.
                // The key restarts the clip on a tick, so Ekaterina's voice starts from the beginning.
                <video
                  key={met.includes(c.id) ? "ticked" : "hover"}
                  src={c.motion}
                  poster={c.photo}
                  autoPlay
                  muted={c.id !== "ekaterina" || !soundOn || !met.includes(c.id)}
                  playsInline
                  preload="auto"
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 aspect-[4/5] w-full object-cover object-top lg:aspect-[6/5]"
                />
              ) : null}
              <span className="relative block bg-scrim/90 p-2">
                <span className="block truncate font-display text-xl leading-none font-black uppercase">{c.name}</span>
                <span className="hud-label block truncate text-primary">{c.role}</span>
              </span>
              <span
                className={cn(
                  "absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-success text-primary-foreground transition-[opacity,scale] duration-300 ease-out",
                  met.includes(c.id) ? "scale-100 opacity-100" : "scale-50 opacity-0",
                )}
              >
                <Check className="size-4" />
              </span>
            </button>
          ))}
        </div>
        {/* Every member's box sits in the same cell, so the slide keeps one size and only fades. */}
        <div className="mt-4 grid">
          {crew.map((c) => {
            const shown = c.id === active;
            const tasks = crewTasks(s, c);
            return (
              <div
                key={c.id}
                aria-hidden={!shown}
                className={cn(
                  "col-start-1 row-start-1 transition-opacity duration-500 ease-out",
                  shown ? "opacity-100" : "pointer-events-none opacity-0",
                )}
              >
                <DialogueBox speaker={c.name} role={c.role}>
                  {c.about}
                  {tasks.length > 0 ? (
                    <span className="mt-2 block text-lg text-primary">For you: {tasks.join(" · ")}.</span>
                  ) : null}
                </DialogueBox>
              </div>
            );
          })}
        </div>
        <ActionButton className="mt-5 self-start" disabled={met.length < crew.length} onClick={onNext}>
          One week later <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

export function TalkScene({ scenario: s, onNext }: SceneProps) {
  // One screen: tick each problem, the manager's answer appears right under it.
  const [told, setTold] = useState<number[]>([]);
  const allTold = told.length >= s.problems.length;
  return (
    <>
      {/* Video moved right so Anabelle sits clear of the text card. */}
      <Backdrop src={manager.photo} video={manager.motion} scale={1.25} offsetX={12} tone="soft" intro={false} />
      <Scene>
        {/* Left: what she says. Right stays free, so the player sees her across the desk. */}
        <div>
          <StageKicker n={1} />
          <p className="text-poster mt-1 font-display text-4xl leading-none font-black uppercase">
            {howItWorks[0]?.text}
          </p>
          <Panel className="mt-4 sm:p-6 lg:max-w-[48%]">
            <p className="font-display text-2xl leading-none font-black uppercase text-primary">
              {manager.name} <span className="hud-label ml-2 text-muted-foreground">{manager.role}</span>
            </p>
            <p className="mt-3 text-xl leading-normal">
              {allTold
                ? `We have a ready package for that, ${s.firstName}. It fits your budget of ${s.budget}.`
                : `Welcome, ${s.firstName}. I am your one contact here. What is not working today? Tick each one.`}
            </p>
          </Panel>
        </div>
        <div className="talk-actions mt-auto flex flex-col">
        <ul className="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {s.problems.map((p, i) => {
            const done = told.includes(i);
            return (
              <li key={p.short}>
                <button
                  type="button"
                  aria-pressed={done}
                  onClick={() => {
                    if (done) return;
                    playCue("need");
                    setTold((t) => [...t, i]);
                  }}
                  className={cn(
                    "glass-panel flex h-full w-full cursor-pointer flex-col gap-3 rounded-md border-2 p-4 text-left transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                    done ? "border-success" : "border-border hover:border-primary",
                  )}
                >
                  <span className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex size-7 items-center justify-center rounded-sm border-2 transition-colors duration-300",
                        done ? "border-success bg-success text-primary-foreground" : "border-foreground/60",
                      )}
                    >
                      {done ? <Check className="size-5" /> : null}
                    </span>
                    <span className="min-w-0 text-lg leading-snug font-bold">{p.short}</span>
                  </span>
                  {/* The answer always keeps its space, so ticking never moves the slide. */}
                  <span
                    aria-hidden={!done}
                    className={cn(
                      "block text-base leading-normal text-foreground/85 transition-opacity duration-500",
                      done ? "opacity-100" : "opacity-0",
                    )}
                  >
                    {p.reply}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <ActionButton className="mt-5 min-h-16 self-start px-8 py-4 text-2xl" disabled={!allTold} onClick={onNext}>
          See your plan <ArrowRight className="size-5" />
        </ActionButton>
        </div>
      </Scene>
    </>
  );
}

export function ProposalScene({ scenario: s, onNext }: SceneProps) {
  useEffect(() => { void preloadPenSound(); }, []);
  return (
    <>
      <Backdrop src={asset("belval-lamp")} tone="dim" />
      <Scene className="justify-start">
        <Kicker>Step 2 of 5 · Your plan, {s.firstName}</Kicker>
        <h1 className="text-poster mt-1 font-display text-4xl leading-none font-black uppercase sm:text-6xl">
          {s.packageName} <span className="text-brand-gradient">+ {s.packageAddOn}</span>
        </h1>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {s.services.map((sv) => (
            <li
              key={sv.title}
              className="glass-panel grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-lg border border-border p-3 backdrop-blur-md"
            >
              {/* The whole square picture, uncropped, beside its caption. */}
              <img
                src={sv.image}
                alt=""
                width={496}
                height={498}
                className="size-32 rounded-md object-cover sm:size-48"
              />
              <div className="min-w-0">
                <p className="text-lg leading-tight font-bold sm:text-xl">{sv.title}</p>
                <p className="hud-label mt-2 text-muted-foreground">by {sv.by}</p>
              </div>
            </li>
          ))}
        </ul>
        {/* Button first, in the same left corner as on every other slide; the price follows it. */}
        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
          <ActionButton className="grid min-h-20 max-w-full shrink-0 grid-cols-[1em_auto_1em] gap-4 px-8 py-5 text-3xl" onClick={onNext}>
            <span aria-hidden="true" />
            <span>Review the contract</span>
            <ArrowRight className="size-5" />
          </ActionButton>
          <div className="order-first w-full sm:order-none sm:w-auto">
            <p className="text-poster font-display text-3xl leading-none font-black text-primary sm:text-4xl">
              Price: fits your budget of {s.budget}
            </p>
            <p className="mt-2 text-legible text-lg text-foreground">
              Website live in about one week · One contact: {manager.name}
            </p>
          </div>
        </div>
      </Scene>
    </>
  );
}

export function ContractScene({ scenario: s, onNext }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => { void preloadPenSound(); }, []);
  const drawing = useRef(false);
  const [signed, setSigned] = useState(false);

  const context = () => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return null;
    c.strokeStyle = c.fillStyle = getComputedStyle(el).color;
    c.lineWidth = 2.5;
    c.lineCap = "round";
    return { el, c };
  };
  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * e.currentTarget.width,
      y: ((e.clientY - r.top) / r.height) * e.currentTarget.height,
    };
  };
  const clear = () => {
    const k = context();
    k?.c.clearRect(0, 0, k.el.width, k.el.height);
    setSigned(false);
  };
  const autoSign = () => {
    const k = context();
    if (!k) return;
    k.c.clearRect(0, 0, k.el.width, k.el.height);
    k.c.font = "italic 44px 'Snell Roundhand', 'Brush Script MT', cursive";
    k.c.fillText(s.name, 24, 78);
    playCue("sign");
    setSigned(true);
  };

  return (
    <>
      <Backdrop src={manager.photo} tone="full" />
      <Scene align="center">
        <div className="mx-auto w-full max-w-2xl rounded-lg bg-paper p-5 text-paper-foreground shadow-panel sm:p-8">
          <p className="hud-label">Fictional contract · part of the game</p>
          <h1 className="mt-1 font-display text-4xl leading-none font-black uppercase">Digital service agreement</h1>
          <p className="mt-3 text-base">
            Between <strong>Belval Digital</strong>, Technoport, Belval, and <strong>{s.name}</strong>, {s.role}.
          </p>
          <p className="mt-2 text-base">
            Package: <strong>{s.packageName} + {s.packageAddOn}</strong>. Budget: <strong>{s.budget}</strong>. Website live in about one week.
          </p>
          <ul className="mt-2 grid gap-x-4 text-base sm:grid-cols-2">
            {s.services.map((sv) => (
              <li key={sv.title}>✓ {sv.title}</li>
            ))}
          </ul>
          <p className="hud-label mt-4">Sign here</p>
          <canvas
            ref={canvas}
            width={600}
            height={120}
            aria-label="Signature field"
            className="mt-1 h-28 w-full touch-none rounded-md border-2 border-dashed border-paper-foreground/40 text-paper-foreground"
            onPointerDown={(e) => {
              const k = context();
              if (!k) return;
              drawing.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              const p = point(e);
              k.c.beginPath();
              k.c.moveTo(p.x, p.y);
              playCue("pen");
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const k = context();
              if (!k) return;
              const p = point(e);
              k.c.lineTo(p.x, p.y);
              k.c.stroke();
              playCue("pen");
              setSigned(true);
            }}
            onPointerUp={() => {
              drawing.current = false;
            }}
          />
          <div className="mt-3 flex flex-wrap gap-3 text-base font-bold">
            <button type="button" onClick={autoSign} className="min-h-11 cursor-pointer underline">
              Sign as {s.name}
            </button>
            <button type="button" onClick={clear} className="min-h-11 cursor-pointer underline">
              Clear
            </button>
          </div>
        </div>
        <ActionButton
          className="mt-6 self-center"
          disabled={!signed}
          onClick={() => {
            // Pen sound only while a signature is being written, not on this button.
            playCue("click");
            onNext();
          }}
        >
          Sign the contract <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

function MissionHead({ stage, note, a, b, text, compact = false }: { stage: number; note?: string; a: string; b: string; text: string; compact?: boolean }) {
  return (
    <>
      <StageKicker n={stage} {...(note ? { note } : {})} />
      <Title className={cn("mt-2", compact && "max-w-3xl sm:text-6xl")}>
        {a} <span className="text-brand-gradient">{b}</span>
      </Title>
      <p className={cn("text-legible mt-3 max-w-xl text-xl font-medium text-foreground", compact && "max-w-lg text-lg")}>{text}</p>
    </>
  );
}

function TaskList({ tasks, onAllDone }: { tasks: string[]; onAllDone: (done: boolean) => void }) {
  const [done, setDone] = useState<number[]>([]);
  useEffect(() => {
    onAllDone(done.length === tasks.length);
  }, [done, tasks.length, onAllDone]);
  return (
    <ul className="mt-5 grid max-w-xl gap-2">
      {tasks.map((t, i) => {
        const ok = done.includes(i);
        return (
          <li key={t}>
            <button
              type="button"
              aria-pressed={ok}
              onClick={() => {
                playCue("task");
                setDone((d) => (d.includes(i) ? d : [...d, i]));
              }}
              className={cn(
                "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md border px-4 py-2 text-left font-bold focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                ok ? "border-success bg-success/20" : "border-border bg-secondary hover:border-primary",
              )}
            >
              <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border-2", ok ? "border-success bg-success text-primary-foreground" : "border-foreground/50")}>
                {ok ? <Check className="size-4" /> : null}
              </span>
              {t}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function MissionWebsite({ scenario: s, onNext }: SceneProps) {
  const [done, setDone] = useState(false);
  return (
    <>
      <Backdrop src={asset("office-interior")} tone="full" />
      <Scene align="center">
        {/* Words on the left, the website picture on the right, so neither covers the other. */}
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
          <div className="flex min-w-0 flex-col">
            <MissionHead stage={3} note="One week later" a="Review your" b="website" text={s.website.text} />
            <p className="text-legible hud-label mt-5 text-foreground">Tick each part to approve it</p>
            <TaskList tasks={s.website.tasks} onAllDone={setDone} />
            <ActionButton className="mt-6 self-start" disabled={!done} onClick={onNext}>
              Go live <ArrowRight className="size-5" />
            </ActionButton>
          </div>
          <img
            src={s.images.website}
            alt={`The new website for ${s.name}`}
            width={1536}
            height={1024}
            className="order-first aspect-[3/2] w-full rounded-md border-2 border-border object-cover shadow-panel lg:order-none lg:aspect-[5/4]"
          />
        </div>
      </Scene>
    </>
  );
}

export function MissionGoogle({ scenario: s, onNext }: SceneProps) {
  // The search plays by itself: the query is typed, the button is pressed, then the results drop in.
  const [typed, setTyped] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [searched, setSearched] = useState(false);
  const query = s.search.query;
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(query.length);
      setSearched(true);
      return;
    }
    const timers: number[] = [];
    const start = 200;
    const perChar = 24;
    for (let i = 1; i <= query.length; i++) timers.push(window.setTimeout(() => setTyped(i), start + i * perChar));
    const end = start + query.length * perChar;
    timers.push(
      window.setTimeout(() => {
        setPressed(true);
        playCue("click");
      }, end + 120),
    );
    timers.push(window.setTimeout(() => setSearched(true), end + 300));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [query]);
  return (
    <>
      <Backdrop src={asset("google-search")} tone="left" scale={1.2} focus="right" drift={false} />
      <Scene>
        <MissionHead
          stage={4}
          note="Your site is live"
          compact
          a="Get found"
          b="on Google"
          text="Anastasia sets up SEO, Google Business Profile and Google Ads. Watch what your clients see when they search."
        />
        <div className="mt-5 w-full max-w-xl self-start" data-testid="google-window">
          <div className={cn("google-page grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-4 sm:gap-4 sm:p-5", searched ? "rounded-t-lg" : "rounded-lg shadow-panel")}>
            <p className="text-3xl leading-none font-medium tracking-tight" aria-label="Google">
              {["g-blue", "g-red", "g-yellow", "g-blue", "g-green", "g-red"].map((c, i) => (
                <span key={i} className={`text-${c}`} aria-hidden="true">
                  {"Google"[i]}
                </span>
              ))}
            </p>
            <div className="google-bar grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-full pl-5">
              <p className="truncate text-base" aria-label={query}>
                <span aria-hidden="true">{query.slice(0, typed)}</span>
                {!searched ? <span className="caret-blink ml-px inline-block h-[1.1em] w-px bg-g-text align-text-bottom" aria-hidden="true" /> : null}
              </p>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-11 items-center justify-center rounded-full text-g-blue transition-all duration-200",
                  pressed && !searched && "scale-90 bg-g-line",
                )}
              >
                <Search className="size-5" />
              </span>
            </div>
          </div>
          {/* Reserve results space from the first frame so slide fitting never changes the search width. */}
          <div aria-hidden={!searched} className={cn("google-page rounded-b-lg px-4 pb-4 sm:px-5 sm:pb-5", searched ? "type-in shadow-panel" : "invisible")}>
              <p className="border-b border-g-line pb-2 text-sm">
                <span className="mr-4 border-b-[3px] border-g-blue pb-2 text-g-blue">All</span>
                <span className="mr-4 text-g-muted">Maps</span>
                <span className="mr-4 text-g-muted">Images</span>
                <span className="text-g-muted">News</span>
              </p>
              <ol className="mt-3 space-y-4" data-testid="search-results">
                {s.search.results.map((r, i) => (
                  <li
                    key={r.url}
                    className={cn(i === 0 && "rounded-md border-2 border-g-green bg-g-green/10 p-3")}
                  >
                    {i === 0 ? (
                      <strong className="mb-2 inline-flex items-center gap-1 rounded-full bg-g-green px-2.5 py-1 text-sm text-g-page">
                        <Check className="size-4" /> #1 on Google · This is you
                      </strong>
                    ) : null}
                    <p className="truncate text-sm leading-tight text-g-muted">{r.url}</p>
                    <p className="mt-1 text-xl leading-snug text-g-link">{r.title}</p>
                    {r.text ? <p className="text-sm leading-snug text-g-text">{r.text}</p> : null}
                  </li>
                ))}
              </ol>
          </div>
        </div>
        <ActionButton className="mt-5 self-start" disabled={!searched} onClick={onNext}>
          Next <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

export function MissionCity({ scenario: s, onNext }: SceneProps) {
  const [done, setDone] = useState(false);
  return (
    <>
      <Backdrop src={s.images.city} tone="portrait" softenLeft={s.id === "lea" || s.id === "nadia"} focus={s.id === "marco" ? "right" : "center"} drift={s.id !== "marco"} />
      <Scene>
        <MissionHead
          stage={4}
          a="One look"
          b="everywhere"
          text="Ekaterina gives your brand one look everywhere. Denis connects a short, clear domain."
        />
        <p className="mt-4 inline-flex h-10 items-center self-start rounded-full bg-paper px-4 leading-none font-bold text-paper-foreground">
          {s.city.domain}
        </p>
        <p className="text-legible hud-label mt-4 text-foreground">Tap each part to approve it</p>
        <TaskList tasks={s.city.tasks} onAllDone={setDone} />
        <ActionButton className="mt-5 self-start" disabled={!done} onClick={onNext}>
          See the results <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

export function MissionResults({ scenario: s, onNext }: SceneProps) {
  const [launched, setLaunched] = useState(false);
  useEffect(() => {
    if (launched) return playResultsCue();
    return undefined;
  }, [launched]);
  const compact = s.id === "sophie" || s.id === "nadia";
  return (
    <>
      <Backdrop src={s.images.results} tone="portrait" drift={s.id !== "nadia"} />
      <Scene>
        <MissionHead stage={5} a="Fill" b={s.results.titleEnd} text={howItWorks[4]?.text ?? ""} compact={compact} />
        <div className={cn("mt-5 grid max-w-2xl gap-3 sm:grid-cols-2", compact && "mt-4 max-w-xl")}>
          {s.results.metrics.map((m) => (
            <Panel key={m.label} className={cn(compact && "p-4 sm:p-4")}>
              <p className="hud-label whitespace-nowrap text-foreground">{m.label}</p>
              {/* Fixed first column, shared baseline: the numbers line up across both panels. */}
              <div className={cn("mt-3 grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-3", compact && "mt-2 grid-cols-[3.5rem_minmax(0,1fr)]")}>
                <p className={cn("font-display text-3xl leading-none font-black text-muted-foreground", compact && "text-2xl")}>
                  {m.before.toLocaleString("en-US")}
                </p>
                <p
                  className={cn(
                    "font-display text-6xl leading-none font-black text-success",
                    compact && "text-5xl",
                    launched ? "type-in" : "invisible",
                  )}
                >
                  <CountUp from={m.before} to={m.after} active={launched} />
                </p>
              </div>
            </Panel>
          ))}
        </div>
        <p className={cn("text-legible mt-3 text-base text-foreground", compact && "max-w-xl text-sm")}>Grey: before. Green: example goal after six months, not a guaranteed result.</p>
        {launched ? (
          <ActionButton className="mt-5 self-start" onClick={onNext}>
            See what you got <ArrowRight className="size-5" />
          </ActionButton>
        ) : (
          <ActionButton
            className="mt-5 self-start"
            onClick={() => {
              setLaunched(true);
            }}
          >
            Six months later
          </ActionButton>
        )}
      </Scene>
    </>
  );
}

export function CompleteScene({ scenario: s, onReplay }: { scenario: Scenario; onReplay: () => void }) {
  return (
    <>
      <Backdrop src={s.images.complete} focus={s.id === "sophie" ? "center" : "right"} tone="portrait" scale={s.id === "sophie" ? 1.5 : 1} offsetX={s.id === "sophie" ? -6 : s.id === "nadia" ? 2 : 0} offsetY={s.id === "sophie" ? -12 : s.id === "nadia" ? 2 : 0} drift={s.id !== "sophie" && s.id !== "nadia"} />
      <Scene align="center" className="pb-12">
        <Kicker>Mission passed · all five steps done</Kicker>
        <Title className="mt-2">
          {s.firstName} is <span className="text-brand-gradient">online</span>
        </Title>
        <p className="text-legible mt-3 text-xl font-medium lg:whitespace-nowrap">
          {s.packageName} + {s.packageAddOn} · budget {s.budget}
        </p>
        <Panel className="mt-5 max-w-2xl">
          <p className="hud-label text-primary">What you got</p>
          <ul className="mt-2 space-y-3">
            {s.problems.map((p) => (
              <li key={p.short} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
                <span className="flex size-7 items-center justify-center rounded-full border-2 border-success bg-success text-primary-foreground shadow-deliverable"><Check className="size-4" /></span>
                <div>
                  <p className="font-bold">{p.solved}</p>
                  <p className="text-base text-muted-foreground line-through">{p.short}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        {/* Four per row, so every character's tags fill two tidy rows. */}
        <ul className="mt-4 grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">
          {s.badges.map((b, i) => (
            <li
              key={b}
              className="deliverable-reveal grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-md border-2 border-success bg-scrim/95 px-3 py-3 text-base leading-tight font-bold text-foreground"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <span className="flex size-7 items-center justify-center rounded-full border-2 border-success bg-success text-primary-foreground shadow-deliverable"><Check className="size-4" /></span>
              {s.id === "marco" && b === "+300 Google Maps reviews" ? <span><span className="block whitespace-nowrap">+300 Google</span><span className="block whitespace-nowrap">Maps reviews</span></span> : b}
            </li>
          ))}
        </ul>
        <div className="mt-6 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
          <a
            href="https://www.belval-digital.lu"
            target="_blank"
            rel="noreferrer"
            onClick={(e) => {
              if (bookCall()) e.preventDefault();
            }}
            className="inline-flex min-h-16 cursor-pointer items-center justify-center gap-2 text-center rounded-[0.25rem] bg-action px-4 py-4 font-display text-2xl font-black uppercase tracking-wider text-action-foreground shadow-action transition-colors hover:bg-paper hover:text-paper-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
          >
            Book a Discovery Call <ArrowRight className="size-[1em] shrink-0" />
          </a>
          <ActionButton className="min-h-16 px-4 py-4 text-center text-2xl" variant="ghost" onClick={onReplay}>
            Play another character
          </ActionButton>
        </div>
      </Scene>
    </>
  );
}
