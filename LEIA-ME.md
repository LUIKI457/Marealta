# Maré Alta — cidade litorânea social

Protótipo arcade de uma cidade tropical brasileira, colorida e vista de cima. É um site estático: não precisa de etapa de build. O modo online usa o projeto Supabase já configurado em `js/config.js`.

## Jogar no GitHub Pages

O repositório deve estar público. No GitHub, abra **Settings → Pages**, selecione o branch `main` e a pasta `/ (root)`, e salve. O endereço segue o formato `https://SEU-USUARIO.github.io/NOME-DO-REPO/`. Na tela inicial, escolha **Jogar demo como convidado · sem conta** para entrar sem autenticação. Para a cidade online compartilhada, use login Supabase.

## Testar localmente como visitante

O modo convidado também pode ser iniciado localmente. Com Node.js ou Python instalado, na raiz do repositório rode `python3 -m http.server 8000` e abra `http://localhost:8000/?guest=1` (Windows também pode usar `py -m http.server 8000`).

O convidado não autentica, não carrega os módulos do Supabase/Realtime, não transmite nem salva posição, e não tem multiplayer real. Chat e fogos funcionam apenas localmente nessa sessão. O parâmetro `?guest=1` abre somente essa demo sem privilégios; remover o parâmetro volta à tela de entrada. A sessão não é persistida.

## Controles

| Ação | Computador | Celular |
|---|---|---|
| Andar / dirigir | WASD ou setas | joystick virtual |
| Entrar ou sair do carro | E | botão contextual perto do carro |
| Alternar espada e blaster de brinquedo | Q | botão de equipamento |
| Soltar bomba cartunesca | B | botão BOMBA |
| Conversar / cumprimentar | G | botão contextual |
| Soltar fogos | F | botão de fogos |
| Abrir/fechar chat | T | botão de chat |
| Pausar / retomar | Esc / painel | botão de pausa |

Ao dirigir, W/↑ acelera, S/↓ freia ou dá ré e A/D vira; no celular, o joystick controla a direção e a aceleração.

## Conteúdo e limites

- Câmera top-down, cidade com bairros, praia, praça, avenida, farol, letreiros de pontos de interesse, vegetação e detalhes procedurais.
- Quatro moradores locais percorrem rotas fixas e respondem a cumprimentos; não são jogadores online.
- Modo história opcional, iniciado sem login: fale com Duda, ache a concha luminosa na praia, leve-a ao ponto acessível ao lado do Farol e volte para Duda. No computador use G; no celular, o botão FALAR aparece quando você chega perto. A missão roda localmente e não sincroniza entre jogadores.
- Carro pessoal com física arcade, colisões e câmera que se afasta em velocidade.
- Avatar top-down é uma face emoji cartoon original em sprite, sem reutilizar o desenho enviado e sem tronco ou pernas; piscar/surpresa são sobreposições simples desenhadas no jogo. Mãos avulsas seguram a espada ou o blaster visual, alternados com Q ou pelo botão móvel.
- O modo autenticado oferece presença, nomes, posição, chat, reconexão e fogos via Supabase Realtime; conta, perfil e posição dependem do projeto Supabase configurado.
- Multiplayer só existe entre sessões autenticadas conectadas ao mesmo serviço; convidado e modo história são locais, sem backend. A sala é única; o carro pessoal só aparece a outros enquanto é dirigido. Missões não são compartilhadas e não há servidor autoritativo.
- Posição, chat e fogos são dados enviados pelo cliente, não uma fronteira de segurança contra clientes modificados. Não use esses broadcasts para saldo, inventário ou resultados competitivos.
- Bomba de desenho animado cria uma onda visual e empurra levemente jogador/carro; sem ferimentos, gore ou combate realista. O efeito é local e não é transmitido a outros jogadores.
- Não foram adicionados serviços pagos. O serviço Supabase existente continua sujeito ao plano, configuração e cotas da própria conta.

## Testes e verificação

Execute `npm test` com Node.js para rodar os testes de lógica. A revisão 0.3.3 inclui a missão local de Duda e um sprite original otimizado; o modo visitante abre sem conta nem Supabase. O carro usa WASD/setas no computador ou joystick no celular. Autenticação Supabase e multiplayer entre dispositivos exigem ambiente e contas reais. A publicação segue o branch `main` no GitHub Pages; alterações só entram no site depois do push autorizado.
