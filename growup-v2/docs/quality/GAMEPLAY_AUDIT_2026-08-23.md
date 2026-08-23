# Auditoria real de jogabilidade — 23 de agosto de 2026

## Veredito

Na experiência do jogador, o estado atual do Grow a Life ainda é **0/10**. O projeto já possui sistemas e conteúdo, mas os caminhos entre intenção, preparação e recompensa não são compreensíveis nem confiáveis. O caso da carreira de futebol expõe o problema central: o jogo mostra um objetivo, esconde como alcançá-lo e pode bloquear até as ações gratuitas que desenvolveriam o personagem.

## O que foi realmente testado

- Uma vida foi criada e jogada manualmente pela interface, do nascimento até aproximadamente 22 anos.
- Foram abertas e avaliadas as telas de carreira, atividades, família, relacionamentos, finanças e telefone.
- O caminho de jogador de futebol foi procurado como um jogador comum procuraria, sem alterar o estado internamente.
- Foram executadas 100.000 auditorias automatizadas de estados e caminhos críticos para confirmar se os problemas se repetiam.
- O código dos requisitos, atividades, mercado de trabalho, eventos virtuais e telefone foi confrontado com o comportamento observado.

As 100.000 execuções foram auditorias leves de estados e regras, não 100.000 vidas completas jogadas manualmente. Essa distinção é importante: testes automatizados medem repetição e coerência técnica; a sessão manual revelou os problemas de entendimento e experiência.

## Vida manual auditada

Configuração utilizada:

- Nome: Teste Futebol
- Era: Contemporânea
- País/cidade: Brasil, Recife
- Ano de nascimento: 2000
- Classe: média
- Dinheiro inicial: R$ 0

Após avançar até cerca de 22 anos:

- Saldo: **-R$ 500**
- Entradas: **R$ 0**
- Saídas acumuladas exibidas: **R$ 15,2 mil**
- Felicidade: **0**
- Segurança: **0**
- Bem-estar: **52, crítico**
- A carreira “Jogador de futebol” só apareceu ao abrir a lista completa de 41 carreiras.
- A adequação ao futebol era **39%**.
- O botão dizia **“Ver requisitos”**, mas estava desativado e não podia ser clicado.

## Resultados das 100.000 auditorias

| Verificação | Resultado |
|---|---:|
| Elegível ao futebol aos 22 anos sem preparação específica | 0/100.000 |
| Primeiro bloqueio informado: atletismo insuficiente | 100.000/100.000 |
| Vaga de futebol visível no mercado inicial gerado | 0/100.000 |
| Esporte gratuito disponível com saldo zero | 100.000/100.000 |
| Esporte gratuito bloqueado quando o saldo era -R$ 500 | 100.000/100.000 |
| Oferta internacional aceita com perfil sem preparação | 0/100.000 |
| Telefone conseguiu criar contato social aos 13 anos | 100.000/100.000 |
| Cenário virtual de “trabalho” sorteado para bebê | 9.993/100.000 |

## Problemas críticos encontrados

### 1. O caminho para jogador de futebol é praticamente invisível

A carreira exige nível 15 de atletismo e talento 8 em futebol. A atividade “Esportes em equipe” concede 4 XP de atletismo por uso. Como cada nível exige 100 XP, um personagem começando no nível zero precisa de aproximadamente **375 sessões** para atingir atletismo 15.

O talento em futebol sobe mais rapidamente, mas o jogo retorna apenas o primeiro requisito ausente. Assim, o jogador vê somente atletismo insuficiente e não descobre que também existe um requisito de talento.

Não há uma trajetória clara como:

- brincar com bola na infância;
- entrar no time escolar;
- participar de uma escolinha ou clube de base;
- disputar uma peneira;
- receber proposta amadora;
- chegar à carreira profissional.

O minigame de futebol existente fica, na prática, atrás de uma carreira que o jogador não consegue alcançar de maneira compreensível.

### 2. “Ver requisitos” é um botão impossível de usar

Quando a carreira não está disponível, o botão muda para “Ver requisitos”, mas permanece desativado. O texto promete informação e a interface impede o clique. Esse é um erro direto de UX e explica exatamente a frustração relatada.

### 3. Dívida bloqueia atividades que custam R$ 0

A regra atual compara o saldo com o custo. Com saldo negativo, `-500 < 0` é verdadeiro; por isso, leitura, escrita, esportes, meditação e outras atividades gratuitas aparecem como **“Recursos insuficientes”**.

Isso cria um bloqueio sistêmico:

1. o personagem começa sem renda;
2. despesas o colocam no negativo;
3. atividades gratuitas são bloqueadas;
4. ele não desenvolve requisitos;
5. não acessa a carreira que geraria renda.

### 4. Bebês recebem eventos com linguagem e decisões adultas

