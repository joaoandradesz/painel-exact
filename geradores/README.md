# Geradores dos painéis da Exact

Código que monta os três painéis publicados na raiz deste repositório
(index.html, indicadores.html e caixa.html).

- `fechamento-exact/`: monta.py lê a fotografia do Omie em `omie/` e grava `dados.json`; gera.py monta index.html, indicadores.html e caixa.html.
- `caixa-exact/`: monta_dados.py grava `dados_caixa.json` e `estimativa.json`; gera_dash.py monta `caixa_exact.html`, que o gera.py reaproveita.

As duas pastas precisam ficar lado a lado, porque gera.py lê `../caixa-exact/`.

Os dados (dados.json, dados_caixa.json, estimativa.json, omie/) e as saídas .html não entram aqui:
ficam no Google Drive. Para publicar, copie os .html gerados em fechamento-exact/ para a raiz do repositório.
