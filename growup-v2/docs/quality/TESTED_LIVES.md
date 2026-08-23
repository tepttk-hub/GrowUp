# Vidas testadas

## Linha de base automatizada — 1.000 vidas

- Modos: vida normal em todas as seis eras.
- Objetivo: avançar até 75 anos, resolver eventos e detectar corrupção numérica.
- Resultado anterior: mais de 25.000 eventos resolvidos sem valores não finitos.
- Cobertura: quatro rotinas, países alternados, eventos e mortalidade.
- Limitação: não representa decisões humanas nem prova diversão.

## Verificação manual — criação e início de vida

- Modo: vida personalizada e vida aleatória.
- Fluxo: menu, criação, origem, início e HUD.
- Resultado: criação dividida em três etapas; data e idade legíveis; HUD sem objetivos duplicados.
- Problemas encontrados: etapa de origem ainda é longa; lateral possuía informação excessiva e foi simplificada.

## Rodada 1 — programador

- Status: concluída em simulação integrada.
- Objetivo: começar sem dinheiro, desenvolver programação, passar por entrevista, trabalhar, receber salário, buscar aumento/promoção e testar aposentadoria.
- Caminho: preparação com programação 35, três respostas fortes na entrevista, entrega técnica, um ano no cargo, promoção, aumento, vinte anos de trabalho e aposentadoria.
- Resultado: contratação, progressão técnica visível, saldo positivo, ganhos vitalícios e pensão válidos.
- Problemas encontrados e corrigidos: imposto de períodos longos e escala diária de empresas incorretos.
- Evidência: `ProgrammerLifeSimulation.test.ts`.

## Rodada 2 — medicina

- Status: concluída em simulação integrada.
- Objetivo: entrar em Medicina sem habilidades artificiais, formar-se, candidatar-se, passar pela entrevista, cumprir um plantão e conquistar promoção.
- Caminho: matrícula aos 18 anos, formação completa, candidatura aos 26, três respostas fortes, plantão clínico e promoção para especialista.
- Teste de falha: personagem sem diploma e ciência suficiente foi corretamente impedido; profissional exausto não pôde assumir plantão.
- Resultado: diploma produz ciência, cuidado e leitura compatíveis com a carreira; plantão desenvolve cuidado e cobra energia/estresse.
- Variante histórica: a mesma formação foi validada como caminho para médico da Antiguidade.
- Evidência: `MedicalLifeSimulation.test.ts`.
# Rodada 3 — família contemporânea e legado

- **Identificação:** modo normal, era contemporânea, Brasil, vida adulta aos 25 anos.
- **Objetivo:** construir uma relação sem atalhos, formar família, testar uma ruptura e continuar a geração.
- **Caminho:** tentativa precoce recusada → cinco memórias compartilhadas → namoro → espera de um ano → casamento → planejamento de Esperança → nascimento → separação com guarda compartilhada → morte do protagonista → continuação como Esperança.
- **Resultado:** fluxo completo aprovado; a filha surgiu apenas na data prevista e tornou-se protagonista da geração 2.
- **Decisão ruim:** rotina familiar zerada durante um ano reduziu afinidade com a filha, aumentou estresse e não eliminou os custos de cuidado.
- **Correções relacionadas:** responsabilidades financeiras, impacto do cuidado e separação persistente.
# Rodada 4 — professor contemporâneo

- **Identificação:** modo normal, era contemporânea, Brasil, nascimento em 2000.
- **Objetivo:** concluir licenciatura, entrar na docência e chegar à direção escolar.
- **Caminho:** candidatura sem formação recusada → licenciatura → contratação → aula preparada e ministrada → um ano de experiência → promoção.
- **Resultado:** alfabetização atingiu o requisito, a aula desenvolveu comunicação e reputação acadêmica e a promoção para direção foi aprovada.
- **Correções relacionadas:** competência mínima da licenciatura e rotina docente especializada.
# Rodadas 5 a 7 — localização, guerra e futebol

- **Localização:** troca para espanhol executada; o menu mudou imediatamente para “NUEVA VIDA” e a preferência foi persistida.
- **Segunda Guerra:** nove vidas nacionais iniciadas aos 18 anos; cada país recebeu seu acontecimento exclusivo no ano correto. Eventos futuros foram recusados e todos foram bloqueados no modo normal.
- **Decisão persistente:** personagem alemão ajudou uma rede clandestina; a escolha gerou a flag `ww2_de_resistance` e memória permanente.
- **Futebol:** atleta treinou finalização, foi impedido de repetir treino no mesmo dia e, lesionado, só conseguiu recuperação orientada.
- **Pendente:** vidas manuais longas de 1939 a 1945 para cada país.
