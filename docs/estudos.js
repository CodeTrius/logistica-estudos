const olist = "https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce";
const uk = "https://www.gov.uk/government/statistical-data-sets/waste-electrical-and-electronic-equipment-weee-in-the-uk";
const studies = {
  reversa: {title:"Coleta de eletroeletrônicos", base:"Reino Unido · Environment Agency · 2025", question:"Quanto material passou pela coleta domiciliar separada em cada categoria?", group:"Categoria", heading:"Massa coletada por categoria", period:"Ano completo", source:uk,
    method:"A massa inclui equipamentos de origem domiciliar recolhidos pelos sistemas de responsabilidade dos produtores e seus membros. O destino final e o rendimento da reciclagem não são medidos nesta tabela.",
    cards:["massa","categorias"], columns:["massa","quota"], sort:"massa"},
  frete: {title:"Frete por destino", base:"Brasil · Olist · 2016–2018", question:"Quanto custa o frete por pedido e quanto ele representa no valor dos itens mais o envio?", group:"UF de destino", heading:"Frete por estado", period:"Todo o período", source:olist,
    method:"Para cada pedido entregue, somamos o frete dos itens antes de calcular a mediana. A participação do frete usa a soma do frete dividida pela soma dos preços dos itens e do frete. O período corresponde ao ano da compra.",
    cards:["n","frete","participacao"], columns:["n","frete","participacao"], sort:"frete"},
  cancelamentos: {title:"Pedidos cancelados", base:"Brasil · Olist · 2016–2018", question:"Quantos pedidos terminaram cancelados e qual foi a taxa em cada destino?", group:"UF de destino", heading:"Cancelamentos por estado", period:"Todo o período", source:olist,
    method:"A taxa divide os pedidos com situação final canceled por todos os pedidos do recorte. A UF é a do cliente e o ano é o da compra. A base não informa o motivo do cancelamento nem comprova a devolução física do produto.",
    cards:["n","cancelados","taxa"], columns:["n","cancelados","taxa"], sort:"cancelados"}
};
const names = {massa:"Massa coletada (t)",categorias:"Categorias",quota:"Parcela da massa",n:"Pedidos",frete:"Frete mediano",participacao:"Parcela do frete",cancelados:"Cancelados",taxa:"Taxa de cancelamento"};
const el = id => document.getElementById(id);
function format(key, value){
  if (value == null || !Number.isFinite(value)) return "—";
  if(key==="frete") return value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
  if(["quota","participacao","taxa"].includes(key)) return value.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+"%";
  return value.toLocaleString("pt-BR",{maximumFractionDigits:key==="massa"?3:0});
}
async function start(){
  const res=await fetch("indicadores.json");
  if(!res.ok) throw Error("indicadores");
  const data=await res.json();
  let key;
  function draw(){
    const config=studies[key], group=data[key][el("periodo").value], order=el("ordem").value;
    el("numeros").replaceChildren();
    for(const field of config.cards){
      const card=document.createElement("article"), number=document.createElement("strong");
      number.textContent=format(field,group.resumo[field]); card.append(names[field],number); el("numeros").append(card);
    }
    const rows=[...group.linhas].sort((a,b)=>(b[order] ?? -Infinity) - (a[order] ?? -Infinity) || a.nome.localeCompare(b.nome));
    el("body").replaceChildren();
    for(const row of rows){
      const tr=el("body").insertRow();
      tr.insertCell().textContent=row.nome;
      for(const field of config.columns){
        const td=tr.insertCell(); td.textContent=format(field,row[field]);
        if(field===order){td.className="bar"; td.style.setProperty("--pct",(row[field] == null ? 0 : 100*row[field]/(rows[0][field]||1))+"%");}
      }
    }
  }
  function selectStudy(){
    const hash=location.hash.slice(1); key=Object.hasOwn(studies,hash)?hash:"reversa";
    const config=studies[key];
    for(const link of document.querySelectorAll("nav a")){
      if(link.hash==="#"+key) link.setAttribute("aria-current","page"); else link.removeAttribute("aria-current");
    }
    for(const [id,text] of Object.entries({base:config.base,titulo:config.title,pergunta:config.question,comparacao:config.heading,metodo:config.method})) el(id).textContent=text;
    document.title=config.title+" · CodeTrius"; el("fonte").href=config.source;
    el("periodo").replaceChildren(...Object.keys(data[key]).map(k=>new Option(k,k))); el("periodo").value=config.period;
    el("ordem").replaceChildren(...config.columns.map(k=>new Option(names[k],k))); el("ordem").value=config.sort;
    const tr=document.createElement("tr");
    for(const label of [config.group,...config.columns.map(k=>names[k])]){const th=document.createElement("th");th.textContent=label;tr.append(th);}
    el("head").replaceChildren(tr); draw();
  }
  window.addEventListener("hashchange",selectStudy); el("periodo").onchange=draw; el("ordem").onchange=draw; selectStudy();
}
start().catch(()=>{el("erro").textContent="Falha ao carregar os indicadores. Atualize a página.";});
