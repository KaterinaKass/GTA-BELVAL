import { useRef, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGameKeyboard } from "@/components/game/useGameKeyboard";

function Presentation({ withContact = false }: { withContact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState("choose");
  const [chosen, setChosen] = useState(false);
  useGameKeyboard(ref, step);
  return <>
    <button>Outside presentation</button>
    <div ref={ref} data-testid="slide">
      <main key={step}>
        {step === "choose" ? <>
          {withContact && <a href="https://www.belval-digital.lu">Get in touch</a>}
          <button data-player-card aria-pressed={chosen} onClick={() => setChosen(true)}>Player</button>
          <button disabled={!chosen} onClick={() => setStep("next")}>Continue</button>
          <button hidden>Hidden control</button>
          <input aria-label="Editable field" />
        </> : <button>Next scene action</button>}
      </main>
      <button onClick={() => setStep("choose")}>Back</button>
      <button data-action="close-presentation">Close presentation</button>
    </div>
  </>;
}

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockImplementation(function (this: HTMLElement) {
    return (this.hidden ? [] : [{}]) as unknown as DOMRectList;
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Presentation keyboard", () => {
  it("ArrowDown from a player skips the contact link and focuses the enabled start action", () => {
    render(<Presentation withContact />);
    const player = screen.getByRole("button", { name: "Player" });
    fireEvent.click(player);
    player.focus();
    fireEvent.keyDown(player, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Continue" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Get in touch" })).not.toHaveFocus();
  });

  it("arrows select players and skip hidden/inert close", () => {
    render(<Presentation />);
    fireEvent.keyDown(document.body, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Player" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Player" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Continue" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByLabelText("Editable field")).toHaveFocus();
    // Native fields deliberately retain their own arrow behaviour.
    screen.getByRole("button", { name: /^Back$/ }).focus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Player" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(screen.getByRole("button", { name: /^Back$/ })).toHaveFocus();
  });

  it("Enter from an unfocused slide activates a real choice and unlocks its action", () => {
    render(<Presentation />);
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(screen.getByRole("button", { name: "Player" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Continue" })).toHaveFocus();
    // jsdom does not synthesize native button clicks from key events.
    const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    expect(document.activeElement!.dispatchEvent(event)).toBe(true);
    fireEvent.click(document.activeElement!);
    expect(screen.getByRole("button", { name: "Next scene action" })).toHaveFocus();
  });

  it("does not hijack typing, modifiers or controls outside the game", () => {
    render(<Presentation />);
    const field = screen.getByLabelText("Editable field");
    field.focus();
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(field).toHaveFocus();
    const outside = screen.getByRole("button", { name: "Outside presentation" });
    outside.focus();
    fireEvent.keyDown(outside, { key: "ArrowRight" });
    expect(outside).toHaveFocus();
    fireEvent.keyDown(document.body, { key: "ArrowRight", altKey: true });
    expect(outside).toHaveFocus();
    expect(screen.getByTestId("slide")).not.toHaveAttribute("data-keyboard");
  });

  it("clears keyboard highlighting on mouse use and does not steal focus after mouse navigation", () => {
    render(<Presentation />);
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(screen.getByTestId("slide")).toHaveAttribute("data-keyboard", "true");
    fireEvent.pointerDown(screen.getByRole("button", { name: "Continue" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByTestId("slide")).not.toHaveAttribute("data-keyboard");
    expect(screen.getByRole("button", { name: "Next scene action" })).not.toHaveFocus();
  });
});