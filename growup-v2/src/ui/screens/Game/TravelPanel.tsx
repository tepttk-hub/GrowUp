import { useMemo, useState } from "react";
import type {
  GameState,
  TravelComfort,
  TravelPurpose,
} from "../../../domain/GameState";
import {
  estimateTripCost,
  getTravelEligibility,
  getTravelState,
  type PlanTripInput,
} from "../../../application/services/TravelService";
import { destinationsForEra } from "../../../domain/travel/TravelDefinition";
import styles from "./TravelPanel.module.css";
import { formatMoney } from "../../../application/services/EconomyPresentationService";
import { CountryFlag } from "../../components/Flag/CountryFlag";

interface Props {
  state: GameState;
  onTakeTrip: (input: PlanTripInput) => void;
  disabled: boolean;
}

const PURPOSES: Array<{ id: TravelPurpose; label: string; icon: string }> = [
  { id: "vacation", label: "Férias", icon: "🏖️" },
  { id: "family", label: "Família", icon: "👨‍👩‍👧" },
  { id: "business", label: "Negócios", icon: "💼" },
  { id: "pilgrimage", label: "Peregrinação", icon: "🕯️" },
  { id: "exploration", label: "Exploração", icon: "🧭" },
];
const COMFORTS: Array<{ id: TravelComfort; label: string }> = [
  { id: "budget", label: "Econômica" },
  { id: "standard", label: "Padrão" },
  { id: "premium", label: "Premium" },
  { id: "luxury", label: "Luxo" },
];

