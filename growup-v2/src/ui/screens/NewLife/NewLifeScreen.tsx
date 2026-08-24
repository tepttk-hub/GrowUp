import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGameStore } from "../../../state/gameStore";
import { GAME_EVENTS } from "../../../data/events/GameEventCatalog";
import { ERA_DEFINITIONS } from "../../../domain/eras/EraDefinition";
import { MODE_DEFINITIONS } from "../../../domain/modes/ModeDefinition";
import type { NewLifeDraftState } from "../../../domain/modes/ModeDefinition";
import { CountryFlag } from "../../components/Flag/CountryFlag";
import { CharacterPortrait } from "../../components/Character/CharacterPortrait";
import {
  EYE_COLORS,
  HAIR_COLORS,
  hairStylesForGender,
  SKIN_COLORS,
} from "../../../domain/appearance/AppearanceCatalog";
import type { CharacterAppearance, Gender } from "../../../domain/GameState";
import styles from "./NewLifeScreen.module.css";
import {
  citiesFor,
  cityNameAt,
  findCity,
} from "../../../domain/world/CityCatalog";
import { formatYear } from "../../../domain/time/SimulationDate";
import {
  getLaunchEra,
  getPublicEraPacks,
} from "../../../domain/eras/EraRegistry";
import { isLaunchModeVisible } from "../../../config/ReleaseConfiguration";

const WW2_COUNTRIES = MODE_DEFINITIONS.ww2.availableCountryIds ?? [];
const MODE_INFO = {
  normal: {
    icon: "✦",
    kicker: "SUA ESCOLHA",
    title: "Vida personalizada",
    short: "Crie cada detalhe",
  },
  random: {
    icon: "⚄",
    kicker: "SURPREENDA-ME",
    title: "Vida aleatória",
    short: "O destino decide",
  },
  famous: {
    icon: "♛",
    kicker: "OUTRA HISTÓRIA",
    title: "Vida histórica",
    short: "Viva uma biografia",
  },
  ww2: {
    icon: "✹",
    kicker: "1939—1945",
    title: "Segunda Guerra",
    short: "Sobreviva ao período",
  },
} as const;
const PUBLIC_MODE_IDS = (
  Object.keys(MODE_INFO) as Array<keyof typeof MODE_INFO>
).filter(isLaunchModeVisible);
const PUBLIC_ERAS = getPublicEraPacks().map((pack) => pack.definition);
const ERA_ICONS: Record<string, string> = {
  stone_age: "🪨",
  ancient_age: "🏛",
  middle_ages: "♜",
  exploration_age: "⚓",
  modern_age: "⚙",
  contemporary_age: "◈",
};
const CLASS_INFO: Record<string, { icon: string; detail: string }> = {
  poor: {
    icon: "🌾",
    detail: "Origem simples; carteira pessoal começa em zero",
  },
  middle: {
    icon: "🏠",
    detail: "Família estável; carteira pessoal começa em zero",
  },
  wealthy: {
    icon: "💎",
    detail: "Rede privilegiada; carteira pessoal começa em zero",
  },
  nobility: {
    icon: "♕",
    detail: "Prestígio familiar; carteira pessoal começa em zero",
  },
};
const FAMILY_INFO: Record<string, { icon: string; detail: string }> = {
  small: { icon: "👪", detail: "Poucos parentes e laços próximos" },
  large: { icon: "👨‍👩‍👧‍👦", detail: "Uma casa cheia de histórias" },
};
const FAMOUS_CHARACTERS: Array<{
  id: string;
  name: string;
  country: string;
  era: string;
  year: number;
  bio: string;
  monogram: string;
  gender: Gender;
  appearance: CharacterAppearance;
  previewAge: number;
}> = [
  {
    id: "napoleon",
    name: "Napoleon Bonaparte",
    country: "france",
    era: "modern_age",
    year: 1769,
    bio: "famous.napoleon.bio",
    monogram: "NB",
    gender: "male",
    appearance: {
      skinTone: 0,
      eyeColor: "blue",
      hairStyle: "sidepart",
      hairColor: "dark_brown",
    },
    previewAge: 38,
  },
  {
    id: "cleopatra",
    name: "Cleopatra VII",
    country: "egypt",
    era: "ancient_age",
    year: -69,
    bio: "famous.cleopatra.bio",
    monogram: "CV",
    gender: "female",
    appearance: {
      skinTone: 2,
      eyeColor: "hazel",
      hairStyle: "braids",
      hairColor: "black",
    },
    previewAge: 30,
  },
  {
    id: "vinci",
    name: "Leonardo da Vinci",
    country: "italy",
    era: "exploration_age",
    year: 1452,
    bio: "famous.vinci.bio",
    monogram: "LV",
    gender: "male",
    appearance: {
      skinTone: 0,
      eyeColor: "hazel",
      hairStyle: "long",
      hairColor: "brown",
    },
    previewAge: 45,
  },
  {
    id: "einstein",
    name: "Albert Einstein",
    country: "germany",
    era: "contemporary_age",
    year: 1879,
    bio: "famous.einstein.bio",
    monogram: "AE",
    gender: "male",
    appearance: {
      skinTone: 0,
      eyeColor: "brown",
      hairStyle: "curly",
      hairColor: "dark_brown",
    },
    previewAge: 50,
  },
  {
    id: "zheng_he",
    name: "Zheng He",
    country: "china",
    era: "exploration_age",
    year: 1371,
    bio: "famous.zhenghe.bio",
    monogram: "ZH",
    gender: "male",
    appearance: {
      skinTone: 1,
      eyeColor: "dark_brown",
      hairStyle: "sidepart",
      hairColor: "black",
    },
    previewAge: 45,
  },
  {
    id: "pele",
    name: "Pelé",
    country: "brazil",
    era: "contemporary_age",
    year: 1940,
    bio: "famous.pele.bio",
    monogram: "PE",
    gender: "male",
    appearance: {
      skinTone: 3,
      eyeColor: "dark_brown",
      hairStyle: "short",
      hairColor: "black",
    },
    previewAge: 29,
  },
  {
    id: "picasso",
    name: "Pablo Picasso",
    country: "spain",
    era: "modern_age",
    year: 1881,
    bio: "famous.picasso.bio",
    monogram: "PP",
    gender: "male",
    appearance: {
      skinTone: 0,
      eyeColor: "dark_brown",
      hairStyle: "bald",
      hairColor: "gray",
    },
    previewAge: 65,
  },
];

