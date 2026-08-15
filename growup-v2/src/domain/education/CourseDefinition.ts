import type { GameState } from "../GameState";

export interface CourseDefinition {
  id: string;
  name: string;
  description: string;
  minAge: number;
  eras: string[];
  icon: string;
  careerPaths: string[];
}

export const COURSE_DEFINITIONS: CourseDefinition[] = [
  {
    id: "computer_science",
    name: "Ciência da Computação",
    description: "Programação, sistemas, dados e tecnologia.",
    minAge: 18,
    eras: ["contemporary_age"],
    icon: "💻",
    careerPaths: ["Programação", "Dados", "Tecnologia"],
  },
  {
    id: "medicine",
    name: "Medicina",
    description: "Saúde, diagnóstico e cuidado de pessoas.",
    minAge: 18,
    eras: [
      "ancient_age",
      "middle_ages",
      "exploration_age",
      "modern_age",
      "contemporary_age",
    ],
    icon: "🩺",
    careerPaths: ["Medicina", "Pesquisa", "Saúde"],
  },
  {
    id: "engineering",
    name: "Engenharia",
    description: "Projetos, construção, máquinas e solução de problemas.",
    minAge: 18,
    eras: ["ancient_age", "exploration_age", "modern_age", "contemporary_age"],
    icon: "⚙️",
    careerPaths: ["Engenharia", "Construção", "Indústria"],
  },
  {
    id: "law",
    name: "Direito",
    description: "Leis, argumentação, justiça e instituições.",
    minAge: 18,
    eras: [
      "ancient_age",
      "middle_ages",
      "exploration_age",
      "modern_age",
      "contemporary_age",
    ],
    icon: "⚖️",
    careerPaths: ["Advocacia", "Serviço público", "Política"],
  },
  {
    id: "education",
    name: "Educação e Pedagogia",
    description: "Ensino, aprendizagem e desenvolvimento humano.",
    minAge: 18,
    eras: ["middle_ages", "exploration_age", "modern_age", "contemporary_age"],
    icon: "🍎",
    careerPaths: ["Professor", "Pesquisa", "Gestão escolar"],
  },
  {
    id: "business",
    name: "Administração e Comércio",
    description: "Gestão, finanças, negociação e organizações.",
    minAge: 18,
    eras: ["exploration_age", "modern_age", "contemporary_age"],
    icon: "📊",
    careerPaths: ["Administração", "Finanças", "Empreendedorismo"],
  },
  {
    id: "arts",
    name: "Artes",
    description: "Criação visual, música, interpretação e cultura.",
    minAge: 18,
    eras: [
      "ancient_age",
      "middle_ages",
      "exploration_age",
      "modern_age",
      "contemporary_age",
    ],
    icon: "🎨",
    careerPaths: ["Artes", "Música", "Cultura"],
  },
  {
    id: "psychology",
    name: "Psicologia",
    description: "Comportamento, relações e saúde mental.",
    minAge: 18,
    eras: ["modern_age", "contemporary_age"],
    icon: "🧠",
    careerPaths: ["Psicologia", "Recursos humanos", "Pesquisa"],
  },
  {
    id: "nursing",
    name: "Enfermagem",
    description: "Cuidado clínico, prevenção e atenção à saúde.",
    minAge: 18,
    eras: ["modern_age", "contemporary_age"],
    icon: "🏥",
    careerPaths: ["Enfermagem", "Saúde pública", "Emergência"],
  },
  {
    id: "sports_science",
    name: "Educação Física",
    description: "Movimento, treinamento, saúde e desempenho esportivo.",
    minAge: 18,
    eras: ["contemporary_age"],
    icon: "🏃",
    careerPaths: ["Treinamento", "Esporte", "Saúde"],
  },
  {
    id: "vocational_trade",
    name: "Curso Técnico de Ofício",
    description: "Formação prática para entrar mais cedo no mercado.",
    minAge: 16,
    eras: ["middle_ages", "exploration_age", "modern_age", "contemporary_age"],
    icon: "🛠️",
    careerPaths: ["Ofícios técnicos", "Manutenção", "Produção"],
  },
  {
    id: "navigation",
    name: "Navegação e Cartografia",
    description: "Mapas, astronomia, rotas e prática marítima.",
    minAge: 16,
    eras: ["exploration_age"],
    icon: "🧭",
    careerPaths: ["Cartografia", "Navegação", "Expedições"],
  },
];

export function getAvailableCourses(state: GameState): CourseDefinition[] {
  const era = state.eraId ?? "contemporary_age";
  const age = state.simulation.exactAge.years;
  return COURSE_DEFINITIONS.filter(
    (course) => course.minAge <= age && course.eras.includes(era),
  );
}

export function getCourse(courseId?: string): CourseDefinition | undefined {
  return COURSE_DEFINITIONS.find((course) => course.id === courseId);
}
