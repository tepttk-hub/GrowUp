import type { EventDefinition } from "../../domain/events/EventDefinition";
import { EventDefinitionSchema } from "../../domain/events/EventDefinition";

export const HISTORICAL_ERA_IDS = [
  "stone_age",
  "ancient_age",
  "middle_ages",
  "exploration_age",
  "modern_age",
  "contemporary_age",
] as const;

export type HistoricalEraId = (typeof HISTORICAL_ERA_IDS)[number];

interface EraProfile {
  id: HistoricalEraId;
  setting: string;
  learning: string;
  livelihood: string;
  publicPlace: string;
  resources: string[];
  values: string[];
  actors: string[];
  complications: Array<{ title: string; description: string }>;
}

interface LifeScenario {
  title: string;
  category: string;
  minimumAge: number;
  maximumAge: number;
  lead: (profile: EraProfile, actor: string) => string;
  stakes: (profile: EraProfile, value: string) => string;
  choiceStyle:
    | "infant"
    | "child"
    | "student"
    | "friend"
    | "youth"
    | "work"
    | "love"
    | "community"
    | "crisis"
    | "legacy";
}

const LIFE_SCENARIOS: LifeScenario[] = [
  {
    title: "Um sinal no começo da vida",
    category: "infancia",
    minimumAge: 0,
    maximumAge: 2,
    choiceStyle: "infant",
    lead: (profile, actor) =>
      `Durante um momento de cuidado em ${profile.setting}, ${actor} percebe que algo mudou ao seu redor.`,
    stakes: (_profile, value) =>
      `Sua reação ainda é simples, mas influencia a sensação de ${value} entre as pessoas que cuidam de você.`,
  },
  {
    title: "A descoberta que virou brincadeira",
    category: "infancia",
    minimumAge: 3,
    maximumAge: 5,
    choiceStyle: "child",
    lead: (profile, actor) =>
      `Enquanto você explora ${profile.publicPlace}, ${actor} transforma uma descoberta pequena em um desafio.`,
    stakes: (_profile, value) =>
      `Ninguém espera uma decisão perfeita, mas a brincadeira pode ensinar algo sobre ${value}.`,
  },
  {
    title: "Uma lição fora do roteiro",
    category: "aprendizado",
    minimumAge: 6,
    maximumAge: 11,
    choiceStyle: "student",
    lead: (profile, actor) =>
      `Durante ${profile.learning}, ${actor} apresenta um problema que não tem uma resposta pronta.`,
    stakes: (_profile, value) =>
      `A forma como você aprende agora pode mudar sua confiança e sua compreensão de ${value}.`,
  },
  {
    title: "Lealdade posta à prova",
    category: "amizade",
    minimumAge: 8,
    maximumAge: 15,
    choiceStyle: "friend",
    lead: (profile, actor) =>
      `Em ${profile.publicPlace}, ${actor} pede que você tome partido numa situação que dividiu o grupo.`,
    stakes: (_profile, value) =>
      `Sua escolha será lembrada e pode redefinir o que ${value} significa para essa amizade.`,
  },
  {
    title: "O primeiro caminho próprio",
    category: "formacao",
    minimumAge: 12,
    maximumAge: 17,
    choiceStyle: "youth",
    lead: (profile, actor) =>
      `Ao se preparar para a vida adulta através de ${profile.learning}, ${actor} oferece um caminho inesperado.`,
    stakes: (_profile, value) =>
      `A oportunidade pode abrir portas, mas exige decidir quanto de ${value} você aceita colocar em risco.`,
  },
  {
    title: "O preço do trabalho",
    category: "trabalho",
    minimumAge: 16,
    maximumAge: 55,
    choiceStyle: "work",
    lead: (profile, actor) =>
      `Durante ${profile.livelihood}, ${actor} propõe uma solução capaz de aumentar a produção e também o perigo.`,
    stakes: (_profile, value) =>
      `O resultado afetará seus recursos, sua reputação e o equilíbrio entre ambição e ${value}.`,
  },
  {
    title: "Afeto e expectativa",
    category: "relacionamentos",
    minimumAge: 16,
    maximumAge: 70,
    choiceStyle: "love",
    lead: (profile, actor) =>
      `Uma conversa reservada com ${actor}, em ${profile.publicPlace}, revela expectativas que nunca tinham sido ditas.`,
    stakes: (_profile, value) =>
      `Ser honesto pode aproximar vocês, mas também força uma escolha entre desejo pessoal e ${value}.`,
  },
  {
    title: "A decisão da comunidade",
    category: "comunidade",
    minimumAge: 18,
    maximumAge: 85,
    choiceStyle: "community",
    lead: (profile, actor) =>
      `Uma reunião em ${profile.publicPlace} coloca você e ${actor} em lados diferentes de uma decisão coletiva.`,
    stakes: (_profile, value) =>
      `O que for decidido afetará muitas famílias e revelará quanto a comunidade valoriza ${value}.`,
  },
  {
    title: "Quando o plano desmoronou",
    category: "sobrevivencia",
    minimumAge: 18,
    maximumAge: 85,
    choiceStyle: "crisis",
    lead: (profile, actor) =>
      `No meio de ${profile.livelihood}, uma crise obriga você e ${actor} a abandonar o plano original.`,
    stakes: (_profile, value) =>
      `Há pouco tempo para agir: saúde, recursos e ${value} podem ser perdidos antes do fim do dia.`,
  },
  {
    title: "O que ficará depois de você",
    category: "legado",
    minimumAge: 55,
    maximumAge: 110,
    choiceStyle: "legacy",
    lead: (profile, actor) =>
      `Depois de muitos anos ligados a ${profile.livelihood}, ${actor} pergunta como sua experiência deve ser transmitida.`,
    stakes: (_profile, value) =>
      `A resposta não muda apenas sua memória: ela define como a próxima geração compreenderá ${value}.`,
  },
];

