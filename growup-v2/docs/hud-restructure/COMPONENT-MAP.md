# Mapa de componentes

## Reutilizar

- `CharacterPortrait`: retrato em identidade, relações e família.
- `CountryFlag`: localização sem texto excessivo.
- Painéis de domínio existentes: lógica e ações preservadas.
- `EventModal`: base para evento focado.

## Criar ou extrair

- `CharacterSummary`: identidade, situação atual e estado em linguagem natural.
- `SectionNavigation`: quatro pilares e destinos contextuais.
- `TimeAdvanceControl`: seletor compacto e uma ação AVANÇAR.
- `LifeTimelineEntry`: acontecimento relevante com data e contexto.
- `ImportantDecisionModal`: confirmação rara para evento crítico.
- `StatusPopover`: atributos e personalidade sob demanda.

## Não fragmentar

Os painéis de educação, carreira, negócios, viagem e migração permanecem componentes completos. A reestruturação não criará componentes microscópicos para cada rótulo ou ícone.

## Limite técnico

O shell pode decidir qual painel montar. Painéis não ativos não devem ser renderizados. Mudanças no domínio só são aceitáveis para expor metadados já existentes, nunca para alterar o resultado da simulação.

