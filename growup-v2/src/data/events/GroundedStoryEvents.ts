import type { EventDefinition } from '../../domain/events/EventDefinition'

const story = (event: Omit<EventDefinition, 'modeIds' | 'countryIds' | 'requirements' | 'repeatable' | 'weight' | 'importance' | 'frequency'> & Partial<Pick<EventDefinition, 'requirements' | 'importance' | 'frequency'>>): EventDefinition => ({
  modeIds: [], countryIds: [], requirements: {}, repeatable: false, weight: 86,
  importance: 'media', frequency: 'incomum', ...event,
})

/**
 * Hand-authored situations take priority over the combinatorial fallback catalog.
 * Every scene has a concrete incident, an age window and decisions with distinct costs.
 */
export const GROUNDED_STORY_EVENTS: EventDefinition[] = [
  story({ id:'story_stone_tracks', eraIds:['stone_age'], minimumAge:8, maximumAge:15, tone:'serious', category:'familia', titleKey:'Pegadas pequenas fora da trilha', descriptionKey:'Depois da coleta, uma criança do clã não volta. Na lama perto do rio há pegadas pequenas, marcas de javali e uma sandália de fibras abandonada.', choices:[
    {id:'track',textKey:'Seguir as pegadas com dois adultos experientes',consequences:{energy:-5,confidence:4,familyRelationship:5},flagsAdd:['helped_track_lost_child']},
    {id:'signal',textKey:'Manter o fogo alto e produzir sinais de fumaça',consequences:{discipline:4,intelligence:2,familyRelationship:2}},
    {id:'river',textKey:'Procurar sozinho pela margem antes que escureça',consequences:{energy:-8,health:-4,confidence:5,stress:5}},
    {id:'camp',textKey:'Ficar no acampamento cuidando das crianças menores',consequences:{familyRelationship:4,morality:3,confidence:-1}},
  ]}),
  story({ id:'story_stone_sparks', eraIds:['stone_age'], minimumAge:5, maximumAge:12, tone:'humorous', category:'aprendizado', titleKey:'A pedra que fez o sol cair no chão', descriptionKey:'Ao bater duas pedras por brincadeira, você produz uma faísca. Um adulto se assusta, outro manda repetir, e o cachorro decide que a descoberta é perigosa demais.', choices:[
    {id:'repeat',textKey:'Repetir devagar sobre folhas secas, com supervisão',consequences:{intelligence:4,discipline:3,skills:{crafting:3}}},
    {id:'showoff',textKey:'Fazer uma demonstração teatral para todo o clã',consequences:{happiness:4,fame:2,health:-1}},
    {id:'hide',textKey:'Guardar as pedras para investigar em segredo',consequences:{intelligence:3,confidence:2,familyRelationship:-1}},
    {id:'dog',textKey:'Entregar uma pedra ao cachorro e encerrar a ciência por hoje',consequences:{happiness:5,stress:-2}},
  ]}),
  story({ id:'story_stone_wounded_hunter', eraIds:['stone_age'], minimumAge:16, maximumAge:55, tone:'serious', category:'sobrevivencia', titleKey:'O caçador voltou antes da lança', descriptionKey:'Um caçador chega apoiado nos ombros de duas pessoas, com um corte profundo na perna. A carne da caçada ficou para trás e a chuva já apaga o caminho.', choices:[
    {id:'care',textKey:'Aquecer água, limpar o corte e permanecer ao lado dele',consequences:{energy:-6,health:2,morality:5,skills:{healing:4}}},
    {id:'retrieve',textKey:'Formar um grupo para recuperar a caça antes dos animais',consequences:{energy:-8,health:-3,confidence:4,professionalExperience:3}},
    {id:'herbs',textKey:'Buscar a pessoa que conhece plantas medicinais',consequences:{intelligence:3,familyRelationship:3,skills:{healing:2}}},
    {id:'ration',textKey:'Organizar rações menores para os próximos dias',consequences:{discipline:5,stress:3,reputation:3}},
  ]}),

  story({ id:'story_ancient_tax_tablet', eraIds:['ancient_age'], minimumAge:14, maximumAge:45, tone:'humorous', category:'trabalho', titleKey:'Seu nome apareceu duas vezes na tabuleta de impostos', descriptionKey:'O escriba do mercado registra sua família em duas linhas diferentes. O cobrador insiste que argila não mente, embora todos tenham visto o escriba espirrar no meio do registro.', choices:[
    {id:'records',textKey:'Levar testemunhas e comparar as tabuletas antigas',consequences:{intelligence:4,discipline:3,money:-2}},
    {id:'pay',textKey:'Pagar para evitar conflito e guardar o recibo',consequences:{money:-12,stress:-2,discipline:2}},
    {id:'public',textKey:'Questionar a cobrança diante de toda a fila',consequences:{confidence:5,reputation:2,stress:4}},
    {id:'bribe',textKey:'Oferecer uma pequena mercadoria para a linha desaparecer',consequences:{money:-5,morality:-5,reputation:-2}},
  ]}),
  story({ id:'story_ancient_kiln', eraIds:['ancient_age'], minimumAge:10, maximumAge:35, tone:'serious', category:'oficio', titleKey:'A rachadura no forno antes da grande encomenda', descriptionKey:'Na noite anterior à entrega de dezenas de jarros, você percebe uma rachadura fina no forno. O mestre não viu e já prometeu tudo ao comerciante do porto.', choices:[
    {id:'warn',textKey:'Acordar o mestre e mostrar a rachadura imediatamente',consequences:{professionalExperience:4,reputation:4,stress:2}},
    {id:'repair',textKey:'Preparar barro e reforçar a parede antes do amanhecer',consequences:{energy:-7,skills:{crafting:5},confidence:3}},
    {id:'reduce',textKey:'Queimar metade da carga para diminuir o risco',consequences:{discipline:4,money:-5,reputation:1}},
    {id:'ignore',textKey:'Confiar na sorte e manter a carga completa',consequences:{confidence:2,stress:6,morality:-2}},
  ]}),
  story({ id:'story_ancient_flood_granary', eraIds:['ancient_age'], minimumAge:16, maximumAge:70, tone:'historical', category:'comunidade', titleKey:'A água alcançou a porta do celeiro', descriptionKey:'Uma cheia mais rápida que o esperado invade as ruas baixas. O celeiro comunitário ainda guarda sacos de grãos, mas uma família está presa no outro lado da correnteza.', choices:[
    {id:'family',textKey:'Usar cordas e priorizar o resgate da família',consequences:{health:-3,morality:7,reputation:5,energy:-7}},
    {id:'grain',textKey:'Criar uma corrente humana para salvar os grãos',consequences:{professionalExperience:4,reputation:3,energy:-6}},
    {id:'boats',textKey:'Reunir pequenas embarcações e dividir as equipes',consequences:{intelligence:4,confidence:4,stress:3}},
    {id:'high',textKey:'Conduzir todos para terreno alto e abandonar o celeiro',consequences:{health:3,money:-10,morality:3}},
  ]}),

  story({ id:'story_medieval_oven', eraIds:['middle_ages'], minimumAge:12, maximumAge:55, tone:'humorous', category:'comunidade', titleKey:'O forno da rua começou a soltar fumaça azul', descriptionKey:'No meio da fornada, uma fumaça azul toma a padaria. O padeiro jura que a lenha é inocente; uma criança admite ter escondido dentro do forno um boneco de pano “à prova de dragões”.', choices:[
    {id:'extinguish',textKey:'Retirar as brasas e apagar o tecido antes do incêndio',consequences:{health:-1,reputation:4,energy:-4}},
    {id:'evacuate',textKey:'Levar todos para fora e chamar quem cuida dos poços',consequences:{discipline:4,morality:4,stress:2}},
    {id:'child',textKey:'Acalmar a criança e descobrir se há outro boneco escondido',consequences:{familyRelationship:3,intelligence:2,happiness:1}},
    {id:'sell',textKey:'Anunciar o pão azul como receita exótica',consequences:{money:8,fame:3,morality:-3}},
  ]}),
  story({ id:'story_medieval_song', eraIds:['middle_ages'], minimumAge:13, maximumAge:45, tone:'historical', category:'cultura', titleKey:'A canção que menciona o senhor local', descriptionKey:'Uma viajante canta na praça uma sátira tão engraçada quanto perigosa. Guardas se aproximam enquanto metade do público tenta não rir.', choices:[
    {id:'warn',textKey:'Avisar discretamente que os guardas estão chegando',consequences:{confidence:3,morality:2,reputation:-1}},
    {id:'distract',textKey:'Derrubar um cesto de maçãs para criar uma distração',consequences:{happiness:3,stress:4,money:-2}},
    {id:'listen',textKey:'Ficar em silêncio e memorizar cada verso',consequences:{intelligence:3,talents:{music:3},stress:2}},
    {id:'report',textKey:'Informar aos guardas para proteger sua reputação',consequences:{reputation:4,morality:-5,confidence:-1}},
  ]}),
  story({ id:'story_medieval_midwife', eraIds:['middle_ages'], minimumAge:16, maximumAge:65, tone:'serious', category:'familia', titleKey:'Batidas na porta durante a tempestade', descriptionKey:'Uma vizinha entra em trabalho de parto enquanto a parteira está presa do outro lado da ponte inundada. A família pede ajuda a qualquer pessoa que consiga manter a calma.', choices:[
    {id:'assist',textKey:'Ficar ao lado dela e seguir as instruções gritadas da janela',consequences:{stress:7,morality:6,skills:{healing:4},familyRelationship:3}},
    {id:'partira',textKey:'Tentar alcançar a parteira por uma trilha mais alta',consequences:{energy:-8,health:-3,confidence:5}},
    {id:'prepare',textKey:'Ferver água, separar tecidos limpos e organizar o quarto',consequences:{discipline:5,intelligence:2,energy:-4}},
    {id:'priest',textKey:'Buscar apoio espiritual e mais vizinhas experientes',consequences:{familyRelationship:4,reputation:3,stress:2}},
  ]}),

  story({ id:'story_sail_false_map', eraIds:['exploration_age'], minimumAge:16, maximumAge:60, tone:'historical', category:'viagem', titleKey:'Duas ilhas ocupam o mesmo lugar no mapa', descriptionKey:'O mapa do capitão mostra uma ilha onde o mapa do piloto mostra apenas mar aberto. As reservas de água permitem testar somente uma das rotas.', choices:[
    {id:'stars',textKey:'Conferir latitude, estrelas e relatos do diário anterior',consequences:{intelligence:5,skills:{navigation:5},energy:-3}},
    {id:'captain',textKey:'Seguir o mapa do capitão e assumir a decisão em público',consequences:{confidence:5,career:3,stress:4}},
    {id:'pilot',textKey:'Apoiar o piloto mais experiente apesar da hierarquia',consequences:{reputation:-2,skills:{navigation:3},morality:2}},
    {id:'ration',textKey:'Reduzir as rações e procurar sinais de aves antes de escolher',consequences:{health:-2,discipline:5,intelligence:2}},
  ]}),
  story({ id:'story_sail_citrus', eraIds:['exploration_age'], minimumAge:14, maximumAge:55, tone:'serious', category:'saude', titleKey:'As gengivas da tripulação começaram a sangrar', descriptionKey:'Depois de semanas no mar, várias pessoas perdem força e apresentam feridas. No porão restam limões reservados para oficiais e barris de água para toda a tripulação.', choices:[
    {id:'share',textKey:'Dividir os limões em pequenas porções para todos',consequences:{health:5,reputation:5,morality:5}},
    {id:'study',textKey:'Registrar alimentação e sintomas para encontrar um padrão',consequences:{intelligence:5,skills:{healing:4},stress:2}},
    {id:'officers',textKey:'Respeitar a reserva dos oficiais e evitar punição',consequences:{reputation:2,morality:-5,stress:3}},
    {id:'port',textKey:'Defender uma parada não planejada no porto mais próximo',consequences:{career:-2,health:4,confidence:4}},
  ]}),
  story({ id:'story_sail_bottle', eraIds:['exploration_age'], minimumAge:8, maximumAge:50, tone:'humorous', category:'misterio', titleKey:'A garrafa traz uma receita, não um pedido de socorro', descriptionKey:'Uma garrafa recolhida na praia contém instruções detalhadas para um ensopado, uma reclamação sobre cebolas e coordenadas escritas no verso.', choices:[
    {id:'coordinates',textKey:'Levar as coordenadas a alguém que saiba ler mapas',consequences:{intelligence:3,skills:{navigation:2}}},
    {id:'cook',textKey:'Tentar preparar o ensopado exatamente como está escrito',consequences:{happiness:4,energy:-2,skills:{cooking:3}}},
    {id:'reply',textKey:'Responder com sua própria receita e devolver ao mar',consequences:{happiness:3,talents:{writing:2}}},
    {id:'sell',textKey:'Vender o papel como mapa de tesouro incompleto',consequences:{money:10,morality:-4,fame:2}},
  ]}),

  story({ id:'story_modern_timecard', eraIds:['modern_age'], minimumAge:16, maximumAge:60, tone:'serious', category:'trabalho', titleKey:'Seu cartão de ponto perdeu uma semana inteira', descriptionKey:'No pagamento, faltam seis dias trabalhados. O supervisor diz que a máquina não registrou sua entrada, mas duas colegas lembram de você na linha de produção.', choices:[
    {id:'witnesses',textKey:'Pedir declarações às colegas e contestar por escrito',consequences:{confidence:4,reputation:2,stress:3}},
    {id:'union',textKey:'Levar o caso ao grupo de trabalhadores organizados',consequences:{career:-1,reputation:4,morality:4}},
    {id:'accept',textKey:'Aceitar a perda para não arriscar o emprego',consequences:{money:-18,stress:4,confidence:-3}},
    {id:'alter',textKey:'Tentar corrigir o cartão escondido durante a noite',consequences:{money:8,morality:-5,stress:7}},
  ]}),
  story({ id:'story_modern_telegram', eraIds:['modern_age'], minimumAge:14, maximumAge:70, tone:'humorous', category:'familia', titleKey:'O telegrama anunciou um casamento que ninguém marcou', descriptionKey:'A mensagem deveria dizer “Maria chega sexta”, mas chegou como “Maria casa sexta”. Em poucas horas, parentes já emprestaram flores e reservaram o salão.', choices:[
    {id:'correct',textKey:'Enviar imediatamente outro telegrama corrigindo o erro',consequences:{money:-4,stress:-2,familyRelationship:2}},
    {id:'party',textKey:'Transformar a confusão numa festa de boas-vindas',consequences:{money:-10,happiness:6,familyRelationship:5}},
    {id:'wait',textKey:'Esperar Maria chegar e deixá-la explicar pessoalmente',consequences:{stress:4,happiness:2}},
    {id:'press',textKey:'Contar a história ao jornal local antes que desapareça',consequences:{fame:4,reputation:-2,familyRelationship:-3}},
  ]}),
  story({ id:'story_modern_train_delay', eraIds:['modern_age'], minimumAge:12, maximumAge:75, tone:'serious', category:'cotidiano', titleKey:'O trem partiu sem você por causa de um botão', descriptionKey:'A caminho da estação, você para para costurar o botão do casaco de uma criança. O trem parte; minutos depois chega a notícia de um acidente leve na linha.', choices:[
    {id:'comfort',textKey:'Acalmar a criança, que acredita ter causado tudo',consequences:{morality:4,familyRelationship:3,stress:-2}},
    {id:'help',textKey:'Ir até a estação oferecer ajuda aos passageiros',consequences:{energy:-5,reputation:4,skills:{healing:2}}},
    {id:'reflect',textKey:'Guardar o botão como lembrança do acaso',consequences:{happiness:2,intelligence:2,confidence:2},worldEffects:{memory:{description:'Um pequeno gesto fez você perder um trem envolvido num acidente.',emotion:'saudade',permanent:true}}},
    {id:'continue',textKey:'Procurar outra rota e cumprir seu compromisso',consequences:{discipline:4,money:-4,stress:2}},
  ]}),

  story({ id:'story_now_voice_note', eraIds:['contemporary_age'], minimumAge:13, maximumAge:75, tone:'humorous', category:'social', titleKey:'O áudio sobre seu chefe foi enviado ao grupo do trabalho', descriptionKey:'Você termina um áudio de três minutos reclamando da reunião e percebe que enviou para o grupo onde seu chefe é administrador. A mensagem já mostra duas confirmações de leitura.', choices:[
    {id:'own',textKey:'Assumir o erro e transformar a reclamação em crítica objetiva',consequences:{confidence:5,career:-2,reputation:2,stress:5}},
    {id:'delete',textKey:'Apagar para todos e preparar uma explicação curta',consequences:{stress:4,discipline:2}},
    {id:'joke',textKey:'Dizer que era um ensaio para um podcast de ficção',consequences:{happiness:3,reputation:-3,fame:2}},
    {id:'silence',textKey:'Desligar o celular e fingir que o dia terminou',consequences:{stress:7,confidence:-3,energy:2}},
  ]}),
  story({ id:'story_now_package', eraIds:['contemporary_age'], minimumAge:10, maximumAge:80, tone:'serious', category:'comunidade', titleKey:'A encomenda de remédios foi entregue no prédio errado', descriptionKey:'Uma caixa com o nome de uma vizinha idosa aparece na sua porta. O aplicativo marca como entregue e uma chuva forte começa antes que você encontre o endereço correto.', choices:[
    {id:'deliver',textKey:'Levar pessoalmente e esperar que ela confira o conteúdo',consequences:{energy:-3,morality:5,reputation:4}},
    {id:'contact',textKey:'Telefonar para a farmácia e registrar o erro',consequences:{discipline:3,intelligence:1,reputation:2}},
    {id:'concierge',textKey:'Deixar com a portaria junto de um bilhete claro',consequences:{morality:2,energy:-1}},
    {id:'later',textKey:'Guardar em local seco e resolver depois da chuva',consequences:{stress:2,morality:-1}},
  ]}),
  story({ id:'story_now_interview_mic', eraIds:['contemporary_age'], minimumAge:16, maximumAge:55, tone:'humorous', category:'trabalho', titleKey:'A entrevista começou com seu microfone transmitindo a cozinha', descriptionKey:'Antes da primeira pergunta, a recrutadora ouve alguém perguntar em voz alta se você “decorou aquelas respostas bonitas”. O botão de silêncio estava desligado.', choices:[
    {id:'honest',textKey:'Rir, admitir que se preparou e responder com sinceridade',consequences:{confidence:5,career:3,stress:-1}},
    {id:'example',textKey:'Usar o incidente como exemplo de adaptação sob pressão',consequences:{intelligence:3,career:4,reputation:2}},
    {id:'restart',textKey:'Pedir um minuto para reorganizar o ambiente',consequences:{discipline:3,stress:2,career:1}},
    {id:'disconnect',textKey:'Fingir uma queda de internet e tentar remarcar',consequences:{morality:-3,career:-4,stress:5}},
  ]}),
  story({ id:'story_now_blackout', eraIds:['contemporary_age'], minimumAge:8, maximumAge:90, tone:'serious', category:'familia', titleKey:'O bairro inteiro apagou durante a onda de calor', descriptionKey:'A energia cai no começo da noite. Um parente precisa conservar um medicamento refrigerado, os elevadores pararam e a bateria do celular está em 18%.', choices:[
    {id:'medicine',textKey:'Priorizar um local com gerador para o medicamento',consequences:{energy:-4,familyRelationship:6,morality:5}},
    {id:'neighbors',textKey:'Organizar vizinhos para verificar idosos e crianças',consequences:{reputation:5,stress:4,energy:-5}},
    {id:'battery',textKey:'Economizar bateria e acompanhar os avisos oficiais',consequences:{discipline:4,intelligence:2,stress:1}},
    {id:'car',textKey:'Usar o carro para resfriar o medicamento temporariamente',consequences:{money:-5,health:2,stress:2}},
  ]}),
  story({ id:'story_now_caregiving', eraIds:['contemporary_age'], minimumAge:20, maximumAge:75, tone:'serious', category:'familia', titleKey:'A consulta terminou, mas o cuidado apenas começou', descriptionKey:'Um familiar recebe alta após uma cirurgia e precisará de ajuda diária durante algumas semanas. Seu trabalho está numa fase importante e ninguém definiu quem fará o quê.', choices:[
    {id:'schedule',textKey:'Montar uma escala realista com toda a família',consequences:{discipline:5,familyRelationship:5,stress:2}},
    {id:'leave',textKey:'Pedir afastamento temporário no trabalho',consequences:{career:-3,familyRelationship:7,morality:4}},
    {id:'hire',textKey:'Dividir o custo de apoio profissional',consequences:{money:-80,stress:-3,familyRelationship:3}},
    {id:'alone',textKey:'Assumir tudo sem contar que está sobrecarregado',consequences:{energy:-8,stress:9,familyRelationship:4,health:-2}},
  ]}),
  story({ id:'story_now_viral_kindness', eraIds:['contemporary_age'], minimumAge:14, maximumAge:70, tone:'serious', category:'online', titleKey:'Seu gesto virou vídeo antes de você perceber', descriptionKey:'Alguém filmou você ajudando uma pessoa durante uma queda na rua. O vídeo viraliza, mas o rosto da pessoa também aparece e ela pede que seja removido.', choices:[
    {id:'remove',textKey:'Pedir publicamente que apaguem e protejam a privacidade dela',consequences:{morality:6,fame:-2,reputation:5}},
    {id:'private',textKey:'Conversar com ela e decidir juntos como responder',consequences:{morality:5,confidence:3,reputation:3}},
    {id:'use',textKey:'Aproveitar a atenção para promover uma causa relacionada',consequences:{fame:6,reputation:2,stress:4}},
    {id:'ignore',textKey:'Não se envolver e deixar a internet esquecer',consequences:{stress:-2,morality:-2,fame:2}},
  ]}),
  story({ id:'story_now_exam_wrong_page', eraIds:['contemporary_age'], minimumAge:8, maximumAge:18, tone:'humorous', category:'educacao', titleKey:'Você estudou a página errada — e encontrou um erro no livro', descriptionKey:'A prova é sobre o capítulo sete, mas você passou a semana inteira no oito. Quando abre a prova, percebe que uma questão repete justamente um erro que você marcou no livro.', choices:[
    {id:'flag',textKey:'Mostrar o erro ao professor antes de responder',consequences:{confidence:4,reputation:3,intelligence:2}},
    {id:'answer_book',textKey:'Responder como o livro espera para proteger a nota',consequences:{discipline:2,morality:-1,stress:2}},
    {id:'explain',textKey:'Escrever a resposta correta e justificar na margem',consequences:{intelligence:5,confidence:3,stress:3}},
    {id:'guess',textKey:'Chutar a alternativa e torcer pelo caos acadêmico',consequences:{happiness:2,stress:4}},
  ]}),
  story({ id:'story_now_school_project', eraIds:['contemporary_age'], minimumAge:10, maximumAge:18, tone:'serious', category:'amizade', titleKey:'O trabalho em grupo chegou sem o nome de quem fez metade', descriptionKey:'Na apresentação, o arquivo final tem o nome de três colegas. O seu desapareceu, embora você tenha preparado os gráficos e ensaiado o grupo no dia anterior.', choices:[
    {id:'speak',textKey:'Corrigir a autoria com calma antes da apresentação',consequences:{confidence:5,reputation:2,stress:2}},
    {id:'proof',textKey:'Mostrar o histórico do arquivo ao professor em particular',consequences:{discipline:4,intelligence:2,reputation:1}},
    {id:'team',textKey:'Apresentar normalmente e conversar com o grupo depois',consequences:{morality:2,stress:4,confidence:-1}},
    {id:'walk',textKey:'Recusar a apresentação e deixar o grupo explicar',consequences:{confidence:4,reputation:-3,stress:5}},
  ]}),
  story({ id:'story_now_lunch_table', eraIds:['contemporary_age'], minimumAge:7, maximumAge:16, tone:'serious', category:'amizade', titleKey:'A mesa do intervalo ficou silenciosa quando alguém se aproximou', descriptionKey:'Uma pessoa nova da turma chega com a bandeja na mão. Seus amigos ocupam os lugares vazios com mochilas e fingem não perceber.', choices:[
    {id:'invite',textKey:'Tirar sua mochila e convidar a pessoa para sentar',consequences:{morality:5,reputation:3,confidence:2}},
    {id:'join',textKey:'Levantar e procurar outra mesa com ela',consequences:{morality:6,reputation:-1,confidence:4}},
    {id:'later',textKey:'Conversar com ela depois, longe do grupo',consequences:{morality:2,stress:1}},
    {id:'stay',textKey:'Ficar quieto para não virar o próximo alvo',consequences:{morality:-3,confidence:-2,stress:3}},
  ]}),
  story({ id:'story_now_interview_coffee', eraIds:['contemporary_age'], minimumAge:16, maximumAge:65, tone:'humorous', category:'trabalho', titleKey:'O café da entrevista caiu sobre o currículo', descriptionKey:'Ao puxar a cadeira, você esbarra na mesa. O café atravessa seu currículo e alcança a manga da pessoa que faria a primeira pergunta.', choices:[
    {id:'clean',textKey:'Pedir desculpas, ajudar a limpar e continuar sem inventar desculpas',consequences:{confidence:4,career:2,stress:2}},
    {id:'replace',textKey:'Oferecer uma cópia digital e reorganizar a mesa',consequences:{discipline:4,career:3,intelligence:1}},
    {id:'joke',textKey:'Dizer que este é seu teste prático de gestão de crise',consequences:{happiness:3,confidence:4,career:1}},
    {id:'leave',textKey:'Agradecer o tempo e fugir antes que o café alcance outra pessoa',consequences:{career:-5,stress:5,happiness:1}},
  ]}),
  story({ id:'story_now_shift_swap', eraIds:['contemporary_age'], minimumAge:16, maximumAge:70, tone:'serious', category:'trabalho', titleKey:'A troca de turno que ninguém registrou', descriptionKey:'Você cobriu o turno de uma colega por causa de uma emergência familiar. No sistema, a ausência aparece no seu nome e a colega ainda não responde às mensagens.', choices:[
    {id:'records',textKey:'Reunir mensagens, horários e testemunhas antes de falar com a chefia',consequences:{discipline:5,career:3,stress:2}},
    {id:'wait',textKey:'Esperar a colega responder antes de escalar o problema',consequences:{morality:2,stress:4,career:-1}},
    {id:'manager',textKey:'Explicar imediatamente o que aconteceu, sem acusar ninguém',consequences:{confidence:4,reputation:3,career:1}},
    {id:'edit',textKey:'Alterar sozinho o registro antes do fechamento',consequences:{morality:-5,stress:7,career:-3}},
  ]}),
  story({ id:'story_now_client_dog', eraIds:['contemporary_age'], minimumAge:16, maximumAge:70, tone:'humorous', category:'trabalho', titleKey:'O cachorro do cliente entrou na chamada com uma meia', descriptionKey:'Durante a apresentação mais séria do mês, o cachorro do cliente surge atrás dele carregando uma meia e derruba a câmera. Ninguém sabe se deve continuar falando.', choices:[
    {id:'pause',textKey:'Pausar e deixar o cliente resolver a invasão canina',consequences:{morality:2,reputation:2,stress:-2}},
    {id:'joke',textKey:'Fazer uma brincadeira breve e retomar a apresentação',consequences:{confidence:4,career:2,happiness:3}},
    {id:'continue',textKey:'Continuar como se nada estivesse acontecendo',consequences:{discipline:4,stress:2}},
    {id:'dog',textKey:'Perguntar se o cachorro aprovou a proposta',consequences:{fame:1,happiness:5,reputation:1}},
  ]}),
  story({ id:'story_now_neighbor_alarm', eraIds:['contemporary_age'], minimumAge:13, maximumAge:90, tone:'serious', category:'comunidade', titleKey:'O alarme do apartamento vazio não para', descriptionKey:'O alarme de fumaça toca há dez minutos no apartamento ao lado. A vizinha viajou, há cheiro estranho no corredor e o síndico não atende.', choices:[
    {id:'emergency',textKey:'Acionar os bombeiros e retirar as pessoas do andar',consequences:{morality:5,reputation:4,stress:3}},
    {id:'door',textKey:'Bater nas portas e organizar uma verificação segura',consequences:{confidence:4,energy:-3,reputation:3}},
    {id:'wait',textKey:'Aguardar mais alguns minutos para evitar falso alarme',consequences:{stress:5,morality:-2}},
    {id:'break',textKey:'Forçar a porta do apartamento sem esperar ajuda',consequences:{confidence:5,health:-3,stress:5}},
  ]}),
  story({ id:'story_now_wrong_train', eraIds:['contemporary_age'], minimumAge:12, maximumAge:85, tone:'humorous', category:'viagem', titleKey:'Você percebeu que o trem estava errado quando ouviu “última parada”', descriptionKey:'O mapa estava virado, a bateria acabou e agora você está numa cidade que não pretendia visitar. O último trem de volta parte em quarenta minutos.', choices:[
    {id:'return',textKey:'Comprar a volta imediatamente e reorganizar o compromisso',consequences:{money:-20,discipline:3,stress:2}},
    {id:'explore',textKey:'Aceitar o erro e explorar a cidade por algumas horas',consequences:{happiness:5,money:-15,confidence:3}},
    {id:'help',textKey:'Pedir orientação a funcionários e explicar a confusão',consequences:{confidence:2,stress:-2}},
    {id:'story',textKey:'Registrar a aventura para rir dela no futuro',consequences:{happiness:4,talents:{writing:2}},worldEffects:{memory:{description:'Um trem errado transformou um atraso em uma viagem inesperada.',emotion:'alegria',permanent:true}}},
  ]}),
  story({ id:'story_now_family_recipe', eraIds:['contemporary_age'], minimumAge:10, maximumAge:90, tone:'serious', category:'familia', titleKey:'A receita da família tem uma instrução impossível', descriptionKey:'Ao preparar o prato de uma pessoa querida que já morreu, você encontra a frase “mexer até ficar certo”. Ninguém lembra o que “certo” significava.', choices:[
    {id:'call',textKey:'Telefonar para vários parentes e comparar as lembranças',consequences:{familyRelationship:6,happiness:3,energy:-2}},
    {id:'experiment',textKey:'Testar pequenas porções até reconhecer o cheiro',consequences:{skills:{cooking:4},intelligence:3,money:-4}},
    {id:'new',textKey:'Criar sua própria versão e anotar cada medida',consequences:{confidence:4,talents:{creativity:5},familyRelationship:2}},
    {id:'keep',textKey:'Guardar o papel como memória e cozinhar outra coisa',consequences:{happiness:1,stress:-2},worldEffects:{memory:{description:'Uma receita incompleta preservou a voz de alguém da família.',emotion:'saudade',permanent:true}}},
  ]}),
  story({ id:'story_now_friend_move', eraIds:['contemporary_age'], minimumAge:8, maximumAge:65, tone:'serious', category:'amizade', titleKey:'Seu amigo recebeu uma oportunidade em outra cidade', descriptionKey:'A notícia é boa para a carreira dele e péssima para a rotina de vocês. A mudança acontece em três semanas e nenhum dos dois sabe prometer como a amizade ficará.', choices:[
    {id:'plan',textKey:'Criar um plano simples de contato que os dois consigam cumprir',consequences:{discipline:3,reputation:2,happiness:1}},
    {id:'celebrate',textKey:'Celebrar a conquista sem transformar a despedida em culpa',consequences:{morality:4,happiness:3,stress:1}},
    {id:'honest',textKey:'Admitir que está feliz e triste ao mesmo tempo',consequences:{confidence:4,stress:-2,reputation:3}},
    {id:'distance',textKey:'Se afastar primeiro para a despedida doer menos',consequences:{happiness:-4,confidence:-2,stress:2}},
  ]}),
  story({ id:'story_now_budget_error', eraIds:['contemporary_age'], minimumAge:18, maximumAge:90, tone:'serious', category:'financas', titleKey:'Um pagamento duplicado apareceu na sua conta', descriptionKey:'Uma empresa deposita o mesmo valor duas vezes. O aplicativo não mostra estorno e o dinheiro resolveria uma conta que vence amanhã.', choices:[
    {id:'report',textKey:'Avisar a empresa e manter o valor separado',consequences:{morality:6,discipline:4,stress:1}},
    {id:'wait',textKey:'Não gastar por trinta dias e aguardar contato',consequences:{discipline:3,stress:3}},
    {id:'bill',textKey:'Pagar a conta urgente e planejar a devolução',consequences:{money:15,morality:-2,stress:5}},
    {id:'spend',textKey:'Considerar um presente do sistema e gastar agora',consequences:{money:25,morality:-7,stress:7}},
  ]}),
  story({ id:'story_now_resume_name', eraIds:['contemporary_age'], minimumAge:16, maximumAge:65, tone:'serious', category:'trabalho', titleKey:'Seu currículo recebeu respostas diferentes com dois nomes', descriptionKey:'Por engano, você enviou versões idênticas do currículo usando um apelido numa delas. Só a versão com o apelido recebeu convite, embora as experiências sejam iguais.', choices:[
    {id:'document',textKey:'Guardar os registros e buscar orientação antes de responder',consequences:{intelligence:3,discipline:4,stress:2}},
    {id:'interview',textKey:'Aceitar a entrevista e perguntar sobre o processo com cuidado',consequences:{confidence:5,career:2,stress:3}},
    {id:'withdraw',textKey:'Recusar a vaga e procurar um empregador mais transparente',consequences:{career:-2,morality:3,confidence:2}},
    {id:'public',textKey:'Relatar o caso publicamente sem expor dados pessoais',consequences:{fame:4,reputation:3,stress:5}},
  ]}),
]
