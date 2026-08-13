import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = new URL('../src/data/events/contemporary/', import.meta.url)

const groups = [
  ['cotidiano', 1, 80, ['no caminho de casa','no transporte público','em uma fila movimentada','durante uma manhã chuvosa','num comércio do bairro','ao cuidar da casa','em uma consulta de rotina','durante uma queda de energia','num prédio residencial','em um parque'], ['Carteira encontrada','Objeto esquecido','Pane inesperada','Pedido de informação','Animal perdido','Barulho na vizinhança','Entrega trocada','Alimento estragado','Documento vencendo','Mudança de planos']],
  ['familia', 81, 160, ['com os pais','com os avós','entre irmãos','num almoço de família','durante as férias escolares','na chegada de um bebê','após uma mudança de casa','numa reunião familiar','durante uma doença leve','ao conhecer a própria história'], ['Regra contestada','Segredo antigo','Promessa quebrada','Presente inesperado','Responsabilidade nova','Discussão doméstica','Tradição familiar','Parente distante','Decisão dos responsáveis','Momento de proteção']],
  ['escola', 161, 240, ['na sala de aula','no recreio','num trabalho em grupo','antes das provas','na feira de ciências','no time da escola','durante uma excursão','no grêmio estudantil','num curso técnico','na formatura'], ['Prova surpresa','Boato entre alunos','Professor substituto','Projeto atrasado','Talento descoberto','Conflito com colega','Oportunidade de liderança','Erro na correção','Pressão por notas','Convite extracurricular']],
  ['universidade', 241, 310, ['no primeiro semestre','num laboratório','durante o estágio','na biblioteca','num congresso','em uma iniciação científica','num intercâmbio acadêmico','na república estudantil','perto da conclusão do curso','na pós-graduação'], ['Bolsa disputada','Orientador exigente','Pesquisa inconclusiva','Disciplina incompatível','Debate acadêmico','Estágio concorrido','Prazo de monografia','Descoberta no laboratório','Convite para publicação','Mudança de área']],
  ['carreira', 311, 430, ['atendente','caixa','garçom','cozinheiro','motorista_app','motoboy','professor','doctor','nurse','programmer','designer','lawyer','police_officer','firefighter','salesperson','entrepreneur','musician','actor','influencer','journalist'], ['Cliente agressivo','Escala alterada','Falha de equipamento','Elogio público','Meta inesperada','Colega ausente','Decisão ética','Treinamento oferecido','Erro operacional','Proposta de promoção','Conflito de prioridade','Fiscalização surpresa']],
  ['dinheiro', 431, 500, ['no orçamento mensal','na conta bancária','num contrato de aluguel','ao comprar um veículo','ao buscar uma casa','durante uma cobrança','num investimento','na declaração de impostos','após receber uma herança','ao planejar a aposentadoria'], ['Despesa imprevista','Taxa contestável','Oferta de crédito','Bem desvalorizado','Pagamento duplicado','Dívida antiga','Oportunidade de compra','Rendimento fora do esperado','Fraude suspeita','Negociação patrimonial']],
  ['social', 501, 570, ['num encontro de amigos','numa festa pequena','em um grupo de mensagens','durante um reencontro','num trabalho voluntário','entre vizinhos','num hobby coletivo','em uma comemoração','numa comunidade local','durante um período difícil'], ['Amizade estremecida','Convite dividido','Confidência delicada','Novo integrante','Mal-entendido público','Pedido de apoio','Limite desrespeitado','Reconciliação possível','Plano coletivo','Lealdade testada']],
  ['relacionamentos', 571, 640, ['no início do namoro','durante a convivência','ao falar de casamento','diante de uma mudança','ao planejar filhos','na criação dos filhos','numa crise do casal','com a família do parceiro','ao dividir as finanças','depois de muitos anos'], ['Expectativas diferentes','Ciúme inesperado','Proposta de compromisso','Rotina desgastante','Decisão sobre moradia','Conflito parental','Oportunidade distante','Verdade adiada','Cuidado compartilhado','Recomeço possível']],
  ['tecnologia', 641, 700, ['nas redes sociais','num aplicativo novo','durante trabalho remoto','com um dispositivo doméstico','num jogo online','ao usar inteligência artificial','numa compra digital','em uma videochamada','ao proteger seus dados','num projeto de software'], ['Conta invadida','Postagem viral','Atualização defeituosa','Mensagem falsa','Vazamento de dados','Automação tentadora','Comunidade tóxica','Arquivo perdido','Algoritmo enviesado','Contato inesperado']],
  ['esportes', 701, 750, ['num treino decisivo','com o treinador','antes de uma final','no banco de reservas','durante recuperação física','na negociação de contrato','diante da torcida','com um agente esportivo','numa convocação','perto da aposentadoria'], ['Lesão incômoda','Titularidade em disputa','Rival provocador','Clube interessado','Tática arriscada','Entrevista polêmica','Renovação curta','Pressão por resultado','Convocação inesperada','Última temporada']],
  ['fama', 751, 800, ['num teste de elenco','durante uma turnê','antes de uma estreia','num programa ao vivo','após uma crítica','com uma gravadora','num set de filmagem','diante dos fãs','num contrato publicitário','após ganhar visibilidade'], ['Papel controverso','Vazamento de bastidor','Parceria improvável','Crítica devastadora','Fã invasivo','Contrato restritivo','Discurso público','Obra pirateada','Equipe em conflito','Sucesso repentino']],
  ['sociedade', 801, 850, ['durante uma eleição','numa crise sanitária','após um desastre climático','em uma manifestação','durante uma greve','num período de inflação','diante de uma nova lei','num apagão regional','com a chegada de refugiados','durante uma crise institucional'], ['Serviço interrompido','Mobilização comunitária','Notícia contraditória','Convocação cívica','Escassez temporária','Debate polarizado','Abrigo improvisado','Mudança de regra','Risco coletivo','Registro histórico']],
  ['viagens', 851, 890, ['no aeroporto','numa viagem de estrada','em outro país','num hotel isolado','durante uma conexão','numa trilha','em uma viagem de trabalho','num cruzeiro','ao cruzar uma fronteira','numa cidade desconhecida'], ['Voo cancelado','Documento questionado','Bagagem extraviada','Golpe turístico','Companheiro adoentado','Rota bloqueada','Convite local','Reserva inexistente','Emergência climática','Retorno antecipado']],
  ['negocios', 891, 930, ['ao validar uma ideia','no primeiro cliente','ao contratar a equipe','numa rodada de investimento','durante uma crise de caixa','ao negociar com fornecedor','no lançamento do produto','diante de um concorrente','ao expandir a empresa','numa proposta de aquisição'], ['Sócio divergente','Cliente âncora','Custo subestimado','Investidor exigente','Produto copiado','Fornecedor falhou','Demanda inesperada','Erro de contratação','Oferta de compra','Mudança de mercado']],
  ['life_events', 931, 970, ['ao sair da casa dos pais','no nascimento de um filho','durante uma separação','após uma perda familiar','numa mudança de cidade','ao receber um diagnóstico','no auge da carreira','ao se aposentar','ao reencontrar um parente','numa decisão de legado'], ['Novo começo','Responsabilidade definitiva','Despedida necessária','Escolha de cuidador','Mudança irreversível','Segunda chance','Vocação tardia','Família ampliada','Patrimônio em disputa','Memória preservada']],
  ['rare_events', 971, 1000, ['num dia aparentemente comum','durante uma viagem remota','após décadas de silêncio','num evento internacional','ao revisar documentos antigos','durante uma emergência pública','num encontro fortuito','diante de uma descoberta científica','após um fenômeno natural','no centro de uma crise'], ['Bilhete premiado','Parente desconhecido','Resgate extraordinário','Descoberta valiosa','Convite de chefe de Estado','Sobrevivência improvável','Testemunho decisivo','Achado arqueológico','Reconhecimento mundial','Escolha que muda uma geração']],
]

