# Estudos de logística

Três análises com filtros de período e tabelas por categoria ou estado. Os indicadores são calculados em Python a partir de dados públicos. O navegador carrega os resultados agregados.

| Estudo | Resultado no período completo |
| --- | --- |
| [Logística reversa de eletroeletrônicos](https://codetrius.github.io/logistica-estudos/#reversa) | Em 2025, o sistema britânico registrou 509.544,841 toneladas de equipamentos de origem domiciliar. Grandes eletrodomésticos responderam por 34,39% da massa. |
| [Frete no e-commerce brasileiro](https://codetrius.github.io/logistica-estudos/#frete) | Nos 96.478 pedidos entregues com itens registrados, o frete mediano foi de R$ 17,17 por pedido. O frete representou 14,26% da soma de mercadorias e envio. |
| [Cancelamentos por estado](https://codetrius.github.io/logistica-estudos/#cancelamentos) | Dos 99.441 pedidos da base da Olist, 625 terminaram cancelados (0,63%). O filtro usa a UF de destino e o ano da compra. |

## Recortes e cálculo

A análise de coleta usa a coluna de massa total coletada separadamente para equipamentos de origem domiciliar na planilha britânica de 2025. As 15 categorias somam o total de cada trimestre. A consolidação anual é conferida contra a soma dos quatro trimestres. A planilha registra coletas; a fração efetivamente reciclada exigiria dados de tratamento.

Os dois estudos brasileiros usam os pedidos de 2016 a 2018 disponíveis na Olist. Os anos extremos têm cobertura parcial. O frete soma os valores dos itens dentro de cada pedido antes de calcular a mediana. A participação do frete é ponderada pelo valor: soma dos fretes dividida pela soma dos preços e fretes. A taxa de cancelamento usa todos os pedidos no denominador, inclusive os sem itens. A situação final do pedido não informa quando ou por que ele foi cancelado. Estados com poucos pedidos podem apresentar taxas instáveis.

## Reproduzir

- Baixe o [ZIP da Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) e a [planilha da Environment Agency usada no cálculo](https://assets.publishing.service.gov.uk/media/6a91511e9a177a1decf97b13/WEEE_Collected_in_the_UK.ods).
- Use Python 3.12 e execute na raiz do projeto:

~~~sh
python -m pip install -r requirements.txt
python preparar.py brazilian-ecommerce.zip WEEE_Collected_in_the_UK.ods
python -m http.server 8000 --directory docs
~~~

Abra http://localhost:8000 no navegador.

## Fontes

Os agregados brasileiros derivam do Brazilian E-Commerce Public Dataset by Olist e seguem a [licença CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). A análise britânica usa a publicação [Waste electrical and electronic equipment in the UK, Environment Agency](https://www.gov.uk/government/statistical-data-sets/waste-electrical-and-electronic-equipment-weee-in-the-uk). Contém informações do setor público sob a [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

## Outros estudos de logística da CodeTrius

- [Prazos de entrega](https://codetrius.github.io/logistica-desempenho-entregas/) — compara pontualidade e tempo por etapa nos pedidos da Olist.
- [Reposição de estoque](https://codetrius.github.io/logistica-reposicao-estoque/) — compara revisão semanal e reposição por saldo.
- [Rotas de coleta](https://codetrius.github.io/logistica-rotas-de-coleta/) — compara capacidade e ordem de visita a dez ecopontos.
