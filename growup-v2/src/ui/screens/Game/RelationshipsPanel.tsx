import { useState } from "react";
import type { GameState } from "../../../domain/GameState";
import {
  FRIEND_ACTIONS,
  type FriendAction,
} from "../../../domain/relationships/RelationshipDefinition";
import { friendshipStage } from "../../../application/services/RelationshipService";
import styles from "./RelationshipsPanel.module.css";
import { CharacterPortrait } from "../../components/Character/CharacterPortrait";

interface Props {
  state: GameState;
  onAction: (npcId: string, action: FriendAction) => void;
  onMessage: (npcId: string, message: string) => string;
  onStartDating: (npcId: string) => void;
  disabled: boolean;
}
const relationName: Record<string, string> = {
  parent: "Pai/Mãe",
  grandparent: "Avô/Avó",
  sibling: "Irmão/Irmã",
  partner: "Parceiro",
  child: "Filho/Filha",
  friend: "Amigo",
  best_friend: "Melhor amigo",
  classmate: "Colega de escola",
  coworker: "Colega de trabalho",
  rival: "Rival",
};
const actionName: Record<FriendAction, string> = {
  talk: "Conversar",
  play: "Sair juntos",
  study_together: "Estudar juntos",
  invite_club: "Convidar para um grupo",
  help: "Ajudar",
  apologize: "Pedir desculpas",
  defend: "Defender",
  ignore: "Ignorar",
  end_friendship: "Encerrar vínculo",
};
const familyRelations = new Set(["parent", "grandparent", "sibling", "child"]);
const affinityDescription = (affinity: number) =>
  affinity >= 80
    ? "Vínculo muito próximo"
    : affinity >= 55
      ? "Relação de confiança"
      : affinity >= 25
        ? "Boa convivência"
        : affinity >= 0
          ? "Ainda se conhecendo"
          : "Relação difícil";

function contextualActionName(action: FriendAction, relation: string) {
  if (familyRelations.has(relation)) {
    const familyActions: Partial<Record<FriendAction, string>> = {
      talk: "Conversar em família",
      play: "Passar tempo juntos",
      study_together: "Pedir ajuda nos estudos",
      invite_club: "Convidar para uma atividade",
      help: "Ajudar em casa",
      defend: "Ficar ao lado desta pessoa",
      ignore: "Manter distância",
    };
    return familyActions[action] ?? actionName[action];
  }
  if (relation === "partner") {
    const partnerActions: Partial<Record<FriendAction, string>> = {
      talk: "Ter uma conversa sincera",
      play: "Sair juntos",
      study_together: "Aprender algo juntos",
      invite_club: "Planejar uma atividade",
      help: "Oferecer apoio",
      defend: "Demonstrar lealdade",
      ignore: "Pedir espaço",
    };
    return partnerActions[action] ?? actionName[action];
  }
  return actionName[action];
}
const memoryName: Record<string, string> = {
  talk: "Vocês tiveram uma conversa",
  play: "Vocês aproveitaram um tempo juntos",
  study_together: "Vocês estudaram juntos",
  invite_club: "Você fez um convite para um grupo",
  help: "Você ofereceu ajuda",
  apologize: "Você pediu desculpas",
  defend: "Você defendeu essa pessoa",
  ignore: "Você se afastou dessa pessoa",
  end_friendship: "Você encerrou a amizade",
};

function sharedMemoryName(eventId: string) {
  if (eventId.startsWith("family.birth."))
    return "Você passou a fazer parte desta família";
  if (eventId.startsWith("conversation."))
    return "Vocês tiveram uma conversa importante";
  return (
    memoryName[eventId.replace("friend.action.", "")] ??
    "Vocês viveram um momento importante juntos"
  );
}