const ERA_PROFILES: Record<HistoricalEraId, EraProfile> = {
  stone_age: {
    id: "stone_age",
    setting: "um abrigo de pedra iluminado pelo fogo",
    learning: "a observação de rastros, plantas, ferramentas e histórias faladas",
    livelihood: "a coleta, a caça, a pesca e a manutenção do abrigo",
    publicPlace: "a clareira onde o grupo se reúne",
    resources: ["as últimas frutas secas", "uma lâmina de sílex", "o fogo do abrigo", "um odre de água", "as peles do inverno", "um cesto de raízes", "uma lança nova", "as ervas medicinais", "a trilha de caça", "o estoque compartilhado"],
    values: ["confiança", "coragem", "cooperação", "prudência", "curiosidade", "lealdade", "generosidade", "paciência", "memória", "sobrevivência"],
    actors: ["uma coletora experiente", "o contador de histórias do grupo", "uma jovem caçadora", "a pessoa que mantém o fogo", "um parente desconfiado", "uma criança de outro abrigo", "a curandeira do grupo", "um fabricante de ferramentas", "a pessoa que conhece o rio", "a líder temporária da expedição"],
    complications: [
      { title: "pegadas depois da chuva", description: "Pegadas recentes apontam para uma direção diferente daquela prevista pelo grupo." },
      { title: "o fogo quase apagado", description: "Uma rajada espalha cinzas e deixa apenas poucas brasas protegidas." },
      { title: "água com gosto estranho", description: "A água recolhida no caminho tem cheiro incomum e ninguém sabe se é segura." },
      { title: "uma manada em movimento", description: "Animais atravessam a rota e podem significar alimento ou um perigo difícil de evitar." },
      { title: "a pedra que corta melhor", description: "Uma rocha diferente produz uma borda excelente, mas só existe do outro lado de um desfiladeiro." },
      { title: "sinais de outro grupo", description: "Marcas em árvores mostram que outras pessoas usam a mesma região há pouco tempo." },
      { title: "a tempestade fora de época", description: "Nuvens escuras chegam quando os alimentos e as peles ainda estão espalhados." },
      { title: "o macaco ladrão", description: "Um macaco foge com um objeto importante e parece orgulhoso demais do próprio crime." },
      { title: "a caverna que responde", description: "Um eco profundo faz parte do grupo acreditar que existe alguém escondido na rocha." },
      { title: "o rugido impossível", description: "Uma sombra enorme faz alguém jurar que viu um dinossauro — impossível para a época humana, mas assustador o bastante para virar lenda." },
    ],
  },
  ancient_age: {
    id: "ancient_age",
    setting: "uma casa cercada por ruas de pedra e mercados",
    learning: "a prática de escrita, cálculo, retórica, ofícios e tradição oral",
    livelihood: "o comércio, o cultivo, o artesanato e os serviços da cidade",
    publicPlace: "a praça próxima ao mercado e aos templos",
    resources: ["um saco de grãos", "algumas moedas de bronze", "um rolo de papiro", "uma jarra de azeite", "ferramentas de oficina", "um carregamento de lã", "tabletes de argila", "ervas de cura", "um pequeno barco", "o estoque da família"],
    values: ["honra", "justiça", "dever", "sabedoria", "hospitalidade", "liberdade", "família", "fé", "reputação", "prosperidade"],
    actors: ["uma escriba do bairro", "um veterano das estradas", "uma comerciante estrangeira", "um aprendiz de oleiro", "uma sacerdotisa respeitada", "um vizinho endividado", "uma curandeira viajante", "um funcionário do celeiro", "uma artista da praça", "um marinheiro recém-chegado"],
    complications: [
      { title: "pesos adulterados", description: "Uma balança do mercado parece favorecer discretamente quem está vendendo." },
      { title: "a mensagem sem selo", description: "Um mensageiro entrega um texto urgente cuja origem não pode ser confirmada." },
      { title: "grãos antes da cheia", description: "A previsão do rio divide quem deseja guardar alimento e quem quer vender agora." },
      { title: "uma dívida herdada", description: "Um registro antigo atribui à sua família uma obrigação que ninguém reconhece." },
      { title: "o debate na praça", description: "Uma discussão pública cresce e as autoridades observam quem decide falar." },
      { title: "o estrangeiro ferido", description: "Uma pessoa de outra terra precisa de ajuda, mas traz símbolos vistos com desconfiança." },
      { title: "a oficina sem matéria-prima", description: "Uma rota comercial falhou e o trabalho de várias pessoas ficou parado." },
      { title: "a cabra no tribunal", description: "Uma cabra destruiu mercadorias e duas famílias exigem que você testemunhe sobre a fuga mais comentada da semana." },
      { title: "o eclipse anunciado", description: "O céu escurece conforme previsto, mas medo e oportunismo tomam conta das ruas." },
      { title: "a estátua que piscou", description: "Alguém jura que uma estátua piscou; a multidão quer um milagre, enquanto uma criança aponta para um lagarto atrás dos olhos de pedra." },
    ],
  },
  middle_ages: {
    id: "middle_ages",
    setting: "uma moradia próxima às muralhas e aos campos",
    learning: "o aprendizado com família, guilda, mosteiro, oficina e histórias locais",
    livelihood: "o cultivo, os ofícios, as feiras e os serviços do domínio",
    publicPlace: "a praça entre a feira, o poço e o salão comunal",
    resources: ["sacos de cevada", "algumas moedas de prata", "uma ferramenta da guilda", "a lenha do inverno", "um manuscrito emprestado", "um cavalo cansado", "um barril de sal", "ervas do jardim", "um lote de tecido", "as reservas da casa"],
    values: ["palavra dada", "dever", "misericórdia", "coragem", "tradição", "justiça", "fé", "ofício", "família", "segurança"],
    actors: ["uma artesã da guilda", "um camponês de outra aldeia", "uma noviça curiosa", "um guarda da muralha", "uma parteira experiente", "um mercador ambulante", "um jovem escudeiro", "uma curandeira local", "um músico da feira", "uma viúva dona de oficina"],
    complications: [
      { title: "o imposto inesperado", description: "Um cobrador exige uma parcela que não constava no último anúncio público." },
      { title: "ponte levada pela chuva", description: "A passagem para a feira desapareceu e alimentos podem estragar antes de chegar ao destino." },
      { title: "acusação sem testemunhas", description: "Um boato ameaça a reputação de uma pessoa sem que ninguém apresente prova." },
      { title: "a colheita manchada", description: "Parte dos grãos apresenta sinais de doença e dividir o estoque pode espalhar o problema." },
      { title: "vaga na guilda", description: "Uma rara oportunidade de aprendizado surge, mas outra família afirma ter recebido a promessa primeiro." },
      { title: "peregrinos na noite", description: "Viajantes pedem abrigo quando os recursos da casa já estão apertados." },
      { title: "o sino fora de hora", description: "O sino toca durante a madrugada e versões contraditórias correm pelas ruas." },
      { title: "o ganso do senhorio", description: "Um ganso agressivo ocupa a única passagem e ninguém quer admitir medo diante da ave." },
      { title: "a receita incompleta", description: "Um tratamento antigo pode ajudar uma pessoa doente, mas falta uma erva difícil de identificar." },
      { title: "o hambúrguer do futuro", description: "Um viajante vestido de modo impossível oferece um hambúrguer. O cheiro é ótimo; a higiene e a origem, nem tanto." },
    ],
  },
  exploration_age: {
    id: "exploration_age",
    setting: "uma casa marcada pelo movimento dos portos e das oficinas",
    learning: "a leitura de mapas, a observação das estrelas, os ofícios e os relatos de viagem",
    livelihood: "a navegação, o comércio, o artesanato, o cultivo e o trabalho portuário",
    publicPlace: "o cais onde notícias, mercadorias e rumores se encontram",
    resources: ["um mapa incompleto", "uma bolsa de moedas", "um barril de água", "instrumentos de navegação", "um lote de especiarias", "cordas e velas", "sementes recém-chegadas", "remédios de bordo", "uma pequena embarcação", "o crédito da família"],
    values: ["curiosidade", "prudência", "lealdade", "dignidade", "conhecimento", "coragem", "justiça", "família", "reputação", "liberdade"],
    actors: ["uma cartógrafa do porto", "um marinheiro que voltou do oceano", "uma comerciante africana", "um artesão de instrumentos", "uma trabalhadora do cais", "um intérprete de várias línguas", "uma curandeira de bordo", "um agricultor da costa", "uma impressora clandestina", "um piloto de caravela"],
    complications: [
      { title: "a costa fora do mapa", description: "Um novo relato contradiz o desenho usado por todos os navios da região." },
      { title: "água contada no convés", description: "A reserva de água diminui mais rápido do que o registro da tripulação explica." },
      { title: "contrato em duas línguas", description: "As duas versões de um acordo comercial não prometem exatamente a mesma coisa." },
      { title: "tempestade sobre o porto", description: "O vento ameaça embarcações, casas e cargas antes que todos consigam buscar abrigo." },
      { title: "mercadoria de origem duvidosa", description: "Um lote lucrativo pode estar ligado a violência e exploração que ninguém quer mencionar." },
      { title: "tripulação em conflito", description: "Dois grupos se acusam mutuamente de esconder provisões e informações." },
      { title: "doença após o desembarque", description: "Pessoas adoecem depois da chegada de um navio e ainda não se conhece a causa." },
      { title: "o papagaio diplomata", description: "Um papagaio repete uma frase ofensiva justamente durante uma negociação delicada." },
      { title: "as estrelas cobertas", description: "Nuvens persistentes impedem a navegação e cada pessoa defende uma rota diferente." },
      { title: "a ilha que anda", description: "A tripulação celebra terra firme até perceber que a suposta ilha respira e mergulha lentamente." },
    ],
  },
  modern_age: {
    id: "modern_age",
    setting: "uma casa cercada pelo ruído crescente das cidades e oficinas",
    learning: "a escola, o aprendizado profissional, os jornais e as sociedades científicas",
    livelihood: "as fábricas, o comércio, os serviços, o campo e as novas profissões urbanas",
    publicPlace: "a rua entre a estação, o mercado e os locais de reunião",
    resources: ["o salário da semana", "uma máquina da oficina", "um caderno de estudos", "carvão para o inverno", "um bilhete de trem", "um lote de tecidos", "ferramentas de precisão", "medicamentos recentes", "uma bicicleta usada", "as economias da família"],
    values: ["autonomia", "segurança", "conhecimento", "solidariedade", "progresso", "justiça", "família", "reputação", "saúde", "liberdade"],
    actors: ["uma operária experiente", "um professor recém-formado", "uma jornalista local", "um mecânico da estação", "uma enfermeira do bairro", "um imigrante recém-chegado", "uma comerciante independente", "um jovem inventor", "uma organizadora comunitária", "um fotógrafo ambulante"],
    complications: [
      { title: "a máquina sem proteção", description: "Uma nova máquina acelera o trabalho, mas expõe quem a opera a um risco evidente." },
      { title: "a greve anunciada", description: "Trabalhadores planejam uma paralisação enquanto patrões ameaçam demissões." },
      { title: "a notícia censurada", description: "Um relato importante desaparece do jornal pouco antes da impressão." },
      { title: "a cidade sem iluminação", description: "Uma falha deixa ruas e casas no escuro durante uma noite de tensão." },
      { title: "o remédio recém-chegado", description: "Um tratamento promissor é oferecido, embora seus efeitos ainda sejam pouco compreendidos." },
      { title: "passagem para outra cidade", description: "Uma oportunidade distante exige deixar pessoas e compromissos para trás." },
      { title: "a fumaça sobre o bairro", description: "A produção aumenta, mas o ar e a água pioram a cada semana." },
      { title: "o chapéu na engrenagem", description: "Um chapéu exagerado prende numa máquina desligada e provoca uma discussão sobre moda, segurança e orgulho." },
      { title: "fotografia comprometedora", description: "Uma imagem revela algo que pessoas influentes preferiam manter escondido." },
      { title: "telegrama do ano errado", description: "Um telegrama parece prever um acontecimento do futuro, mas pode ser fraude, engano ou uma piada muito elaborada." },
    ],
  },
  contemporary_age: {
    id: "contemporary_age",
    setting: "uma casa conectada ao ritmo acelerado da cidade e das redes",
    learning: "a escola, os cursos, a internet, projetos práticos e conversas com pessoas diferentes",
    livelihood: "o trabalho presencial ou remoto, os serviços, a economia criativa e os pequenos negócios",
    publicPlace: "um espaço entre escola, praça, transporte e comunidade digital",
    resources: ["o dinheiro reservado para o mês", "um celular usado", "um computador compartilhado", "o tempo livre da semana", "uma passagem de transporte", "um projeto inacabado", "os materiais de estudo", "um plano de saúde", "uma bicicleta", "as economias da família"],
    values: ["autonomia", "privacidade", "amizade", "saúde mental", "conhecimento", "segurança", "família", "honestidade", "pertencimento", "futuro"],
    actors: ["uma colega recém-chegada", "um vizinho aposentado", "uma professora atenta", "um amigo que você conhece há anos", "uma profissional da saúde", "um colega de trabalho", "uma criadora de conteúdo local", "um parente cheio de expectativas", "uma programadora autodidata", "uma líder de projeto comunitário"],
    complications: [
      { title: "mensagem enviada ao grupo errado", description: "Uma mensagem privada aparece no grupo inteiro antes que alguém consiga apagá-la." },
      { title: "o algoritmo insistente", description: "A plataforma começa a recomendar conteúdo cada vez mais extremo e altera o humor de quem acompanha." },
      { title: "conta que não fecha", description: "Uma cobrança inesperada ameaça um plano importante e ninguém sabe de onde cortar primeiro." },
      { title: "o boato que viralizou", description: "Uma história incompleta se espalha rapidamente e já está afetando uma pessoa real." },
      { title: "o convite longe de casa", description: "Uma oportunidade valiosa exige mudança, distância e uma decisão antes do fim da semana." },
      { title: "a rotina no limite", description: "Sono, responsabilidades e expectativas acumulam-se até tornar impossível continuar fingindo que está tudo bem." },
      { title: "a falha que ninguém viu", description: "Um erro pequeno num sistema pode causar um problema grande se for ignorado." },
      { title: "o áudio de oito minutos", description: "Uma explicação que poderia ter duas frases chega em forma de um áudio interminável e dramaticamente dividido em capítulos." },
      { title: "a onda de calor", description: "O calor extremo altera trabalho, escola e saúde, atingindo com mais força quem tem menos recursos." },
      { title: "a geladeira inteligente rebelde", description: "A geladeira começa a enviar notificações passivo-agressivas sobre alimentação e ameaça publicar um relatório familiar." },
    ],
  },
};

