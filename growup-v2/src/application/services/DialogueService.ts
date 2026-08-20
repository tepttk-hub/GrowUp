import type { NPC } from "../../domain/characters/NPC";
import type { FriendAction } from "../../domain/relationships/RelationshipDefinition";

export interface DialogueContext {
  currentAge?: number;
  eraId?: string;
  currentDate?: { year: number; month: number; day: number };
}

export interface NPCDialogueResponse {
  text: string;
  affinityDelta: number;
  mood: "warm" | "playful" | "thoughtful" | "guarded" | "hurt";
}

type DialogueMood = NPCDialogueResponse["mood"];

const LINES: Record<FriendAction, Record<DialogueMood, string[]>> = {
  talk: {
    warm: [
      "A conversa flui sem pressa. A pessoa lembra de um detalhe que você contou antes e pergunta como aquilo terminou.",
      "Vocês trocam histórias e a atenção parece genuína, sem aquela sensação de falar apenas para preencher o silêncio.",
      "Uma confidência pequena muda o tom da conversa e deixa vocês um pouco mais próximos.",
    ],
    playful: [
      "A conversa começa séria, desvia para uma imitação terrível e termina com vocês rindo do assunto errado.",
      "Uma piada interna nasce por acidente. Provavelmente não fará sentido para mais ninguém — o que só melhora tudo.",
      "Vocês disputam quem conta a versão mais exagerada da história e ninguém se preocupa muito com a verdade.",
    ],
    thoughtful: [
      "A pessoa escuta até o fim, organiza as ideias e oferece uma observação que você ainda não tinha considerado.",
      "Vocês discordam em um ponto, mas transformam a diferença numa conversa cuidadosa em vez de uma disputa.",
      "A conversa vai direto ao problema e termina com um plano pequeno, concreto e possível.",
    ],
    guarded: [
      "As respostas começam curtas. Quando você respeita o silêncio, a pessoa finalmente explica o que a estava preocupando.",
      "A pessoa mede cada palavra e evita o assunto principal, mas não encerra a conversa.",
      "Há certa tensão no começo; ainda assim, sua presença paciente impede que o momento fique pior.",
    ],
    hurt: [
      "A pessoa ainda se lembra do que aconteceu entre vocês. Ela conversa, mas não permite que o assunto seja varrido para debaixo do tapete.",
      "As palavras são educadas e distantes. A confiança não voltou só porque você decidiu conversar hoje.",
      "A conversa toca numa ferida antiga. Pela primeira vez, vocês conseguem nomear o problema sem fugir dele.",
    ],
  },
  play: {
    warm: ["Vocês escolhem algo de que ambos gostam e o tempo passa rápido. A despedida vem acompanhada de planos para repetir.", "A diversão é simples, mas a companhia transforma o momento numa lembrança boa.", "Vocês alternam entre competir e colaborar sem deixar o resultado estragar o encontro."],
    playful: ["Uma competição completamente desnecessária fica séria demais por cinco minutos e vira a melhor história do dia.", "O plano sai errado de um jeito espetacular. Vocês decidem que isso contou como parte da diversão.", "Vocês inventam regras no meio da brincadeira e acusam um ao outro de fraude com absoluta falta de provas."],
    thoughtful: ["A pessoa prefere uma atividade tranquila. Vocês conversam enquanto fazem algo juntos e o vínculo cresce sem alarde.", "Vocês aprendem algo novo durante o lazer e celebram os pequenos progressos um do outro.", "A atividade foi escolhida com cuidado para que ambos se sentissem incluídos."],
    guarded: ["A pessoa demora a relaxar, mas aos poucos para de olhar o relógio e participa de verdade.", "O encontro tem alguns silêncios desconfortáveis; você não força intimidade e isso ajuda.", "A diversão é contida, porém sincera. Nem toda aproximação precisa ser barulhenta."],
    hurt: ["Vocês tentam se distrair, mas a tensão antiga aparece entre uma brincadeira e outra.", "A atividade ajuda, embora não substitua a conversa difícil que vocês ainda precisam ter.", "Por alguns instantes vocês recuperam a leveza de antes, sem fingir que tudo já foi resolvido."],
  },
  study_together: {
    warm: ["Vocês dividem anotações, explicam dúvidas um ao outro e terminam a sessão confiando mais na parceria.", "A pessoa celebra quando você entende a parte difícil, como se a pequena vitória também fosse dela.", "O estudo rende porque nenhum dos dois sente vergonha de admitir o que não sabe."],
    playful: ["Há mais piadas do que o planejado, mas vocês criam exemplos absurdos que tornam a matéria impossível de esquecer.", "Vocês transformam a revisão num jogo e ficam competitivos o bastante para realmente aprender.", "Uma explicação ridícula funciona melhor que o livro. Os dois prometem jamais repeti-la em público."],
    thoughtful: ["A pessoa monta um plano, separa os assuntos e confere se vocês realmente compreenderam antes de seguir.", "Vocês comparam métodos diferentes e encontram uma forma de estudo que funciona para ambos.", "A sessão é disciplinada sem ser fria; cada erro vira uma pista para a próxima tentativa."],
    guarded: ["A pessoa teme parecer despreparada, mas sua postura respeitosa permite que ela finalmente faça perguntas.", "Vocês estudam em silêncio por um tempo antes de a colaboração começar a funcionar.", "A sessão avança devagar. Ainda assim, ninguém transforma dificuldade em motivo de vergonha."],
    hurt: ["Trabalhar lado a lado exige esforço por causa da tensão, mas cumprir a tarefa juntos recupera uma parte da confiança.", "Vocês mantêm o foco na matéria e evitam provocações. É pouco, porém já é uma mudança.", "Uma discordância sobre o estudo quase reabre a briga; desta vez, vocês conseguem parar e escutar."],
  },
  invite_club: {
    warm: ["A pessoa gosta de ter sido lembrada e aceita conhecer o grupo ao seu lado.", "O convite vira uma oportunidade de compartilhar algo que importa para vocês dois.", "A pessoa aceita, mas pede que você fique por perto no primeiro encontro."],
    playful: ["A pessoa aceita antes mesmo de entender direito o clube e pergunta se existe uniforme ridículo.", "O convite desperta uma lista imediata de ideias — metade ótima, metade perigosamente criativa.", "Vocês já começam a imaginar como deixar o grupo mais divertido sem serem expulsos."],
    thoughtful: ["A pessoa faz perguntas sobre horários, responsabilidades e objetivos antes de aceitar.", "O interesse existe, mas ela prefere participar de uma primeira reunião como observadora.", "Vocês analisam se o grupo combina com os planos e limites de cada um."],
    guarded: ["A pessoa agradece, porém teme não se encaixar. Você oferece acompanhá-la sem pressionar.", "O convite é recebido com surpresa e alguma insegurança; a resposta ficará para depois.", "A pessoa não aceita de imediato, mas admite que ficou feliz por ser incluída."],
    hurt: ["A pessoa pergunta se o convite é sincero ou apenas uma tentativa de apagar o conflito entre vocês.", "O interesse pelo grupo existe, mas ela deixa claro que confiança e convivência são assuntos diferentes.", "O convite abre uma porta pequena; atravessá-la dependerá do que vocês fizerem depois."],
  },
  help: {
    warm: ["A pessoa aceita sua ajuda e faz questão de reconhecer o esforço, sem tratar seu cuidado como obrigação.", "Vocês resolvem parte do problema juntos e a pessoa promete retribuir quando você precisar.", "Sua ajuda chega no momento certo e transforma um dia difícil em algo administrável."],
    playful: ["A tentativa de ajudar começa atrapalhada, mas vocês riem, reorganizam tudo e conseguem terminar.", "A pessoa agradece com uma solenidade exagerada e nomeia você herói oficial de um problema bem pequeno.", "Vocês improvisam uma solução estranha que, contra todas as expectativas, funciona."],
    thoughtful: ["Antes de agir, você pergunta do que a pessoa realmente precisa. Isso evita uma ajuda bem-intencionada, porém inútil.", "Vocês dividem o problema em etapas e resolvem primeiro o que não podia esperar.", "A ajuda respeita a autonomia da pessoa, que participa de cada decisão."],
    guarded: ["A pessoa hesita em aceitar e teme ficar devendo um favor. Você esclarece seus limites e ela relaxa um pouco.", "Sua primeira oferta é recusada; uma alternativa menor e mais respeitosa acaba sendo aceita.", "A pessoa agradece discretamente e evita demonstrar o quanto estava precisando de apoio."],
    hurt: ["A pessoa aceita porque precisa, mas avisa que isso não resolve automaticamente o que aconteceu entre vocês.", "A ajuda é útil e sincera. A confiança melhora um pouco, sem saltos mágicos.", "Vocês cooperam apesar do ressentimento e descobrem que ainda conseguem contar um com o outro em uma emergência."],
  },
  apologize: {
    warm: ["A pessoa escuta seu pedido de desculpas e aceita conversar sobre como evitar que o mesmo aconteça de novo.", "Você assume o que fez sem inventar justificativas. A honestidade torna o perdão possível.", "A pessoa aceita as desculpas, mas pede tempo para a confiança acompanhar as palavras."],
    playful: ["A pessoa aceita as desculpas depois de exigir, com pouca seriedade, uma compensação em forma de lanche.", "Uma tentativa nervosa de humor quase estraga tudo, mas sua sinceridade aparece a tempo.", "O clima alivia quando vocês conseguem rir sem transformar o erro numa piada."],
    thoughtful: ["A pessoa quer entender o que mudará na prática. Vocês combinam limites claros antes de seguir.", "Seu pedido é específico: você reconhece a consequência, não apenas a intenção.", "A conversa é difícil e organizada. O perdão aparece como processo, não como botão."],
    guarded: ["A pessoa ouve, mas não está pronta para perdoar. Ainda assim, reconhece que você assumiu responsabilidade.", "As desculpas são recebidas com cautela; suas próximas atitudes terão mais peso que a conversa de hoje.", "A pessoa pede espaço e você respeita, sem exigir absolvição imediata."],
    hurt: ["A mágoa é real demais para desaparecer numa frase. A pessoa aceita começar a reconstrução, bem devagar.", "A pessoa explica exatamente o que doeu. Você escuta sem disputar a versão dela.", "Não há reconciliação completa, mas existe uma primeira mudança: o problema finalmente foi reconhecido."],
  },
  defend: {
    warm: ["Você se posiciona quando seria mais fácil ficar calado. A pessoa percebe que pode contar com você.", "Sua defesa é firme e respeitosa, protegendo a pessoa sem retirar dela o direito de falar.", "Depois do conflito, a pessoa agradece por você ter ficado ao lado dela."],
    playful: ["Você rebate a provocação com uma resposta tão precisa que até a pessoa defendida tenta esconder o riso.", "A tensão diminui quando você expõe o absurdo da situação sem humilhar ninguém.", "Sua defesa improvisada não é elegante, mas é leal — e funciona."],
    thoughtful: ["Você verifica os fatos, oferece apoio e intervém de modo que não aumente o perigo.", "Em vez de falar pela pessoa, você garante espaço para que ela seja ouvida.", "Sua atitude combina coragem com prudência e evita que o conflito piore."],
    guarded: ["A pessoa demora a acreditar que você realmente decidiu ajudá-la, mas sua presença faz diferença.", "Você intervém com cuidado; a pessoa agradece, ainda abalada pelo confronto.", "O apoio é aceito sem muita fala. O significado só ficará claro mais tarde."],
    hurt: ["Mesmo com a relação abalada, você não permite uma injustiça. Isso complica — e talvez melhore — o que existe entre vocês.", "A pessoa não esperava sua defesa depois de tudo. A gratidão vem misturada com desconfiança.", "Você ajuda sem cobrar reconciliação. Pela primeira vez, a pessoa considera que suas atitudes podem estar mudando."],
  },
  ignore: {
    warm: ["A pessoa percebe que você escolheu não responder e passa o resto do dia tentando entender o motivo."],
    playful: ["A pessoa tenta uma piada, não recebe resposta e para de fingir que não ficou magoada."],
    thoughtful: ["Seu silêncio é interpretado como uma decisão, não como distração. A distância entre vocês aumenta."],
    guarded: ["A pessoa já esperava ser ignorada e se fecha ainda mais quando isso acontece."],
    hurt: ["O silêncio confirma o pior que a pessoa imaginava. Uma mágoa antiga ganha um novo capítulo."],
  },
  end_friendship: {
    warm: ["A pessoa aceita o fim com tristeza e lembra que a amizade também teve momentos bons."],
    playful: ["Nenhuma piada aparece para salvar a conversa. Vocês se despedem sabendo que algo terminou de verdade."],
    thoughtful: ["Vocês encerram a amizade com clareza, combinando limites para não transformar o fim numa guerra."],
    guarded: ["A pessoa responde de forma curta e se afasta antes que a conversa fique mais dolorosa."],
    hurt: ["O fim não surpreende, mas ainda dói. A pessoa deixa claro que não quer mais contato."],
  },
};