const reactions = [
  ['Agir imediatamente e assumir os riscos','Buscar ajuda especializada antes de decidir','Negociar uma solução que preserve seus limites','Recuar agora e observar como a situação evolui'],
  ['Contar toda a verdade, mesmo com consequências','Resolver discretamente com as pessoas envolvidas','Registrar o ocorrido e seguir o procedimento formal','Proteger alguém próximo e aceitar o custo pessoal'],
  ['Aceitar a oportunidade nas condições oferecidas','Propor condições diferentes e dividir os riscos','Usar a situação para abrir outra possibilidade','Recusar para preservar seus planos atuais'],
  ['Liderar a resposta e mobilizar outras pessoas','Contribuir nos bastidores sem assumir o comando','Questionar o plano e apresentar uma alternativa','Manter distância para proteger sua rotina'],
  ['Investir tempo e recursos para obter um resultado melhor','Escolher uma solução rápida, ainda que imperfeita','Dividir a decisão com alguém de confiança','Adiar e aceitar que a oportunidade pode desaparecer'],
  ['Defender sua posição de maneira direta','Ouvir primeiro e construir um acordo gradual','Ceder neste ponto em troca de uma garantia futura','Encerrar a conversa e buscar outro caminho'],
  ['Transformar o problema em uma experiência de aprendizado','Priorizar o bem-estar e reduzir suas ambições','Assumir uma aposta calculada para ganhar vantagem','Seguir a opção mais segura, mesmo sem entusiasmo'],
  ['Tornar a situação pública para conseguir apoio','Manter tudo privado e resolver pessoalmente','Consultar quem já passou por algo semelhante','Não interferir e deixar que os responsáveis decidam'],
]

