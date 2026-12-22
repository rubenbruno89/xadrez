# Xadrez Online — versão para GitHub Pages

Não precisa de servidor: os jogadores se conectam direto (WebRTC, via PeerJS).

## Publicar
1. Crie um repositório no GitHub e envie o arquivo `index.html` (na raiz).
2. Em **Settings → Pages**, escolha a branch `main` e a pasta `/ (root)`.
3. Abra `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Como jogar
- Quem **cria** a partida é o anfitrião: deve deixar a página aberta durante o jogo.
- Envie o link (normal ou encurtado) ao amigo. Ele digita o nome e entra.
- Se o anfitrião fechar a página, o jogo pausa. Ao reabrir o mesmo link no mesmo aparelho, a partida continua.
- Dá para exportar o jogo (.json) e importar em uma nova sala.

## Limitações
- Em algumas redes (operadoras móveis, redes de empresas) a conexão direta pode falhar.
- O encurtador (is.gd) depende do site estar em https e dos serviços is.gd/v.gd estarem acessíveis.
