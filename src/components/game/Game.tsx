import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Maximize2, Minimize2, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { getScenario, howItWorks, type CharacterId } from "@/lib/game/scenarios";
import { playCue, setSoundEnabled, setSoundScene } from "@/lib/game/sound";
import { useGameKeyboard } from "./useGameKeyboard";
import { useIntroSound } from "./useIntroSound";
import { closeGame } from "@/lib/game/embed";
import {
  ApproachScene,
  CompleteScene,
  ContractScene,
  CrewScene,
  MissionCity,
  MissionGoogle,
  MissionResults,
  MissionWebsite,
  ProblemScene,
  ProfileScene,
  ProposalScene,
  SelectScene,
  StreetScene,
  TalkScene,
  TitleScene,
} from "./scenes";

// Order of the game. Every character plays the same steps with their own scenario.
export const steps = [
  "title",
  "problem",
  "select",
  "profile",
  "approach",
  "street",
  "talk",
  "proposal",
  "contract",
  "crew",
  "m1",
  "m2",
  "m4",
  "m3",
  "complete",
] as const;
export type Step = (typeof steps)[number];

// Which of the five "how it works" stages a step belongs to: -1 before the first, 5 when all are done.
const stageOf: Record<Step, number> = {
  title: -1,
  problem: -1,
  select: -1,
  profile: -1,
  approach: -1,
  street: -1,
  talk: 0,
  proposal: 1,
  contract: 1,
  crew: 2,
  m1: 2,
  m2: 3,
  m4: 3,
  m3: 4,
  complete: 5,
};

const objectives: Record<Step, string> = {
  title: "Press start",
  problem: "Why businesses need help",
  select: "Choose who you play",
  profile: "Your business today",
  approach: "Walking to Belval Digital",
  street: "Arrive at Technoport",
  talk: "Tell us what you need",
  proposal: "Your package, price and date",
  contract: "Sign to start",
  crew: "Your team gets to work",
  m1: "Review your website",
  m2: "Get found on Google",
  m4: "One look everywhere",
  m3: "See the results",
  complete: "What you got",
};

// Compact, steady controls: no blur, filter or layout change when the pointer moves over them.
const hudButtonClass =
  "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md border-2 border-border bg-scrim/90 transition-colors hover:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring lg:size-9";