function capitalize(value: string): string {
  return value.charAt(0).toLocaleUpperCase("pt-BR") + value.slice(1);
}

function makeChoices(
  scenario: LifeScenario,
  profile: EraProfile,
  actor: string,
  resource: string,
  value: string,
  variation: number,
): EventDefinition["choices"] {
  const small = (variation % 3) + 1;
  const medium = (variation % 4) + 3;
  const costly = scenario.minimumAge >= 16 ? -(variation + 1) * 3 : 0;
  const fatalAbsurdRisk =
    profile.id === "stone_age" &&
    variation === 9 &&
    scenario.minimumAge >= 18;

  const texts: Record<LifeScenario["choiceStyle"], [string, string, string, string]> = {
    infant: [
      `Buscar segurança perto de ${actor}`,
      `Observar sons e movimentos com curiosidade`,
      `Expressar desconforto até alguém mudar a situação`,
      `Responder com calma ao ritmo de quem cuida de você`,
    ],
    child: [
      `Convidar ${actor} para resolver a brincadeira junto`,
      `Examinar tudo antes de tocar ou correr`,
      `Inventar uma solução ousada usando ${resource}`,
      `Chamar uma pessoa adulta e explicar o que aconteceu`,
    ],
    student: [
      `Pedir que ${actor} mostre o raciocínio passo a passo`,
      `Testar uma resposta e corrigir os próprios erros`,
      `Transformar ${resource} numa experiência prática`,
      `Admitir que não entendeu e recomeçar sem fingir`,
    ],
    friend: [
      `Ouvir ${actor} antes de escolher um lado`,
      `Defender uma solução justa diante do grupo`,
      `Assumir o risco para proteger a amizade`,
      `Recusar a pressão e manter seus limites`,
    ],
    youth: [
      `Aceitar a orientação de ${actor} e preparar-se com cuidado`,
      `Investigar outras possibilidades antes de responder`,
      `Apostar ${resource} para seguir o caminho imediatamente`,
      `Recusar por enquanto e construir uma alternativa própria`,
    ],
    work: [
      `Cooperar com ${actor} e dividir riscos e resultados`,
      `Testar a proposta em pequena escala antes de ampliar`,
      `Arriscar ${resource} para obter vantagem rapidamente`,
      `Interromper o plano até que existam condições seguras`,
    ],
    love: [
      `Falar com honestidade e ouvir ${actor} até o fim`,
      `Negociar limites que respeitem as duas pessoas`,
      `Sacrificar ${resource} para provar seu compromisso`,
      `Pedir tempo sem prometer algo que você não pode cumprir`,
    ],
    community: [
      `Construir um acordo público com ${actor}`,
      `Ouvir as famílias afetadas antes de votar ou agir`,
      `Usar ${resource} para executar sua proposta`,
      `Opor-se e exigir uma alternativa que preserve ${value}`,
    ],
    crisis: [
      `Organizar uma resposta conjunta com ${actor}`,
      `Proteger primeiro quem corre maior risco`,
      `Entrar no perigo para recuperar ${resource}`,
      `Recuar, preservar forças e buscar outra rota`,
    ],
    legacy: [
      `Ensinar ${actor} sem esconder seus antigos erros`,
      `Registrar o conhecimento para toda a comunidade`,
      `Entregar ${resource} a quem demonstrar responsabilidade`,
      `Deixar que a nova geração crie um caminho diferente`,
    ],
  };

  const selected = texts[scenario.choiceStyle];
  return [
    {
      id: "cooperate",
      textKey: selected[0],
      consequences: {
        happiness: small,
        familyRelationship: scenario.choiceStyle === "infant" ? medium : small,
        friendship: scenario.choiceStyle === "friend" ? medium : small,
        morality: small,
      },
    },
    {
      id: "understand",
      textKey: selected[1],
      consequences: {
        intelligence: medium,
        discipline: small,
        confidence: small,
        stress: small,
        schoolPerformance: ["student", "youth"].includes(scenario.choiceStyle)
          ? medium
          : undefined,
      },
    },
    {
      id: "risk",
      textKey: selected[2],
      consequences: {
        confidence: medium + 1,
        energy: -medium,
        health: fatalAbsurdRisk ? -100 : -small,
        stress: medium,
        money: costly || undefined,
        professionalExperience:
          scenario.choiceStyle === "work" ? medium : undefined,
        isFatal: fatalAbsurdRisk || undefined,
      },
    },
    {
      id: "protect",
      textKey: selected[3],
      consequences: {
        health: small,
        stress: -small,
        confidence: variation % 2 === 0 ? small : -small,
        reputation: variation % 2 === 0 ? -small : small,
      },
    },
  ];
}

