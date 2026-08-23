import { useState } from "react";
import type { GameState } from "../../../domain/GameState";
import { MigrationService } from "../../../application/services/MigrationService";
import type {
  MigrationMotive,
  MigrationType,
  ResidenceStatus,
} from "../../../domain/migration/MigrationDefinition";
import { CountryFlag } from "../../components/Flag/CountryFlag";
import styles from "./MigrationPanel.module.css";
import { citiesFor, cityNameAt } from '../../../domain/world/CityCatalog'
import { ERA_DEFINITIONS } from '../../../domain/eras/EraDefinition'
import { MODE_DEFINITIONS, type GameModeId } from '../../../domain/modes/ModeDefinition'

interface Props {
  state: GameState;
  translate: (key: string) => string;
  onUpdateState: (newState: GameState) => void;
  disabled: boolean;
}

const AVAILABLE_DESTINATIONS = [
  { id: "egypt", label: "Egito 🇪🇬" },
  { id: "rome", label: "Roma antiga 🏛️" },
  { id: "greece", label: "Grécia 🇬🇷" },
  { id: "persia", label: "Pérsia 🦁" },
  { id: "england", label: "Inglaterra 🏴" },
  { id: "brazil", label: "Brasil 🇧🇷" },
  { id: "portugal", label: "Portugal 🇵🇹" },
  { id: "usa", label: "Estados Unidos 🇺🇸" },
  { id: "france", label: "França 🇫🇷" },
  { id: "germany", label: "Alemanha 🇩🇪" },
  { id: "italy", label: "Itália 🇮🇹" },
  { id: "japan", label: "Japão 🇯🇵" },
  { id: "canada", label: "Canadá 🇨🇦" },
  { id: "argentina", label: "Argentina 🇦🇷" },
  { id: "uk", label: "Reino Unido 🇬🇧" },
  { id: "spain", label: "Espanha 🇪🇸" },
  { id: "netherlands", label: "Países Baixos 🇳🇱" },
  { id: "mexico", label: "México 🇲🇽" },
  { id: "india", label: "Índia 🇮🇳" },
  { id: "south_africa", label: "África do Sul 🇿🇦" },
  { id: "south_korea", label: "Coreia do Sul 🇰🇷" },
  { id: "australia", label: "Austrália 🇦🇺" },
  { id: "sweden", label: "Suécia 🇸🇪" },
  { id: "norway", label: "Noruega 🇳🇴" },
  { id: "poland", label: "Polônia 🇵🇱" },
  { id: "turkey", label: "Turquia 🇹🇷" },
  { id: "china", label: "China 🇨🇳" },
  { id: "russia", label: "Rússia 🇷🇺" },
];

const PREHISTORIC_CAMPS = [
  { id: 'river_camp', label: 'Acampamento do Grande Rio', detail: 'Água abundante, pesca e risco de enchentes.' },
  { id: 'forest_edge', label: 'Clareira da Floresta', detail: 'Madeira, frutos e animais próximos.' },
  { id: 'stone_shelter', label: 'Abrigo das Rochas', detail: 'Proteção contra o clima e pouca área de coleta.' },
  { id: 'open_plains', label: 'Planície dos Rebanhos', detail: 'Boa caça, pouca proteção e longas caminhadas.' },
];

const RESIDENCE_LABELS: Record<ResidenceStatus, string> = {
  citizen: 'Cidadão', permanent_resident: 'Residente permanente', temporary_resident: 'Residente temporário',
  student_visa: 'Visto de estudante', work_visa: 'Visto de trabalho', refugee: 'Proteção humanitária', visitor: 'Visitante',
}
const CITIZENSHIP_LABELS: Record<string, string> = { birth_right: 'Cidadania de nascimento', blood_right: 'Cidadania por ascendência', naturalization: 'Naturalização', marriage: 'Cidadania por casamento', honorary: 'Cidadania honorária' }
const MOTIVE_LABELS: Record<string, string> = { job: 'Trabalho', education: 'Estudos', marriage: 'Casamento', economy: 'Condições de vida', family_reunion: 'Reunião familiar', refugee: 'Refúgio', return: 'Retorno ao país de origem' }
const MIGRATION_TYPE_LABELS: Record<string, string> = { voluntary: 'Mudança voluntária', forced: 'Deslocamento forçado', permanent: 'Mudança permanente', temporary: 'Mudança temporária', return: 'Retorno' }