function hash(value: string): number {
  let result = 2166136261;
  for (let index = 0; index < value.length; index++) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function moodFor(npc: NPC): DialogueMood {
  const positives = npc.memories.filter((memory) => memory.sentiment === "positive").length;
  const negatives = npc.memories.filter((memory) => memory.sentiment === "negative").length;
  if (npc.affinity < 10 || negatives > positives + 1) return "hurt";
  if (npc.personality.neuroticism > 68) return "guarded";
  if (npc.personality.extraversion > 65 && npc.personality.openness > 50) return "playful";
  if (npc.personality.conscientiousness > 65) return "thoughtful";
  if (npc.personality.agreeableness > 55) return "warm";
  return "guarded";
}

function baseAffinity(action: FriendAction, npc: NPC): number {
  const bases: Record<FriendAction, number> = {
    talk: 2,
    play: 5,
    study_together: 4,
    invite_club: 4,
    help: 7,
    apologize: npc.personality.agreeableness > 60 ? 6 : 2,
    defend: 9,
    ignore: -10,
    end_friendship: -30,
  };
  return bases[action];
}

export function getContextualNPCResponse(
  npc: NPC,
  action: FriendAction,
  context: DialogueContext = {},
): NPCDialogueResponse {
  const mood = moodFor(npc);
  const lines = LINES[action][mood];
  const memoryBalance = npc.memories.reduce(
    (total, memory) => total + (memory.sentiment === "positive" ? 1 : memory.sentiment === "negative" ? -1 : 0),
    0,
  );
  const lineIndex = hash(
    `${npc.id}|${action}|${mood}|${npc.memories.length}|${context.currentDate?.year ?? ""}|${context.currentDate?.month ?? ""}`,
  ) % lines.length;
  const memoryAdjustment = ["ignore", "end_friendship"].includes(action)
    ? 0
    : Math.max(-4, Math.min(4, memoryBalance));
  const personalityAdjustment =
    action === "study_together" && npc.personality.conscientiousness > 70
      ? 2
      : action === "play" && npc.personality.extraversion > 70
        ? 2
        : action === "invite_club" && npc.personality.openness > 70
          ? 2
          : 0;
  const ageNote = context.currentAge !== undefined && context.currentAge < 12
    ? " Do jeito direto das crianças, ninguém consegue esconder por muito tempo o que sentiu."
    : "";

  return {
    text: `${lines[lineIndex]!}${ageNote}`,
    affinityDelta: Math.max(-30, Math.min(12, baseAffinity(action, npc) + memoryAdjustment + personalityAdjustment)),
    mood,
  };
}
