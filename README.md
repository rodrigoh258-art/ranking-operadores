# 🏆 Ranking de Operadores

Página de ranking de performance de operadores de mina, estilo campeonato:
pódio de cada mês e pódio acumulado do ano, com pesquisa por nome ou ID.

## Como funciona

A página lê a planilha `viagens.csv`, que é alimentada todo mês com as
viagens novas, podendo entrar operadores novos. Ela agrupa as viagens por
operador e por mês, calcula as médias e monta o ranking sozinha.

## Método de avaliação

Quatro variáveis, com pontos de 10 a 1 em cada uma:

- **VMV** — velocidade média vazio (maior é melhor)
- **VMC** — velocidade média carregado (maior é melhor)
- **TMC** — tempo de manobra no carregamento (menor é melhor)
- **TMB** — tempo de manobra no basculamento (menor é melhor)

Quem fica abaixo do 10º lugar em uma variável recebe 1 ponto nela.
Os pontos de cada mês somam no campeonato acumulado do ano.

## Tecnologias

HTML, CSS e JavaScript puro, página responsiva para computador e celular.

## Dados

Todos os dados são fictícios, criados para estudo.