export function RelationshipsPanel({
  state,
  onAction,
  onMessage,
  onStartDating,
  disabled,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(
    state.npcs[0]?.id ?? null,
  );
  const selected =
    state.npcs.find((npc) => npc.id === selectedId) ?? state.npcs[0];
  const selectedRecord = selected
    ? state.relationships.records.find((record) => record.npcId === selected.id)
    : undefined;
  const [message, setMessage] = useState("");
  const [lastResponse, setLastResponse] = useState("");
  const stage = friendshipStage(selected?.affinity ?? 0);
  const interactedToday =
    selected?.memories.some(
      (memory) =>
        memory.eventId.startsWith("friend.action.") &&
        memory.occurredAt.year === state.simulation.currentDate.year &&
        memory.occurredAt.month === state.simulation.currentDate.month &&
        memory.occurredAt.day === state.simulation.currentDate.day,
    ) ?? false;
  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <div>
          <span>LAÇOS DA SUA VIDA</span>
          <h3>Pessoas da sua vida</h3>
          <p>Relações guardam lembranças e continuam evoluindo com o tempo.</p>
        </div>
        <p className={styles.headerMessage}>
          Pessoas importantes aparecem primeiro. Abra um perfil para conversar e
          recordar a história de vocês.
        </p>
      </header>
      {!selected ? (
        <div className={styles.empty}>
          <span>👥</span>
          <h4>Sua história com outras pessoas ainda vai começar</h4>
          <p>
            Família, escola, trabalho e eventos apresentarão personagens
            persistentes.
          </p>
        </div>
      ) : (
        <div className={styles.layout}>
          <aside className={styles.people}>
            {state.npcs.map((npc) => (
              <button
                key={npc.id}
                className={npc.id === selected.id ? styles.selected : ""}
                onClick={() => setSelectedId(npc.id)}
              >
                <span>
                  {npc.name[0]}
                  {npc.surname[0]}
                </span>
                <div>
                  <strong>
                    {npc.name} {npc.surname}
                  </strong>
                  <small>{relationName[npc.relation] ?? npc.relation}</small>
                </div>
                <b>{affinityDescription(npc.affinity)}</b>
              </button>
            ))}
          </aside>
          <section className={styles.profile}>
            <div className={styles.identity}>
              <div className={styles.portraitWrap}>
                {selected.appearance ? (
                  <CharacterPortrait
                    appearance={{
                      ...selected.appearance,
                      eyeColor: selected.appearance.eyeColor ?? "dark_brown",
                      hairStyle: selected.appearance.hairStyle ?? "short",
                      hairColor: selected.appearance.hairColor ?? "brown",
                    }}
                    gender={selected.gender}
                    eraId={state.eraId}
                    ageYears={Math.max(
                      0,
                      state.simulation.currentDate.year - selected.birthYear,
                    )}
                  />
                ) : (
                  <span>
                    {selected.name[0]}
                    {selected.surname[0]}
                  </span>
                )}
              </div>
              <span>
                <small>
                  {relationName[selected.relation] ?? selected.relation}
                </small>
                <h4>
                  {selected.name} {selected.surname}
                </h4>
                <p>
                  {selected.status === "alive"
                    ? `Você conheceu esta pessoa pela ${selectedRecord?.origin === "school" ? "escola" : selectedRecord?.origin === "work" ? "carreira" : selectedRecord?.origin === "family" ? "família" : "vida social"}.`
                    : selected.status === "dead"
                      ? "Falecido"
                      : "Sem notícias recentes"}
                </p>
              </span>
            </div>
            <section className={styles.conversation}>
              <header>
                <div>
                  <small>CONVERSA DIRETA</small>
                  <strong>
                    {selected.mood === "angry"
                      ? "Irritado"
                      : selected.mood === "sad"
                        ? "Triste"
                        : selected.mood === "worried"
                          ? "Preocupado"
                          : selected.mood === "happy"
                            ? "Bem-humorado"
                            : selected.mood === "guarded"
                              ? "Reservado"
                              : "Calmo"}
                  </strong>
                </div>
                <span>
                  {(selected.dialogueHistory ?? []).length
                    ? "Esta pessoa se lembra das conversas"
                    : "Nenhuma conversa lembrada ainda"}
                </span>
              </header>
              {state.simulation.exactAge.years < 7 ? (
                <p className={styles.muted}>
                  Palavras ainda não contam toda a história. Presença, cuidado e
                  brincadeiras são a sua forma de se comunicar agora.
                </p>
              ) : (
                <>
                  <div className={styles.chatHistory}>
                    {(selected.dialogueHistory ?? [])
                      .slice(-4)
                      .map((entry, index) => (
                        <div key={`${entry.occurredAt.year}-${index}`}>
                          <p>
                            <b>Você</b>
                            {entry.playerText}
                          </p>
                          <p>
                            <b>{selected.name}</b>
                            {entry.npcText}
                          </p>
                        </div>
                      ))}
                    {lastResponse &&
                      !(selected.dialogueHistory ?? []).some(
                        (entry) => entry.npcText === lastResponse,
                      ) && <p className={styles.chatNotice}>{lastResponse}</p>}
                  </div>
                  <div className={styles.composer}>
                    <textarea
                      value={message}
                      maxLength={240}
                      placeholder={`Escreva para ${selected.name}...`}
                      onChange={(event) => setMessage(event.target.value)}
                    />
                    <button
                      disabled={
                        disabled ||
                        !message.trim() ||
                        selected.status !== "alive"
                      }
                      onClick={() => {
                        const response = onMessage(selected.id, message);
                        setLastResponse(response);
                        if (message.trim()) setMessage("");
                      }}
                    >
                      Enviar
                    </button>
                  </div>
                  <small className={styles.counter}>
                    Escolha as palavras com cuidado: esta pessoa vai se lembrar
                    da conversa.
                  </small>
                </>
              )}
            </section>
            <div className={styles.affinity}>
              <span>COMO ESTÁ A RELAÇÃO</span>
              <strong>{affinityDescription(selected.affinity)}</strong>
              <small>
                {stage.nextAt
                  ? "Continue convivendo para aprofundar este vínculo."
                  : "Vocês construíram uma história muito próxima."}
              </small>
            </div>
            <h5>
              {familyRelations.has(selected.relation)
                ? "Cuidar deste vínculo familiar"
                : selected.relation === "partner"
                  ? "Construir a vida a dois"
                  : "Interagir e construir a amizade"}
            </h5>
            {state.simulation.exactAge.years < 4 ? (
              <p className={styles.muted}>
                Nesta fase, seus vínculos crescem pelo cuidado dos adultos e
                pelos momentos que vocês vivem juntos.
              </p>
            ) : (
              <>
                {interactedToday && (
                  <p className={styles.cooldown}>
                    ✓ Vocês já passaram tempo juntos hoje. Avance o tempo antes
                    de interagir novamente.
                  </p>
                )}
                <div className={styles.actions}>
                  {FRIEND_ACTIONS.slice(0, 8).map((action) => (
                    <button
                      key={action.id}
                      disabled={
                        disabled ||
                        interactedToday ||
                        selected.status !== "alive" ||
                        state.character.attributes.energy < action.energyCost ||
                        selected.affinity < action.minAffinity ||
                        (state.simulation.exactAge.years < 6 &&
                          !["talk", "play"].includes(action.id))
                      }
                      onClick={() => onAction(selected.id, action.id)}
                    >
                      <strong>
                        {contextualActionName(action.id, selected.relation)}
                      </strong>
                      <small>⚡ {action.energyCost}</small>
                    </button>
                  ))}
                </div>
                {!familyRelations.has(selected.relation) &&
                  selected.relation !== "partner" &&
                  !state.relationships.datingPartnerId &&
                  !state.relationships.romanticPartnerId &&
                  state.simulation.exactAge.years >= 16 && (
                    <button
                      className="btn btn-primary"
                      disabled={
                        disabled ||
                        selected.affinity < 55 ||
                        selected.memories.filter((memory) =>
                          memory.eventId.startsWith("friend.action."),
                        ).length < 3
                      }
                      onClick={() => onStartDating(selected.id)}
                    >
                      {selected.affinity >= 55
                        ? `Convidar ${selected.name} para um encontro`
                        : `Construa mais afinidade com ${selected.name}`}
                    </button>
                  )}
              </>
            )}
            <h5>História compartilhada</h5>
            {selected.memories.length ? (
              <div className={styles.memories}>
                {[...selected.memories]
                  .reverse()
                  .slice(0, 6)
                  .map((memory, index) => {
                    return (
                      <div key={`${memory.eventId}-${index}`}>
                        <i className={styles[memory.sentiment]} />
                        <span>{sharedMemoryName(memory.eventId)}</span>
                        <small>
                          {memory.occurredAt.day}/{memory.occurredAt.month}/
                          {memory.occurredAt.year}
                        </small>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className={styles.muted}>
                Ainda não existem lembranças compartilhadas. Converse ou faça
                uma atividade para começar essa história.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
