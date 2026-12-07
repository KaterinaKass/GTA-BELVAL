import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowRight, Check, DoorOpen, Search } from "lucide-react";
import { asset } from "@/lib/game/assets";
import {
  cityProblems,
  crew,
  crewTasks,
  howItWorks,
  manager,
  scenarios,
  statLevel,
  type CharacterId,
  type CrewId,
  type Scenario,
} from "@/lib/game/scenarios";
import { playCue } from "@/lib/game/sound";
import { cn } from "@/lib/utils";
import { ActionButton, Avatar, Backdrop, DialogueBox, Kicker, Panel, Scene, Title } from "./ui";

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

export function TitleScene({ onStart }: { onStart: () => void }) {
  return (
    <>
      <Backdrop src={asset("title-belval")} priority />
      <Scene>
        <Kicker>Technoport · Belval · Luxembourg</Kicker>
        <Title className="mt-3 text-7xl sm:text-9xl">
          Belval <span className="text-brand-gradient">Digital</span>
        </Title>
        <p className="mt-4 max-w-xl text-lg text-foreground/90">
          Your business online. A digital agency in Technoport, Belval, Luxembourg.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <ActionButton onClick={onStart}>
            Press start <ArrowRight className="size-5" />
          </ActionButton>
          <span className="hud-label text-muted-foreground">Five steps · three minutes</span>
        </div>
      </Scene>
    </>
  );
}