export function TravelPanel({ state, onTakeTrip, disabled }: Props) {
  const destinations = useMemo(
    () => destinationsForEra(state.eraId),
    [state.eraId],
  );
  const [selectedId, setSelectedId] = useState(destinations[0]?.id ?? "");
  const [destinationSearch, setDestinationSearch] = useState("");
  const visibleDestinations = destinations.filter((destination) => destination.name.toLowerCase().includes(destinationSearch.trim().toLowerCase()));
  const selected =
    destinations.find((item) => item.id === selectedId) ?? destinations[0];
  const availablePurposes = PURPOSES.filter((item) =>
    selected?.purposes.includes(item.id),
  );
  const [purpose, setPurpose] = useState<TravelPurpose>("vacation");
  const validPurpose = selected?.purposes.includes(purpose)
    ? purpose
    : (selected?.purposes[0] ?? "exploration");
  const [comfort, setComfort] = useState<TravelComfort>("standard");
  const [durationDays, setDurationDays] = useState(7);
  const [companionNpcId, setCompanionNpcId] = useState("");
  const travel = getTravelState(state);
  const estimate = selected
    ? estimateTripCost(
        state,
        selected.id,
        comfort,
        durationDays,
        companionNpcId || undefined,
      )
    : undefined;
  const cost = estimate?.total ?? 0;
  const companions = state.npcs.filter(
    (npc) =>
      npc.status === "alive" &&
      npc.affinity >= 35 &&
      ["partner", "child", "parent", "sibling", "friend"].includes(
        npc.relation,
      ),
  );
  const eligibility = getTravelEligibility(state, companionNpcId || undefined);
  const canTravel =
    !!selected &&
    eligibility.allowed &&
    state.finances.balance >= cost &&
    state.simulation.dayOfSimulation >= travel.cooldownUntilDay &&
    !disabled;
  const originCountryId = state.migration?.currentCountryId ?? state.character.countryId;

  return (
    <div className={styles.panel}>
      <header className={styles.hero}>
        <div>
          <span>VIAGENS 1.0</span>
          <h3>Explore o mundo da sua época</h3>
          <p>
            Escolha destino, motivo, duração, conforto e companhia. Cada jornada
            vira parte da biografia.
          </p>
        </div>
        <div className={styles.passport}>
          <small>PASSAPORTE DE VIDA</small>
          <strong>{travel.countriesVisited.length}</strong>
          <span>lugares conhecidos</span>
        </div>
      </header>

      <div className={styles.routeBoard}>
        <div><CountryFlag countryId={originCountryId} /><small>PARTIDA</small><strong>{originCountryId.toUpperCase()}</strong></div>
        <span><i />✈<i /></span>
        <div><CountryFlag countryId={selected?.countryId ?? originCountryId} /><small>DESTINO</small><strong>{selected?.name ?? "Escolha uma rota"}</strong></div>
      </div>

      <section>
        <div className={styles.sectionTitle}>
          <div>
            <span>DESTINOS DA ÉPOCA</span>
            <h4>Para onde você quer ir?</h4>
          </div>
          <label className={styles.destinationSearch}><span>⌕</span><input value={destinationSearch} onChange={(event) => setDestinationSearch(event.target.value)} placeholder={`Buscar entre ${destinations.length} rotas...`} /></label>
        </div>
        <div className={styles.destinationGrid}>
          {visibleDestinations.map((destination) => (
            <button
              key={destination.id}
              className={`${styles.destination} ${selected?.id === destination.id ? styles.selected : ""}`}
              onClick={() => setSelectedId(destination.id)}
            >
              <span className={styles.destinationIcon}><CountryFlag countryId={destination.countryId} /><i>{destination.icon}</i></span>
              <div>
                <strong>{destination.name}</strong>
                <small>
                  Distância desde sua residência · risco {destination.risk}%
                </small>
                <p>{destination.description}</p>
              </div>
            </button>
          ))}
          {!visibleDestinations.length && <p className={styles.empty}>Nenhuma rota encontrada.</p>}
        </div>
      </section>

      {selected && (
        <section className={styles.planner}>
          <div className={styles.plannerHeader}>
            <div>
              <span>PLANEJAMENTO</span>
              <h4>
                {selected.icon} {selected.name}
              </h4>
            </div>
            <div>
              <small>Custo estimado</small>
              <strong>{formatMoney(state, cost)}</strong>
            </div>
          </div>
          <div className={styles.options}>
            <label>
              <span>Motivo</span>
              <select
                value={validPurpose}
                onChange={(event) =>
                  setPurpose(event.target.value as TravelPurpose)
                }
              >
                {availablePurposes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.icon} {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Conforto</span>
              <select
                value={comfort}
                onChange={(event) =>
                  setComfort(event.target.value as TravelComfort)
                }
              >
                {COMFORTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Duração</span>
              <select
                value={durationDays}
                onChange={(event) =>
                  setDurationDays(Number(event.target.value))
                }
              >
                {[3, 7, 14, 30, 60].map((days) => (
                  <option key={days} value={days}>
                    {days} dias
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Acompanhante</span>
              <select
                value={companionNpcId}
                onChange={(event) => setCompanionNpcId(event.target.value)}
              >
                <option value="">Viajar sozinho</option>
                {companions.map((npc) => (
                  <option key={npc.id} value={npc.id}>
                    {npc.name} {npc.surname} · {npc.relation}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!eligibility.allowed && (
            <div className={styles.ruleNotice}>🛡️ {eligibility.reason}</div>
          )}
          {estimate && (
            <details className={styles.breakdown}>
              <summary>Ver composição do preço</summary>
              <div>
                <span>
                  Transporte <b>{formatMoney(state, estimate.transport)}</b>
                </span>
                <span>
                  Hospedagem <b>{formatMoney(state, estimate.lodging)}</b>
                </span>
                <span>
                  Alimentação e gastos{" "}
                  <b>{formatMoney(state, estimate.dailyExpenses)}</b>
                </span>
                <span>
                  Seguro <b>{formatMoney(state, estimate.insurance)}</b>
                </span>
                {estimate.companion > 0 && (
                  <span>
                    Acompanhante <b>{formatMoney(state, estimate.companion)}</b>
                  </span>
                )}
              </div>
            </details>
          )}
          <div className={styles.tripSummary}>
            <span>😊 Potencial {selected.happiness >= 22 ? "muito renovador" : "renovador"}</span>
            <span>⚠️ Risco {selected.risk}%</span>
            <span>📍 {(estimate?.distance ?? 0).toLocaleString()} km</span>
            <button
              className="btn btn-primary"
              disabled={!canTravel}
              onClick={() =>
                onTakeTrip({
                  destinationId: selected.id,
                  purpose: validPurpose,
                  comfort,
                  durationDays,
                  companionNpcId: companionNpcId || undefined,
                })
              }
            >
              {!eligibility.allowed
                ? "Viagem bloqueada pela idade"
                : state.finances.balance < cost
                  ? "Saldo insuficiente"
                  : state.simulation.dayOfSimulation < travel.cooldownUntilDay
                    ? "Descansando da última viagem"
                    : "Confirmar viagem"}
            </button>
          </div>
        </section>
      )}

      <section>
        <div className={styles.sectionTitle}>
          <div>
            <span>DIÁRIO DE BORDO</span>
            <h4>Viagens realizadas</h4>
          </div>
          <small>{travel.totalDistance.toLocaleString()} km percorridos</small>
        </div>
        {travel.history.length ? (
          <div className={styles.history}>
            {[...travel.history]
              .reverse()
              .slice(0, 8)
              .map((record) => (
                <article key={record.id}>
                  <span>
                    {record.outcome === "great"
                      ? "🌟"
                      : record.outcome === "difficult"
                        ? "⛈️"
                        : "🧳"}
                  </span>
                  <div>
                    <strong>{record.destinationName}</strong>
                    <small>
                      {record.departedAt.year} · {record.durationDays} dias ·{" "}
                      {record.purpose}
                    </small>
                  </div>
                  <b>-{formatMoney(state, record.cost)}</b>
                </article>
              ))}
          </div>
        ) : (
          <div className={styles.empty}>
            Seu diário ainda está vazio. A primeira jornada pode mudar uma vida
            inteira.
          </div>
        )}
      </section>
    </div>
  );
}
