# Maré Alta 0.2: a cidade ganha vida

Jogo online social em cidade litorânea isométrica. **Sem npm e sem build**: os arquivos já são o jogo pronto.

## Como colocar no ar (3 passos)
1. No GitHub, crie um repositório **público** e arraste TODOS estes arquivos (Add file > Upload files).
2. Settings > Pages > Branch **main** > pasta **/ (root)** > Save.
3. Em 1 a 2 minutos o link aparece: `https://SEU-USUARIO.github.io/NOME-DO-REPO/`

## Controles
| | PC | Celular |
|---|---|---|
| Andar / dirigir | WASD ou setas | joystick |
| Entrar/sair do carro | E | botão 🚗 / 🚪 (aparece perto do carro) |
| Fogos de artifício (todos veem) | F | botão 🎆 |
| Chat | T | botão 💬 |

Carro: W/↑ acelera, S/↓ freia e dá ré, A/D vira. No celular, joystick pra cima acelera e pros lados vira.

## O que tem
- Cidade com 4x4 quarteirões: prédios com janelas, praças com palmeiras, postes que acendem à noite, calçadas, faixas nas ruas, praia e um farol no fim da avenida principal.
- Quatro moradores NPC caminham em rotas de avenida; são personagens locais e não representam jogadores online.
- Carro pessoal (física arcade, batidas, câmera que afasta com a velocidade). Outros jogadores veem seu carro enquanto você dirige.
- Fogos de artifício sincronizados: você solta, todos online veem (1 a cada 3 s; recebidos limitados a 1 a cada 2 s por jogador).
- Multiplayer real (Supabase Realtime, canal privado): presença, nomes, posição, chat, reconexão automática.
- Login, perfil e posição salva no servidor.

## Testes (rodar no PC com Node instalado)
`npm test` (ou `node test/logic.test.js`): 12 verificações, incluindo as rotas seguras dos moradores e física do carro (aceleração, freio, ré, giro, batida e trajetos aleatórios sem prender na parede).

## Status honesto
- Verificado localmente: 12 testes de lógica, 40 trajetos aleatórios de estresse, sintaxe de todos os módulos JavaScript e referências locais dos imports.
- NÃO verificado nesta execução: jogo aberto em navegador/celular, autenticação no projeto Supabase e multiplayer entre duas contas/dispositivos. Esses fluxos exigem conexão do navegador e contas reais; o cliente mantém a URL e a chave pública configuradas em `js/config.js`.
- Limites: sala única; carro é pessoal (só aparece pra outros quando você dirige); posição/chat/fogos vêm do cliente (ok para social, nunca para dinheiro).
- A validação de limites de posição/fogos no cliente evita dados fora do mapa, mas não é uma fronteira de segurança contra clientes modificados. Não usar esses broadcasts para saldo, inventário ou resultados competitivos.
- Se a tela ficar preta: F12 > Console > me mande o erro.
- Se o e-mail de confirmação não chegar: Supabase > Authentication > Providers > Email > desative "Confirm email" nos testes.
