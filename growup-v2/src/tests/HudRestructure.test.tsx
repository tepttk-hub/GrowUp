import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../localization/i18n";
import type { PendingEvent } from "../domain/GameState";
import { EventModal } from "../ui/components/Modal/EventModal";
import { ActivitiesPanel } from "../ui/screens/Game/ActivitiesPanel";
import { CareerPanel } from "../ui/screens/Game/CareerPanel";
import { startNewLife } from "../application/services/NewLifeService";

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

  it("puts available activities before secondary wellbeing details", () => {
    const state = startNewLife({ modeId: "normal", eraId: "contemporary_age", birthYear: 2000 });
    state.simulation.exactAge = { years: 20, months: 0, days: 0 };
    render(<ActivitiesPanel state={state} translate={(key) => key} onActivity={vi.fn()} onRoutinePreset={vi.fn()} disabled={false} />);
    expect(screen.getByRole("heading", { name: "O que você quer fazer hoje?" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Fazer" }).length).toBeGreaterThan(0);
    expect(screen.getByText("Seu bem-estar")).toBeInTheDocument();
    expect(screen.queryByText("ÍNDICE DE VIDA")).not.toBeInTheDocument();
  });

  it("opens work with two obvious choices instead of a recruitment dashboard", () => {
    const state = startNewLife({ modeId: "normal", eraId: "contemporary_age", birthYear: 2000 });
    state.simulation.exactAge = { years: 20, months: 0, days: 0 };
    render(<CareerPanel state={state} translate={(key) => key} onApply={vi.fn()} onAnswerInterview={vi.fn()} onQuit={vi.fn()} onRefresh={vi.fn()} onWorkHarder={vi.fn()} onRequestRaise={vi.fn()} onRequestPromotion={vi.fn()} onSetHours={vi.fn()} onRetire={vi.fn()} onFootballShot={vi.fn()} onFootballTraining={vi.fn()} disabled={false} />);
    expect(screen.getByRole("button", { name: /Encontrar emprego/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Explorar carreiras/ })).toBeInTheDocument();
    expect(screen.queryByText(/ADEQUAÇÃO/)).not.toBeInTheDocument();
  });
});
