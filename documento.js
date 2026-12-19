(function(){
var NOME="Stick Motos",FONE="(11) 91346-2199";
var st=document.createElement("style");
st.textContent=[
"#doc{position:fixed;top:0;right:0;bottom:0;left:0;background:#dfe4ec;overflow:auto;z-index:50}",
".doc-bar{position:sticky;top:0;display:flex;gap:8px;justify-content:center;padding:10px;background:#14213d;z-index:2}",
".paper{width:210mm;max-width:100%;min-height:297mm;margin:14px auto;background:#fff;color:#14213d;padding:14mm 15mm;box-shadow:0 2px 14px rgba(0,0,0,.25);font:13px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}",
".d-head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-bottom:12px;border-bottom:3px solid #2457e6}",
".d-brand{display:flex;gap:12px;align-items:center}",
".d-brand img{width:26mm;height:26mm;border-radius:50%;display:block}",
".d-brand b{display:block;font-size:22px;color:#1b2a8a}",
".d-brand span{display:block;color:#4a5878;font-size:12px}",
".d-title{text-align:right}",
".d-title h1{margin:0;font-size:20px;letter-spacing:.12em;color:#14213d}",
".d-title .n{font-size:16px;font-weight:700;color:#2457e6}",
".d-title .dt{color:#4a5878;font-size:12px}",
".d-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}",
".d-box{border:1px solid #cfd6e4;border-radius:8px;padding:9px 12px}",
".d-box h3{margin:0 0 5px;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:#2457e6}",
".d-box p{margin:2px 0}",
".d-t{width:100%;border-collapse:collapse;margin-top:6px}",
".d-t th{background:#14213d;color:#fff;text-align:left;font-size:11px;letter-spacing:.06em;text-transform:uppercase;padding:7px 9px}",
".d-t td{padding:7px 9px;border-bottom:1px solid #e3e8f1}",
".d-t tbody tr:nth-child(even) td{background:#f5f7fb}",
".d-t .r{text-align:right;white-space:nowrap}",
".d-tot{margin:12px 0 0 auto;width:64mm}",
".d-tot div{display:flex;justify-content:space-between;padding:4px 9px}",
".d-tot .g{background:#2457e6;color:#fff;font-size:16px;font-weight:700;border-radius:6px;margin-top:4px;padding:8px 9px}",
".d-note{margin-top:16px;font-size:11.5px;color:#4a5878;border-top:1px dashed #cfd6e4;padding-top:8px}",
"@page{size:A4;margin:0}",
"@media print{body{background:#fff!important}body>*:not(#doc){display:none!important}#doc{position:static;overflow:visible;background:#fff}.doc-bar{display:none}.paper{margin:0;box-shadow:none;width:auto;max-width:none;min-height:0}}"
].join("\n");
document.head.appendChild(st);

var SLD={aguardando:"Aguardando",andamento:"Em andamento",pronta:"Pronta para retirada",entregue:"Entregue"};

function cab(titulo,numero,sub){
var logo=window.LOGO?"<img src=\""+window.LOGO+"\" alt=\"\">":"";
return "<div class=\"d-head\"><div class=\"d-brand\">"+logo+"<div><b>"+NOME+"</b><span>Oficina de motos</span><span>WhatsApp "+FONE+"</span></div></div><div class=\"d-title\"><h1>"+titulo+"</h1><div class=\"n\">"+numero+"</div>"+sub+"</div></div>";
}
function partes(q){
var h="<div class=\"d-grid\"><div class=\"d-box\"><h3>Cliente</h3><p><b>"+esc(q.cliente)+"</b></p>"+(q.tel?"<p>Tel.: "+esc(q.tel)+"</p>":"")+"</div>";
h+="<div class=\"d-box\"><h3>Veículo</h3><p><b>"+esc(q.moto)+"</b></p>"+(q.placa?"<p>Placa: "+esc(q.placa)+"</p>":"")+(q.km?"<p>Km: "+esc(q.km)+"</p>":"")+"</div></div>";
return h;
}

function aprovTxt(q){
if(!q||q.status!=="aprovado"||!q.forma)return "";
return "Aprovação: <b>"+esc(FORMA[q.forma]||q.forma)+"</b> em "+dth(q.aprov)+(q.forma!=="assinatura_tablet"&&q.forma!=="cliente_link"&&q.por?" · registrado por "+esc(q.por):"")+(q.aobs?" · "+esc(q.aobs):"");
}

function htmlOrc(q){
var comp=q.tipo==="complementar",o=comp&&q.osId?osById(q.osId):null;
var its=(q.itens||[]).filter(function(i){return String(i.d).trim()||num(i.v)});
var sub=0;
var rows=its.map(function(i){var a=num(i.q)||1,b=num(i.v);sub+=a*b;return "<tr><td>"+esc(i.t)+"</td><td>"+esc(i.d)+"</td><td class=\"r\">"+a+"</td><td class=\"r\">"+brl(b)+"</td><td class=\"r\">"+brl(a*b)+"</td></tr>"}).join("");
if(!rows)rows="<tr><td colspan=\"5\" style=\"text-align:center;color:#4a5878\">Nenhum item informado</td></tr>";
var d=num(q.desc),total=Math.max(0,sub-d);
var sb2="<div class=\"dt\">"+dt(q.data||new Date().toISOString())+"</div>"+(q.status==="aprovado"&&q.aprov?"<div class=\"dt\">Aprovado em "+dth(q.aprov)+"</div>":"");
var h=cab(comp?"ORÇAMENTO COMPLEMENTAR":"ORÇAMENTO",q.id?oc(q.id):"Rascunho",sb2);
if(comp&&o)h+="<div class=\"d-note\" style=\"border-top:0;margin-top:10px;padding-top:0\">Complementar à <b>"+on(o.id)+"</b> · orçamento original <b>"+oc(o.orc)+"</b></div>";
h+=partes(q);
if(q.problema)h+="<div class=\"d-box\" style=\"margin-bottom:14px\"><h3>Problema relatado</h3><p>"+esc(q.problema)+"</p></div>";
h+="<table class=\"d-t\"><thead><tr><th>Tipo</th><th>Descrição</th><th class=\"r\">Qtd</th><th class=\"r\">Valor unit.</th><th class=\"r\">Total</th></tr></thead><tbody>"+rows+"</tbody></table>";
h+="<div class=\"d-tot\">"+(d?"<div><span>Subtotal</span><span>"+brl(sub)+"</span></div><div><span>Desconto</span><span>− "+brl(d)+"</span></div>":"")+"<div class=\"g\"><span>TOTAL</span><span>"+brl(total)+"</span></div></div>";
h+="<div class=\"d-note\">Orçamento válido por 7 dias. Os valores podem ser revistos caso sejam identificadas outras necessidades durante o serviço.</div>";
if(aprovTxt(q))h+="<div class=\"d-note\" style=\"margin-top:8px;border-top:0;padding-top:0\">"+aprovTxt(q)+"</div>";
return {html:h,nome:"Orcamento "+(q.id?oc(q.id):"")+" - "+(q.cliente||"")};
}

function htmlOs(o){
var orig=qById(o.orc),cs=comps(o);
var h=cab("ORDEM DE SERVIÇO",on(o.id),"<div class=\"dt\">Aberta em "+dt(o.data)+"</div><div class=\"dt\">Situação: "+esc(SLD[o.status]||o.status)+"</div>");
h+=partes(o);
h+="<div class=\"d-box\" style=\"margin-bottom:14px\"><h3>Origem</h3><p>Orçamento <b>"+oc(o.orc)+"</b> · aprovado em <b>"+dt(o.data)+"</b></p>";
if(aprovTxt(orig))h+="<p>"+aprovTxt(orig)+"</p>";
if(cs.length){h+="<p>Complementares: "+cs.map(function(c){return "<b>"+oc(c.id)+"</b> ("+esc(c.status)+(c.status==="aprovado"&&c.aprov?" em "+dt(c.aprov):"")+")"}).join(" · ")+"</p>"}
h+="</div>";
if(o.problema)h+="<div class=\"d-box\" style=\"margin-bottom:14px\"><h3>Problema relatado</h3><p>"+esc(o.problema)+"</p></div>";
var rows=(o.itens||[]).map(function(i){return "<tr><td>"+esc(i.t)+"</td><td>"+esc(i.d)+"</td><td class=\"r\">"+(+i.q||0)+"</td><td class=\"r\">"+oc(i.o)+"</td></tr>"}).join("");
if(!rows)rows="<tr><td colspan=\"4\" style=\"text-align:center;color:#4a5878\">Nenhum item</td></tr>";
h+="<table class=\"d-t\"><thead><tr><th>Tipo</th><th>Serviço / peça</th><th class=\"r\">Qtd</th><th class=\"r\">Orçamento</th></tr></thead><tbody>"+rows+"</tbody></table>";
if(o.obs)h+="<div class=\"d-note\"><b>Observações:</b> "+esc(o.obs)+"</div>";
h+="<div class=\"d-note\">Documento de acompanhamento do serviço.</div>";
return {html:h,nome:"Ordem de servico "+on(o.id)+" - "+(o.cliente||"")};
}

window.abrirDoc=function(q,tipo){
var old=document.getElementById("doc");if(old)old.remove();
var r=tipo==="os"?htmlOs(q):htmlOrc(q);
var el=document.createElement("div");el.id="doc";
el.innerHTML="<div class=\"doc-bar\"><button class=\"btn pri\" id=\"d-print\">Imprimir / Salvar PDF</button><button class=\"btn\" id=\"d-close\">Fechar</button></div><div class=\"paper\">"+r.html+"</div>";
document.body.appendChild(el);
document.getElementById("d-close").onclick=function(){el.remove()};
document.getElementById("d-print").onclick=function(){
var t0=document.title;document.title=r.nome;
window.addEventListener("afterprint",function f(){document.title=t0;window.removeEventListener("afterprint",f)});
window.print()};
};
})();
(function(){
var NOME="Stick Motos",FONE="(11) 91346-2199";
var st=document.createElement("style");
st.textContent=[
"#doc{position:fixed;top:0;right:0;bottom:0;left:0;background:#dfe4ec;overflow:auto;z-index:50}",
".doc-bar{position:sticky;top:0;display:flex;gap:8px;justify-content:center;padding:10px;background:#14213d;z-index:2}",
".paper{width:210mm;max-width:100%;min-height:297mm;margin:14px auto;background:#fff;color:#14213d;padding:14mm 15mm;box-shadow:0 2px 14px rgba(0,0,0,.25);font:13px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}",
".d-head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-bottom:12px;border-bottom:3px solid #2457e6}",
".d-brand{display:flex;gap:12px;align-items:center}",
".d-brand img{width:26mm;height:26mm;border-radius:50%;display:block}",
".d-brand b{display:block;font-size:22px;color:#1b2a8a}",
".d-brand span{display:block;color:#4a5878;font-size:12px}",
".d-title{text-align:right}",
".d-title h1{margin:0;font-size:20px;letter-spacing:.12em;color:#14213d}",
".d-title .n{font-size:16px;font-weight:700;color:#2457e6}",
".d-title .dt{color:#4a5878;font-size:12px}",
".d-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}",
".d-box{border:1px solid #cfd6e4;border-radius:8px;padding:9px 12px}",
".d-box h3{margin:0 0 5px;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:#2457e6}",
".d-box p{margin:2px 0}",
".d-t{width:100%;border-collapse:collapse;margin-top:6px}",
".d-t th{background:#14213d;color:#fff;text-align:left;font-size:11px;letter-spacing:.06em;text-transform:uppercase;padding:7px 9px}",
".d-t td{padding:7px 9px;border-bottom:1px solid #e3e8f1}",
".d-t tbody tr:nth-child(even) td{background:#f5f7fb}",
".d-t .r{text-align:right;white-space:nowrap}",
".d-tot{margin:12px 0 0 auto;width:64mm}",
".d-tot div{display:flex;justify-content:space-between;padding:4px 9px}",
".d-tot .g{background:#2457e6;color:#fff;font-size:16px;font-weight:700;border-radius:6px;margin-top:4px;padding:8px 9px}",
".d-note{margin-top:16px;font-size:11.5px;color:#4a5878;border-top:1px dashed #cfd6e4;padding-top:8px}",
".d-sign{display:flex;gap:20mm;margin-top:22mm}",
".d-ass{display:block;height:16mm;margin:-17mm auto 1mm}",
".d-sign div{flex:1;border-top:1px solid #14213d;text-align:center;padding-top:4px;font-size:11px;color:#4a5878}",
"@page{size:A4;margin:0}",
"@media print{body{background:#fff!important}body>*:not(#doc){display:none!important}#doc{position:static;overflow:visible;background:#fff}.doc-bar{display:none}.paper{margin:0;box-shadow:none;width:auto;max-width:none;min-height:0}}"
].join("\n");
document.head.appendChild(st);

var SLD={aguardando:"Aguardando",andamento:"Em andamento",pronta:"Pronta para retirada",entregue:"Entregue"};

function cab(titulo,numero,sub){
var logo=window.LOGO?"<img src=\""+window.LOGO+"\" alt=\"\">":"";
return "<div class=\"d-head\"><div class=\"d-brand\">"+logo+"<div><b>"+NOME+"</b><span>Oficina de motos</span><span>WhatsApp "+FONE+"</span></div></div><div class=\"d-title\"><h1>"+titulo+"</h1><div class=\"n\">"+numero+"</div>"+sub+"</div></div>";
}
function partes(q){
var h="<div class=\"d-grid\"><div class=\"d-box\"><h3>Cliente</h3><p><b>"+esc(q.cliente)+"</b></p>"+(q.tel?"<p>Tel.: "+esc(q.tel)+"</p>":"")+"</div>";
h+="<div class=\"d-box\"><h3>Veículo</h3><p><b>"+esc(q.moto)+"</b></p>"+(q.placa?"<p>Placa: "+esc(q.placa)+"</p>":"")+(q.km?"<p>Km: "+esc(q.km)+"</p>":"")+"</div></div>";
return h;
}

function aprovTxt(q){
if(!q||q.status!=="aprovado"||!q.forma)return "";
return "Aprovação: <b>"+esc(FORMA[q.forma]||q.forma)+"</b> em "+dth(q.aprov)+(q.forma!=="assinatura_tablet"&&q.forma!=="cliente_link"&&q.por?" · registrado por "+esc(q.por):"")+(q.aobs?" · "+esc(q.aobs):"");
}
function assinar(q,rotulo){
var img=q&&q.assin?"<img class=\"d-ass\" src=\""+esc(q.assin)+"\" alt=\"\">":"";
return "<div class=\"d-sign\"><div>"+img+rotulo+"</div><div>"+NOME+"</div></div>";
}

function htmlOrc(q){
var comp=q.tipo==="complementar",o=comp&&q.osId?osById(q.osId):null;
var its=(q.itens||[]).filter(function(i){return String(i.d).trim()||num(i.v)});
var sub=0;
var rows=its.map(function(i){var a=num(i.q)||1,b=num(i.v);sub+=a*b;return "<tr><td>"+esc(i.t)+"</td><td>"+esc(i.d)+"</td><td class=\"r\">"+a+"</td><td class=\"r\">"+brl(b)+"</td><td class=\"r\">"+brl(a*b)+"</td></tr>"}).join("");
if(!rows)rows="<tr><td colspan=\"5\" style=\"text-align:center;color:#4a5878\">Nenhum item informado</td></tr>";
var d=num(q.desc),total=Math.max(0,sub-d);
var sb2="<div class=\"dt\">"+dt(q.data||new Date().toISOString())+"</div>"+(q.status==="aprovado"&&q.aprov?"<div class=\"dt\">Aprovado em "+dth(q.aprov)+"</div>":"");
var h=cab(comp?"ORÇAMENTO COMPLEMENTAR":"ORÇAMENTO",q.id?oc(q.id):"Rascunho",sb2);
if(comp&&o)h+="<div class=\"d-note\" style=\"border-top:0;margin-top:10px;padding-top:0\">Complementar à <b>"+on(o.id)+"</b> · orçamento original <b>"+oc(o.orc)+"</b></div>";
h+=partes(q);
if(q.problema)h+="<div class=\"d-box\" style=\"margin-bottom:14px\"><h3>Problema relatado</h3><p>"+esc(q.problema)+"</p></div>";
h+="<table class=\"d-t\"><thead><tr><th>Tipo</th><th>Descrição</th><th class=\"r\">Qtd</th><th class=\"r\">Valor unit.</th><th class=\"r\">Total</th></tr></thead><tbody>"+rows+"</tbody></table>";
h+="<div class=\"d-tot\">"+(d?"<div><span>Subtotal</span><span>"+brl(sub)+"</span></div><div><span>Desconto</span><span>− "+brl(d)+"</span></div>":"")+"<div class=\"g\"><span>TOTAL</span><span>"+brl(total)+"</span></div></div>";
h+="<div class=\"d-note\">Orçamento válido por 7 dias. Os valores podem ser revistos caso sejam identificadas outras necessidades durante o serviço.</div>";
if(aprovTxt(q))h+="<div class=\"d-note\" style=\"margin-top:8px;border-top:0;padding-top:0\">"+aprovTxt(q)+"</div>";
h+=assinar(q,"Assinatura do cliente");
return {html:h,nome:"Orcamento "+(q.id?oc(q.id):"")+" - "+(q.cliente||"")};
}

function htmlOs(o){
var orig=qById(o.orc),cs=comps(o);
var h=cab("ORDEM DE SERVIÇO",on(o.id),"<div class=\"dt\">Aberta em "+dt(o.data)+"</div><div class=\"dt\">Situação: "+esc(SLD[o.status]||o.status)+"</div>");
h+=partes(o);
h+="<div class=\"d-box\" style=\"margin-bottom:14px\"><h3>Origem</h3><p>Orçamento <b>"+oc(o.orc)+"</b> · aprovado em <b>"+dt(o.data)+"</b></p>";
if(aprovTxt(orig))h+="<p>"+aprovTxt(orig)+"</p>";
if(cs.length){h+="<p>Complementares: "+cs.map(function(c){return "<b>"+oc(c.id)+"</b> ("+esc(c.status)+(c.status==="aprovado"&&c.aprov?" em "+dt(c.aprov):"")+")"}).join(" · ")+"</p>"}
h+="</div>";
if(o.problema)h+="<div class=\"d-box\" style=\"margin-bottom:14px\"><h3>Problema relatado</h3><p>"+esc(o.problema)+"</p></div>";
var rows=(o.itens||[]).map(function(i){return "<tr><td>"+esc(i.t)+"</td><td>"+esc(i.d)+"</td><td class=\"r\">"+(+i.q||0)+"</td><td class=\"r\">"+oc(i.o)+"</td></tr>"}).join("");
if(!rows)rows="<tr><td colspan=\"4\" style=\"text-align:center;color:#4a5878\">Nenhum item</td></tr>";
h+="<table class=\"d-t\"><thead><tr><th>Tipo</th><th>Serviço / peça</th><th class=\"r\">Qtd</th><th class=\"r\">Orçamento</th></tr></thead><tbody>"+rows+"</tbody></table>";
if(o.obs)h+="<div class=\"d-note\"><b>Observações:</b> "+esc(o.obs)+"</div>";
h+="<div class=\"d-note\">Documento de acompanhamento do serviço.</div>";
h+=assinar(orig,"Assinatura do cliente"+(orig&&orig.assin?" (aprovação do "+oc(orig.id)+")":""));
return {html:h,nome:"Ordem de servico "+on(o.id)+" - "+(o.cliente||"")};
}

window.abrirDoc=function(q,tipo){
var old=document.getElementById("doc");if(old)old.remove();
var r=tipo==="os"?htmlOs(q):htmlOrc(q);
var el=document.createElement("div");el.id="doc";
el.innerHTML="<div class=\"doc-bar\"><button class=\"btn pri\" id=\"d-print\">Imprimir / Salvar PDF</button><button class=\"btn\" id=\"d-close\">Fechar</button></div><div class=\"paper\">"+r.html+"</div>";
document.body.appendChild(el);
document.getElementById("d-close").onclick=function(){el.remove()};
document.getElementById("d-print").onclick=function(){
var t0=document.title;document.title=r.nome;
window.addEventListener("afterprint",function f(){document.title=t0;window.removeEventListener("afterprint",f)});
window.print()};
};
})();
