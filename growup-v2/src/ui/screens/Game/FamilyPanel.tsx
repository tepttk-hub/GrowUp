import { useState } from "react";
import type { GameState } from "../../../domain/GameState";
import styles from "./FamilyPanel.module.css";
import { formatMoney } from "../../../application/services/EconomyPresentationService";
import { CharacterPortrait } from "../../components/Character/CharacterPortrait";
import type { CharacterAppearance, Gender } from "../../../domain/GameState";
import type { NPC } from "../../../domain/characters/NPC";
import { cityNameAt, findCity } from "../../../domain/world/CityCatalog";

interface Props {
  state: GameState;
  onStartDating: (npcId: string) => void;
  onMarry: (npcId: string) => void;
  onHaveChild: (name: string) => void;
  onSeparate: () => void;
  disabled: boolean;
}
const relationLabel: Record<string, string> = {
  parent: "Pais",
  grandparent: "Avós",
  sibling: "Irmãos",
  partner: "Cônjuge",
  child: "Filhos",
};

const avatarFor = (person: Pick<NPC, 'id' | 'gender' | 'birthYear' | 'appearance'>, currentYear: number): { appearance: CharacterAppearance; gender: Gender; age: number } => {
  const seed = [...person.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0)
  const maleHair: CharacterAppearance['hairStyle'][] = ['short','curly','fade','sidepart','afro','waves','locs']
  const femaleHair: CharacterAppearance['hairStyle'][] = ['long','curly','braids','bun','afro','bob','ponytail','waves','locs']
  const colors: CharacterAppearance['hairColor'][] = ['black','dark_brown','brown','light_brown','blonde','red']
  const eyes: NonNullable<CharacterAppearance['eyeColor']>[] = ['dark_brown','brown','hazel','green','blue','gray']
  const gender: Gender = person.gender === 'female' ? 'female' : 'male'
  const age = Math.max(0, currentYear - person.birthYear)
  const stored = person.appearance as CharacterAppearance | undefined
  return { gender, age, appearance: stored ? { ...stored, hairColor: age > 58 ? 'gray' : stored.hairColor } : { skinTone: seed % 5, eyeColor: eyes[(seed * 3) % eyes.length], hairStyle: (gender === 'female' ? femaleHair : maleHair)[seed % (gender === 'female' ? femaleHair.length : maleHair.length)]!, hairColor: age > 58 ? 'gray' : colors[(seed * 5) % colors.length]! } }
}

function FamilyAvatar({ person, currentYear, eraId }: { person: NPC; currentYear: number; eraId?: string }) {
  const avatar = avatarFor(person, currentYear)
  return <CharacterPortrait appearance={avatar.appearance} gender={avatar.gender} ageYears={avatar.age} eraId={eraId} className={styles.familyAvatar} />
}

