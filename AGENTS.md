# Instruções para continuar o GROWLIFE

## Contexto do projeto

- O aplicativo principal fica em `growup-v2/` e usa React, TypeScript, Zustand, Vitest e Electron.
- A versão de referência é a `5.0.0`, chamada **Carreiras & Viagens**.
- Execute comandos de desenvolvimento dentro de `growup-v2/`.
- A aplicação desktop é a fonte de verdade para validação visual; o navegador usa o fallback de `localStorage`, mas não reproduz toda a ponte IPC do Electron.

## Regras de trabalho

- Preserve compatibilidade com saves antigos. O schema atual é `4`; qualquer alteração persistida deve incluir migração em `src/infrastructure/persistence/SaveManager.ts`.
- Não coloque regras de jogo diretamente nos componentes. Serviços ficam em `src/application/services/` e tipos/regras de domínio em `src/domain/`.
- Toda nova mecânica deve afetar o `GameState`, ser conectada ao `gameStore`, ter interface e testes.
- Mantenha as seis eras históricas funcionando e evite conteúdo anacrônico.
- Não versione `node_modules/`, `dist/`, `dist-electron/`, `release/`, logs ou saves locais.
- Antes de concluir uma mudança, rode `npm test` e `npm run build`.
- A linha de base saudável é: 29 arquivos de teste e 184 testes aprovados.

## Sistemas introduzidos na versão 5.0

- `CareerService.ts`: experiência, desempenho, jornada, aumento, promoção, aposentadoria e pensão.
- `LaborMarketService.ts`: candidatura e entrevistas interativas.
- `TravelService.ts`: custo, risco, resultado, acompanhante, finanças e histórico de viagem.
- `domain/travel/TravelDefinition.ts`: destinos e disponibilidade por era.
- `CareerPanel.tsx` e `TravelPanel.tsx`: interfaces principais.
- A passagem do tempo chama a simulação de carreira em `TimeAdvanceService.ts`.

## Próximas prioridades recomendadas

1. Balancear salários, promoção, custos e riscos com partidas longas automatizadas.
2. Ampliar destinos e empregos próprios de cada país e era.
3. Criar eventos narrativos exclusivos para cada destino e profissão.
4. Adicionar testes de interface/E2E no Electron para fluxos completos.
5. Dividir o bundle principal com carregamento dinâmico; o build ainda avisa sobre chunk acima de 500 kB.

Leia também `CONTINUAR_DESENVOLVIMENTO.md` antes de iniciar uma atualização grande.