function buildEraEvents(profile: EraProfile): EventDefinition[] {
  const events: EventDefinition[] = [];
  for (const [scenarioIndex, scenario] of LIFE_SCENARIOS.entries()) {
    for (const [actorIndex, actor] of profile.actors.entries()) {
      for (const [variation, complication] of profile.complications.entries()) {
        const sequence = scenarioIndex * 100 + actorIndex * 10 + variation + 1;
        const value = profile.values[(scenarioIndex + variation) % profile.values.length]!;
        const resource = profile.resources[(actorIndex + variation) % profile.resources.length]!;
        const tone = variation === 9 ? "absurd" : variation === 7 ? "humorous" : variation % 3 === 0 ? "historical" : "serious";
        const importance = scenario.choiceStyle === "crisis" || variation >= 8 ? "alta" : variation < 3 ? "baixa" : "media";
        const frequency = variation === 9 ? "muito_raro" : variation === 8 ? "raro" : variation >= 5 ? "incomum" : "comum";
        const raw: EventDefinition = {
          id: `historical_${profile.id}_${String(sequence).padStart(4, "0")}`,
          titleKey: `${scenario.title}: ${capitalize(actor)} e ${complication.title}`,
          descriptionKey: `${scenario.lead(profile, actor)} ${complication.description} ${scenario.stakes(profile, value)}`,
          category: scenario.category,
          importance,
          frequency,
          modeIds: [],
          eraIds: [profile.id],
          countryIds: [],
          minimumAge: scenario.minimumAge,
          maximumAge: scenario.maximumAge,
          tone,
          // Procedural combinations are a fallback. Hand-authored stories carry
          // much more weight so consecutive lives do not read like templates.
          weight: variation === 9 ? 1 : variation === 8 ? 1.5 : 2 + (variation % 2),
          repeatable: false,
          requirements: {},
          choices: makeChoices(scenario, profile, actor, resource, value, variation),
        };
        events.push(EventDefinitionSchema.parse(raw));
      }
    }
  }
  return events;
}