export function FamilyPanel({ state, onStartDating, onMarry, onHaveChild, onSeparate, disabled }: Props) {
  const [childName, setChildName] = useState('');
  const family = state.npcs.filter((npc) =>
    ["parent", "grandparent", "sibling", "partner", "child"].includes(
      npc.relation,
    ),
  );
  const partner = state.npcs.find(
    (npc) => npc.id === state.relationships.romanticPartnerId,
  );
  const dating = state.npcs.find((npc) => npc.id === state.relationships.datingPartnerId);
  const expecting = state.family.expectingChildAt;
  const candidates = state.npcs.filter(
    (npc) =>
      npc.status === "alive" &&
      ["friend", "classmate", "coworker"].includes(npc.relation) &&
      npc.affinity >= 40,
  );
  const grouped = ["grandparent", "parent", "sibling", "partner", "child"]
    .map((relation) => ({
      relation,
      people: family.filter((npc) => npc.relation === relation),
    }))
    .filter((group) => group.people.length);
  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <div>
          <span>FAMÍLIA E GERAÇÕES</span>
          <h3>Seu legado familiar</h3>
          <p>
            Acompanhe as pessoas que formam sua história através das gerações.
          </p>
        </div>
        <div className={styles.legacy}>
          <span>Geração</span>
          <strong>{state.family.generation}</strong>
          <small>
            Herança recebida: {formatMoney(state, state.family.inheritanceReceived)}
          </small>
        </div>
      </header>
      <section className={styles.overview}>
        <div>
          <span>💍</span>
          <small>Estado civil</small>
          <strong>{partner ? `Casado com ${partner.name}` : dating ? `Namorando ${dating.name}` : "Solteiro"}</strong>
        </div>
        <div>
          <span>👶</span>
          <small>Filhos</small>
          <strong>
            {family.filter((npc) => npc.relation === "child").length}
          </strong>
        </div>
        <div>
          <span>🌳</span>
          <small>Familiares conhecidos</small>
          <strong>{family.length}</strong>
        </div>
        <div>
          <span>👑</span>
          <small>Herdeiro</small>
          <strong>
            {state.npcs.find((npc) => npc.id === state.family.heirId)?.name ??
              "Não definido"}
          </strong>
        </div>
      </section>
      <div className={styles.actions}>
        {partner ? (
          <>
            <div>
              <strong>Construir a próxima geração</strong>
              <p>
                {expecting ? `A família está se preparando para ${state.family.plannedChildName}. Chegada prevista: ${expecting.day}/${expecting.month}/${expecting.year}.` : 'Planejar um filho inicia uma gravidez ou adoção coerente com a família. A chegada leva tempo e cria responsabilidades.'}
              </p>
            </div>
            <div className={styles.candidates}><input value={childName} onChange={(event) => setChildName(event.target.value)} maxLength={30} placeholder="Escolha o nome do bebê" aria-label="Nome do bebê" disabled={Boolean(expecting)} /><button className="btn btn-primary" disabled={disabled || Boolean(expecting) || state.simulation.exactAge.years < 18 || childName.trim().length < 2} onClick={() => { onHaveChild(childName); setChildName(''); }}>{expecting ? 'Aguardando chegada' : 'Planejar um filho'}</button></div>
            <button className="btn btn-secondary" disabled={disabled} onClick={onSeparate}>Conversar sobre separação</button>
          </>
        ) : dating ? (
          <><div><strong>Construir o relacionamento</strong><p>Vocês começaram a namorar. Continue interagindo na aba Relações; o pedido exige 18 anos, seis meses de namoro, afinidade 70 e cinco momentos compartilhados.</p></div><button className="btn btn-primary" disabled={disabled || state.simulation.exactAge.years < 18} onClick={() => onMarry(dating.id)}>Fazer pedido a {dating.name}</button></>
        ) : (
          <>
            <div>
              <strong>Formar uma família</strong>
              <p>
                Primeiro conversem e compartilhem ao menos três momentos. O namoro pode começar aos 16 anos com afinidade 55.
              </p>
            </div>
            {candidates.length ? (
              <div className={styles.candidates}>
                {candidates.map((candidate) => (
                  <button
                    key={candidate.id}
                    className="btn btn-primary"
                    disabled={disabled || state.simulation.exactAge.years < 16 || candidate.affinity < 55 || candidate.memories.filter(memory => memory.eventId.startsWith('friend.action.')).length < 3}
                    onClick={() => onStartDating(candidate.id)}
                  >
                    Conhecer melhor / namorar {candidate.name}
                  </button>
                ))}
              </div>
            ) : (
              <span className={styles.hint}>
                Nenhum relacionamento está pronto para casamento.
              </span>
            )}
          </>
        )}
      </div>
      <section className={styles.tree}>
        <div className={styles.title}>
          <span>ÁRVORE FAMILIAR</span>
          <h4>Gerações e Origens Conhecidas</h4>
        </div>
        <div className={styles.treeFlow}>
          {[
            { label: "Avós", people: family.filter((npc) => npc.relation === "grandparent") },
            { label: "Pais", people: family.filter((npc) => npc.relation === "parent") },
          ].map((level) => (
            <div className={styles.treeLevel} key={level.label}>
              <small>{level.label}</small>
              <div>
                {level.people.map((person) => (
                  <article key={person.id} className={person.status === "dead" ? styles.deceased : ""}>
                    <FamilyAvatar person={person} currentYear={state.simulation.currentDate.year} eraId={state.eraId} />
                    <strong>{person.name} {person.surname}</strong>
                    <small>{person.birthYear} · {person.status === "alive" ? "Vivo" : "Falecido"}</small>
                  </article>
                ))}
              </div>
            </div>
          ))}
          <div className={`${styles.treeLevel} ${styles.householdLevel}`}>
            <small>Sua geração</small>
            <div>
              {family.filter((npc) => npc.relation === "sibling").map((person) => (
                <article key={person.id}><FamilyAvatar person={person} currentYear={state.simulation.currentDate.year} eraId={state.eraId} /><strong>{person.name} {person.surname}</strong><small>Irmão/ã · {person.birthYear}</small></article>
              ))}
              <article className={styles.playerNode}><CharacterPortrait appearance={state.character.appearance} gender={state.character.gender} ageYears={state.simulation.exactAge.years} eraId={state.eraId} className={styles.familyAvatar} /><strong>{state.character.name} {state.character.surname}</strong><small>Você · {state.character.birthDate.year}</small></article>
              {partner && <article><FamilyAvatar person={partner} currentYear={state.simulation.currentDate.year} eraId={state.eraId} /><strong>{partner.name} {partner.surname}</strong><small>Cônjuge · {partner.birthYear}</small></article>}
            </div>
          </div>
          {family.some((npc) => npc.relation === "child") && <div className={styles.treeLevel}>
            <small>Filhos</small>
            <div>{family.filter((npc) => npc.relation === "child").map((person) => <article key={person.id}><FamilyAvatar person={person} currentYear={state.simulation.currentDate.year} eraId={state.eraId} /><strong>{person.name} {person.surname}</strong><small>{person.birthYear} · {person.status === "alive" ? "Vivo" : "Falecido"}</small></article>)}</div>
          </div>}
        </div>
        <div className={styles.registryTitle}>Detalhes dos familiares</div>
        {grouped.map((group) => (
          <div className={styles.generation} key={group.relation}>
            <h5>{relationLabel[group.relation]}</h5>
            <div>
              {group.people.map((person) => {
                const birthCountry =
                  person.migration?.birthCountryId ||
                  person.countryId ||
                  "brazil";
                const historyCount = person.migration?.history?.length || 0;
                const city = findCity(person.cityId ?? person.migration?.currentCityId);
                return (
                  <article
                    key={person.id}
                    className={person.status === "dead" ? styles.deceased : ""}
                  >
                    <FamilyAvatar person={person} currentYear={state.simulation.currentDate.year} eraId={state.eraId} />
                    <div>
                      <strong>
                        {person.name} {person.surname}
                      </strong>
                      <small>
                        Nascido em {person.birthYear} em{" "}
                        {city ? `${cityNameAt(city, person.birthYear)}, ` : ""}{birthCountry.toUpperCase()} · Afinidade{" "}
                        {Math.round(person.affinity)}
                      </small>
                      {person.goals?.[0] && <small>Desejo pessoal: {person.goals[0]}</small>}
                      {historyCount > 0 && (
                        <small
                          style={{ color: "#f59e0b", fontSize: "0.75rem" }}
                        >
                          ✈️ Imigrou {historyCount}x na vida
                        </small>
                      )}
                    </div>
                    <b>{person.status === "alive" ? "Vivo" : "Falecido"}</b>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </section>
      <section className={styles.history}>
        <div className={styles.title}>
          <span>HISTÓRIA FAMILIAR</span>
          <h4>Momentos importantes</h4>
        </div>
        {state.timeline.filter(
          (entry) =>
            entry.category === "family" || entry.category === "migration",
        ).length ? (
          state.timeline
            .filter(
              (entry) =>
                entry.category === "family" || entry.category === "migration",
            )
            .slice(-6)
            .reverse()
            .map((entry) => (
              <div key={entry.id}>
                <b>{entry.occurredAt.year}</b>
                <span>
                  <strong>{entry.titleKey}</strong>
                  <small>{entry.descriptionKey}</small>
                </span>
              </div>
            ))
        ) : (
          <p>A história da nova geração ainda está começando.</p>
        )}
      </section>
    </div>
  );
}
