import { useCallback, useState } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { asset } from "@/lib/game/assets";
import { getScenario, howItWorks, type CharacterId } from "@/lib/game/scenarios";
import { playCue, setSoundEnabled } from "@/lib/game/sound";
import {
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

export function Game() {
  const [step, setStep] = useState<Step>("title");
  const [characterId, setCharacterId] = useState<CharacterId | null>(null);
  const [sound, setSound] = useState(false);

  const go = useCallback((next: Step) => {
    playCue(next === "complete" ? "success" : "click");
    setStep(next);
  }, []);

  const toggleSound = () => {
    const on = !sound;
    setSound(on);
    setSoundEnabled(on);
  };

  const start = () => {
    setSound(true);
    setSoundEnabled(true);
    go("problem");
  };

  const scenario = characterId ? getScenario(characterId) : null;
  const stage = stageOf[step];
  const stageName = howItWorks[stage]?.name;

  let scene;
  if (step === "title") scene = <TitleScene onStart={start} />;
  else if (step === "problem") scene = <ProblemScene onNext={() => go("select")} />;
  else if (step === "select" || !scenario)
    scene = (
      <SelectScene
        selected={characterId}
        onSelect={(id) => {
          playCue("click");
          setCharacterId(id);
        }}
        onNext={() => go("profile")}
      />
    );
  else if (step === "profile") scene = <ProfileScene scenario={scenario} onNext={() => go("street")} />;
  else if (step === "street") scene = <StreetScene scenario={scenario} onNext={() => go("talk")} />;
  else if (step === "talk") scene = <TalkScene scenario={scenario} onNext={() => go("proposal")} />;
  else if (step === "proposal") scene = <ProposalScene scenario={scenario} onNext={() => go("contract")} />;
  else if (step === "contract") scene = <ContractScene scenario={scenario} onNext={() => go("crew")} />;
  else if (step === "crew") scene = <CrewScene scenario={scenario} onNext={() => go("m1")} />;
  else if (step === "m1") scene = <MissionWebsite scenario={scenario} onNext={() => go("m2")} />;
  else if (step === "m2") scene = <MissionGoogle scenario={scenario} onNext={() => go("m4")} />;
  else if (step === "m4") scene = <MissionCity scenario={scenario} onNext={() => go("m3")} />;
  else if (step === "m3") scene = <MissionResults scenario={scenario} onNext={() => go("complete")} />;
  else scene = <CompleteScene scenario={scenario} onReplay={() => go("select")} />;

  return (
    <div className="relative isolate flex h-dvh w-full flex-col overflow-hidden bg-scrim text-foreground">
      <header className="relative z-20 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 pt-3 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={asset("belval-digital-logo")}
            alt="Belval Digital"
            width={36}
            height={36}
            className="size-9 shrink-0"
          />
          <div className="min-w-0">
            <p className="hud-label text-muted-foreground">
              {stageName ? `Step ${stage + 1} of 5 · ${stageName}` : "Belval Digital"}
            </p>
            <p className="truncate font-display text-xl leading-none font-black uppercase" data-testid="objective">
              {objectives[step]}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {step !== "title" ? (
            <button
              type="button"
              onClick={() => {
                setCharacterId(null);
                go("title");
              }}
              className="flex size-11 cursor-pointer items-center justify-center rounded-md border border-border bg-secondary backdrop-blur-md hover:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
              aria-label="Restart the game"
            >
              <RotateCcw className="size-5" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={toggleSound}
            className="flex size-11 cursor-pointer items-center justify-center rounded-md border border-border bg-secondary backdrop-blur-md hover:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
            aria-label={sound ? "Turn sound off" : "Turn sound on"}
            aria-pressed={sound}
          >
            {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </button>
        </div>
      </header>
      <ol className="relative z-20 mx-4 mt-3 grid grid-cols-5 gap-1 sm:mx-8" aria-label="How it works">
        {howItWorks.map((h, i) => (
          <li key={h.name} {...(i === stage ? { "aria-current": "step" as const } : {})}>
            <span
              className={`block h-1 rounded-full transition-colors duration-500 ${i <= stage ? "bg-primary" : "bg-foreground/20"}`}
            />
            <span
              className={`hud-label mt-1 block truncate ${i === stage ? "text-primary" : i < stage ? "text-foreground/80" : "text-muted-foreground"}`}
            >
              {i + 1} {h.name}
            </span>
          </li>
        ))}
      </ol>
      <main key={`${step}-${characterId ?? "none"}`} className="relative z-10 min-h-0 flex-1">
        {scene}
      </main>
    </div>
  );
}
