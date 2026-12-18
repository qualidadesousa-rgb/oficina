(function(){
var CFG={dev:{url:"https://mgwihycilwtusndicyan.supabase.co",key:"sb_publishable_KqXSVmd9svWm8lXt3KLGOQ_cux1aGNV"},prod:{url:"https://wvmxmbttzhyrckhjgurq.supabase.co",key:"sb_publishable_NQixI9we0tmnsftiAZCkQQ_Lp6LwzuM"}};
var C=CFG[window.AMBIENTE==="dev"?"dev":"prod"];
var T=(new URLSearchParams(location.search).get("t")||"").trim();
var root=document.getElementById("root"),D=null,passo=null,ocupado=false;
var FONE="(11) 91346-2199",WA="https://wa.me/5511913462199";
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function brl(n){return (n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function dt(s){return new Date(s).toLocaleDateString("pt-BR")}
function dth(s){return new Date(s).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})}
function pad(n){n=String(n);while(n.length<4)n="0"+n;return n}
async function rpc(fn,args){
var r=await fetch(C.url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"apikey":C.key,"Content-Type":"application/json"},body:JSON.stringify(args)});
var t=await r.text(),j=null;try{j=t?JSON.parse(t):null}catch(e){}
if(!r.ok){throw new Error((j&&j.message)||"erro")}
return j}
function topo(){var l=window.LOGO?'<img class="lg" src="'+window.LOGO+'" alt="">':"";return '<div class="top">'+l+'<div><b>Stick Motos</b><span>Oficina de motos · WhatsApp '+FONE+'</span></div></div>'}
function msg(t,tipo){return '<div class="msg '+(tipo||"")+'">'+t+'</div>'}
function contato(){return '<p class="mu">Dúvidas? <a href="'+WA+'">Fale com a oficina pelo WhatsApp</a>.</p>'}
function total(d){var s=0;d.itens.forEach(function(i){s+=(+i.quantidade||1)*(+i.valor_unitario||0)});return Math.max(0,s-(+d.desconto||0))}
function view(){
if(!D){root.innerHTML=topo()+'<div class="card">'+msg("Este link não é válido. Peça um novo link à oficina.","er")+contato()+'</div>';return}
var d=D,tt=total(d),comp=d.tipo==="complementar";
var h=topo()+'<div class="card"><h1>'+(comp?"Orçamento complementar ":"Orçamento ")+"ORC-"+pad(d.id)+'</h1>';
if(comp&&d.os_id)h+='<p class="mu">Referente à OS-'+pad(d.os_id)+'</p>';
h+='<p><b>'+esc(d.cliente)+'</b><br>'+esc(d.moto)+(d.placa?" · "+esc(d.placa):"")+'</p>';
if(d.problema)h+='<p class="mu">'+esc(d.problema)+'</p>';
h+='<table>';d.itens.forEach(function(i){var q=+i.quantidade||1;h+='<tr><td>'+esc(i.descricao)+' <span class="mu">('+q+'×)</span></td><td class="r">'+brl(q*(+i.valor_unitario||0))+'</td></tr>'});
if(+d.desconto)h+='<tr><td>Desconto</td><td class="r">− '+brl(+d.desconto)+'</td></tr>';
h+='</table><div class="tot"><span>Total</span><b>'+brl(tt)+'</b></div>';
if(d.status==="aprovado"){h+=msg("Orçamento <b>aprovado</b>"+(d.respondido_em?" em "+dth(d.respondido_em):"")+". Obrigado! Vamos seguir com o serviço.","ok")+contato()}
else if(d.status==="recusado"){h+=msg("Orçamento <b>recusado</b>"+(d.respondido_em?" em "+dth(d.respondido_em):"")+". Se mudar de ideia, fale com a oficina.","er")+contato()}
else if(d.expirado){h+=msg("Este orçamento <b>expirou</b>. Fale com a oficina para receber um novo link.","er")+contato()}
else if(passo){
h+='<p class="conf">'+(passo==="aprovar"?"Confirmar a <b>aprovação</b> deste orçamento de <b>"+brl(tt)+"</b>?":"Confirmar a <b>recusa</b> deste orçamento?")+'</p><div class="acts"><button class="btn '+(passo==="aprovar"?"ok":"er")+'" id="sim"'+(ocupado?" disabled":"")+'>'+(passo==="aprovar"?"Sim, aprovar":"Sim, recusar")+'</button><button class="btn" id="nao">Voltar</button></div>'}
else{h+='<p class="mu">Válido até '+dt(d.valido_ate)+'.</p><div class="acts"><button class="btn ok" id="ap">Aprovar</button><button class="btn er" id="rc">Recusar</button></div>'+contato()}
h+='</div>';
root.innerHTML=h;
var a=document.getElementById("ap");if(a)a.onclick=function(){passo="aprovar";view()};
var r=document.getElementById("rc");if(r)r.onclick=function(){passo="recusar";view()};
var n=document.getElementById("nao");if(n)n.onclick=function(){passo=null;view()};
var s=document.getElementById("sim");if(s)s.onclick=responder}
async function responder(){
if(ocupado)return;ocupado=true;var acao=passo;view();
try{await rpc("responder_orcamento",{p_token:T,p_acao:acao,p_versao:String(D.versao)});passo=null;await carregar();return}
catch(e){
var m=e.message,txt={alterado:"A oficina atualizou este orçamento. Confira os valores abaixo antes de responder.",ja_respondido:"Este orçamento já foi respondido.",expirado:"Este orçamento expirou."}[m]||"Não foi possível enviar sua resposta. Tente de novo ou fale com a oficina.";
passo=null;await carregar();root.insertAdjacentHTML("afterbegin",'<div class="card">'+msg(txt,"er")+'</div>')}
finally{ocupado=false}}
async function carregar(){
try{D=T?await rpc("orcamento_publico",{p_token:T}):null}catch(e){D=null}
view()}
root.innerHTML=topo()+'<div class="card mu">Carregando…</div>';
carregar();
})();
