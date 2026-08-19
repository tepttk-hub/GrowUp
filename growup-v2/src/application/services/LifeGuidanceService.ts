import type { GameState } from "../../domain/GameState";

export type GuidanceDestination =
  | "timeline"
  | "education"
  | "career"
  | "relationships"
  | "family"
  | "activities";

export interface LifeGuidanceGoal {
  id: string;
  icon: string;
  title: string;
  detail: string;
  progress: number;
  destination: GuidanceDestination;
}

export interface LifeGuidance {
  chapter: string;
  headline: string;
  description: string;
  goals: LifeGuidanceGoal[];
}

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const strongestTalent = (state: GameState) =>
  Math.max(0, ...Object.values(state.talents));

const averageFamilyAffinity = (state: GameState) => {
  if (!state.family.members.length) return 0;
  return (
    state.family.members.reduce((sum, member) => sum + member.affinity, 0) /
    state.family.members.length
  );
};

const averageWellbeing = (state: GameState) => {
  const values = Object.entries(state.wellbeing)
    .filter(([key]) => key !== "lastUpdatedDay")
    .map(([, value]) => Number(value));
  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

export function getLifeGuidance(state: GameState): LifeGuidance {
  const age = state.simulation.exactAge.years;
  const friends = state.relationships.friends.length;
  const talent = strongestTalent(state);

  if (age < 4) {
    return {
      chapter: "PRIMEIROS PASSOS",
      headline: "Descubra o mundo com segurança",
      description:
        "Nesta fase, vínculos, saúde e pequenas descobertas constroem a base da personalidade.",
      goals: [
        {
          id: "early-family",
          icon: "🏡",
          title: "Sentir-se protegido",
          detail: "Fortaleça a convivência com a família.",
          progress: clamp(averageFamilyAffinity(state)),
          destination: "family",
        },
        {
          id: "early-health",
          icon: "❤️",
          title: "Crescer com saúde",
          detail: "O cuidado recebido define seu começo.",
          progress: clamp(state.character.attributes.health),
          destination: "timeline",
        },
        {
          id: "early-discovery",
          icon: "✨",
          title: "Descobrir o mundo",
          detail: "Eventos infantis revelam traços e talentos.",
          progress: clamp(state.seenEventIds.length * 20),
          destination: "timeline",
        },
      ],
    };
  }

  if (age < 13) {
    return {
      chapter: "INFÂNCIA",
      headline: "Aprenda quem você pode se tornar",
      description:
        "Escola, amizades e curiosidade começam a abrir caminhos que poderão reaparecer na vida adulta.",
      goals: [
        {
          id: "child-learning",
          icon: "🎓",
          title: state.education.isEnrolled
            ? "Avançar nos estudos"
            : "Começar uma trilha de estudos",
          detail: state.education.isEnrolled
            ? `Desempenho atual: ${Math.round(state.education.performance)}%`
            : "A educação abre atividades e escolhas futuras.",
          progress: state.education.isEnrolled
            ? clamp(
                (state.education.progress + state.education.performance) / 2,
              )
            : 0,
          destination: "education",
        },
        {
          id: "child-friends",
          icon: "🫶",
          title: "Construir uma amizade",
          detail: friends
            ? `${friends} amizade${friends === 1 ? "" : "s"} criada${friends === 1 ? "" : "s"}.`
            : "Conviva, converse e compartilhe atividades.",
          progress: clamp(friends * 50),
          destination: "relationships",
        },
        {
          id: "child-talents",
          icon: "🌟",
          title: "Revelar um talento",
          detail: talent
            ? "Suas escolhas já começaram a formar uma aptidão."
            : "Experimente atividades e responda aos eventos.",
          progress: clamp(talent * 5),
          destination: "activities",
        },
      ],
    };
  }

  if (age < 18) {
    return {
      chapter: "ADOLESCÊNCIA",
      headline: "Transforme interesses em possibilidades",
      description:
        "Suas decisões agora conectam desempenho, reputação, relações e preparação profissional.",
      goals: [
        {
          id: "teen-education",
          icon: "📚",
          title: "Preparar o próximo nível",
          detail: state.education.isEnrolled
            ? `Progresso acadêmico: ${Math.round(state.education.progress)}%`
            : "Retome uma formação compatível com sua época.",
          progress: state.education.isEnrolled
            ? clamp(
                (state.education.progress + state.education.performance) / 2,
              )
            : 0,
          destination: "education",
        },
        {
          id: "teen-identity",
          icon: "🧭",
          title: "Definir seus pontos fortes",
          detail: "Atividades e escolhas formam sua identidade.",
          progress: clamp(
            Math.max(talent * 4, state.character.attributes.confidence),
          ),
          destination: "activities",
        },
        {
          id: "teen-network",
          icon: "👥",
          title: "Cultivar sua rede",
          detail: `${friends} amizade${friends === 1 ? "" : "s"} ativa${friends === 1 ? "" : "s"}.`,
          progress: clamp(friends * 25),
          destination: "relationships",
        },
      ],
    };
  }

  return {
    chapter: state.career.retired ? "LEGADO" : "VIDA ADULTA",
    headline: state.career.retired
      ? "Decida o que sua história deixará"
      : "Construa uma vida com direção",
    description:
      "Carreira, vínculos e bem-estar competem pelo seu tempo. O objetivo é escolher quais consequências valem a pena.",
    goals: [
      {
        id: "adult-career",
        icon: "💼",
        title: state.career.jobId
          ? `Crescer como ${state.career.jobTitle ?? "profissional"}`
          : "Encontrar um caminho profissional",
        detail: state.career.jobId
          ? `Desempenho atual: ${Math.round(state.career.performance)}%`
          : "Talentos, formação e decisões influenciam sua adequação.",
        progress: state.career.jobId ? clamp(state.career.performance) : 0,
        destination: "career",
      },
      {
        id: "adult-bonds",
        icon: "🤝",
        title: "Manter vínculos significativos",
        detail: `${friends} amizade${friends === 1 ? "" : "s"} e ${state.family.members.length} laços familiares.`,
        progress: clamp(friends * 15 + averageFamilyAffinity(state) * 0.5),
        destination: "relationships",
      },
      {
        id: "adult-balance",
        icon: "🌿",
        title: "Proteger seu equilíbrio",
        detail: "Saúde, propósito, segurança e pertencimento importam.",
        progress: clamp(averageWellbeing(state)),
        destination: "activities",
      },
    ],
  };
}