Na primeira tentativa de avançar o tempo, aos zero anos, apareceu “O plano começou a dar errado”, com respostas de liderança, mobilização e estratégia. Na auditoria em massa, aproximadamente **10%** dos primeiros cenários virtuais para bebês eram classificados como trabalho.

O título apenas recebe “aos X anos”; o conteúdo não é reescrito nem filtrado pelo estágio de desenvolvimento. Portanto, adicionar a idade ao título não torna o evento adequado à idade.

### 5. O jogador entra em colapso econômico antes de possuir agência

A vida auditada chegou à juventude sem entrada financeira, com despesas acumuladas, saldo negativo, felicidade zero e segurança zero. Isso não parece consequência de decisões ruins; parece punição automática antes de existir uma rota de recuperação explicada.

### 6. O telefone abre, mas não funciona como um telefone de jogo

O botão flutuante abre uma janela, portanto ele não está tecnicamente morto. Porém, a experiência é uma modal genérica com somente dois cartões:

- candidatura internacional;
- explorar contatos sociais.

Não há tela inicial de celular, aplicativos, mensagens, contatos, vagas, notificações ou histórico. A candidatura usa uma pontuação interna e parcialmente aleatória que não é explicada ao jogador. O telefone existe como função, mas ainda não como fantasia ou sistema legível.

### 7. Família e romance estão misturados

Na aba Família, o destaque “Formar uma família” ofereceu diretamente “Conhecer melhor / namorar” três pessoas. Isso transforma a família numa lista de candidatos românticos, apesar de já existir uma área de Relacionamentos.

Também falta uma cadeia social compreensível: conhecer, conversar, criar amizade, demonstrar interesse, namorar, construir vínculo, noivar e então casar. Sem essa progressão, as relações parecem botões administrativos.

## Problemas importantes

- Várias carreiras sem relação entre si apareciam com adequação próxima de 90%, enquanto futebol estava em 39%; o significado da porcentagem fica pouco confiável.
- A recomendação da carreira é genérica e não ensina o próximo passo concreto.
- O futebol pode nem aparecer no mercado inicial, então requisito e disponibilidade são dois bloqueios separados e invisíveis.
- Ocultar todos os efeitos das ações evita metagame, mas também retira pistas essenciais. O jogador precisa ao menos de indicação qualitativa, como “melhora seu preparo físico”.
- O primeiro clique de avanço pode apenas resolver um evento pendente sem avançar o tempo, mas a interface não explica claramente isso.
- Conteúdo em grande quantidade não corrige eventos genéricos ou incompatíveis com idade. Sem regras de contexto, mais eventos aumentam a repetição de incoerências.

## O que já funciona e merece ser preservado

- O menu inicial possui identidade visual forte.
- Data e idade avançam corretamente durante a sessão observada.
- Eventos obrigatórios impedem que certas decisões sejam simplesmente ignoradas.
- Parte dos eventos infantis escritos especificamente para infância é coerente.
- O telefone consegue criar e persistir um novo contato social.
- A árvore familiar é uma boa base visual.
- O projeto possui um minigame de futebol e estruturas de carreiras, talentos e habilidades; o principal defeito é o acesso e a progressão, não a ausência total desses sistemas.

## Diagnóstico central

O jogo tem muitas **funcionalidades**, mas ainda não possui caminhos claros de **progressão**. O jogador vê destinos possíveis sem receber passos praticáveis para chegar até eles. A próxima fase não deve começar adicionando milhares de eventos: primeiro é necessário tornar um caminho completo — por exemplo, nascimento até jogador profissional — compreensível, possível, divertido e recuperável quando algo dá errado.

## Pontos para decidirmos juntos no plano

- Requisitos devem aparecer como números exatos, descrições qualitativas ou ambos?
- Futebol deve começar pelo time escolar, clube de base, futebol de rua ou permitir múltiplas rotas?
- Atividades gratuitas devem continuar disponíveis durante dívida?
- Quais aplicativos formarão o telefone: mensagens, contatos, empregos, banco, notícias e viagens?
- Romance deve ficar exclusivamente em Relacionamentos, deixando Família para parentes, parceiro consolidado e filhos?
- O jogo deve mostrar uma missão orientadora opcional, como “Seu sonho: tornar-se atleta”, com o próximo passo sempre visível?

## Reauditoria após a primeira correção

Uma nova execução de 100.000 caminhos confirmou:

- atividades esportivas gratuitas bloqueadas por dívida: **0/100.000**;
- cenários de trabalho entregues a bebês: **0/100.000**;
- personagens elegíveis ao futebol sem qualquer preparação: **0/100.000**;
- personagens elegíveis após equipe escolar e três treinos: **100.000/100.000**;
- oportunidade de futebol visível depois da preparação: **100.000/100.000**.

O objetivo não foi tornar a carreira automática, e sim transformar uma exigência escondida e excessiva numa rota curta, explicada e jogável.
