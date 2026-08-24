import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../localization/i18n";
import type { PendingEvent } from "../domain/GameState";
import { EventModal } from "../ui/components/Modal/EventModal";

const event = (importance: PendingEvent["importance"]): PendingEvent => ({
  eventId: "hud-event",
  titleKey: "Uma escolha importante",
  descriptionKey: "Algo aconteceu na sua vida.",
  tone: "serious",
  importance,
  choices: [
    {
      id: "accept",
      textKey: "Aceitar o caminho",
      consequences: {},
    },
  ],
  triggeredAt: { year: 2026, month: 1, day: 1 },
});

const translate = (key: string, options?: Record<string, string>) =>
  options?.defaultValue ?? key;

describe("gameplay HUD restructure", () => {
  it("resolves an ordinary event without an extra interruption", () => {
    const onChoice = vi.fn();
    render(
      <EventModal
        event={event("media")}
        onChoice={onChoice}
        translations={translate}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Aceitar o caminho/ }));
    expect(onChoice).toHaveBeenCalledWith("accept");
  });

  it("asks for confirmation only on a landmark decision", () => {
    const onChoice = vi.fn();
    render(
      <EventModal
        event={event("critica")}
        onChoice={onChoice}
        translations={translate}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Aceitar o caminho/ }));
    expect(onChoice).not.toHaveBeenCalled();
    expect(screen.getByText("DECISÃO MARCANTE")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar decisão" }));
    expect(onChoice).toHaveBeenCalledWith("accept");
  });
});
