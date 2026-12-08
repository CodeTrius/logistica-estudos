"""Gera os agregados do painel a partir dos dois arquivos originais."""
import argparse
import json
from pathlib import Path
from zipfile import ZipFile

import pandas as pd


def summarize_orders(frame, freight):
    if freight:
        denominator = (frame.frete + frame.preco).sum()
        median = frame.frete.median()
        return {"n": len(frame), "frete": round(float(median), 2) if pd.notna(median) else None,
                "participacao": round(100 * frame.frete.sum() / denominator, 2) if denominator > 0 else None}
    canceled = int(frame.order_status.eq("canceled").sum())
    return {"n": len(frame), "cancelados": canceled, "taxa": round(100 * canceled / len(frame), 2) if len(frame) else None}


def by_year(frame, freight):
    result = {}
    for year, group in [("Todo o período", frame), *frame.groupby("ano")]:
        result[str(year)] = {
            "resumo": summarize_orders(group, freight),
            "linhas": [{"nome": uf, **summarize_orders(state, freight)}
                       for uf, state in group.groupby("customer_state")],
        }
    return result


def olist(path):
    with ZipFile(path) as archive:
        orders = pd.read_csv(archive.open("olist_orders_dataset.csv"))
        buyers = pd.read_csv(archive.open("olist_customers_dataset.csv"))
        items = pd.read_csv(archive.open("olist_order_items_dataset.csv"))
    orders = orders.merge(buyers[["customer_id", "customer_state"]], on="customer_id", validate="many_to_one", how="left")
    assert orders.order_id.is_unique and orders.customer_state.notna().all()
    orders["ano"] = pd.to_datetime(orders.order_purchase_timestamp).dt.year
    assert items[["freight_value", "price"]].notna().all().all()
    amounts = items.groupby("order_id", as_index=False).agg(frete=("freight_value", "sum"), preco=("price", "sum"))
    delivered = orders.loc[orders.order_status.eq("delivered")].merge(amounts, on="order_id", validate="one_to_one")
    return by_year(delivered, True), by_year(orders, False)


CATEGORIES = ["Grandes eletrodomésticos", "Pequenos eletrodomésticos", "Informática e telecomunicações",
              "Eletrônicos de consumo", "Equipamentos de iluminação", "Ferramentas elétricas",
              "Brinquedos, lazer e esporte", "Dispositivos médicos", "Monitoramento e controle",
              "Dispensadores automáticos", "Telas e monitores", "Refrigeração com fluido refrigerante",
              "Lâmpadas de descarga e fontes LED", "Painéis fotovoltaicos", "Cigarros eletrônicos"]


def collection(path):
    sheet = pd.read_excel(path, sheet_name="2025_Quarter_1_-_4", header=None)
    headers = sheet.index[sheet[5].astype(str).str.startswith("Total separately collected household")]
    assert len(headers) == 5  # quatro trimestres e a consolidação anual
    result = {}
    for title, start in zip(["1º trimestre", "2º trimestre", "3º trimestre", "4º trimestre", "Ano completo"], headers):
        block = sheet.iloc[start + 1:start + 16]
        assert list(block[0].astype(int)) == list(range(1, 16))
        mass = block[5].astype(float)
        total = float(mass.sum())
        assert abs(total - float(sheet.iloc[start + 16, 5])) < 0.01
        result[title] = {"resumo": {"massa": round(total, 3), "categorias": len(mass)},
                         "linhas": [{"nome": name, "massa": round(value, 3), "quota": round(100 * value / total, 2) if total > 0 else None}
                                    for name, value in zip(CATEGORIES, mass)]}
    assert abs(sum(result[k]["resumo"]["massa"] for k in list(result)[:4]) - result["Ano completo"]["resumo"]["massa"]) < 0.02
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("olist_zip")
    parser.add_argument("weee_ods")
    files = parser.parse_args()
    freight, canceled = olist(files.olist_zip)
    data = {"reversa": collection(files.weee_ods), "frete": freight, "cancelamentos": canceled}
    target = Path(__file__).parent / "docs" / "indicadores.json"
    target.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False), encoding="utf-8")