export function MigrationPanel({ state, translate, onUpdateState, disabled }: Props) {
  const [selectedTarget, setSelectedTarget] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedMotive, setSelectedMotive] = useState<MigrationMotive>("job");
  const [selectedType] = useState<MigrationType>("permanent");
  const [selectedStatus, setSelectedStatus] =
    useState<ResidenceStatus>("work_visa");

  const migrationState =
    state.migration ||
    MigrationService.createInitialState(
      state.character.countryId,
      state.simulation.currentDate,
    );
  const migrationEligibility = MigrationService.getMigrationEligibility(state, {
    scope: "individual",
  });
  const naturalizationEligibility =
    MigrationService.getNaturalizationEligibility(state);
  const hasWorkOffer = selectedTarget ? state.eventFlags.includes(`foreign_job_offer_${selectedTarget}`) : false;
  const hasStudentEligibility = state.education.isEnrolled && state.education.level === 'higher';
  const targetCities = selectedTarget ? citiesFor(selectedTarget, state.simulation.currentDate.year) : [];
  const allowedCountryIds = MODE_DEFINITIONS[state.modeId as GameModeId]?.availableCountryIds ?? ERA_DEFINITIONS.find(era => era.id === state.eraId)?.availableCountryIds ?? [];
  const allowedDestinations = AVAILABLE_DESTINATIONS.filter(destination => allowedCountryIds.includes(destination.id));
  const localizedCountry = (countryId: string) => {
    const translated = translate(`country.${countryId}`)
    return translated === `country.${countryId}` ? AVAILABLE_DESTINATIONS.find(item => item.id === countryId)?.label.replace(/\s[\u{1F1E6}-\u{1F1FF}]{2}$/u, '') ?? countryId.toUpperCase() : translated
  }

  const currentCountryLabel =
    AVAILABLE_DESTINATIONS.find((d) => d.id === migrationState.currentCountryId)
      ?.label || migrationState.currentCountryId.toUpperCase();
  const birthCountryLabel =
    AVAILABLE_DESTINATIONS.find((d) => d.id === migrationState.birthCountryId)
      ?.label || migrationState.birthCountryId.toUpperCase();

  const handleMigrate = () => {
    if (!selectedTarget || disabled) return;
    const result = MigrationService.migrate(state, {
      targetCountryId: selectedTarget,
      targetCityId: state.eraId === 'stone_age' ? undefined : selectedCity || targetCities[0]?.id,
      type: selectedType,
      motive: state.eraId === 'stone_age' ? 'economy' : selectedMotive,
      scope: "individual",
      status: state.eraId === 'stone_age' ? 'temporary_resident' : selectedStatus,
      historicalContext: state.eraId === 'stone_age' ? 'Mudança entre acampamentos do clã' : undefined,
    });
    if (result.success && result.newState) {
      onUpdateState(result.newState);
      setSelectedTarget("");
      setSelectedCity('');
    }
  };

  const handleNaturalize = () => {
    if (disabled) return;
    const newState = MigrationService.grantCitizenship(
      state,
      migrationState.currentCountryId,
      "naturalization",
    );
    onUpdateState(newState);
  };

  const handleReturnHome = () => {
    if (
      disabled ||
      migrationState.currentCountryId === migrationState.birthCountryId
    )
      return;
    const result = MigrationService.migrate(state, {
      targetCountryId: migrationState.birthCountryId,
      type: "permanent",
      motive: "return",
      scope: "individual",
      status: "citizen",
    });
    if (result.success && result.newState) {
      onUpdateState(result.newState);
    }
  };

  if (state.eraId === 'stone_age') {
    return <div className={styles.panel}>
      <header className={styles.header}><div><span>TERRITÓRIO & ACAMPAMENTO</span><h3>Mudar com segurança</h3><p>Não existem países, vistos ou cidadanias. Mudanças representam acompanhar o clã ou, quando adulto, procurar outro acampamento.</p></div></header>
      <div className={styles.currentGrid}><div className={styles.card}><span className={styles.cardLabel}>🔥 Local atual</span><div className={styles.cardValue}>{PREHISTORIC_CAMPS.find(camp => camp.id === migrationState.currentCountryId)?.label ?? 'Acampamento de origem'}</div><small>Seu grupo compartilha abrigo, alimento e proteção.</small></div><div className={styles.card}><span className={styles.cardLabel}>🪶 Pertencimento</span><div className={styles.cardValue}>Clã de nascimento</div><small>Laços são sociais e familiares, não documentos.</small></div></div>
      <div className={styles.sectionTitle}><h4>🗺️ Possíveis territórios</h4></div>
      {!migrationEligibility.allowed && <div className={styles.ageRule}>🛡️ Crianças não mudam de acampamento sozinhas. Uma mudança familiar poderá acontecer por evento.</div>}
      <div className={styles.actionsGrid}>{PREHISTORIC_CAMPS.filter(camp => camp.id !== migrationState.currentCountryId).map(camp => <button key={camp.id} className={styles.actionButton} disabled={disabled || !migrationEligibility.allowed} onClick={() => setSelectedTarget(camp.id)}><strong>{selectedTarget === camp.id ? '✓ ' : ''}{camp.label}</strong><small>{camp.detail}</small></button>)}</div>
      <button className="btn btn-primary" disabled={disabled || !migrationEligibility.allowed || !selectedTarget} onClick={handleMigrate}>Conversar com o clã e partir</button>
      <div className={styles.sectionTitle}><h4>👣 Caminho percorrido</h4></div>
      {migrationState.history.length ? <div className={styles.historyTimeline}>{migrationState.history.map(item => <div key={item.id} className={styles.timelineItem}><div className={styles.timelineLeft}><span className={styles.timelineDate}>Ano {item.date.year} · {item.age} anos</span><div className={styles.timelineMove}>{PREHISTORIC_CAMPS.find(c => c.id === item.fromCountryId)?.label ?? 'Acampamento de origem'} ➔ {PREHISTORIC_CAMPS.find(c => c.id === item.toCountryId)?.label ?? item.toCountryId}</div></div></div>)}</div> : <p className={styles.emptyText}>Seu clã ainda permanece no território de origem.</p>}
    </div>
  }

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <div>
          <span>IMIGRAÇÃO & RESIDÊNCIA</span>
          <h3>Trajetória e Cidadania</h3>
          <p>
            Acompanhe sua naturalidade, residência atual, passaportes e
            deslocamentos.
          </p>
        </div>
      </header>

      <div className={styles.currentGrid}>
        <div className={styles.card}>
          <span className={styles.cardLabel}>📍 Residência Atual</span>
          <div className={styles.cardValue}>
            {currentCountryLabel}
            <span className={styles.badge}>
              {RESIDENCE_LABELS[migrationState.residenceStatus]}
            </span>
          </div>
          <small style={{ color: "#9ca3af", fontSize: "0.8rem" }}>
            Residente desde o ano {migrationState.residenceSince.year}
          </small>
        </div>

        <div className={styles.card}>
          <span className={styles.cardLabel}>
            👶 Naturalidade (Local de Nascimento)
          </span>
          <div className={styles.cardValue}>{birthCountryLabel}</div>
          <small style={{ color: "#9ca3af", fontSize: "0.8rem" }}>
            Cidadania atribuída ao nascer · origem inalterável
          </small>
        </div>

        <div className={styles.card}>
          <span className={styles.cardLabel}>🌍 Herança Cultural & Étnica</span>
          <div className={styles.cardValue}>
            {migrationState.nationalities
              .map((n) => {
                const label =
                  AVAILABLE_DESTINATIONS.find((d) => d.id === n)?.label ||
                  n.toUpperCase();
                return label;
              })
              .join(", ")}
          </div>
        </div>
      </div>

      <div className={styles.sectionTitle}>
        <h4>📜 Cidadanias e Passaportes Ativos</h4>
      </div>

      <div className={styles.citizenshipsList}>
        {migrationState.citizenships.map((cit) => {
          const label =
            AVAILABLE_DESTINATIONS.find((d) => d.id === cit.countryId)?.label ||
            cit.countryId.toUpperCase();
          return (
            <div key={cit.countryId} className={styles.citizenshipPill}>
              <span>🛂 {label}</span>
              <small>{CITIZENSHIP_LABELS[cit.type] ?? 'Forma de aquisição registrada'}</small>
              {cit.isPrimary && <span className={styles.badge}>Principal</span>}
            </div>
          );
        })}
      </div>

      <div className={styles.sectionTitle}>
        <h4>✈️ Ações de Migração e Vistos</h4>
      </div>

      <div className={styles.actionsGrid}>
        {migrationState.currentCountryId !== migrationState.birthCountryId && (
          <button
            className={styles.actionButton}
            onClick={handleReturnHome}
            disabled={disabled}
          >
            <strong>🏠 Retornar à Pátria de Origem</strong>
            <small>Voltar a viver em {birthCountryLabel}</small>
          </button>
        )}

        {!migrationState.citizenships.some(
          (c) => c.countryId === migrationState.currentCountryId,
        ) && (
          <button
            className={styles.actionButton}
            onClick={handleNaturalize}
            disabled={disabled || !naturalizationEligibility.allowed}
          >
            <strong>📜 Solicitar Naturalização / Cidadania</strong>
            <small>
              {naturalizationEligibility.allowed
                ? `Adquirir o passaporte de ${currentCountryLabel}`
                : naturalizationEligibility.reason}
            </small>
          </button>
        )}
      </div>

      <section className={styles.migrationPlanner}>
        <div className={styles.plannerHeading}>
          <div><span>PLANEJADOR DE MUDANÇA</span><h4>Construa um caminho legal para outro país</h4></div>
          <small>Destino → motivo → autorização</small>
        </div>
        {!migrationEligibility.allowed && (
          <div className={styles.ageRule}>
            🛡️ {migrationEligibility.reason} Mudanças familiares podem ocorrer
            por eventos e decisões dos responsáveis.
          </div>
        )}
        <div className={styles.destinationGrid}>
          {allowedDestinations.filter(d => d.id !== migrationState.currentCountryId).map(destination => (
            <button type="button" key={destination.id} className={selectedTarget === destination.id ? styles.destinationActive : ''} disabled={disabled || !migrationEligibility.allowed} onClick={() => { const available = citiesFor(destination.id, state.simulation.currentDate.year); setSelectedTarget(destination.id); setSelectedCity(available[0]?.id ?? ''); }}>
              <CountryFlag countryId={destination.id} alt={`Bandeira: ${destination.label}`} />
              <strong>{localizedCountry(destination.id)}</strong>
              <span>{selectedTarget === destination.id ? '✓ destino escolhido' : 'Selecionar'}</span>
            </button>
          ))}
        </div>
        <div className={styles.pathwayGrid}>
          <label>
            <span>2 · Cidade de destino</span>
            <select value={selectedCity} onChange={event => setSelectedCity(event.target.value)} disabled={disabled || !selectedTarget}>
              {targetCities.map(city => <option key={city.id} value={city.id}>{cityNameAt(city, state.simulation.currentDate.year)}</option>)}
            </select>
          </label>
          <label>
            <span>3 · Motivo da mudança</span>
            <select
              value={selectedMotive}
              onChange={(e) =>
                setSelectedMotive(e.target.value as MigrationMotive)
              }
              disabled={disabled || !migrationEligibility.allowed}
            >
              <option value="job">Trabalho / Carreira 💼</option>
              <option value="education">Estudos / Universidade 🎓</option>
              <option value="marriage">Casamento 💍</option>
              <option value="economy">Busca por Melhores Condições 💰</option>
              <option value="family_reunion">Reunião Familiar 👨‍👩‍👧</option>
              <option value="refugee">Refúgio de Guerra 🕊️</option>
            </select>
          </label>
          <label>
            <span>4 · Autorização necessária</span>
            <select
              value={selectedStatus}
              onChange={(e) =>
                setSelectedStatus(e.target.value as ResidenceStatus)
              }
              disabled={disabled || !migrationEligibility.allowed}
            >
              <option value="work_visa">Visto de Trabalho</option>
              <option value="student_visa">Visto de Estudante</option>
              <option value="temporary_resident">Residência Temporária</option>
            </select>
          </label>
        </div>

        {selectedTarget && selectedStatus === 'work_visa' && !hasWorkOffer && <div className={styles.ageRule}>📱 Antes do visto, abra o telefone e conquiste uma oferta de trabalho em {AVAILABLE_DESTINATIONS.find(item => item.id === selectedTarget)?.label ?? selectedTarget}.</div>}
        {selectedStatus === 'student_visa' && !hasStudentEligibility && <div className={styles.ageRule}>🎓 O visto de estudante exige matrícula ativa no ensino superior.</div>}

        <button
          className={styles.confirmMigration}
          onClick={handleMigrate}
          disabled={
            disabled || !selectedTarget || !migrationEligibility.allowed ||
            (selectedStatus === 'work_visa' && !hasWorkOffer) ||
            (selectedStatus === 'student_visa' && !hasStudentEligibility)
          }
        >
          Enviar solicitação de mudança
        </button>
      </section>

      <div className={styles.sectionTitle}>
        <h4>🗺️ Histórico da Trajetória Migratória</h4>
      </div>

      {migrationState.history.length === 0 ? (
        <p className={styles.emptyText}>
          Você permaneceu em seu país de nascimento durante toda a vida.
        </p>
      ) : (
        <div className={styles.historyTimeline}>
          {migrationState.history.map((item) => {
            const fromName =
              AVAILABLE_DESTINATIONS.find((d) => d.id === item.fromCountryId)
                ?.label || item.fromCountryId.toUpperCase();
            const toName =
              AVAILABLE_DESTINATIONS.find((d) => d.id === item.toCountryId)
                ?.label || item.toCountryId.toUpperCase();
            return (
              <div key={item.id} className={styles.timelineItem}>
                <div className={styles.timelineLeft}>
                  <span className={styles.timelineDate}>
                    Ano {item.date.year} (Aos {item.age} Anos)
                  </span>
                  <div className={styles.timelineMove}>
                    {fromName} ➔ {toName}
                  </div>
                  <span className={styles.timelineMotive}>
                    Motivo: {MOTIVE_LABELS[item.motive] ?? item.motive} · Situação: {RESIDENCE_LABELS[item.status]} · {MIGRATION_TYPE_LABELS[item.type] ?? item.type}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
