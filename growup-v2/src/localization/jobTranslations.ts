const entries = (values: Array<[string, string, string]>) => Object.fromEntries(values.flatMap(([id, title, description]) => [[`job.${id}.title`, title], [`job.${id}.desc`, description]]))

export const PT_JOB_TRANSLATIONS = entries([
  ['fire_keeper','Guardião do fogo','Mantém as brasas vivas e protege o acampamento.'],['clan_healer','Curandeiro do clã','Cuida de ferimentos e aprende o uso de plantas.'],['oral_storyteller','Contador de histórias','Preserva memórias pela tradição oral.'],
  ['ancient_architect','Arquiteto antigo','Planeja templos, estradas e obras públicas.'],['ancient_physician','Médico antigo','Observa sintomas e aplica tratamentos da época.'],['potter','Oleiro','Produz recipientes para água, alimento e comércio.'],
  ['herbalist_medieval','Herbalista','Cultiva e prepara ervas medicinais.'],['midwife','Parteira','Acompanha gestações e nascimentos.'],['manuscript_illuminator','Iluminador de manuscritos','Copia e ornamenta livros e registros.'],
  ['port_interpreter','Intérprete do porto','Intermedeia negociações entre viajantes.'],['ship_surgeon','Cirurgião naval','Cuida da tripulação em viagens perigosas.'],['printer','Impressor','Imprime e distribui livros, notícias e panfletos.'],
  ['railway_engineer','Engenheiro ferroviário','Planeja e mantém locomotivas, trilhos e pontes.'],['telegraph_operator','Operador de telégrafo','Transmite mensagens por redes elétricas.'],['photographer_modern','Fotógrafo','Registra pessoas, acontecimentos e mudanças sociais.'],
  ['electrician','Eletricista','Instala e repara sistemas elétricos.'],['mechanic','Mecânico','Diagnostica falhas em veículos e máquinas.'],['psychologist','Psicólogo','Acompanha saúde mental e relações humanas.'],['veterinarian','Veterinário','Cuida da saúde de animais.'],
  ['data_analyst','Analista de dados','Transforma informações em análises.'],['game_developer','Desenvolvedor de jogos','Combina programação, arte e design.'],['filmmaker','Cineasta','Desenvolve e grava histórias audiovisuais.'],['esports_player','Jogador de esports','Treina e disputa torneios profissionais.'],['renewable_technician','Técnico de energia renovável','Instala sistemas solares e eólicos.'],
])

export const EN_JOB_TRANSLATIONS = entries([
  ['fire_keeper','Fire Keeper','Keeps embers alive and protects the camp.'],['clan_healer','Clan Healer','Treats injuries and studies medicinal plants.'],['oral_storyteller','Oral Storyteller','Preserves memories through oral tradition.'],
  ['ancient_architect','Ancient Architect','Plans temples, roads and public works.'],['ancient_physician','Ancient Physician','Observes symptoms and applies period treatments.'],['potter','Potter','Makes vessels for water, food and trade.'],
  ['herbalist_medieval','Herbalist','Grows and prepares medicinal herbs.'],['midwife','Midwife','Supports pregnancies and births.'],['manuscript_illuminator','Manuscript Illuminator','Copies and decorates books and records.'],
  ['port_interpreter','Port Interpreter','Mediates negotiations between travelers.'],['ship_surgeon','Ship Surgeon','Cares for crews on dangerous voyages.'],['printer','Printer','Prints and distributes books, news and pamphlets.'],
  ['railway_engineer','Railway Engineer','Plans and maintains locomotives, tracks and bridges.'],['telegraph_operator','Telegraph Operator','Sends messages through electrical networks.'],['photographer_modern','Photographer','Records people, events and social change.'],
  ['electrician','Electrician','Installs and repairs electrical systems.'],['mechanic','Mechanic','Diagnoses vehicle and machinery faults.'],['psychologist','Psychologist','Supports mental health and relationships.'],['veterinarian','Veterinarian','Cares for animal health.'],
  ['data_analyst','Data Analyst','Turns information into analysis.'],['game_developer','Game Developer','Combines programming, art and design.'],['filmmaker','Filmmaker','Develops and shoots audiovisual stories.'],['esports_player','Esports Player','Trains and enters professional tournaments.'],['renewable_technician','Renewable Energy Technician','Installs solar and wind systems.'],
])

export const ES_JOB_TRANSLATIONS = entries([
  ['fire_keeper','Guardián del fuego','Mantiene las brasas y protege el campamento.'],['clan_healer','Curandero del clan','Cuida heridas y estudia plantas medicinales.'],['oral_storyteller','Narrador oral','Conserva recuerdos mediante la tradición oral.'],
  ['ancient_architect','Arquitecto antiguo','Planifica templos, caminos y obras públicas.'],['ancient_physician','Médico antiguo','Observa síntomas y aplica tratamientos de la época.'],['potter','Alfarero','Produce recipientes para agua, comida y comercio.'],
  ['herbalist_medieval','Herbolario','Cultiva y prepara hierbas medicinales.'],['midwife','Partera','Acompaña embarazos y nacimientos.'],['manuscript_illuminator','Iluminador de manuscritos','Copia y adorna libros y registros.'],
  ['port_interpreter','Intérprete del puerto','Media negociaciones entre viajeros.'],['ship_surgeon','Cirujano naval','Cuida a la tripulación en viajes peligrosos.'],['printer','Impresor','Imprime y distribuye libros y noticias.'],
  ['railway_engineer','Ingeniero ferroviario','Planifica locomotoras, vías y puentes.'],['telegraph_operator','Operador de telégrafo','Transmite mensajes por redes eléctricas.'],['photographer_modern','Fotógrafo','Registra personas, sucesos y cambios sociales.'],
  ['electrician','Electricista','Instala y repara sistemas eléctricos.'],['mechanic','Mecánico','Diagnostica fallas en vehículos y máquinas.'],['psychologist','Psicólogo','Acompaña la salud mental y las relaciones.'],['veterinarian','Veterinario','Cuida la salud de los animales.'],
  ['data_analyst','Analista de datos','Convierte información en análisis.'],['game_developer','Desarrollador de videojuegos','Combina programación, arte y diseño.'],['filmmaker','Cineasta','Desarrolla historias audiovisuales.'],['esports_player','Jugador de esports','Entrena y disputa torneos profesionales.'],['renewable_technician','Técnico de energía renovable','Instala sistemas solares y eólicos.'],
])