function getEraQuickChips(eraId: string) {
  const chips: Record<string, Array<{ label: string; year: number }>> = {
    stone_age: [
      { label: "Paleolítico", year: -10000 },
      { label: "Primeiras aldeias", year: -7000 },
      { label: "Mesolítico", year: -5000 },
      { label: "Neolítico", year: -3500 },
    ],
    ancient_age: [
      { label: "Egito", year: -3000 },
      { label: "Grécia", year: -500 },
      { label: "Roma", year: -100 },
      { label: "Império Romano", year: 300 },
    ],
    middle_ages: [
      { label: "Alta Idade Média", year: 600 },
      { label: "Feudalismo", year: 1000 },
      { label: "Cavaleiros", year: 1200 },
      { label: "Baixa Idade Média", year: 1350 },
    ],
    exploration_age: [
      { label: "Descobrimentos", year: 1500 },
      { label: "Navegações", year: 1550 },
      { label: "Século XVII", year: 1650 },
      { label: "Século XVIII", year: 1720 },
    ],
    modern_age: [
      { label: "Revolução Industrial", year: 1750 },
      { label: "Independências", year: 1822 },
      { label: "Abolição", year: 1888 },
      { label: "Fim do século", year: 1899 },
    ],
    contemporary_age: [
      { label: "Anos 50", year: 1950 },
      { label: "Anos 80", year: 1980 },
      { label: "Anos 2000", year: 2000 },
      { label: "Hoje", year: 2026 },
    ],
  };
  return chips[eraId] ?? chips.contemporary_age!;
}

interface Props {
  onNavigate: (screen: string) => void;
}

