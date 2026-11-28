# Repasse para Claude — Maré Alta 0.3.3

Revisão atualizada em 28/11/2026. O GitHub Pages deste repositório publica diretamente o branch `main` na raiz; esta revisão é destinada a essa publicação. O endereço configurado é <https://luiki457.github.io/Marealta/>.

## Rodar localmente

Requer Python 3 ou Node.js. Na raiz do projeto, execute:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000/?guest=1`. O modo visitante não precisa de login, não importa o cliente Supabase e não faz chamadas ao backend. O botão **Começar modo história** também inicia uma sessão convidada local.

## O que há nesta revisão

- Novo modo história local: falar com Duda, encontrar a concha luminosa na praia, levá-la ao ponto transitável junto ao Farol e voltar para Duda.
- Duda é um NPC fixo na avenida, separado dos moradores que percorrem rotas. O HUD mostra o objetivo e o botão contextual **FALAR** surge quando o jogador está perto.
- Face-cartoon original como sprite PNG transparente otimizado para mobile (`assets/avatar-sol-sprite-256.png`); piscada e surpresa são camadas gráficas em tempo real. Não há corpo nem uso do desenho enviado pelo usuário.
- A história pode ser concluída em convidado sem conta e sem Supabase; progresso da missão é local e não sincroniza.
- O carro arcade, movimento top-down, moradores e ações existentes foram preservados.

## Controles

- WASD/setas para andar e conduzir; **E** para entrar/sair do carro.
- **G** para falar com Duda ou cumprimentar um morador; **Q** alterna espada/blaster visual; **B** bomba cartunesca; **F** fogos; **T** chat; **Esc** pausa.
- No celular: joystick à esquerda e ações contextuais à direita.

## Verificações e limites

- `npm test`: 17 testes de lógica passaram, incluindo o fluxo de história e os pontos transitáveis; estresse com 40 trajetos aleatórios sem prender o carro.
- `node --check` em todos os módulos JavaScript, `git diff --check` e smoke HTTP local passaram; a raiz, `/?guest=1`, módulos JS e o PNG otimizado responderam HTTP 200.
- Multiplayer continua limitado às sessões autenticadas no Supabase Realtime: presença, posição, chat e fogos. O modo convidado não conecta ao backend. Não há missão compartilhada, autoridade de servidor ou combate funcional.
- Autenticação e multiplayer em dispositivos reais precisam ser validados com contas/configuração Supabase correspondentes. Não foram simulados em teste local.
