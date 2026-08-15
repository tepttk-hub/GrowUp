# Continuidade do Grow a Life v5.2

Este arquivo registra o estado entregue depois da atualização **Efeito Borboleta**.

## O que está pronto

- Correção da tela branca causada pela lista de países do modo Segunda Guerra.
- Carreiras 2.0 com entrevista, experiência, desempenho, jornada semanal, aumentos, promoções, demissão, aposentadoria e pensão.
- Viagens 1.0 com 14 destinos históricos, propósito, conforto, duração, acompanhante, custo, risco, passaporte e diário.
- Preços de viagem contemporânea recalibrados por distância real desde a residência e divididos em transporte, hospedagem, gastos diários, seguro e acompanhante.
- Regras etárias para viagem, migração, naturalização e amizades; árvore genealógica visual e marcos sociais progressivos.
- Banco validado de 1.000 eventos contemporâneos conectado ao fluxo de nova vida.
- Integração das duas mecânicas com finanças, atributos, relacionamentos, timeline e passagem do tempo.
- Migração automática de saves para o schema 6, incluindo equilíbrio, desenvolvimento, provas e futebol.
- Centro de Vida com cinco dimensões de bem-estar, planos de rotina e atividades funcionais.
- Central de Carreira redesenhada com adequação de vagas, filtros e orientação do próximo passo.
- Teste de estabilidade com 100 vidas completas simuladas automaticamente.
- Versão atualizada para 5.2.0 e documentação principal revisada.

## Como executar

```powershell
cd growup-v2
npm install
npm test
npm run build
npx electron .
```

Para desenvolvimento com recarga automática:

```powershell
npm run electron:dev
```

## Validação de referência

```text
Test Files  32 passed (32)
Tests       200 passed (200)
Build       TypeScript + Vite + Electron aprovado
```

O aviso de bundle acima de 500 kB não impede o funcionamento, mas deve ser tratado futuramente com divisão de código.

## Pontos de entrada importantes

- Estado persistido: `growup-v2/src/domain/GameState.ts`
- Migração de save: `growup-v2/src/infrastructure/persistence/SaveManager.ts`
- Store e ações: `growup-v2/src/state/gameStore.ts`
- Carreira: `growup-v2/src/application/services/CareerService.ts`
- Mercado/entrevista: `growup-v2/src/application/services/LaborMarketService.ts`
- Viagens: `growup-v2/src/application/services/TravelService.ts`
- Destinos: `growup-v2/src/domain/travel/TravelDefinition.ts`
- Navegação principal: `growup-v2/src/ui/screens/Game/GameScreen.tsx`

## Checklist para a próxima atualização

1. Atualizar tipos e schema de save quando houver dados persistidos novos.
2. Implementar a regra em serviço de aplicação/domínio.
3. Conectar a ação ao Zustand e ao autosave.
4. Criar ou atualizar a interface.
5. Cobrir casos de sucesso, falha e migração com testes.
6. Rodar testes e build antes do commit.
