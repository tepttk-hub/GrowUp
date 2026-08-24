# Auditoria do HUD atual

## Escopo observado

O aplicativo possui quatro telas de alto nível: menu inicial, criação de nova vida, configurações e gameplay. Esta fase preserva as três primeiras e concentra a intervenção na tela de gameplay, seus painéis e o modal de evento.

## Shell de gameplay

| Elemento atual | Diagnóstico | Decisão |
| --- | --- | --- |
| Marca completa no topo | Repete identidade que já existe no menu e compete com o personagem | SIMPLIFY |
| Identidade da era | Útil para pacotes futuros, desnecessária no lançamento contemporâneo | HIDE_BY_DEFAULT |
| Retrato, nome e idade | Responde imediatamente quem é o personagem | KEEP |
| Ano, data, idade exata e localização | Data e idade aparecem mais de uma vez | MERGE |
| Botões de tela cheia, opções e menu | Necessários, mas visualmente dominantes | SIMPLIFY |
| 4 títulos de grupos e 13 botões laterais | Os pilares existem só como rótulos; subitens continuam concorrendo | REDESIGN |
| Relíquia/mote da era no rodapé lateral | Atmosférico, porém permanente e pouco útil | REMOVE_FROM_HUD |
| Tutorial fixo no conteúdo | Útil somente na primeira sessão | HIDE_BY_DEFAULT |
| Direção de fase | Útil, mas parece outro card de dashboard | MOVE |
| Timeline com filtros e agrupamento | É o coração histórico da vida | KEEP e SIMPLIFY |
| Cinco barras de atributos | Excesso permanente e foco em números | REMOVE_FROM_HUD |
| Equilíbrio percentual | Valor composto interno com destaque exagerado | MOVE |
| Finanças completas no rail | Saldo é útil; entradas e saídas não precisam ser permanentes | SIMPLIFY |
| Relação recente no rail | Pessoa relevante é útil, afinidade numérica não | REDESIGN |
| Dois ou três botões de tempo | Ação principal fragmentada | MERGE |
| Telefone flutuante | Funcional e contextual | KEEP |

`REMOVE_FROM_HUD` significa retirar da visão permanente, não apagar funcionalidade.

## Painéis e submenus

### Vida

- Timeline: KEEP; filtrar ruído e privilegiar acontecimentos importantes.
- Aparência: MOVE para navegação secundária de Vida.
- Educação: KEEP; painel profundo acessível por subnavegação.
- Atividades: KEEP; painel profundo acessível por subnavegação.
- Saúde, atributos e personalidade: MERGE em resumo do personagem, com detalhes progressivos.

### Relações

- Família: KEEP; árvore visual já comunica pessoas.
- Relacionamentos: KEEP e REDESIGN no shell; pessoas importantes primeiro.
- Redes e status: MOVE para subnavegação, sem números permanentes no shell.
- Telefone/mensagens: KEEP como ferramenta contextual.

### Trabalho

- Carreira: KEEP; deve ser a entrada padrão do pilar.
- Empresas: KEEP em subnavegação.
- Finanças: MERGE como contexto da situação profissional, não como widget global completo.
- Mercado com 81 carreiras: KEEP com busca, filtros e requisitos progressivos.

### Mundo

- Viajar, migração, notícias e leis: KEEP como destinos secundários.
- Notícias: HIDE_BY_DEFAULT quando não houver item relevante.
- Crime: KEEP fora do HUD permanente.

## Modais

- Evento pendente: KEEP como interrupção legítima e REDESIGN para foco narrativo.
- Entrevistas e exames permanecem dentro dos próprios painéis quando não exigem interrupção global.
- Confirmação de decisão marcante: novo modal raro, apenas para importância crítica.

## Duplicações encontradas

- Idade resumida e idade exata no topo e no rodapé.
- Ano no perfil, momento atual e controle de tempo.
- Relação recente no rail e painel de relações.
- Dinheiro, renda e despesas no rail enquanto carreira e empresas já apresentam economia.
- Estado geral representado por cinco barras, equilíbrio e orientação de fase ao mesmo tempo.

## Riscos de UX

- A grade topo + sidebar + conteúdo + right rail + rodapé cria cinco zonas concorrentes.
- O jogador precisa ler subitens antes de entender os quatro pilares.
- Cards dentro de cards aproximam a tela de um dashboard administrativo.
- Percentuais revelam variáveis internas sem explicar uma decisão concreta.
- Em 1366×768, o conteúdo central perde espaço para navegação e rails permanentes.