export const HISTORICAL_EVENTS_BY_ERA: Record<HistoricalEraId, EventDefinition[]> =
  Object.fromEntries(
    HISTORICAL_ERA_IDS.map((eraId) => [eraId, buildEraEvents(ERA_PROFILES[eraId])]),
  ) as Record<HistoricalEraId, EventDefinition[]>;

export const HISTORICAL_EVENTS: EventDefinition[] = HISTORICAL_ERA_IDS.flatMap(
  (eraId) => HISTORICAL_EVENTS_BY_ERA[eraId],
);

export interface HistoricalCatalogReport {
  valid: boolean;
  total: number;
  countsByEra: Record<HistoricalEraId, number>;
  errors: string[];
}

export function validateHistoricalEventCatalog(): HistoricalCatalogReport {
  const errors: string[] = [];
  const ids = new Set<string>();
  const signatures = new Set<string>();
  const countsByEra = Object.fromEntries(
    HISTORICAL_ERA_IDS.map((eraId) => [eraId, HISTORICAL_EVENTS_BY_ERA[eraId].length]),
  ) as Record<HistoricalEraId, number>;

  for (const eraId of HISTORICAL_ERA_IDS) {
    const eraEvents = HISTORICAL_EVENTS_BY_ERA[eraId];
    if (eraEvents.length !== 1000) {
      errors.push(`${eraId}: esperado 1000 eventos, recebido ${eraEvents.length}`);
    }
    for (const event of eraEvents) {
      const parsed = EventDefinitionSchema.safeParse(event);
      if (!parsed.success) errors.push(`${event.id}: estrutura inválida`);
      if (ids.has(event.id)) errors.push(`${event.id}: ID duplicado`);
      ids.add(event.id);
      const signature = `${event.titleKey}|${event.descriptionKey}`;
      if (signatures.has(signature)) errors.push(`${event.id}: narrativa duplicada`);
      signatures.add(signature);
      if (event.eraIds.length !== 1 || event.eraIds[0] !== eraId) {
        errors.push(`${event.id}: era incorreta`);
      }
      if (event.minimumAge > event.maximumAge) {
        errors.push(`${event.id}: intervalo etário inválido`);
      }
      if (event.choices.length !== 4) {
        errors.push(`${event.id}: deve oferecer quatro decisões`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    total: HISTORICAL_EVENTS.length,
    countsByEra,
    errors,
  };
}