export function ProblemScene({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Backdrop src={asset("belval-dusk")} />
      <Scene>
        <Kicker>The problem</Kicker>
        <Title className="mt-2">
          The city has <span className="text-accent">a problem</span>
        </Title>
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {cityProblems.map((p) => (
            <li key={p.tag}>
              <Panel className="h-full">
                <p className="hud-label text-primary">{p.tag}</p>
                <p className="mt-1 font-display text-5xl leading-none font-black">{p.value}</p>
                <p className="mt-2 text-sm text-foreground/90">{p.text}</p>
                <p className="hud-label mt-2 text-muted-foreground">{p.source}</p>
              </Panel>
            </li>
          ))}
        </ul>
        <ActionButton className="mt-6 self-start" onClick={onNext}>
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
  return (
    <>
      <Backdrop src={asset("title-belval")} tone="full" />
      <Scene align="center">
        <Kicker>You are the client</Kicker>
        <Title className="mt-2">Choose who you play</Title>
        <p className="mt-2 max-w-2xl text-foreground/90">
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
                onClick={() => onSelect(s.id)}
                aria-pressed={active}
                className={cn(
                  "group relative aspect-[2/3] cursor-pointer overflow-hidden rounded-lg border-2 text-left transition-all focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                  active ? "border-primary shadow-glow" : "border-border",
                  selected && !active && "opacity-55 saturate-50",
                )}
              >
                <img
                  src={s.images.portrait}
                  alt={`${s.name}, ${s.type.toLowerCase()}`}
                  width={1024}
                  height={1536}
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-scrim to-transparent p-3 pt-12">
                  <span className="hud-label block text-primary">{s.type}</span>
                  <span className="block font-display text-2xl leading-none font-black uppercase">{s.name}</span>
                </span>
                {active ? (
                  <span className="hud-label absolute top-2 left-2 rounded-sm bg-primary px-2 py-1 text-primary-foreground">
                    Player 1
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <ActionButton className="mt-6 self-start" disabled={!selected} onClick={onNext}>
          Start <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

export function ProfileScene({ scenario: s, onNext }: SceneProps) {
  return (
    <>
      <Backdrop src={s.images.problem} tone="left" />
      <Scene>
        <Panel className="max-w-xl">
          <Kicker>You play as</Kicker>
          <h1 className="mt-1 font-display text-5xl leading-none font-black uppercase">{s.name}</h1>
          <p className="mt-1 text-muted-foreground">{s.role}</p>
          <dl className="mt-4 space-y-2">
            {s.stats.map((st) => (
              <div key={st.label} className="grid grid-cols-[7rem_minmax(0,1fr)_3rem] items-center gap-3">
                <dt className="hud-label text-muted-foreground">{st.label}</dt>
                <div className="h-2 overflow-hidden rounded-full bg-foreground/15">
                  <div className="h-full bg-brand-gradient" style={{ width: `${statLevel[st.value] ?? 50}%` }} />
                </div>
                <dd className="text-right text-sm font-bold">{st.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="hud-label text-muted-foreground">Budget</p>
              <p className="font-display text-2xl font-black text-primary">{s.budget}</p>
            </div>
            <div>
              <p className="hud-label text-muted-foreground">{s.extra.label}</p>
              <p className="font-display text-2xl font-black">{s.extra.value}</p>
            </div>
          </div>
          <p className="hud-label mt-4 text-accent">What is not working today</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            {s.problems.map((p) => (
              <li key={p.short}>{p.full}</li>
            ))}
          </ul>
          <p className="mt-4 border-l-2 border-primary pl-3 text-lg italic">“{s.quote}”</p>
        </Panel>
        <ActionButton className="mt-5 self-start" onClick={onNext}>
          Go to Belval Digital <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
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
          className="pulse-ring mx-auto mb-10 flex cursor-pointer items-center gap-2 rounded-full bg-primary px-6 py-4 font-display text-xl font-black uppercase text-primary-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
        >
          <DoorOpen className="size-6" /> Enter Belval Digital
        </button>
        <div className="flex items-end gap-3">
          <img
            src={s.images.portrait}
            alt={s.name}
            width={1024}
            height={1536}
            className="aspect-[2/3] w-24 shrink-0 rounded-lg border-2 border-primary object-cover shadow-panel sm:w-40"
          />
          <DialogueBox speaker={s.firstName} role="Arrived · Technoport, Belval">
            “{s.quote}” Belval Digital is behind this door. First step: a call with the manager.
          </DialogueBox>
        </div>
      </Scene>
    </>
  );
}

export function CrewScene({ scenario: s, onNext }: SceneProps) {
  const [met, setMet] = useState<CrewId[]>([]);
  const [active, setActive] = useState<CrewId | null>(null);
  const member = crew.find((c) => c.id === active);
  const tasks = member ? crewTasks(s, member) : [];
  return (
    <>
      <Backdrop src={asset("office-interior")} />
      <Scene>
        <StageKicker n={3} note="Contract signed" />
        <Title className="mt-2">Your team gets to work</Title>
        <p className="mt-2 text-foreground/90">
          Four people, and {manager.name} as your one contact. Tap each person to see what they do for you.
        </p>
        <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4">
          {crew.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                playCue("click");
                setActive(c.id);
                setMet((m) => (m.includes(c.id) ? m : [...m, c.id]));
              }}
              aria-pressed={active === c.id}
              className={cn(
                "relative cursor-pointer overflow-hidden rounded-lg border-2 text-left focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                active === c.id ? "border-primary shadow-glow" : "border-border",
              )}
            >
              <img src={c.photo} alt={`${c.name}, ${c.role.toLowerCase()}`} width={1032} height={1200} className="aspect-[4/5] w-full object-cover" />
              <span className="block bg-scrim/90 p-2">
                <span className="block truncate font-display text-lg leading-none font-black uppercase">{c.name}</span>
                <span className="hud-label block truncate text-primary">{c.role}</span>
              </span>
              {met.includes(c.id) ? (
                <span className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-success text-primary-foreground">
                  <Check className="size-4" />
                </span>
              ) : null}
            </button>
          ))}
        </div>
        {member ? (
          <div className="mt-4" key={member.id}>
            <DialogueBox speaker={member.name} role={member.role}>
              {member.about}
              {tasks.length > 0 ? (
                <span className="mt-2 block text-base text-primary">For you: {tasks.join(" · ")}.</span>
              ) : null}
            </DialogueBox>
          </div>
        ) : null}
        <ActionButton className="mt-5 self-start" disabled={met.length < crew.length} onClick={onNext}>
          One week later <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

type Line = { who: "manager" | "player"; text: string };

export function TalkScene({ scenario: s, onNext }: SceneProps) {
  const [script, setScript] = useState<Line[]>([
    {
      who: "manager",
      text: `Welcome to Belval Digital, ${s.firstName}. I am ${manager.name}, your one contact here. Tell me, what is not working today?`,
    },
  ]);
  const [pos, setPos] = useState(0);
  const [discussed, setDiscussed] = useState<number[]>([]);
  const [closing, setClosing] = useState(false);
  const line = script[pos];
  const atEnd = pos >= script.length - 1;
  const say = (lines: Line[]) => {
    playCue("click");
    setScript(lines);
    setPos(0);
  };
  return (
    <>
      <Backdrop src={manager.photo} focus="top" />
      <Scene>
        <StageKicker n={1} />
        <p className="mt-1 mb-3 font-display text-3xl leading-none font-black uppercase">{howItWorks[0]?.text}</p>
        {line ? (
          <div key={`${pos}-${line.text}`}>
            <DialogueBox
              speaker={line.who === "manager" ? manager.name : s.firstName}
              role={line.who === "manager" ? manager.role : s.role}
              {...(line.who === "player" ? { avatar: s.images.portrait } : {})}
              footer={
                !atEnd ? (
                  <ActionButton variant="ghost" onClick={() => { playCue("click"); setPos(pos + 1); }}>
                    Continue <ArrowRight className="size-5" />
                  </ActionButton>
                ) : closing ? (
                  <ActionButton onClick={onNext}>
                    See your plan <ArrowRight className="size-5" />
                  </ActionButton>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <p className="hud-label text-muted-foreground sm:col-span-2">
                      {discussed.length >= 2
                        ? "Tell her more, or ask for a solution"
                        : "Choose what to tell her. She answers who solves it."}
                    </p>
                    {s.problems.map((p, i) => (
                      <button
                        key={p.short}
                        type="button"
                        disabled={discussed.includes(i)}
                        onClick={() => {
                          setDiscussed((d) => [...d, i]);
                          say([{ who: "player", text: p.full }, { who: "manager", text: p.reply }]);
                        }}
                        className="flex min-h-12 cursor-pointer items-center gap-2 rounded-md border border-border bg-secondary px-4 py-2 text-left font-medium hover:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default disabled:opacity-50"
                      >
                        {discussed.includes(i) ? <Check className="size-4 shrink-0 text-success" /> : <span className="shrink-0 text-primary">▸</span>}
                        {p.short}
                      </button>
                    ))}
                    {discussed.length >= 2 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setClosing(true);
                          say([
                            { who: "player", text: s.quote },
                            {
                              who: "manager",
                              text: `We have a ready package for that. It fits your budget of ${s.budget}. Let me show you on my laptop.`,
                            },
                          ]);
                        }}
                        className="min-h-12 cursor-pointer rounded-md bg-primary px-4 py-2 text-left font-bold text-primary-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring sm:col-span-2"
                      >
                        ▸ “{s.quote}”
                      </button>
                    ) : null}
                  </div>
                )
              }
            >
              {line.text}
            </DialogueBox>
          </div>
        ) : null}
      </Scene>
    </>
  );
}

export function ProposalScene({ scenario: s, onNext }: SceneProps) {
  return (
    <>
      <Backdrop src={manager.photo} tone="full" />
      <Scene align="center">
        <div className="mx-auto w-full max-w-4xl">
          <div className="rounded-t-xl border-4 border-b-0 border-muted bg-background p-4 shadow-panel sm:p-6">
            <StageKicker n={2} note={`Your plan, ${s.firstName}`} />
            <h1 className="mt-1 font-display text-4xl leading-none font-black uppercase sm:text-6xl">
              {s.packageName} <span className="text-brand-gradient">+ {s.packageAddOn}</span>
            </h1>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {s.services.map((sv) => (
                <li key={sv.title} className="overflow-hidden rounded-md border border-border bg-secondary">
                  <img src={sv.image} alt="" width={496} height={498} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  <div className="p-2">
                    <p className="text-sm leading-tight font-bold">{sv.title}</p>
                    <p className="hud-label mt-1 text-primary">by {sv.by}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              <p className="font-display text-2xl font-black text-primary">Price: fits your budget of {s.budget}</p>
              <p className="text-sm text-muted-foreground">Date: website live in about one week</p>
              <p className="text-sm text-muted-foreground">One contact: {manager.name}</p>
            </div>
          </div>
          <div className="mx-auto h-3 w-[104%] -translate-x-[2%] rounded-b-xl bg-muted" />
        </div>
        <ActionButton className="mt-6 self-center" onClick={onNext}>
          Review the contract <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

export function ContractScene({ scenario: s, onNext }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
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
    setSigned(true);
  };

  return (
    <>
      <Backdrop src={manager.photo} tone="full" />
      <Scene align="center">
        <div className="mx-auto w-full max-w-2xl rounded-lg bg-paper p-5 text-paper-foreground shadow-panel sm:p-8">
          <p className="hud-label">Fictional contract · part of the game</p>
          <h1 className="mt-1 font-display text-4xl leading-none font-black uppercase">Digital service agreement</h1>
          <p className="mt-3 text-sm">
            Between <strong>Belval Digital</strong>, Technoport, Belval, and <strong>{s.name}</strong>, {s.role}.
          </p>
          <p className="mt-2 text-sm">
            Package: <strong>{s.packageName} + {s.packageAddOn}</strong>. Budget: <strong>{s.budget}</strong>. Website live in about one week.
          </p>
          <ul className="mt-2 grid gap-x-4 text-sm sm:grid-cols-2">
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
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const k = context();
              if (!k) return;
              const p = point(e);
              k.c.lineTo(p.x, p.y);
              k.c.stroke();
              setSigned(true);
            }}
            onPointerUp={() => {
              drawing.current = false;
            }}
          />
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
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
            playCue("sign");
            onNext();
          }}
        >
          Sign the contract <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

function MissionHead({ stage, note, a, b, text }: { stage: number; note?: string; a: string; b: string; text: string }) {
  return (
    <>
      <StageKicker n={stage} {...(note ? { note } : {})} />
      <Title className="mt-2">
        {a} <span className="text-brand-gradient">{b}</span>
      </Title>
      <p className="mt-3 max-w-xl text-lg text-foreground/90">{text}</p>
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
                playCue("click");
                setDone((d) => (d.includes(i) ? d : [...d, i]));
              }}
              className={cn(
                "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md border px-4 py-2 text-left font-bold backdrop-blur-md focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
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
      <Backdrop src={s.images.website} />
      <Scene>
        <MissionHead stage={3} note="One week later" a="Review your" b="website" text={s.website.text} />
        <p className="hud-label mt-4 text-muted-foreground">We create, you review · tap each part to approve it</p>
        <TaskList tasks={s.website.tasks} onAllDone={setDone} />
        <ActionButton className="mt-5 self-start" disabled={!done} onClick={onNext}>
          Go live <ArrowRight className="size-5" />
        </ActionButton>
      </Scene>
    </>
  );
}

export function MissionGoogle({ scenario: s, onNext }: SceneProps) {
  const [searched, setSearched] = useState(false);
  return (
    <>
      <Backdrop src={s.images.google} />
      <Scene>
        <MissionHead
          stage={4}
          note="Your site is live"
          a="Get found"
          b="on Google"
          text="Anastasia sets up SEO, Google Business Profile and Google Ads. Press Search to see what your clients see."
        />
        <div className="mt-5 max-w-xl rounded-lg bg-paper p-4 text-paper-foreground shadow-panel">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <p className="truncate rounded-full border border-paper-foreground/30 px-4 py-2">{s.search.query}</p>
            <button
              type="button"
              onClick={() => {
                playCue("click");
                setSearched(true);
              }}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-paper-foreground px-4 font-bold text-paper"
            >
              <Search className="size-4" /> Search
            </button>
          </div>
          {searched ? (
            <ol className="type-in mt-3 space-y-3">
              {s.search.results.map((r, i) => (
                <li key={r.url} className={cn("rounded-md p-2", i === 0 && "border-2 border-success")}>
                  <p className="text-xs">
                    {i === 0 ? <strong className="mr-2 rounded-sm bg-success px-1.5 py-0.5">#1 · You</strong> : null}
                    {r.url}
                  </p>
                  <p className="font-bold underline">{r.title}</p>
                  {r.text ? <p className="text-sm">{r.text}</p> : null}
                </li>
              ))}
            </ol>
          ) : null}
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
      <Backdrop src={s.images.city} />
      <Scene>
        <MissionHead
          stage={4}
          a="One look"
          b="everywhere"
          text="Ekaterina gives your brand one look everywhere. Denis connects a short, clear domain."
        />
        <p className="mt-4 self-start rounded-full bg-paper px-4 py-2 font-bold text-paper-foreground">{s.city.domain}</p>
        <p className="hud-label mt-4 text-muted-foreground">Tap each part to approve it</p>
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
  return (
    <>
      <Backdrop src={s.images.results} />
      <Scene>
        <MissionHead stage={5} a="Fill" b={s.results.titleEnd} text={howItWorks[4]?.text ?? ""} />
        <div className="mt-5 grid max-w-xl gap-3 sm:grid-cols-2">
          {s.results.metrics.map((m) => (
            <Panel key={m.label}>
              <p className="hud-label text-muted-foreground">{m.label}</p>
              <div className="mt-2 flex items-end gap-4">
                <p className="font-display text-3xl font-black text-muted-foreground">{m.before.toLocaleString("en-US")}</p>
                {launched ? (
                  <p className="type-in font-display text-6xl leading-none font-black text-success">
                    {m.after.toLocaleString("en-US")}
                  </p>
                ) : null}
              </div>
            </Panel>
          ))}
        </div>
        <p className="mt-3 text-sm text-foreground/80">Grey: before. Green: example goal after six months, not a guaranteed result.</p>
        {launched ? (
          <ActionButton className="mt-5 self-start" onClick={onNext}>
            See what you got <ArrowRight className="size-5" />
          </ActionButton>
        ) : (
          <ActionButton
            className="mt-5 self-start"
            onClick={() => {
              playCue("success");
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
      <Backdrop src={s.images.complete} focus="right" tone="left" />
      <Scene>
        <div className="flex items-center gap-3">
          <Avatar src={s.images.portrait} alt="" className="size-14" />
          <Kicker>Mission passed · all five steps done</Kicker>
        </div>
        <Title className="mt-2">
          {s.firstName} is <span className="text-brand-gradient">online</span>
        </Title>
        <p className="mt-3 text-lg">
          {s.packageName} + {s.packageAddOn} · budget {s.budget} · one contact, {manager.name}
        </p>
        <Panel className="mt-5 max-w-3xl">
          <p className="hud-label text-primary">What you got</p>
          <ul className="mt-2 space-y-3">
            {s.problems.map((p) => (
              <li key={p.short} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
                <Check className="mt-1 size-5 text-success" />
                <div>
                  <p className="font-bold">{p.solved}</p>
                  <p className="text-sm text-muted-foreground line-through">{p.short}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <ul className="mt-4 flex max-w-3xl flex-wrap gap-2">
          {s.badges.map((b) => (
            <li key={b} className="hud-label flex items-center gap-1 rounded-full border border-success bg-scrim/70 px-3 py-2 backdrop-blur-md">
              <Check className="size-4 text-success" /> {b}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="https://www.belval-digital.lu"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-linear-to-r from-brand-pink to-brand-orange px-7 py-3 font-display text-lg font-black uppercase tracking-wider text-primary-foreground shadow-glow"
          >
            Book a Discovery Call <ArrowRight className="size-5" />
          </a>
          <ActionButton variant="ghost" onClick={onReplay}>
            Play another character
          </ActionButton>
        </div>
        <p className="hud-label mt-4 text-muted-foreground">
          Technoport / 9 Avenue des Hauts-Fourneaux / L-4362 Esch-sur-Alzette
        </p>
      </Scene>
    </>
  );
}