const effects = [
  [{ confidence: 3, stress: 3, reputation: 1 },{ intelligence: 2, money: -40, stress: -1 },{ discipline: 2, happiness: 1 },{ stress: -2, reputation: -1 }],
  [{ morality: 4, reputation: 2, stress: 2 },{ confidence: 2, stress: 1 },{ reputation: 3, money: -20 },{ familyRelationship: 2, morality: -1 }],
  [{ career: 4, stress: 4, money: 180 },{ confidence: 3, career: 2 },{ intelligence: 2, reputation: 1 },{ happiness: 3, career: -1 }],
  [{ reputation: 4, energy: -4, confidence: 3 },{ friendship: 2, energy: -2 },{ intelligence: 3, reputation: 1 },{ energy: 2, reputation: -2 }],
  [{ professionalExperience: 3, money: -120, stress: 2 },{ energy: 1, reputation: -1 },{ relationship: 2, confidence: 1 },{ stress: -2, happiness: -1 }],
  [{ confidence: 4, relationship: -2 },{ relationship: 3, stress: -1 },{ discipline: 2, confidence: 1 },{ happiness: -2, energy: 1 }],
  [{ intelligence: 3, discipline: 2 },{ health: 2, happiness: 2, career: -1 },{ money: 250, stress: 4, confidence: 2 },{ stress: -2, reputation: 1 }],
  [{ fame: 3, reputation: 2, stress: 3 },{ relationship: 2, reputation: 1 },{ intelligence: 2, confidence: 1 },{ morality: -1, energy: 1 }],
]

const frequencyFor = (n, category) => category === 'rare_events' ? 'muito_raro' : n % 17 === 0 ? 'raro' : n % 7 === 0 ? 'incomum' : n % 3 === 0 ? 'muito_comum' : 'comum'
const importanceFor = (n, category) => category === 'rare_events' || n % 29 === 0 ? 'critica' : n % 11 === 0 ? 'alta' : n % 4 === 0 ? 'media' : 'baixa'
const weightFor = f => ({ muito_comum: 55, comum: 35, incomum: 18, raro: 7, muito_raro: 2 })[f]