export function Game() {
  const [step, setStep] = useState<Step>("title");
  const [characterId, setCharacterId] = useState<CharacterId | null>(null);
  const [sound, setSound] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);
  useGameKeyboard(slideRef, step);
  const turnSoundOn = useCallback(() => setSound(true), []);
  const soundChosen = useIntroSound(slideRef, step === "title", sound, turnSoundOn);

  useEffect(() => {
    setSoundScene(step === "title" ? "title" : "walk");
    setSoundEnabled(sound);
  }, [sound, step]);

  useEffect(() => () => setSoundEnabled(false), []);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", syncFullscreen);
    syncFullscreen();
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  const go = useCallback((next: Step) => {
    playCue(next === "complete" ? "success" : "click");
    setStep(next);
  }, []);

  const toggleSound = () => {
    const on = !sound;
    soundChosen();
    setSound(on);
    setSoundEnabled(on);
    if (step === "title") {
      const video = slideRef.current?.querySelector("video");
      if (video) {
        video.muted = !on;
        if (on && !video.ended) void video.play().catch(() => {});
      }
    }
  };

  const toggleFullscreen = async () => {
    playCue("click");
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await slideRef.current?.requestFullscreen();
    } catch {
      // Some browsers only allow full screen after a direct tap; the game stays usable either way.
    }
  };

  const start = () => {
    setSound(true);
    setSoundEnabled(true);
    go("problem");
  };

  const reset = () => {
    setCharacterId(null);
    go("title");
  };

  const scenario = characterId ? getScenario(characterId) : null;
  const stage = stageOf[step];

  let scene;
  if (step === "title") scene = <TitleScene onStart={start} soundOn={sound} />;
  else if (step === "problem") scene = <ProblemScene onNext={() => go("select")} />;
  else if (step === "select" || !scenario)
    scene = (
      <SelectScene
        selected={characterId}
        onSelect={(id) => {
          if (id !== characterId) playCue("select");
          setCharacterId(id);
        }}
        onNext={() => go("profile")}
      />
    );
  else if (step === "profile") scene = <ProfileScene scenario={scenario} onNext={() => go("approach")} />;
  else if (step === "approach") scene = <ApproachScene scenario={scenario} onNext={() => go("street")} />;
  else if (step === "street") scene = <StreetScene scenario={scenario} onNext={() => go("talk")} />;
  else if (step === "talk") scene = <TalkScene scenario={scenario} onNext={() => go("proposal")} />;
  else if (step === "proposal") scene = <ProposalScene scenario={scenario} onNext={() => go("contract")} />;
  else if (step === "contract") scene = <ContractScene scenario={scenario} onNext={() => go("crew")} />;
  else if (step === "crew") scene = <CrewScene scenario={scenario} onNext={() => go("m1")} soundOn={sound} />;
  else if (step === "m1") scene = <MissionWebsite scenario={scenario} onNext={() => go("m2")} />;
  else if (step === "m2") scene = <MissionGoogle scenario={scenario} onNext={() => go("m4")} />;
  else if (step === "m4") scene = <MissionCity scenario={scenario} onNext={() => go("m3")} />;
  else if (step === "m3") scene = <MissionResults scenario={scenario} onNext={() => go("complete")} />;
  else scene = <CompleteScene scenario={scenario} onReplay={() => go("select")} />;

  return (
    <div className="flex h-dvh w-full items-center justify-center overflow-hidden bg-scrim text-foreground">
      {/* Desktop: a 16:10 slide. The five steps and controls sit on the scene picture. */}
      <div ref={slideRef} className="slide-frame relative isolate bg-scrim">
        <main key={step === "select" ? step : `${step}-${characterId ?? "none"}`} className="absolute inset-0 z-10">
          {scene}
        </main>
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
          {/* Read by screen readers and the flow check; the scene's own headline shows it on screen. */}
          <p className="sr-only" data-testid="objective">
            {objectives[step]}
          </p>
          <div className="flex flex-col-reverse gap-3 px-5 pt-4 sm:px-12 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-5">
            <ol className="grid w-full grid-cols-5 gap-1.5 text-left sm:-ml-3 lg:max-w-3xl" aria-label="How it works">
              {howItWorks.map((h, i) => (
                <li key={h.name} {...(i === stage ? { "aria-current": "step" as const } : {})}>
                  <span
                    className={`block h-1 transition-colors duration-500 ${i <= stage ? "bg-primary" : "bg-foreground/35"}`}
                  />
                  <span
                    className={`text-poster mt-1 block truncate text-left font-display text-xs leading-none font-black uppercase sm:text-base lg:text-lg ${i === stage ? "text-primary" : "text-foreground"}`}
                  >
                    {i + 1} {h.name}
                  </span>
                </li>
              ))}
            </ol>
            <div className="pointer-events-auto flex shrink-0 items-center justify-end gap-1.5">
              {step !== "title" ? (
                <button
                  type="button"
                  onClick={() => go(step === "street" ? "profile" : (steps[steps.indexOf(step) - 1] ?? "title"))}
                  className={hudButtonClass}
                  aria-label="Back to the previous step"
                  title="Back"
                >
                  <ArrowLeft className="size-4" />
                </button>
              ) : null}
              {step !== "title" ? (
                <button
                  type="button"
                  onClick={reset}
                  className={hudButtonClass}
                  aria-label="Restart the game"
                  title="Restart"
                >
                  <RotateCcw className="size-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={toggleSound}
                className={hudButtonClass}
                aria-label={sound ? "Turn sound off" : "Turn sound on"}
                aria-pressed={sound}
                data-action="sound"
                title={sound ? "Sound off" : "Sound on"}
              >
                {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                className={hudButtonClass}
                aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
                aria-pressed={isFullscreen}
                title={isFullscreen ? "Exit full screen" : "Full screen"}
              >
                {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </button>
              {/* Tells the studio site (parent page) to close the game panel. */}
              <button
                type="button"
                onClick={() => {
                  playCue("click");
                  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
                  // On the site: close the panel. On the game's own page: back to the start screen.
                  if (!closeGame()) {
                    setCharacterId(null);
                    setStep("title");
                  }
                }}
                className={hudButtonClass}
                aria-label="Close presentation"
                title="Close"
                data-action="close-presentation"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
