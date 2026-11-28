# Maré Alta — cidade litorânea social

Jogo social de exploração em uma cidade tropical brasileira, colorida e isométrica. É um site estático: não precisa de etapa de build. O modo online usa o projeto Supabase já configurado em `js/config.js`.

## Jogar no GitHub Pages

O repositório deve estar público. No GitHub, abra **Settings → Pages**, selecione o branch `main` e a pasta `/ (root)`, e salve. O endereço segue o formato `https://SEU-USUARIO.github.io/NOME-DO-REPO/`. No Pages, entrar na cidade online continua exigindo autenticação Supabase.

## Testar localmente como visitante

O modo visitante é exclusivamente para desenvolvimento local e não é um bypass de login. Com Node.js ou Python instalado, na raiz do repositório rode `python3 -m http.server 8000` e abra `http://localhost:8000/?guest=1` (Windows também pode usar `py -m http.server 8000`). O atalho de visitante só aparece em hosts de desenvolvimento local; o modo só é ativado com `?guest=1` em `localhost`, `127.0.0.1` ou `::1`.

O visitante não autentica, não carrega os módulos do Supabase/Realtime, não transmite nem salva posição, e não tem multiplayer real. Chat e fogos funcionam apenas localmente nessa sessão. No domínio público, acrescentar `?guest=1` não libera a cidade: o fluxo autenticado permanece obrigatório. A sessão não é persistida.

## Controles

| Ação | Computador | Celular |
|---|---|---|
| Andar / dirigir | WASD ou setas | joystick virtual |
| Entrar ou sair do carro | E | botão contextual perto do carro |
| Cumprimentar um morador próximo | botão de saudação | botão contextual |
| Soltar fogos | F | botão de fogos |
| Abrir/fechar chat | T | botão de chat |
| Pausar / retomar | Esc / painel | botão de pausa |

Ao dirigir, W/↑ acelera, S/↓ freia ou dá ré e A/D vira; no celular, o joystick controla a direção e a aceleração.

## Conteúdo e limites

- Cidade com bairros, praia, praça, avenida, farol, letreiros de pontos de interesse, vegetação e detalhes procedurais.
- Quatro moradores locais percorrem rotas fixas e respondem a cumprimentos; não são jogadores online.
- Carro pessoal com física arcade, colisões e câmera que se afasta em velocidade.
- O modo autenticado oferece presença, nomes, posição, chat, reconexão e fogos via Supabase Realtime; conta, perfil e posição dependem do projeto Supabase configurado.
- Multiplayer só existe entre sessões autenticadas conectadas ao mesmo serviço. A sala é única; o carro pessoal só aparece a outros enquanto é dirigido.
- Posição, chat e fogos são dados enviados pelo cliente, não uma fronteira de segurança contra clientes modificados. Não use esses broadcasts para saldo, inventário ou resultados competitivos.
- Não há armas nem combate. A interação com moradores é local; qualquer PvP futuro deve ser opcional/consensual.
- Não foram adicionados serviços pagos. O serviço Supabase existente continua sujeito ao plano, configuração e cotas da própria conta.

## Testes e verificação

Execute `npm test` com Node.js para rodar os testes de lógica. Nesta atualização ainda não foram verificados visualmente navegador/celular, autenticação Supabase ou multiplayer entre dispositivos; esses fluxos exigem ambiente e contas reais.