function requirements(category, context, index) {
  const req = {}
  if (category === 'escola') Object.assign(req, { studying: true, educationLevels: ['primary','secondary'] })
  if (category === 'universidade') Object.assign(req, { studying: true, educationLevels: ['higher'] })
  if (category === 'carreira') Object.assign(req, { employed: true, jobIds: [context] })
  if (category === 'esportes') Object.assign(req, { employed: true, jobIds: ['athlete','football_player'] })
  if (category === 'fama') Object.assign(req, { jobIds: ['musician','actor','influencer','artist'] })
  if (category === 'negocios') Object.assign(req, { jobIds: ['entrepreneur','business_owner'] })
  if (category === 'relacionamentos' && index % 3 !== 0) req.relationshipRequired = true
  if (category === 'dinheiro' && index % 4 === 0) req.minMoney = 500
  return req
}

function ages(category) {
  return ({ cotidiano:[10,100], familia:[0,100], escola:[6,19], universidade:[17,60], carreira:[16,75], dinheiro:[16,100], social:[8,100], relacionamentos:[16,100], tecnologia:[10,100], esportes:[15,45], fama:[16,90], sociedade:[12,100], viagens:[12,100], negocios:[18,80], life_events:[16,110], rare_events:[10,110] })[category]
}

await mkdir(root, { recursive: true })
const manifest = []
for (const [category, start, end, contexts, incidents] of groups) {
  const events = []
  for (let n = start; n <= end; n++) {
    const offset = n - start
    const context = contexts[offset % contexts.length]
    const incident = incidents[Math.floor(offset / contexts.length) % incidents.length]
    const variant = Math.floor(offset / (contexts.length * incidents.length))
    const id = `contemporary_${String(n).padStart(3,'0')}`
    const frequency = frequencyFor(n, category)
    const [minimumAge, maximumAge] = ages(category)
    const reactionSet = reactions[(offset + variant) % reactions.length]
    const effectSet = effects[(offset + category.length) % effects.length]
    const choices = reactionSet.map((text, choiceIndex) => ({
      id: `choice_${choiceIndex + 1}`,
      textKey: text,
      consequences: effectSet[choiceIndex],
      ...(choiceIndex === 0 && n % 5 === 0 && n < 1000 ? {
        flagsAdd: [`decision_${String(n).padStart(3,'0')}`],
        futureEvent: { eventId: `contemporary_${String(n + 1).padStart(3,'0')}`, chance: 35, delayMonthsMin: 1, delayMonthsMax: n % 10 === 0 ? 24 : 6 },
      } : {}),
      ...(choiceIndex === 3 && n % 9 === 0 ? { flagsAdd: [`avoided_${String(n).padStart(3,'0')}`] } : {}),
    }))
    events.push({
      id,
      titleKey: `${incident} ${context}`,
      descriptionKey: `${incident} surge ${context}. A situação exige uma decisão antes que as circunstâncias mudem.`,
      category,
      importance: importanceFor(n, category),
      frequency,
      modeIds: ['normal','random'],
      eraIds: ['contemporary_age'],
      countryIds: [],
      minimumAge,
      maximumAge,
      tone: category === 'sociedade' ? 'historical' : category === 'cotidiano' && n % 6 === 0 ? 'humorous' : 'serious',
      weight: weightFor(frequency),
      repeatable: n % 13 === 0,
      requirements: {
        ...requirements(category, context, offset),
        ...(n > start && (n - 1) % 5 === 0 ? { requiredFlags: [`decision_${String(n - 1).padStart(3,'0')}`] } : {}),
      },
      choices,
    })
  }
  const filename = `${category}.json`
  await writeFile(new URL(filename, root), `${JSON.stringify(events, null, 2)}\n`, 'utf8')
  manifest.push(filename)
}
await writeFile(new URL('manifest.json', root), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
console.log(`Generated ${groups.reduce((sum, g) => sum + g[2] - g[1] + 1, 0)} events in ${groups.length} files.`)
