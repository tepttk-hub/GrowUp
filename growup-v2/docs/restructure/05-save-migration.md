# Migração de saves — schema 11

## Alterações persistentes

- `character.personality`: sete dimensões funcionais do personagem.
- `narrative.memories[].tags`: contexto reutilizável por eventos futuros.
- `narrative.memories[].strength`: relevância narrativa de 0 a 100.
- `narrative.memories[].metadata`: dados compactos da lembrança.
- Campos opcionais de expiração e participantes continuam compatíveis.

## Migração

`SaveManager.migrate` adiciona personalidade neutra a saves antigos, aproveitando disciplina, moralidade e confiança já existentes. Memórias antigas recebem a própria categoria como tag, intensidade 100 quando permanentes ou 50 quando comuns, e metadados vazios.

Nenhum campo antigo é removido. Eras históricas, IDs de eventos, NPCs, timeline, carreira e economia permanecem intactos.

## Recuperação

O sistema continua salvando backups pelo backend Electron. Um save inválido retorna erro explícito; não é substituído silenciosamente.