export function NewLifeScreen({ onNavigate }: Props) {
  const { t, i18n } = useTranslation();
  const formatHistoricalYear = (year: number) =>
    formatYear(year, i18n.language);
  const { newLife, loadEvents } = useGameStore();
  const requestedEraId =
    typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem("growalife_newlife_era")
      : null;
  const requestedModeId =
    typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem("growalife_newlife_mode")
      : null;
  const requestedEra =
    PUBLIC_ERAS.find((item) => item.id === requestedEraId) ?? getLaunchEra();
  const [draft, setDraft] = useState<NewLifeDraftState>({
    selectedModeId: requestedModeId === "random" ? "random" : "normal",
    custom: {
      name: "",
      gender: "male",
      skinTone: 0,
      eyeColor: "dark_brown",
      hairStyle: "short",
      hairColor: "brown",
      faceShape: "oval",
      eyeShape: "soft",
      freckles: false,
      eraId: requestedEra.id,
      countryId: requestedEra.availableCountryIds[0]!,
      cityId: undefined,
      randomCity: true,
      birthYear: requestedEra.birthYearRange.maximumBirthYear,
      socialClass: "middle",
      familyType: "small",
    },
    famous: { selectedFamousId: "napoleon" },
    worldWarTwo: { countryId: "brazil" },
  });
  const [famousSearch, setFamousSearch] = useState("");
  const [countrySearch, setCountrySearch] = useState("");
  const [creationStep, setCreationStep] = useState<0 | 1 | 2>(0);
  const era = useMemo(
    () =>
      ERA_DEFINITIONS.find((item) => item.id === draft.custom.eraId) ??
      ERA_DEFINITIONS[0]!,
    [draft.custom.eraId],
  );
  const famous =
    FAMOUS_CHARACTERS.find(
      (item) => item.id === draft.famous.selectedFamousId,
    ) ?? FAMOUS_CHARACTERS[0]!;
  const availableCountries = era.availableCountryIds ?? ["brazil"];
  const filteredCountries = availableCountries.filter((country) =>
    t(`country.${country}`)
      .toLowerCase()
      .includes(countrySearch.trim().toLowerCase()),
  );
  const selectedCountry =
    draft.selectedModeId === "ww2"
      ? draft.worldWarTwo.countryId
      : draft.selectedModeId === "famous"
        ? famous.country
        : draft.custom.countryId;
  const availableCities = useMemo(
    () => citiesFor(draft.custom.countryId, draft.custom.birthYear),
    [draft.custom.birthYear, draft.custom.countryId],
  );
  const selectedCity = findCity(draft.custom.cityId);

  const updateCustom = (changes: Partial<NewLifeDraftState["custom"]>) =>
    setDraft((previous) => ({
      ...previous,
      custom: { ...previous.custom, ...changes },
    }));
  const selectGender = (gender: "male" | "female") => updateCustom({ gender });
  const selectEra = (eraId: string) => {
    const next = ERA_DEFINITIONS.find((item) => item.id === eraId);
    if (!next) return;
    const birthYear = Math.max(
      next.birthYearRange.minimumBirthYear,
      Math.min(next.birthYearRange.maximumBirthYear, draft.custom.birthYear),
    );
    updateCustom({
      eraId,
      birthYear,
      countryId: next.availableCountryIds.includes(draft.custom.countryId)
        ? draft.custom.countryId
        : next.availableCountryIds[0]!,
      cityId: undefined,
      randomCity: true,
    });
  };
  const selectYear = (value: number) => {
    const birthYear = Math.max(
      era.birthYearRange.minimumBirthYear,
      Math.min(era.birthYearRange.maximumBirthYear, value),
    );
    const cityStillExists = draft.custom.cityId
      ? citiesFor(draft.custom.countryId, birthYear).some(
          (city) => city.id === draft.custom.cityId,
        )
      : true;
    updateCustom({
      birthYear,
      ...(cityStillExists ? {} : { cityId: undefined, randomCity: true }),
    });
  };

  const startLife = () => {
    loadEvents(GAME_EVENTS);
    if (draft.selectedModeId === "normal") {
      const availableStyles = hairStylesForGender(draft.custom.gender).filter(
        (item) => item.id !== "bald",
      );
      const naturalColors = HAIR_COLORS.filter(
        (item) => item.natural && item.id !== "gray",
      );
      newLife({
        modeId: "normal",
        eraId: draft.custom.eraId,
        characterName: draft.custom.name || undefined,
        gender: draft.custom.gender,
        countryId: draft.custom.countryId,
        cityId: draft.custom.randomCity ? undefined : draft.custom.cityId,
        socialClass: draft.custom.socialClass,
        familyType: draft.custom.familyType,
        birthYear: draft.custom.birthYear,
        appearance: {
          skinTone: draft.custom.skinTone,
          eyeColor: draft.custom.eyeColor,
          hairStyle:
            availableStyles[Math.floor(Math.random() * availableStyles.length)]!
              .id,
          hairColor:
            naturalColors[Math.floor(Math.random() * naturalColors.length)]!.id,
          faceShape: draft.custom.faceShape,
          eyeShape: draft.custom.eyeShape,
          freckles: draft.custom.freckles,
        },
      });
    }
    if (draft.selectedModeId === "random")
      newLife({ modeId: "random", eraId: getLaunchEra().id });
    if (draft.selectedModeId === "famous") {
      const [name, ...surname] = famous.name.split(" ");
      newLife({
        modeId: "famous",
        eraId: famous.era,
        countryId: famous.country,
        characterName: name,
        characterSurname: surname.join(" "),
        birthYear: famous.year,
        gender: famous.gender,
        appearance: famous.appearance,
      });
    }
    if (draft.selectedModeId === "ww2")
      newLife({ modeId: "ww2", countryId: draft.worldWarTwo.countryId });
    onNavigate("game");
  };

  const previewName =
    draft.selectedModeId === "normal"
      ? draft.custom.name.trim() || "Personagem sem nome"
      : draft.selectedModeId === "random"
        ? "Uma vida desconhecida"
        : draft.selectedModeId === "famous"
          ? famous.name
          : "Uma vida durante a guerra";
  const previewYear =
    draft.selectedModeId === "ww2"
      ? 1939
      : draft.selectedModeId === "famous"
        ? famous.year
        : draft.custom.birthYear;
  const previewEra =
    draft.selectedModeId === "ww2"
      ? "Segunda Guerra Mundial"
      : t(
          ERA_DEFINITIONS.find(
            (item) =>
              item.id ===
              (draft.selectedModeId === "famous"
                ? famous.era
                : draft.custom.eraId),
          )?.localizationKey ?? "era.contemporary_age",
        );

  return (
    <main className={styles.container}>
      <div className={styles.ambient} />
      <header className={styles.header}>
        <button className={styles.back} onClick={() => onNavigate("menu")}>
          ← <span>{t("nav.back")}</span>
        </button>
        <div className={styles.heading}>
          <small>ANTES DO PRIMEIRO DIA</small>
          <h1>Crie uma nova vida</h1>
        </div>
        <div className={styles.progress}>
          <span>ORIGEM</span>
          <i>
            <b />
          </i>
          <small>Suas escolhas moldam as primeiras oportunidades</small>
        </div>
      </header>

      <nav className={styles.modeNav}>
        {PUBLIC_MODE_IDS.map((mode) => {
          const info = MODE_INFO[mode];
          return (
            <button
              key={mode}
              className={draft.selectedModeId === mode ? styles.activeMode : ""}
              onClick={() => {
                setCreationStep(0);
                setDraft((previous) => ({
                  ...previous,
                  selectedModeId: mode,
                }));
              }}
            >
              <i>{info.icon}</i>
              <span>
                <small>{info.kicker}</small>
                <strong>{info.title}</strong>
                <em>{info.short}</em>
              </span>
              {draft.selectedModeId === mode && <b>✓</b>}
            </button>
          );
        })}
      </nav>

      <div className={styles.workspace}>
        <aside className={styles.preview}>
          <div className={styles.previewTop}>
            <span>PRÉVIA DA SUA HISTÓRIA</span>
            <small>CAPÍTULO 01 · NASCIMENTO</small>
          </div>
          <div className={styles.portraitStage}>
            <div className={styles.halo} />
            <CharacterPortrait
              appearance={
                draft.selectedModeId === "famous"
                  ? famous.appearance
                  : {
                      skinTone: draft.custom.skinTone,
                      eyeColor: draft.custom.eyeColor,
                      hairStyle: draft.custom.hairStyle,
                      hairColor: draft.custom.hairColor,
                      faceShape: draft.custom.faceShape,
                      eyeShape: draft.custom.eyeShape,
                      freckles: draft.custom.freckles,
                    }
              }
              gender={
                draft.selectedModeId === "famous"
                  ? famous.gender
                  : draft.custom.gender
              }
              eraId={
                draft.selectedModeId === "ww2"
                  ? "ww2"
                  : draft.selectedModeId === "famous"
                    ? famous.era
                    : draft.custom.eraId
              }
              className={styles.avatarPortrait}
              ageYears={
                draft.selectedModeId === "famous"
                  ? famous.previewAge
                  : draft.selectedModeId === "ww2"
                    ? 18
                    : 0
              }
            />
            <div className={styles.flagSeal}>
              <CountryFlag
                countryId={selectedCountry}
                className={styles.previewFlag}
              />
            </div>
          </div>
          <div className={styles.identityCard}>
            <small>{MODE_INFO[draft.selectedModeId].title.toUpperCase()}</small>
            <h2>{previewName}</h2>
            <p>
              <span>{formatHistoricalYear(previewYear)}</span>
              <i /> <span>{previewEra}</span>
            </p>
            {draft.selectedModeId === "ww2" && (
              <p className={styles.cityPreview}>
                18 anos · 1º de janeiro de 1939
              </p>
            )}
            {draft.selectedModeId === "normal" && (
              <p className={styles.cityPreview}>
                {draft.custom.randomCity
                  ? "Cidade sorteada ao nascer"
                  : selectedCity
                    ? cityNameAt(selectedCity, draft.custom.birthYear)
                    : "Escolha uma cidade"}
              </p>
            )}
          </div>
          <div className={styles.originSummary}>
            <div>
              <span>
                {ERA_ICONS[
                  draft.selectedModeId === "famous"
                    ? famous.era
                    : draft.custom.eraId
                ] ?? "✹"}
              </span>
              <small>ÉPOCA</small>
              <strong>{previewEra}</strong>
            </div>
            <div>
              <CountryFlag
                countryId={selectedCountry}
                className={styles.miniFlag}
              />
              <small>ORIGEM</small>
              <strong>{t(`country.${selectedCountry}`)}</strong>
            </div>
            <div>
              <span>{CLASS_INFO[draft.custom.socialClass]?.icon ?? "❔"}</span>
              <small>CONDIÇÃO</small>
              <strong>
                {draft.selectedModeId === "normal"
                  ? t(`class.${draft.custom.socialClass}`)
                  : "Definida pela história"}
              </strong>
            </div>
          </div>
          <blockquote>
            “Toda grande história começou com alguém que ainda não sabia quem se
            tornaria.”
          </blockquote>
        </aside>

        <section className={styles.builder}>
          {draft.selectedModeId === "normal" && (
            <>
              <nav className={styles.wizardNav} aria-label="Etapas da criação">
                {[
                  ["01", "Identidade"],
                  ["02", "Origem"],
                  ["03", "Família"],
                ].map(([number, label], index) => (
                  <button
                    key={number}
                    className={
                      creationStep === index
                        ? styles.wizardActive
                        : creationStep > index
                          ? styles.wizardDone
                          : ""
                    }
                    onClick={() => setCreationStep(index as 0 | 1 | 2)}
                  >
                    <b>{creationStep > index ? "✓" : number}</b>
                    <span>{label}</span>
                  </button>
                ))}
              </nav>
              {creationStep === 0 && (
                <section className={styles.chapter}>
                  <header>
                    <b>01</b>
                    <div>
                      <small>IDENTIDADE</small>
                      <h3>Quem está chegando ao mundo?</h3>
                    </div>
                  </header>
                  <div className={styles.identityGrid}>
                    <label className={styles.textField}>
                      <span>Nome da personagem</span>
                      <input
                        value={draft.custom.name}
                        onChange={(event) =>
                          updateCustom({ name: event.target.value })
                        }
                        placeholder="Digite o primeiro nome..."
                        maxLength={30}
                      />
                      <small>
                        Se deixar vazio, o jogo escolherá um nome da época.
                      </small>
                    </label>
                    <div className={styles.optionField}>
                      <span>Gênero</span>
                      <div className={styles.segmented}>
                        <button
                          className={
                            draft.custom.gender === "male"
                              ? styles.selected
                              : ""
                          }
                          onClick={() => selectGender("male")}
                        >
                          ♂ Masculino
                        </button>
                        <button
                          className={
                            draft.custom.gender === "female"
                              ? styles.selected
                              : ""
                          }
                          onClick={() => selectGender("female")}
                        >
                          ♀ Feminino
                        </button>
                      </div>
                    </div>
                    <div className={styles.optionField}>
                      <span>Tom de pele</span>
                      <div className={styles.skinChoices}>
                        {SKIN_COLORS.map((color, index) => (
                          <button
                            key={color}
                            title={`Tom ${index + 1}`}
                            className={
                              draft.custom.skinTone === index
                                ? styles.selectedSkin
                                : ""
                            }
                            style={{ background: color }}
                            onClick={() => updateCustom({ skinTone: index })}
                          />
                        ))}
                      </div>
                    </div>
                    <div className={styles.optionField}>
                      <span>Cor dos olhos</span>
                      <div className={styles.eyeChoices}>
                        {EYE_COLORS.map((eye) => (
                          <button
                            key={eye.id}
                            title={eye.label}
                            aria-label={eye.label}
                            className={
                              draft.custom.eyeColor === eye.id
                                ? styles.selectedEye
                                : ""
                            }
                            style={{ background: eye.color }}
                            onClick={() => updateCustom({ eyeColor: eye.id })}
                          />
                        ))}
                      </div>
                      <small>
                        Essa característica não poderá ser alterada durante a
                        vida.
                      </small>
                    </div>
                    <div className={styles.optionField}>
                      <span>Formato do rosto</span>
                      <div className={styles.traitChoices}>
                        {(
                          [
                            ["oval", "Oval"],
                            ["round", "Redondo"],
                            ["square", "Quadrado"],
                            ["long", "Alongado"],
                            ["heart", "Coração"],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            className={
                              draft.custom.faceShape === id
                                ? styles.selectedTrait
                                : ""
                            }
                            onClick={() => updateCustom({ faceShape: id })}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={styles.optionField}>
                      <span>Olhar</span>
                      <div className={styles.traitChoices}>
                        {(
                          [
                            ["soft", "Suave"],
                            ["round", "Redondo"],
                            ["narrow", "Estreito"],
                            ["wide", "Aberto"],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            className={
                              draft.custom.eyeShape === id
                                ? styles.selectedTrait
                                : ""
                            }
                            onClick={() => updateCustom({ eyeShape: id })}
                          >
                            {label}
                          </button>
                        ))}
                        <button
                          className={
                            draft.custom.freckles ? styles.selectedTrait : ""
                          }
                          onClick={() =>
                            updateCustom({ freckles: !draft.custom.freckles })
                          }
                        >
                          Sardas
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {creationStep === 1 && (
                <section className={styles.chapter}>
                  <header>
                    <b>02</b>
                    <div>
                      <small>TEMPO E LUGAR</small>
                      <h3>Onde esta história começa?</h3>
                    </div>
                  </header>
                  <div className={styles.eraGrid}>
                    {PUBLIC_ERAS.map((item) => (
                      <button
                        key={item.id}
                        className={
                          draft.custom.eraId === item.id
                            ? styles.selectedEra
                            : ""
                        }
                        onClick={() => selectEra(item.id)}
                      >
                        <i>{ERA_ICONS[item.id]}</i>
                        <span>
                          <strong>{t(item.localizationKey)}</strong>
                          <small>
                            {formatHistoricalYear(
                              item.birthYearRange.minimumBirthYear,
                            )}{" "}
                            —{" "}
                            {formatHistoricalYear(
                              item.birthYearRange.maximumBirthYear,
                            )}
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className={styles.yearPanel}>
                    <div>
                      <small>ANO DE NASCIMENTO</small>
                      <strong>
                        {formatHistoricalYear(draft.custom.birthYear)}
                      </strong>
                      <span>
                        Escolha um momento marcante ou ajuste livremente.
                      </span>
                    </div>
                    <div className={styles.yearControl}>
                      <button
                        onClick={() => selectYear(draft.custom.birthYear - 1)}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={draft.custom.birthYear}
                        min={era.birthYearRange.minimumBirthYear}
                        max={era.birthYearRange.maximumBirthYear}
                        onChange={(event) =>
                          selectYear(Number(event.target.value))
                        }
                      />
                      <button
                        onClick={() => selectYear(draft.custom.birthYear + 1)}
                      >
                        +
                      </button>
                    </div>
                    <input
                      className={styles.range}
                      type="range"
                      min={era.birthYearRange.minimumBirthYear}
                      max={era.birthYearRange.maximumBirthYear}
                      value={draft.custom.birthYear}
                      onChange={(event) =>
                        selectYear(Number(event.target.value))
                      }
                    />
                    <div className={styles.yearChips}>
                      {getEraQuickChips(draft.custom.eraId).map((chip) => (
                        <button
                          key={chip.label}
                          className={
                            draft.custom.birthYear === chip.year
                              ? styles.selectedChip
                              : ""
                          }
                          onClick={() => selectYear(chip.year)}
                        >
                          <strong>{chip.label}</strong>
                          <small>{formatHistoricalYear(chip.year)}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={styles.countryBrowser}>
                    <div className={styles.countryBrowserHeader}>
                      <div>
                        <small>PAÍS DE NASCIMENTO</small>
                        <strong>
                          {availableCountries.length} origens disponíveis nesta
                          época
                        </strong>
                      </div>
                      <label>
                        <span>⌕</span>
                        <input
                          value={countrySearch}
                          onChange={(event) =>
                            setCountrySearch(event.target.value)
                          }
                          placeholder="Buscar país..."
                        />
                      </label>
                    </div>
                    <div className={styles.countryGrid}>
                      {filteredCountries.map((country) => (
                        <button
                          id={`country-${country}`}
                          key={country}
                          className={
                            draft.custom.countryId === country
                              ? styles.selectedCountry
                              : ""
                          }
                          onClick={() =>
                            updateCustom({
                              countryId: country,
                              cityId: undefined,
                              randomCity: true,
                            })
                          }
                        >
                          <CountryFlag
                            countryId={country}
                            className={styles.countryFlag}
                          />
                          <span>{t(`country.${country}`)}</span>
                          <b>{draft.custom.countryId === country ? "✓" : ""}</b>
                        </button>
                      ))}
                      {!filteredCountries.length && (
                        <p className={styles.noCountries}>
                          Nenhum país encontrado nesta época.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className={styles.cityBrowser}>
                    <div className={styles.cityHeader}>
                      <div>
                        <small>CIDADE DE NASCIMENTO</small>
                        <strong>
                          {availableCities.length
                            ? `${availableCities.length} cidades compatíveis com o ano`
                            : "Origem regional definida pelo período"}
                        </strong>
                      </div>
                      <button
                        className={
                          draft.custom.randomCity ? styles.randomCityActive : ""
                        }
                        onClick={() =>
                          updateCustom({ randomCity: true, cityId: undefined })
                        }
                      >
                        ⚄ Sortear cidade
                      </button>
                    </div>
                    {availableCities.length > 0 && (
                      <div className={styles.cityGrid}>
                        {availableCities.map((city) => (
                          <button
                            key={city.id}
                            className={
                              !draft.custom.randomCity &&
                              draft.custom.cityId === city.id
                                ? styles.selectedCity
                                : ""
                            }
                            onClick={() =>
                              updateCustom({
                                cityId: city.id,
                                randomCity: false,
                              })
                            }
                          >
                            <span>
                              <strong>
                                {cityNameAt(city, draft.custom.birthYear)}
                              </strong>
                              <small>{city.description}</small>
                            </span>
                            <b>
                              {!draft.custom.randomCity &&
                              draft.custom.cityId === city.id
                                ? "✓"
                                : "›"}
                            </b>
                          </button>
                        ))}
                      </div>
                    )}
                    <p className={styles.cityImpact}>
                      A cidade influencia custo de vida, oportunidades e
                      acontecimentos locais. No sorteio, cidades maiores têm
                      mais chance sem excluir cidades menores.
                    </p>
                  </div>
                </section>
              )}

              {creationStep === 2 && (
                <section className={styles.chapter}>
                  <header>
                    <b>03</b>
                    <div>
                      <small>CONTEXTO FAMILIAR</small>
                      <h3>Que começo essa pessoa terá?</h3>
                    </div>
                  </header>
                  <div className={styles.choiceCards}>
                    {(["poor", "middle", "wealthy", "nobility"] as const).map(
                      (value) => (
                        <button
                          key={value}
                          className={
                            draft.custom.socialClass === value
                              ? styles.selectedChoice
                              : ""
                          }
                          onClick={() => updateCustom({ socialClass: value })}
                        >
                          <i>{CLASS_INFO[value].icon}</i>
                          <strong>{t(`class.${value}`)}</strong>
                          <small>{CLASS_INFO[value].detail}</small>
                        </button>
                      ),
                    )}
                  </div>
                  <div className={styles.familyCards}>
                    {(["small", "large"] as const).map((value) => (
                      <button
                        key={value}
                        className={
                          draft.custom.familyType === value
                            ? styles.selectedChoice
                            : ""
                        }
                        onClick={() => updateCustom({ familyType: value })}
                      >
                        <i>{FAMILY_INFO[value].icon}</i>
                        <span>
                          <strong>
                            Família {t(`family.${value}`).toLowerCase()}
                          </strong>
                          <small>{FAMILY_INFO[value].detail}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {draft.selectedModeId === "random" && (
            <section className={styles.specialMode}>
              <span className={styles.specialIcon}>⚄</span>
              <small>ENTREGUE-SE AO ACASO</small>
              <h2>Você só descobrirá quando nascer.</h2>
              <p>
                Época, país, nome, família e condição social serão sorteados
                separadamente. O banco de personagens famosos nunca é usado
                neste modo.
              </p>
              <div className={styles.mysteryCards}>
                <span>?</span>
                <span>?</span>
                <span>?</span>
              </div>
              <ul>
                <li>Uma personagem fictícia e anônima</li>
                <li>Uma vida completa no mundo contemporâneo</li>
                <li>Uma origem, cidade e família coerentes</li>
              </ul>
            </section>
          )}

          {draft.selectedModeId === "famous" && (
            <section className={styles.famousMode}>
              <header>
                <small>CATÁLOGO DE BIOGRAFIAS</small>
                <h2>Que vida histórica você quer revisitar?</h2>
                <p>
                  Os acontecimentos partem de uma pessoa real, mas suas decisões
                  podem levar a outros caminhos.
                </p>
              </header>
              <input
                className={styles.search}
                placeholder={t("famous.search")}
                value={famousSearch}
                onChange={(event) => setFamousSearch(event.target.value)}
              />
              <div className={styles.famousGrid}>
                {FAMOUS_CHARACTERS.filter((item) =>
                  item.name.toLowerCase().includes(famousSearch.toLowerCase()),
                ).map((item) => (
                  <button
                    id={`famous-${item.id}`}
                    key={item.id}
                    className={
                      draft.famous.selectedFamousId === item.id
                        ? styles.selectedFamous
                        : ""
                    }
                    onClick={() =>
                      setDraft((previous) => ({
                        ...previous,
                        famous: { selectedFamousId: item.id },
                      }))
                    }
                  >
                    <div className={styles.famousPortraitFrame}>
                      <CharacterPortrait
                        appearance={item.appearance}
                        gender={item.gender}
                        eraId={item.era}
                        ageYears={item.previewAge}
                        className={styles.famousPortrait}
                      />
                      <i>{item.monogram}</i>
                    </div>
                    <span>
                      <strong>{item.name}</strong>
                      <small>
                        <CountryFlag
                          countryId={item.country}
                          className={styles.inlineFlag}
                        />
                        {t(`country.${item.country}`)} ·{" "}
                        {formatHistoricalYear(item.year)}
                      </small>
                      <em>{t(item.bio)}</em>
                    </span>
                    <b>
                      {draft.famous.selectedFamousId === item.id ? "✓" : "›"}
                    </b>
                  </button>
                ))}
              </div>
            </section>
          )}

          {draft.selectedModeId === "ww2" && (
            <section className={styles.warMode}>
              <header>
                <span>1939</span>
                <div>
                  <small>UM MUNDO EM GUERRA</small>
                  <h2>Escolha de que lado da história você nascerá.</h2>
                  <p>
                    A partida termina obrigatoriamente em 1945. Cada país possui
                    riscos, eventos e decisões próprios, sem glorificação de
                    regimes autoritários.
                  </p>
                </div>
                <b>1945</b>
              </header>
              <div className={styles.warTimeline}>
                <i />
                <span>INÍCIO DA GUERRA</span>
                <span>FIM DO PERÍODO</span>
              </div>
              <div className={styles.countryGrid}>
                {WW2_COUNTRIES.map((country) => (
                  <button
                    key={country}
                    className={
                      draft.worldWarTwo.countryId === country
                        ? styles.selectedCountry
                        : ""
                    }
                    onClick={() =>
                      setDraft((previous) => ({
                        ...previous,
                        worldWarTwo: { countryId: country },
                      }))
                    }
                  >
                    <CountryFlag
                      countryId={country}
                      className={styles.countryFlag}
                    />
                    <span>{t(`country.${country}`)}</span>
                    <b>{draft.worldWarTwo.countryId === country ? "✓" : ""}</b>
                  </button>
                ))}
              </div>
            </section>
          )}
        </section>
      </div>

      <footer className={styles.footer}>
        <button
          className={styles.cancel}
          onClick={() =>
            draft.selectedModeId === "normal" && creationStep > 0
              ? setCreationStep((creationStep - 1) as 0 | 1)
              : onNavigate("menu")
          }
        >
          {draft.selectedModeId === "normal" && creationStep > 0
            ? "← Etapa anterior"
            : "Cancelar"}
        </button>
        <div>
          <small>PRONTO PARA COMEÇAR?</small>
          <strong>
            {previewName} · {formatHistoricalYear(previewYear)}
          </strong>
        </div>
        <button
          id={
            draft.selectedModeId !== "normal" || creationStep === 2
              ? "btn-start-life"
              : undefined
          }
          className={styles.start}
          onClick={() =>
            draft.selectedModeId === "normal" && creationStep < 2
              ? setCreationStep((creationStep + 1) as 1 | 2)
              : startLife()
          }
        >
          <span>
            {draft.selectedModeId === "normal" && creationStep < 2
              ? "PRÓXIMA ETAPA"
              : "COMEÇAR ESTA VIDA"}
          </span>
          <b>→</b>
        </button>
      </footer>
    </main>
  );
}
