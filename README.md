# Caça-Palavras (TypeScript)

Jogo de **Caça-Palavras** feito em **TypeScript**, **HTML** e **CSS** com 3 níveis de dificuldade e geração de um tabuleiro completamente novo a cada reinício.

## Níveis de Dificuldade

- **Fácil:** grade `8×8`, 6 palavras, apenas horizontal e vertical.
- **Médio:** grade `11×11`, 9 palavras, horizontal, vertical e diagonais.
- **Difícil:** grade `14×14`, 12 palavras, todas as 8 direções (incluindo palavras invertidas).

## Recursos

- Sempre gera um **novo tabuleiro com novas palavras** ao clicar em **Novo Jogo** (evitando repetir as palavras da partida anterior).
- Seleção por arraste com **mouse ou toque**, com encaixe automático em linhas retas (horizontal, vertical e diagonal).
- Botão **Dica** para destacar a primeira letra de uma palavra ainda não encontrada.
- Cronômetro e contador de palavras encontradas.

## Como rodar localmente

```bash
npm install
npm run build
```

Depois abra `index.html` no navegador.
