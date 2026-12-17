# Xadrez para dois jogadores

Jogo de xadrez para duas pessoas no mesmo dispositivo, direto no navegador. As regras são validadas pela biblioteca [chess.js](https://github.com/jhlywa/chess.js) 0.10.3.

## Funcionalidades

- Lances legais destacados, incluindo capturas, roque e en passant
- Promoção de peão com escolha da peça
- Destaque do último lance e do rei em xeque
- Aviso de xeque, xeque-mate e empate
- Histórico de jogadas em notação algébrica (em inglês: K, Q, R, B, N)
- Desfazer, girar o tabuleiro e reiniciar
- Exportar e importar partidas em formato PGN
- Layout responsivo, tema claro ou escuro conforme o sistema e navegação por teclado

## Como usar

1. Abra o arquivo `index.html` em um navegador atualizado.
2. Clique em uma peça da cor da vez.
3. Clique em uma das casas marcadas para mover.

Não precisa instalar nada. É necessário ter internet, pois o chess.js e as fontes são carregados de servidores externos.

## Exportar e importar

- **Exportar jogo** baixa um arquivo `.pgn` com as jogadas da partida.
- **Importar jogo** carrega um arquivo `.pgn` ou `.txt` com uma partida e permite continuar de onde parou.

## Estrutura

Tudo fica em `index.html`: estilos, marcação e script.

| Função | O que faz |
|---|---|
| `render()` | Desenha o tabuleiro e atualiza a tela |
| `select()` | Trata o clique em uma casa |
| `askPromotion()` | Abre a janela de promoção |
| `updateStatus()` | Mostra a vez, o xeque ou o resultado |
| `updateHistory()` | Atualiza a lista de jogadas |

## Limitações

- A partida não é salva automaticamente: exporte antes de fechar ou recarregar a página.
- Não há modo online nem jogo contra o computador.
