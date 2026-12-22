var tmr=null,sujo=false,salvando=false;
var S={q:[],os:[]},tab="home",draft=null,fo="todos",fs="todos",busca="",delAsk=false,delOs=null,FP=null,ocupado=false,FQ={S:{},cli:"",moto:"",placa:"",num:"",data:"",status:"",valor:""},FO={S:{},cli:"",moto:"",placa:"",num:"",data:"",status:"",orc:""},SQ={k:"id",d:-1},SO={k:"id",d:-1},osSel=null;
var CFG={dev:{url:"https://mgwihycilwtusndicyan.supabase.co",key:"sb_publishable_KqXSVmd9svWm8lXt3KLGOQ_cux1aGNV"},prod:{url:"https://wvmxmbttzhyrckhjgurq.supabase.co",key:"sb_publishable_NQixI9we0tmnsftiAZCkQQ_Lp6LwzuM"}};
var RECUP=/[#&]type=(recovery|invite)/.test(location.hash),CONVITE=/[#&]type=invite/.test(location.hash),LERRO=/[#&]error(_code|_description)?=/.test(location.hash);
var AMB=window.AMBIENTE==="dev"?"dev":"prod",SB_URL=CFG[AMB].url,SB_KEY=CFG[AMB].key,ME=null,sb=null;
try{sb=supabase.createClient(SB_URL,SB_KEY)}catch(e){document.getElementById("app").innerHTML='<div class="card">Não foi possível carregar o Supabase. Verifique a conexão.</div>'}
function save(){}
function brl(n){return (n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function num(v){return parseFloat(String(v).replace(",","."))||0}
function tot(q){var s=0;q.itens.forEach(function(i){s+=(num(i.q)||1)*num(i.v)});return Math.max(0,s-num(q.desc))}
function dt(s){return s?new Date(s).toLocaleDateString("pt-BR"):""}
function dth(s){return s?new Date(s).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):""}
function pad(n){n=String(n);while(n.length<4)n="0"+n;return n}
function oc(n){return "ORC-"+pad(n)}
function on(n){return "OS-"+pad(n)}
function qById(id){return S.q.filter(function(x){return x.id==id})[0]}
function osById(id){return S.os.filter(function(x){return x.id==id})[0]}
function comps(o){return S.q.filter(function(x){return x.osId==o.id&&x.tipo==="complementar"})}
function osTotal(o){var s=0;S.q.forEach(function(q){if(q.osId==o.id&&q.status==="aprovado")s+=tot(q)});return s}
function novo(){return {id:0,tipo:"original",osId:null,cliente:"",tel:"",moto:"",placa:"",km:"",problema:"",itens:[{t:"Serviço",d:"",q:1,v:""}],desc:"",status:"aberto",data:new Date().toISOString()}}
var SL={aguardando:"Aguardando",andamento:"Em andamento",pronta:"Pronta p/ retirada",entregue:"Entregue"};
var FORMA={assinatura_tablet:"Assinatura no tablet",oficina_verbal:"Verbal / telefone",oficina_whatsapp:"WhatsApp",oficina_balcao:"Balcão (pessoalmente)",cliente_link:"Link de aprovação (cliente)"};
var COLS="id,tipo,os_id,cliente,telefone,moto,placa,km,problema,desconto,status,observacoes,criado_em,aprovado_em,aprovacao_forma,aprovacao_obs,aprovado_por_nome,valor_aprovado,token,respondido_em,orcamento_itens(*)";
var ms=document.createElement("style");ms.textContent="#modal{position:fixed;top:0;right:0;bottom:0;left:0;background:rgba(10,20,40,.55);z-index:40;display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto}#modal .box{background:#fff;color:#14213d;border-radius:12px;padding:18px;width:100%;max-width:560px;max-height:100%;overflow:auto}#modal canvas{width:100%;height:200px;border:2px dashed #9aa7c2;border-radius:8px;touch-action:none;background:#fff;display:block}#modal table{width:100%}#modal input,#modal select{background:#fff;color:#14213d;border:1px solid #cfd6e4;border-radius:8px;padding:8px;width:100%;box-sizing:border-box}#modal label{display:block;font-size:12px;margin-bottom:4px}.dd{display:flex;gap:6px;align-items:center}.dd input{flex:1;min-width:0}.mic{padding:7px 11px;white-space:nowrap}.mic.on{background:var(--er);border-color:var(--er);color:#fff}.lbl{display:flex;justify-content:space-between;align-items:flex-end;gap:8px;margin-bottom:3px}.lbl label{margin:0}.pwrow{display:flex;gap:6px}.pwrow input{flex:1;min-width:0}.lsub{text-align:center;margin:-4px 0 14px}.login a{color:var(--ac)}";document.head.appendChild(ms);
function hitQ(q){var b=busca.toLowerCase();return !b||(q.cliente+" "+q.placa+" "+q.moto+" "+oc(q.id)+" "+q.id).toLowerCase().indexOf(b)>-1}
function hitO(o){var b=busca.toLowerCase();return !b||(o.cliente+" "+o.placa+" "+o.moto+" "+on(o.id)+" "+oc(o.orc)).toLowerCase().indexOf(b)>-1}
function ro(){return !!(draft&&draft.id&&draft.status!=="aberto")}
var TEM_VOZ=!!(window.SpeechRecognition||window.webkitSpeechRecognition),DIT=null;
function pararDitado(){
if(!DIT)return;var d=DIT;DIT=null;
try{d.rec.stop()}catch(e){}
if(d.btn){d.btn.textContent=d.rot;d.btn.classList.remove("on")}
if(d.el&&document.body.contains(d.el)){var v=d.el.value.replace(/\s+$/,"");if(v!==d.el.value){d.el.value=v;d.el.dispatchEvent(new Event("input",{bubbles:true}))}}}
function ditar(btn){
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){toast("Este navegador não tem ditado por voz. Use o microfone do teclado.");return}
var mesmo=DIT&&DIT.btn===btn;pararDitado();if(mesmo)return;
if(!draft||ro())return;
var el=btn.dataset.alvo==="d"?document.querySelector('[data-i="'+btn.dataset.n+'"][data-k="d"]'):document.querySelector('[data-f="problema"]');
if(!el)return;
var rec=new SR(),rot=btn.textContent,base=el.value.replace(/\s+$/,""),fin="",vazios=0,ouviu=false;
if(base)base+=" ";
rec.lang="pt-BR";rec.continuous=false;rec.interimResults=true;
function poe(t){el.value=base+t;el.dispatchEvent(new Event("input",{bubbles:true}))}
rec.onresult=function(ev){var tmp="";ouviu=true;vazios=0;
for(var k=ev.resultIndex;k<ev.results.length;k++){var r=ev.results[k];if(r.isFinal)fin+=r[0].transcript.trim()+" ";else tmp+=r[0].transcript}
poe((fin+tmp).replace(/\s+$/,""))};
rec.onerror=function(ev){if(ev.error==="not-allowed"||ev.error==="service-not-allowed"){pararDitado();toast("Permita o uso do microfone no navegador para ditar.")}};
rec.onend=function(){
if(!DIT||DIT.rec!==rec)return;
if(!ouviu){vazios++}
if(vazios>=2){pararDitado();return}
ouviu=false;try{rec.start()}catch(e){pararDitado()}};
DIT={rec:rec,btn:btn,el:el,rot:rot};
btn.textContent=rot.indexOf("Falar")>=0?"⏹ Parar":"⏹";btn.classList.add("on");
try{rec.start()}catch(e){pararDitado()}}
function nz(s){return String(s==null?"":s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function pl(s){return nz(s).replace(/[^a-z0-9]/g,"")}
function cfOk(F,c,m,p,x){x=x||{};for(var k in x)if(F[k]&&nz(x[k]).indexOf(nz(F[k]))<0)return false;return nz(c).indexOf(nz(F.cli))>-1&&nz(m).indexOf(nz(F.moto))>-1&&pl(p).indexOf(pl(F.placa))>-1}
function anyF(F){for(var k in F)if(k!=="S"&&F[k])return true;for(var j in F.S)if(F.S[j].length)return true;return false}
function clrF(F){for(var k in F)if(k!=="S")F[k]="";F.S={}}
function rv(t,k,r){if(t==="q")return k==="num"?oc(r.id):k==="data"?dt(r.data):k==="cli"?r.cliente:k==="moto"?r.moto:k==="placa"?r.placa:k==="status"?r.status:brl(tot(r));return k==="num"?on(r.id):k==="data"?dt(r.data):k==="cli"?r.cliente:k==="moto"?r.moto:k==="placa"?r.placa:k==="status"?SL[r.status]:oc(r.orc)}
function selOk(F,t,r){for(var k in F.S){var a=F.S[k];if(a.length&&a.indexOf(rv(t,k,r))<0)return false}return true}
function vlist(t,k,txt){var L=t==="q"?S.q:S.os,m={},o=[];L.forEach(function(r){var v=rv(t,k,r);if(v===""||v==null||m[v]!==undefined)return;var sk=k==="data"?String(r.data||""):k==="valor"?("00000000"+Math.round(tot(r)*100)).slice(-9):(k==="num"||k==="orc")?("0000000"+(k==="num"?r.id:r.orc)).slice(-8):nz(v);m[v]=1;o.push({v:v,s:sk})});o.sort(function(a,b){return a.s<b.s?-1:a.s>b.s?1:0});if(k==="data"||k==="num"||k==="orc")o.reverse();var q=nz(txt);return o.filter(function(x){return !q||nz(x.v).indexOf(q)>-1})}
function srt(L,X,get){return L.slice().sort(function(x,y){var a=get(x,X.k),b=get(y,X.k);if(typeof a==="string"){a=nz(a);b=nz(b)}return (a<b?-1:a>b?1:0)*X.d})}
function getQ(q,k){return k==="id"?q.id:k==="data"?(q.data||""):k==="cli"?q.cliente:k==="moto"?q.moto:k==="placa"?q.placa:k==="status"?q.status:k==="valor"?tot(q):q.id}
function getO(o,k){return k==="id"?o.id:k==="data"?(o.data||""):k==="cli"?o.cliente:k==="moto"?o.moto:k==="placa"?o.placa:k==="status"?o.status:k==="orc"?o.orc:o.id}
function th(X,k,label,cls){var on_=X.k===k;return '<th class="'+(cls||"")+'" data-a="ord" data-k="'+k+'" data-t="'+(X===SQ?"q":"o")+'">'+label+(on_?(X.d>0?" ▲":" ▼"):"")+'</th>'}
function thf(X,k,label,cls,F,fk){fk=fk||k;var tt=X===SQ?"q":"o",sel=F.S[fk]||[],ab=F[fk]!==""||sel.length>0,pop="";if(FP&&FP.t===tt&&FP.k===fk){var ls=vlist(tt,fk,F[fk]),ol="";ls.forEach(function(x){var on_=sel.indexOf(x.v)>-1;ol+='<div class="opt'+(on_?" on":"")+'" data-a="fsel" data-k="'+fk+'" data-t="'+tt+'" data-v="'+esc(x.v)+'"><span>'+(on_?"☑":"☐")+'</span><span>'+esc(x.v)+'</span></div>'});if(!ls.length)ol='<div class="mu" style="padding:8px">Nada encontrado</div>';pop='<div class="pop"><div class="pt"><input id="cf-'+fk+'" data-cf="'+fk+'" placeholder="Pesquisar '+label.toLowerCase()+'" value="'+esc(F[fk])+'"><button class="btn" data-a="fclear" data-k="'+fk+'" data-t="'+tt+'">Limpar</button></div><div class="ol">'+ol+'</div></div>'}return '<th class="'+(cls||"")+'"><div class="hf"><span class="hl">'+label+'</span><button class="fb'+(ab?" on":"")+'" data-a="fopen" data-k="'+fk+'" data-t="'+tt+'" title="Filtrar '+label.toLowerCase()+'">'+(ab?"▼":"▾")+'</button>'+pop+'</div></th>'}
function cntBar(n,total,filtrado){return '<div class="bar"><span class="mu">Mostrando '+n+' de '+total+'</span>'+(filtrado?'<button class="btn" data-a="limpar">Limpar filtros</button>':'')+'</div>'}
var lcss=document.createElement("style");lcss.textContent=".tw{overflow-x:auto;background:var(--sf);border:1px solid var(--bd);border-radius:12px}table.lst{width:100%;border-collapse:collapse;font-size:14px}.lst th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.03em;color:var(--mu);padding:10px 8px;border-bottom:1px solid var(--bd);cursor:pointer;white-space:nowrap;user-select:none}.lst th:has(.hf){position:relative}.hf{display:flex;gap:4px;align-items:center}.hf .hl{cursor:default}.hf .fb{border:0;background:none;color:var(--mu);cursor:pointer;font-size:12px;padding:2px 4px;width:auto;border-radius:4px}.hf .fb:hover{background:rgba(127,127,127,.2)}.hf .fb.on{color:#fff;background:#2563eb}.pop{position:absolute;top:100%;left:0;z-index:20;background:var(--sf);border:1px solid var(--bd);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.25);padding:8px;width:270px;text-transform:none;letter-spacing:0;font-weight:400}.pop .pt{display:flex;gap:6px}.pop input{flex:1;min-width:0;padding:6px 8px;font-size:14px}.pop .ol{max-height:230px;overflow:auto;margin-top:6px}.opt{padding:7px 8px;border-radius:6px;cursor:pointer;font-size:14px;display:flex;gap:8px;align-items:center;color:var(--tx)}.opt:hover{background:rgba(127,127,127,.18)}.opt.on{font-weight:600}.pop .btn{width:auto;padding:6px 10px;font-size:13px}.tw.tpop{min-height:360px}.lst th:last-child .pop{left:auto;right:0}.lst th.r .hf{justify-content:flex-end}.lst td{padding:10px 8px;border-top:1px solid var(--bd);vertical-align:middle}.lst td:first-child{white-space:nowrap}.lst td:last-child{text-align:left}.lst .r{text-align:right}.lst tbody tr.item:hover{background:rgba(127,127,127,.12)}.lst .vazio{text-align:center;color:var(--mu);padding:24px}@media(max-width:760px){.lst .hm{display:none}}";document.head.appendChild(lcss);
function osCard(o){var h='<div class="card"><div class="row"><div><span class="num">'+on(o.id)+'</span> · '+esc(o.cliente)+'<div class="mu">'+esc(o.moto)+(o.placa?" · "+esc(o.placa):"")+(o.km?" · "+esc(o.km)+" km":"")+(o.tel?" · "+esc(o.tel):"")+'</div></div><span class="badge b-'+o.status+'">'+SL[o.status]+'</span></div>';
h+='<p class="mu">Origem: <b>'+oc(o.orc)+'</b> · aprovado em '+dt(o.data)+'</p>';
var cs=comps(o);
if(cs.length)h+='<p class="mu">Complementares: '+cs.map(function(c){return '<a href="#" data-a="abrir" data-id="'+c.id+'">'+oc(c.id)+'</a> ('+c.status+(c.status==="aprovado"?" em "+dt(c.aprov):"")+')'}).join(" · ")+'</p>';
if(o.problema)h+='<p class="mu">'+esc(o.problema)+'</p>';
h+='<table>';o.itens.forEach(function(i){h+='<tr><td>'+esc(i.t)+' · '+esc(i.d)+' ('+(+i.q||0)+'×)</td><td class="mu" style="text-align:right">'+oc(i.o)+'</td></tr>'});
h+='</table>';
h+='<div class="g" style="margin-top:10px"><div><label>Status</label><select data-os="'+o.id+'">';
Object.keys(SL).forEach(function(k){h+='<option value="'+k+'"'+(o.status===k?" selected":"")+'>'+SL[k]+'</option>'});
h+='</select></div><div><label>Observações da oficina</label><input data-obs="'+o.id+'" value="'+esc(o.obs||"")+'"></div></div>';
h+='<div class="acts"><button class="btn" data-a="imprimirOS" data-id="'+o.id+'">Imprimir OS</button><button class="btn" data-a="compl" data-id="'+o.id+'">+ Orçamento complementar</button><button class="btn" data-a="abrir" data-id="'+o.orc+'">Ver orçamento de origem</button><a class="btn" target="_blank" rel="noopener" data-wa="os" data-id="'+o.id+'" href="#" style="text-decoration:none">'+(window.enviarPDF?"WhatsApp (texto)":"Avisar cliente no WhatsApp")+'</a>'+(window.enviarPDF?'<button class="btn pri" data-a="pdf" data-w="os" data-id="'+o.id+'">Enviar PDF da OS</button>':'')+''+(ME&&ME.papel==="admin"?'<button class="btn er" data-a="excluirOS" data-id="'+o.id+'">'+(delOs===o.id?"Confirmar exclusão da OS":"Excluir OS")+'</button>':'')+'</div>'+(delOs===o.id?'<p class="mu" style="color:#b42318">Ao excluir, a OS some e o orçamento de origem volta a ficar aberto (dá para aprovar de novo). Os orçamentos complementares desta OS também são excluídos. Não dá para desfazer. Clique de novo para confirmar, ou em qualquer outro botão para cancelar.</p>':'');
h+='<details style="margin-top:10px"><summary class="mu">Histórico</summary>'+o.hist.map(function(x){return '<div class="mu">'+dth(x.em)+' — '+esc(x.ev)+(x.st?' ('+SL[x.st]+')':'')+'</div>'}).join("")+'</details></div>';return h}
function render(){
pararDitado();
document.querySelectorAll(".tab").forEach(function(t){t.classList.toggle("on",t.dataset.tab===tab)});
var a=document.getElementById("app");
document.getElementById("ttl").textContent=draft?"Orçamento":{home:"Painel",orc:"Orçamentos",os:"Ordens de serviço",acesso:"Acessos"}[tab];
if(!draft&&tab==="home"){a.innerHTML=home();return}
if(!draft&&tab==="acesso"){if(ME&&ME.papel==="admin"){acessoView();return}tab="home";a.innerHTML=home();return}
if(draft){a.innerHTML=editor();items();calc();
if(ro()){a.querySelectorAll("input,select,textarea").forEach(function(x){x.disabled=true})}
return}
var h='<div class="bar"><input id="busca" placeholder="Buscar por cliente, placa ou nº" value="'+esc(busca)+'" style="flex:1;min-width:160px">';
if(tab==="orc"){
h+='<button class="btn pri" data-a="novo">+ Novo orçamento</button></div><div class="bar">';
["todos","aberto","aprovado","recusado"].forEach(function(f){h+='<button class="chip'+(fo===f?" on":"")+'" data-a="fo" data-v="'+f+'">'+f[0].toUpperCase()+f.slice(1)+'</button>'});
h+='</div>';
var qa=S.q.filter(function(q){return (fo==="todos"||q.status===fo)&&hitQ(q)&&selOk(FQ,"q",q)&&cfOk(FQ,q.cliente,q.moto,q.placa,{num:oc(q.id)+" "+(q.osId?on(q.osId):""),data:dt(q.data),status:q.status,valor:brl(tot(q))+" "+tot(q)})});
var L=srt(qa,SQ,getQ);
h+=cntBar(L.length,S.q.length,!!(busca||fo!=="todos"||anyF(FQ)));
h+='<div class="tw'+(FP&&FP.t==="q"?" tpop":"")+'"><table class="lst"><thead><tr>'+thf(SQ,"id","Nº","",FQ,"num")+thf(SQ,"data","Data","hm",FQ)+thf(SQ,"cli","Cliente","",FQ)+thf(SQ,"moto","Moto","hm",FQ)+thf(SQ,"placa","Placa","",FQ)+thf(SQ,"status","Status","",FQ)+thf(SQ,"valor","Valor","hm r",FQ)+'</tr></thead><tbody>';
if(!L.length)h+='<tr><td colspan="7" class="vazio">'+(S.q.length?"Nenhum orçamento encontrado com esses filtros.":"Nenhum orçamento ainda. Clique em “Novo orçamento”.")+'</td></tr>';
L.forEach(function(q){h+='<tr class="item" data-a="abrir" data-id="'+q.id+'"><td><span class="num">'+oc(q.id)+'</span>'+(q.tipo==="complementar"?' <span class="badge b-andamento">compl.</span>':'')+(q.osId?'<div class="mu">'+on(q.osId)+'</div>':'')+'</td><td class="hm">'+dt(q.data)+'</td><td>'+esc(q.cliente)+'</td><td class="hm">'+esc(q.moto)+'</td><td>'+esc(q.placa||"")+'</td><td><span class="badge b-'+q.status+'">'+q.status+'</span></td><td class="hm r num">'+brl(tot(q))+'</td></tr>'});
h+='</tbody></table></div>';
}else{
h+='</div><div class="bar">';
["todos","aguardando","andamento","pronta","entregue"].forEach(function(f){h+='<button class="chip'+(fs===f?" on":"")+'" data-a="fs" data-v="'+f+'">'+(f==="todos"?"Todas":SL[f])+'</button>'});
h+='</div>';
if(osSel&&osById(osSel)){h='<div class="bar"><button class="btn" data-a="osvoltar">← Voltar para a lista</button></div>'+osCard(osById(osSel))}
else{osSel=null;
var oa=S.os.filter(function(o){return (fs==="todos"||o.status===fs)&&hitO(o)&&selOk(FO,"o",o)&&cfOk(FO,o.cliente,o.moto,o.placa,{num:on(o.id),data:dt(o.data),status:SL[o.status]+" "+o.status,orc:oc(o.orc)})});
var O=srt(oa,SO,getO);
h+=cntBar(O.length,S.os.length,!!(busca||fs!=="todos"||anyF(FO)));
h+='<div class="tw'+(FP&&FP.t==="o"?" tpop":"")+'"><table class="lst"><thead><tr>'+thf(SO,"id","Nº","",FO,"num")+thf(SO,"data","Data","hm",FO)+thf(SO,"cli","Cliente","",FO)+thf(SO,"moto","Moto","hm",FO)+thf(SO,"placa","Placa","",FO)+thf(SO,"status","Status","",FO)+thf(SO,"orc","Orçamento","hm",FO)+'</tr></thead><tbody>';
if(!O.length)h+='<tr><td colspan="7" class="vazio">'+(S.os.length?"Nenhuma OS encontrada com esses filtros.":"Nenhuma ordem de serviço. Aprove um orçamento para gerar uma OS.")+'</td></tr>';
O.forEach(function(o){h+='<tr class="item" data-a="osabrir" data-id="'+o.id+'"><td><span class="num">'+on(o.id)+'</span></td><td class="hm">'+dt(o.data)+'</td><td>'+esc(o.cliente)+'</td><td class="hm">'+esc(o.moto)+'</td><td>'+esc(o.placa||"")+'</td><td><span class="badge b-'+o.status+'">'+SL[o.status]+'</span></td><td class="hm num">'+oc(o.orc)+'</td></tr>'});
h+='</tbody></table></div>'}
}
a.innerHTML=h}
function k(a,b,c){return '<div class="kpi"><small>'+a+'</small><b>'+b+'</b><span>'+c+'</span></div>'}
function listaQ(L){if(!L.length)return '<div class="card mu">Nada por aqui ainda.</div>';
return L.map(function(q){return '<div class="card item" data-a="abrir" data-id="'+q.id+'"><div class="row"><div><span class="num">'+oc(q.id)+'</span> · '+esc(q.cliente)+'<div class="mu">'+esc(q.moto)+(q.placa?" · "+esc(q.placa):"")+'</div></div><div style="text-align:right"><span class="badge b-'+q.status+'">'+q.status+'</span><div class="num" style="margin-top:4px">'+brl(tot(q))+'</div></div></div></div>'}).join("")}
function listaO(L){if(!L.length)return '<div class="card mu">Nada por aqui ainda.</div>';
return L.map(function(o){return '<div class="card item" data-a="verOS" data-id="'+o.id+'"><div class="row"><div><span class="num">'+on(o.id)+'</span> · '+esc(o.cliente)+'<div class="mu">'+esc(o.moto)+(o.placa?" · "+esc(o.placa):"")+'</div></div><div style="text-align:right"><span class="badge b-'+o.status+'">'+SL[o.status]+'</span><div class="num" style="margin-top:4px">'+brl(osTotal(o))+'</div></div></div></div>'}).join("")}
function home(){
var Q=S.q,ab=Q.filter(function(q){return q.status==="aberto"}),va=0;ab.forEach(function(q){va+=tot(q)});
var ex=S.os.filter(function(o){return o.status==="aguardando"||o.status==="andamento"}),pr=S.os.filter(function(o){return o.status==="pronta"}),fat=0;
S.os.filter(function(o){return o.status==="entregue"}).forEach(function(o){fat+=osTotal(o)});
var ap=Q.filter(function(q){return q.status==="aprovado"}).length,dec=ap+Q.filter(function(q){return q.status==="recusado"}).length,tx=dec?Math.round(ap/dec*100)+"%":"—";
var h='<div class="bar"><button class="btn pri" data-a="novo">+ Novo orçamento</button></div><div class="kpis">'+k("Orçamentos abertos",ab.length,brl(va)+" a aprovar")+k("OS em execução",ex.length,"aguardando ou em andamento")+k("Prontas p/ retirada",pr.length,"avise o cliente")+k("Faturado (entregues)",brl(fat),"OS entregues")+k("Taxa de aprovação",tx,dec+" orçamentos decididos")+'</div>';
h+='<h3 class="sec">Prontas para retirada</h3>'+listaO(pr);
h+='<h3 class="sec">Últimos orçamentos</h3>'+listaQ(Q.slice(-5).reverse());
return h}
function editor(){
var d=draft,comp=d.tipo==="complementar",o=comp&&d.osId?osById(d.osId):null,lock=ro();
var h='<div class="card"><div class="row"><h1>'+(d.id?(comp?"Orçamento complementar ":"Orçamento ")+oc(d.id):(comp?"Novo orçamento complementar":"Novo orçamento"))+'</h1>'+(d.id?'<span class="badge b-'+d.status+'">'+d.status+'</span>':'')+'</div>';
if(comp&&o)h+='<p class="mu" style="margin:8px 0 0">Complementar à <b>'+on(o.id)+'</b> · orçamento original '+oc(o.orc)+'</p>';
if(d.status==="aprovado"&&d.osId)h+='<div style="margin-top:10px;padding:10px 12px;border-radius:8px;background:rgba(36,87,230,.08)"><span class="mu">Aprovado em '+dth(d.aprov)+(d.forma?' · '+FORMA[d.forma]:'')+(d.forma&&d.forma!=="assinatura_tablet"&&d.forma!=="cliente_link"&&d.por?' · registrado por '+esc(d.por):'')+' · '+(comp?"itens adicionados à ":"gerou a ")+'<b>'+on(d.osId)+'</b></span> <button class="btn" data-a="verOS" data-id="'+d.osId+'">Abrir OS</button>'+(d.aobs?'<div class="mu">Obs.: '+esc(d.aobs)+'</div>':'')+'</div>';
if(d.status==="recusado"&&d.forma==="cliente_link")h+='<p class="mu" style="margin:10px 0 0">Recusado pelo cliente pelo link em '+dth(d.resp)+'</p>';
if(!lock)h+='<div style="margin-top:12px"><button class="btn" data-a="lula">🎤 Falar com o Lula</button></div>';
h+='<div class="g" style="margin-top:12px"><div><label>Cliente *</label><input data-f="cliente" value="'+esc(d.cliente)+'"></div><div><label>Telefone</label><input data-f="tel" inputmode="tel" value="'+esc(d.tel)+'"></div>'+
'<div><label>Moto (modelo/ano) *</label><input data-f="moto" value="'+esc(d.moto)+'"></div><div class="g3 g" style="gap:10px;padding:0"><div><label>Placa</label><input data-f="placa" value="'+esc(d.placa)+'"></div><div><label>Km</label><input data-f="km" inputmode="numeric" value="'+esc(d.km)+'"></div></div>'+
'<div class="full"><div class="lbl"><label>Problema relatado</label>'+(TEM_VOZ&&!lock?'<button type="button" class="btn mic" data-a="ditar" data-alvo="p">🎤 Falar</button>':'')+'</div><textarea data-f="problema">'+esc(d.problema)+'</textarea></div></div>'+
'<h3 style="margin:16px 0 8px">Itens</h3><div id="its"></div>'+(lock?'':'<button class="btn" data-a="additem">+ Adicionar item</button>')+
'<div class="g" style="margin-top:12px"><div><label>Desconto (R$)</label><input data-f="desc" inputmode="decimal" value="'+esc(d.desc)+'"></div></div>'+
'<div class="tot">Total: <span id="tot"></span></div><div class="msg" id="msg"></div><div class="mu" id="auto"></div>'+
'<div class="acts">'+(lock?'':'<button class="btn pri" data-a="salvar">Salvar</button>')+(d.status==="aberto"?'<button class="btn ok" data-a="aprovar">Aprovar</button><button class="btn" data-a="recusar">Recusar</button>':'')+(d.status==="recusado"?'<button class="btn" data-a="reabrir">Reabrir</button>':'')+(d.id&&ME&&ME.papel==="admin"?'<button class="btn er" data-a="excluir">'+(delAsk?"Confirmar exclusão":"Excluir")+'</button>':'')+'<button class="btn" data-a="imprimir">Imprimir / PDF</button>'+(window.enviarPDF?'<button class="btn pri" data-a="pdf" data-w="orc">Enviar PDF</button>':'')+'<a class="btn" target="_blank" rel="noopener" data-wa="orc" href="#" style="text-decoration:none">'+(window.enviarPDF?"WhatsApp (texto)":"Enviar por WhatsApp")+'</a><button class="btn" data-a="voltar">Voltar</button></div></div>';
return h}
function items(){
pararDitado();
var c=document.getElementById("its");if(!c)return;var h="",lock=ro();
draft.itens.forEach(function(i,n){h+='<div class="it"><select data-i="'+n+'" data-k="t"><option'+(i.t==="Serviço"?" selected":"")+'>Serviço</option><option'+(i.t==="Peça"?" selected":"")+'>Peça</option></select><div class="d dd"><input placeholder="Descrição" data-i="'+n+'" data-k="d" value="'+esc(i.d)+'">'+(TEM_VOZ&&!lock?'<button type="button" class="btn mic" data-a="ditar" data-alvo="d" data-n="'+n+'" title="Falar a descrição">🎤</button>':'')+'</div><input placeholder="Qtd" inputmode="decimal" data-i="'+n+'" data-k="q" value="'+esc(i.q)+'"><input placeholder="Valor" inputmode="decimal" data-i="'+n+'" data-k="v" value="'+esc(i.v)+'">'+(lock?'':'<button class="btn er x" data-a="rmitem" data-n="'+n+'">✕</button>')+'</div>'});
c.innerHTML=h}
function calc(){var e=document.getElementById("tot");if(e)e.textContent=brl(tot(draft))}
function fone(t){var n=String(t||"").replace(/\D/g,"");if(n&&n.length<=11)n="55"+n;return n}
function wa(q,tipo){
var nome=(q.cliente||"").trim().split(" ")[0],m=q.moto+(q.placa?" ("+q.placa+")":""),s;
if(tipo==="orc"){
var L=[],sum=0;q.itens.forEach(function(i){var a=num(i.q)||1,b=num(i.v);if(!i.d.trim()&&!b)return;sum+=a*b;L.push("• "+i.d+" ("+a+"×): "+brl(a*b))});
if(num(q.desc))L.push("Desconto: − "+brl(num(q.desc)));
var comp=q.tipo==="complementar";
s="Olá, "+nome+"! Segue o orçamento"+(comp?" complementar":"")+(q.id?" nº "+oc(q.id):"")+(comp&&q.osId?" (referente à "+on(q.osId)+")":"")+" da sua moto "+m+":\n\n"+L.join("\n")+"\n\n*Total: "+brl(Math.max(0,sum-num(q.desc)))+"*\n\n"+"Ficamos no aguardo da sua aprovação."
}else{
var t={aguardando:"foi recebida e está aguardando atendimento",andamento:"está em andamento",pronta:"está pronta! Pode vir retirar",entregue:"foi entregue. Obrigado pela preferência!"};
s="Olá, "+nome+"! Sobre a "+on(q.id)+" da sua moto "+m+": ela "+t[q.status]+"."+(q.obs?"\n\n"+q.obs:"")}
return "https://wa.me/"+fone(q.tel)+"?text="+encodeURIComponent(s)}
async function gravar(){
clearTimeout(tmr);while(salvando)await esperar(100);sujo=false;
var d=draft;
if(!d.cliente.trim()||!d.moto.trim()){document.getElementById("msg").textContent="Preencha pelo menos o cliente e a moto.";return false}
d.itens=d.itens.filter(function(i){return i.d.trim()||num(i.v)});
d.itens.forEach(function(i){i.q=num(i.q)||1;i.v=num(i.v)});d.desc=num(d.desc);
return await persist(d)}
async function persist(d){
var row={cliente:d.cliente,telefone:d.tel||null,moto:d.moto,placa:d.placa||null,km:d.km||null,problema:d.problema||null,desconto:d.desc,status:d.status};
var id=d.id,e;
if(id){e=(await sb.from("orcamentos").update(row).eq("id",id)).error}
else{row.tipo=d.tipo||"original";row.os_id=d.osId||null;var r=await sb.from("orcamentos").insert(row).select("id").single();e=r.error;if(!e){id=r.data.id;d.id=id}}
if(e)return fail(e);
e=(await sb.from("orcamento_itens").delete().eq("orcamento_id",id)).error;if(e)return fail(e);
if(d.itens.length){e=(await sb.from("orcamento_itens").insert(d.itens.map(function(i){return {orcamento_id:id,tipo:i.t,descricao:i.d,quantidade:i.q,valor_unitario:i.v}}))).error;if(e)return fail(e)}
await load();return true}
function fail(e){var m=document.getElementById("msg");if(m)m.textContent="Erro ao salvar: "+e.message;toast("Erro: "+e.message);return false}
function fromDb(r){return {id:r.id,tipo:r.tipo||"original",osId:r.os_id,cliente:r.cliente,tel:r.telefone||"",moto:r.moto,placa:r.placa||"",km:r.km||"",problema:r.problema||"",desc:+r.desconto||0,status:r.status,obs:r.observacoes||"",data:r.criado_em,aprov:r.aprovado_em,forma:r.aprovacao_forma||"",por:r.aprovado_por_nome||"",aobs:r.aprovacao_obs||"",token:r.token||"",resp:r.respondido_em,itens:(r.orcamento_itens||[]).slice().sort(function(a,b){return a.id-b.id}).map(function(i){return {t:i.tipo,d:i.descricao,q:+i.quantidade,v:+i.valor_unitario}})}}
function fromOs(r){return {id:r.id,orc:r.orcamento_origem_id,cliente:r.cliente,tel:r.telefone||"",moto:r.moto,placa:r.placa||"",km:r.km||"",problema:r.problema||"",status:r.status,obs:r.observacoes||"",data:r.criado_em,itens:(r.os_itens||[]).slice().sort(function(a,b){return a.id-b.id}).map(function(i){return {t:i.tipo,d:i.descricao,q:+i.quantidade,o:i.orcamento_id}}),hist:(r.os_historico||[]).slice().sort(function(a,b){return a.id-b.id}).map(function(x){return {ev:x.evento,st:x.status,em:x.em}})}}
async function load(){
var r=await sb.from("orcamentos").select(COLS).order("id");
if(r.error){toast("Erro ao carregar: "+r.error.message);return}
var r2=await sb.from("ordens_servico").select("*, os_itens(*), os_historico(*)").order("id");
if(r2.error){toast("Erro ao carregar OS: "+r2.error.message);return}
S.q=r.data.map(fromDb);S.os=r2.data.map(fromOs)}
function toast(m){var t=document.getElementById("toast");t.textContent=m;t.className="show";setTimeout(function(){t.className=""},4500)}
function val(i){return document.getElementById(i).value.trim()}
function brandHtml(t,s){return (window.LOGO?'<img class="logo-img" src="'+window.LOGO+'" alt="Stick Motos">':'')+'<h1>'+t+'</h1>'+(s?'<p class="mu lsub">'+s+'</p>':'')+(AMB==="dev"?'<div style="text-align:center"><span class="env">AMBIENTE DE TESTE</span></div>':'')}
function msgLogin(m){m=String(m||"");
if(/invalid login|invalid credentials/i.test(m))return "E-mail ou senha incorretos.";
if(/not confirmed/i.test(m))return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
if(/rate limit|too many/i.test(m))return "Muitas tentativas. Espere alguns minutos e tente de novo.";
if(/failed to fetch|network/i.test(m))return "Sem conexão com o sistema. Confira a internet e tente de novo.";
return "Não foi possível entrar. Tente de novo."}
function loginView(aviso,ok){
var a=document.getElementById("auth");
a.innerHTML='<div class="login card">'+brandHtml("Stick Motos","Sistema de gestão da oficina")+'<label>E-mail</label><input id="em" type="email" inputmode="email" autocomplete="username"><label style="margin-top:10px">Senha</label><div class="pwrow"><input id="pw" type="password" autocomplete="current-password"><button type="button" class="btn" id="vs">Mostrar</button></div><div class="msg" id="lm"></div><div class="acts"><button class="btn pri" id="go">Entrar</button>'+(AMB==="dev"?'<button class="btn" id="reg">Criar conta</button>':'')+'</div><p style="text-align:center;margin:14px 0 0"><a href="#" id="esq">Esqueci minha senha</a></p><p class="mu" style="text-align:center;font-size:12px;margin:14px 0 0">Stick Motos · (11) 91346-2199</p></div>';
var lm=document.getElementById("lm");
if(aviso){lm.textContent=aviso;lm.style.color=ok?"#1f6f3f":""}
document.getElementById("vs").onclick=function(){var p=document.getElementById("pw");var v=p.type==="password";p.type=v?"text":"password";this.textContent=v?"Ocultar":"Mostrar"};
async function entrar(){var b=document.getElementById("go");b.disabled=true;lm.style.color="";lm.textContent="";
try{var r=await sb.auth.signInWithPassword({email:val("em"),password:document.getElementById("pw").value});if(r.error){lm.textContent=msgLogin(r.error.message)}else{boot()}}catch(e){lm.textContent=msgLogin(e&&e.message)}
b.disabled=false}
document.getElementById("go").onclick=entrar;
["em","pw"].forEach(function(id){document.getElementById(id).onkeydown=function(e){if(e.key==="Enter")entrar()}});
document.getElementById("esq").onclick=function(e){e.preventDefault();esqueciView(val("em"))};
var rg=document.getElementById("reg");
if(rg)rg.onclick=async function(){var r=await sb.auth.signUp({email:val("em"),password:document.getElementById("pw").value,options:{data:{nome:val("em")}}});if(r.error){lm.textContent=msgLogin(r.error.message)}else if(r.data.session){boot()}else{lm.textContent="Conta criada. Se o e-mail pedir confirmação, confirme e depois clique em Entrar."}}}
function esqueciView(email){
var a=document.getElementById("auth");
a.innerHTML='<div class="login card">'+brandHtml("Recuperar senha","Digite o e-mail do seu cadastro. Enviaremos um link para você criar uma nova senha.")+'<label>E-mail</label><input id="em" type="email" inputmode="email" autocomplete="username" value="'+esc(email||"")+'"><div class="msg" id="lm"></div><div class="acts"><button class="btn pri" id="enviarlink">Enviar link</button><button class="btn" id="vol">Voltar</button></div></div>';
var lm=document.getElementById("lm"),b=document.getElementById("enviarlink");
document.getElementById("vol").onclick=function(){loginView()};
async function enviar(){var em=val("em");lm.style.color="";
if(!/^\S+@\S+\.\S+$/.test(em)){lm.textContent="Digite um e-mail válido.";return}
b.disabled=true;lm.textContent="Enviando...";
var redir=location.href.split("#")[0].split("?")[0],r;
try{r=await sb.auth.resetPasswordForEmail(em,{redirectTo:redir})}catch(e){r={error:{message:String(e&&e.message)}}}
if(r.error){b.disabled=false;lm.textContent=/rate limit|too many|seconds/i.test(r.error.message)?"Muitos pedidos seguidos. Espere alguns minutos e tente de novo.":"Não foi possível enviar agora. Tente de novo em alguns minutos.";return}
lm.style.color="#1f6f3f";lm.textContent="Pronto! Se este e-mail estiver cadastrado, você vai receber o link em instantes. Olhe também o spam. O link vale por pouco tempo.";
var n=60;b.textContent="Reenviar em "+n+"s";var t=setInterval(function(){n--;if(!document.body.contains(b)){clearInterval(t);return}if(n<=0){clearInterval(t);b.disabled=false;b.textContent="Enviar de novo"}else{b.textContent="Reenviar em "+n+"s"}},1000)}
b.onclick=enviar;document.getElementById("em").onkeydown=function(e){if(e.key==="Enter")enviar()}}
function novaSenhaView(){
var a=document.getElementById("auth"),sh=document.querySelector(".shell");if(sh)sh.style.display="none";
a.innerHTML='<div class="login card">'+(CONVITE?brandHtml("Criar sua senha","Bem-vindo à Stick Motos! Escolha uma senha para entrar no sistema."):brandHtml("Criar nova senha","Escolha uma senha nova para entrar no sistema."))+'<label>Nova senha</label><input id="np" type="password" autocomplete="new-password"><label style="margin-top:10px">Repita a nova senha</label><input id="np2" type="password" autocomplete="new-password"><div class="msg" id="lm"></div><div class="acts"><button class="btn pri" id="sal">Salvar nova senha</button></div></div>';
var lm=document.getElementById("lm"),b=document.getElementById("sal");
async function salvar(){var p1=document.getElementById("np").value,p2=document.getElementById("np2").value;lm.style.color="";
if(p1.length<8){lm.textContent="Use pelo menos 8 caracteres.";return}
if(p1!==p2){lm.textContent="As duas senhas não são iguais.";return}
b.disabled=true;lm.textContent="Salvando...";
var r;try{r=await sb.auth.updateUser({password:p1})}catch(e){r={error:{message:String(e&&e.message)}}}
if(r.error){b.disabled=false;lm.textContent=/session/i.test(r.error.message)?"Este link venceu ou já foi usado. Volte e peça um novo em Esqueci minha senha.":/same|different/i.test(r.error.message)?"Escolha uma senha diferente da anterior.":/weak|short|least/i.test(r.error.message)?"Senha muito fraca. Use letras e números, com pelo menos 8 caracteres.":"Não foi possível salvar. Tente de novo.";return}
RECUP=false;CONVITE=false;try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
toast("Senha salva com sucesso.");boot()}
b.onclick=salvar;["np","np2"].forEach(function(id){document.getElementById(id).onkeydown=function(e){if(e.key==="Enter")salvar()}})}

var ACC=[];
var PAPEL={admin:"Administrador",atendente:"Atendente",pendente:"Aguardando liberação"};
function accErro(e){var m=(e&&e.message)||"";if(/ultimo_admin/.test(m))return"Precisa sobrar pelo menos um administrador ativo.";return"Não foi possível salvar. Tente de novo."}
async function acessoView(){
var a=document.getElementById("app");
a.innerHTML='<div class="card"><h1>Acessos</h1><p class="mu">Carregando...</p></div>';
var r=await sb.from("perfis").select("id,nome,email,papel,ativo,criado_em").order("criado_em",{ascending:true});
if(r.error){a.innerHTML='<div class="card"><h1>Acessos</h1><p class="mu">Não foi possível carregar a lista.</p></div>';return}
ACC=r.data||[];
var meuId=(await sb.auth.getSession()).data.session.user.id;
var h='<div class="card"><h1>Convidar pessoa</h1><p class="mu">A pessoa recebe um e-mail para criar a própria senha e já entra com o nível que você escolher.</p><div class="g"><div><label>E-mail</label><input id="cv-email" type="email" autocomplete="off"></div><div><label>Nome</label><input id="cv-nome" autocomplete="off"></div><div><label>Nível de acesso</label><select id="cv-papel"><option value="admin">Administrador</option><option value="atendente">Atendente</option></select></div></div><div class="msg" id="cv-msg"></div><div class="acts"><button class="btn pri" id="cv-ok">Enviar convite</button></div></div>';
h+='<div class="card"><h1>Quem tem acesso</h1><p class="mu"><b>Administrador</b> faz tudo, inclusive liberar e bloquear acessos e excluir. <b>Atendente</b> cria e aprova orçamentos e acompanha as OS, sem excluir nem gerenciar acessos.</p>';
ACC.forEach(function(u){
var eu=u.id===meuId,bloq=u.ativo===false;
h+='<div class="card" style="margin-top:10px"><div class="row"><div><b>'+esc(u.nome||u.email||"")+'</b>'+(eu?' <span class="badge b-andamento">você</span>':'')+(bloq?' <span class="badge b-aguardando">bloqueado</span>':'')+(u.papel==="pendente"&&!bloq?' <span class="badge b-aguardando">aguardando liberação</span>':'')+'<div class="mu">'+esc(u.email||"")+'</div></div></div>';
h+='<div style="margin-top:8px"><label>Nome</label><input data-accnome="'+u.id+'" value="'+esc(u.nome||"")+'" maxlength="80" placeholder="Nome de quem usa" style="max-width:320px"></div>';
if(!eu){
h+='<div class="acts"><select data-accpapel="'+u.id+'">';
["admin","atendente","pendente"].forEach(function(k){if(k==="pendente"&&u.papel!=="pendente")return;h+='<option value="'+k+'"'+(u.papel===k?" selected":"")+'>'+PAPEL[k]+'</option>'});
h+='</select>'+(bloq?'<button class="btn ok" data-accativar="'+u.id+'">Reativar</button>':'<button class="btn er" data-accbloq="'+u.id+'">Bloquear acesso</button>')+'</div>';
}else{h+='<p class="mu">'+PAPEL[u.papel]+'</p>'}
h+='</div>'});
h+='</div>';
a.innerHTML=h;
var msg=document.getElementById("cv-msg");
document.getElementById("cv-ok").onclick=async function(){
var em=document.getElementById("cv-email").value.trim().toLowerCase(),nm=document.getElementById("cv-nome").value.trim(),pp=document.getElementById("cv-papel").value,b=this;
msg.style.color="";
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){msg.textContent="Digite um e-mail válido.";return}
b.disabled=true;msg.textContent="Enviando...";
var x;try{x=await sb.functions.invoke("convidar-usuario",{body:{email:em,nome:nm,papel:pp,redirectTo:location.origin+location.pathname}})}catch(e){x={error:e}}
b.disabled=false;
if(x.error||!x.data||!x.data.ok){var d=x.data&&x.data.detalhe||"";msg.textContent=/rate|limit/i.test(d)?"Muitos e-mails em pouco tempo. Aguarde um pouco e tente de novo.":"Não foi possível enviar o convite.";return}
toast(x.data.convidado?"Convite enviado para "+em+".":"Acesso atualizado para "+em+".");acessoView()};
a.querySelectorAll("[data-accnome]").forEach(function(inp){inp.onchange=async function(){
var v=inp.value.trim();if(!v){toast("Digite um nome.");acessoView();return}
var r2=await sb.from("perfis").update({nome:v}).eq("id",inp.dataset.accnome).select("id");
if(r2.error||!r2.data||!r2.data.length){toast(accErro(r2.error));return}
toast("Nome salvo.");if(inp.dataset.accnome===meuId){ME.nome=v;pintaWho((await sb.auth.getSession()).data.session.user.email,v,ME.papel)}acessoView()}});
a.querySelectorAll("[data-accpapel]").forEach(function(sel){sel.onchange=async function(){
var id=sel.dataset.accpapel,v=sel.value;
var r2=await sb.from("perfis").update({papel:v,ativo:true}).eq("id",id).select("id");
if(r2.error||!r2.data||!r2.data.length){toast(accErro(r2.error))}else toast("Nível de acesso atualizado.");acessoView()}});
a.querySelectorAll("[data-accbloq]").forEach(function(bt){bt.onclick=async function(){
if(bt.dataset.conf!=="1"){bt.dataset.conf="1";bt.textContent="Confirmar bloqueio";return}
var r2=await sb.from("perfis").update({ativo:false}).eq("id",bt.dataset.accbloq).select("id");
if(r2.error||!r2.data||!r2.data.length)toast(accErro(r2.error));else toast("Acesso bloqueado.");acessoView()}});
a.querySelectorAll("[data-accativar]").forEach(function(bt){bt.onclick=async function(){
var r2=await sb.from("perfis").update({ativo:true}).eq("id",bt.dataset.accativar).select("id");
if(r2.error||!r2.data||!r2.data.length)toast(accErro(r2.error));else toast("Acesso reativado.");acessoView()}});
}
function pintaWho(email,nome,papel){var w=document.getElementById("who");if(!w)return;
w.innerHTML=(nome&&nome!==email?'<div style="word-break:normal;font-weight:700;color:#fff;font-size:14px">'+esc(nome)+'</div>':'')+'<div style="word-break:normal;overflow-wrap:anywhere">'+esc(email)+'</div><div style="word-break:normal;font-weight:600">'+({admin:"Administrador",atendente:"Atendente"}[papel]||esc(papel))+'</div>'}
function sair(){sb.auth.signOut({scope:"local"}).then(boot,boot)}
async function boot(){
var sh=document.querySelector(".shell"),au=document.getElementById("auth");
var s=(await sb.auth.getSession()).data.session;
if(RECUP&&s){novaSenhaView();return}
if(!s){sh.style.display="none";var av=null;if(LERRO){av="Este link venceu ou já foi usado. Peça um novo em Esqueci minha senha.";LERRO=false;try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}RECUP=false;loginView(av);return}
var pq=function(uid){return sb.from("perfis").select("nome,papel,ativo").eq("id",uid).maybeSingle()};
var r=await pq(s.user.id);
if(r.error){var rf=null;try{rf=await sb.auth.refreshSession()}catch(e){}
if(rf&&rf.data&&rf.data.session){s=rf.data.session;r=await pq(s.user.id)}
else{try{await sb.auth.signOut({scope:"local"})}catch(e){}sh.style.display="none";loginView("Sua sessão expirou. Entre de novo.");return}}
if(r.error){sh.style.display="none";au.innerHTML='<div class="login card"><h1>Não deu para carregar</h1><p class="mu">Não consegui confirmar o seu acesso agora. Verifique a internet e tente de novo.</p><button class="btn pri" id="again">Tentar de novo</button> <button class="btn" id="out">Sair</button></div>';document.getElementById("again").onclick=boot;document.getElementById("out").onclick=sair;return}
var p=r.data;
if(p&&p.ativo===false){sh.style.display="none";au.innerHTML='<div class="login card"><h1>Acesso bloqueado</h1><p class="mu">O acesso da conta '+esc(s.user.email)+' está bloqueado. Fale com um administrador da Stick Motos.</p><button class="btn" id="out">Sair</button></div>';document.getElementById("out").onclick=sair;return}
if(!p||p.papel==="pendente"){sh.style.display="none";au.innerHTML='<div class="login card"><h1>Quase lá</h1><p class="mu">A conta '+esc(s.user.email)+' foi criada e aguarda liberação de um administrador.</p><button class="btn" id="out">Sair</button></div>';document.getElementById("out").onclick=sair;return}
ME=p;au.innerHTML="";sh.style.display="";
var ta=document.getElementById("tabacc");if(p.papel==="admin"&&!ta){ta=document.createElement("button");ta.className="tab";ta.id="tabacc";ta.dataset.tab="acesso";ta.textContent="Acessos";var tos=document.querySelector('.tab[data-tab="os"]');if(tos&&tos.parentNode)tos.parentNode.insertBefore(ta,tos.nextSibling)}else if(p.papel!=="admin"&&ta){ta.parentNode.removeChild(ta)}
pintaWho(s.user.email,p.nome,p.papel);
if(AMB==="dev"){var ev=document.getElementById("env");ev.textContent="AMBIENTE DE TESTE";ev.style.display=""}
await load();render()}
document.addEventListener("input",function(e){
var t=e.target;
if(t.id==="busca"){busca=t.value;var p=t.selectionStart;render();var b=document.getElementById("busca");b.focus();b.setSelectionRange(p,p);return}
if(t.dataset.cf){var F=tab==="orc"?FQ:FO,cid=t.id,cp=t.selectionStart;F[t.dataset.cf]=t.value;render();var cb=document.getElementById(cid);if(cb){cb.focus();cb.setSelectionRange(cp,cp)}return}
if(!draft)return;
if(!ro()&&(t.dataset.f||t.dataset.i))agendar();
if(t.dataset.f){draft[t.dataset.f]=t.value;if(t.dataset.f==="desc")calc()}
else if(t.dataset.i){draft.itens[t.dataset.i][t.dataset.k]=t.value;calc();
var q=draft.itens;draft.itens=q.map(function(i){return {t:i.t,d:i.d,q:num(i.q),v:num(i.v)}});var s=draft.itens;draft.itens=q;
var sum=0;s.forEach(function(i){sum+=i.q*i.v});var e2=document.getElementById("tot");e2.textContent=brl(Math.max(0,sum-num(draft.desc)))}});
document.addEventListener("change",function(e){
var t=e.target;
if(t.dataset.os){sb.from("ordens_servico").update({status:t.value}).eq("id",t.dataset.os).select("id").then(function(r){if(r.error||!r.data.length){toast("Não foi possível atualizar o status.")}else{load().then(render)}})}
if(t.dataset.obs){sb.from("ordens_servico").update({observacoes:t.value||null}).eq("id",t.dataset.obs).select("id").then(function(r){if(r.error||!r.data.length){toast("Não foi possível salvar a observação.")}else{var o=osById(t.dataset.obs);if(o)o.obs=t.value}})}});
function fecharModal(){var m=document.getElementById("modal");if(m)m.remove()}
function abrirModal(html){fecharModal();var m=document.createElement("div");m.id="modal";m.innerHTML='<div class="box">'+html+'</div>';document.body.appendChild(m);return m}
function podeAprovar(){var m=document.getElementById("msg");
if(!draft.cliente.trim()||!draft.moto.trim()){m.textContent="Preencha pelo menos o cliente e a moto.";return false}
if(!draft.itens.some(function(i){return String(i.d).trim()})){m.textContent="Adicione pelo menos um item antes de aprovar.";return false}
m.textContent="";return true}
function abrirAprov(){
if(!podeAprovar())return;
abrirModal('<h2 style="margin:0 0 6px">Como o cliente aprovou?</h2><p class="mu" style="margin:0 0 12px">Fica registrado no orçamento e na OS, com seu nome, data e hora.</p><label>Forma</label><select id="mf"><option value="oficina_verbal">Verbal / telefone</option><option value="oficina_whatsapp">WhatsApp</option><option value="oficina_balcao">Balcão (pessoalmente)</option></select><label style="margin-top:10px">Observação (opcional)</label><input id="mo" placeholder="Ex.: aprovou por telefone às 14h"><div class="acts" style="margin-top:14px"><button class="btn ok" id="mok">Confirmar aprovação</button><button class="btn" id="mcan">Cancelar</button></div>');
document.getElementById("mcan").onclick=fecharModal;
document.getElementById("mok").onclick=function(){var f=document.getElementById("mf").value,o=document.getElementById("mo").value.trim();fecharModal();aprovar(f,o,null)}}
function agendar(){sujo=true;clearTimeout(tmr);tmr=setTimeout(autoSalvar,1200)}
function esperar(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function flush(){clearTimeout(tmr);await autoSalvar()}
async function autoSalvar(){
while(salvando)await esperar(100);
if(!draft||!sujo||ro())return;
var d=JSON.parse(JSON.stringify(draft));
if(!d.cliente.trim()||!d.moto.trim())return;
d.itens=d.itens.filter(function(i){return String(i.d).trim()||num(i.v)});
if(!d.id&&!d.itens.some(function(i){return String(i.d).trim()}))return;
d.itens.forEach(function(i){i.q=num(i.q)||1;i.v=num(i.v)});d.desc=num(d.desc);
sujo=false;salvando=true;
try{var ok=await persist(d);
if(ok){if(draft&&!draft.id&&d.id)draft.id=d.id;var a=document.getElementById("auto");if(a)a.textContent="Salvo automaticamente às "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}
else{sujo=true}}
finally{salvando=false}}
function lulaLocal(t){
var o={cliente:"",telefone:"",moto:"",placa:"",km:"",problema:t,itens:[],desconto:0},m;
m=t.match(/\b([A-Za-z]{3})[\s-]?(\d)[\s-]?([A-Za-z0-9])[\s-]?(\d{2})\b/);if(m)o.placa=(m[1]+m[2]+m[3]+m[4]).toUpperCase();
m=t.match(/\(?\b\d{2}\)?[\s-]?9?\d{4}[\s-]?\d{4}\b/);if(m)o.telefone=m[0].replace(/\D/g,"");
m=t.match(/(\d[\d.]*)\s*(mil)?\s*(km|quil[oô]metros)/i);if(m){var n=parseFloat(m[1].replace(/\./g,""));if(m[2]&&n<1000)n*=1000;o.km=String(n)}
return o}
function lulaAplicar(o,via){
function setv(k,v){v=String(v==null?"":v).trim();if(v&&!String(draft[k]||"").trim())draft[k]=v}
setv("cliente",o.cliente);setv("tel",o.telefone);setv("moto",o.moto);setv("placa",String(o.placa||"").toUpperCase());setv("km",o.km);
var p=String(o.problema||"").trim();if(p)draft.problema=String(draft.problema||"").trim()?String(draft.problema).trim()+"\n"+p:p;
var novos=(o.itens||[]).filter(function(i){return i&&String(i.descricao||"").trim()}).map(function(i){var v=+i.valor||0;return {t:i.tipo==="Peça"?"Peça":"Serviço",d:String(i.descricao).trim(),q:+i.quantidade||1,v:v?String(v).replace(".",","):""}});
if(novos.length){draft.itens=draft.itens.filter(function(i){return String(i.d).trim()||num(i.v)}).concat(novos)}
if(!draft.itens.length)draft.itens.push({t:"Serviço",d:"",q:1,v:""});
if(+o.desconto>0&&!num(draft.desc))draft.desc=String(o.desconto).replace(".",",");
render();
var m=document.getElementById("msg");
if(m){m.textContent=via==="Lula"?"Preenchido pelo Lula. Confira tudo, principalmente placa, telefone e valores, antes de salvar.":"O Lula não conseguiu organizar agora. Separei placa, telefone e km e coloquei o resto em Problema relatado. Confira e complete.";m.style.display="block";m.style.color=via==="Lula"?"#1f6f3f":""}
agendar()}
function abrirLula(){
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null,ouvindo=false,base="",fin="";
abrirModal('<h2 style="margin:0 0 6px">Lula</h2><p class="mu" style="margin:0 0 10px">Aperte o microfone e fale o cliente, a moto, a placa e o que vai ser feito. Você confere tudo antes de salvar.</p>'+(SR?'<button class="btn pri" id="lmic">🎤 Começar a falar</button>':'<p class="mu">Este navegador não tem ditado. Use o microfone do teclado do celular ou digite abaixo.</p>')+'<textarea id="lt" rows="6" style="margin-top:10px" placeholder="O que você falar aparece aqui. Pode corrigir o texto antes de continuar."></textarea><div class="msg" id="lmsg" style="display:block"></div><div class="acts"><button class="btn pri" id="lok">Preencher orçamento</button><button class="btn" id="lcan">Cancelar</button></div>');
var ta=document.getElementById("lt"),mic=document.getElementById("lmic");
function msg(t){var e=document.getElementById("lmsg");if(e)e.textContent=t}
function parar(){ouvindo=false;if(rec){try{rec.stop()}catch(e){}}if(mic)mic.textContent="🎤 Começar a falar"}
if(SR&&mic){mic.onclick=function(){
if(ouvindo){parar();return}
rec=new SR();rec.lang="pt-BR";rec.continuous=true;rec.interimResults=true;
base=ta.value.trim();if(base)base+=" ";fin="";
rec.onresult=function(ev){var tmp="";for(var k=ev.resultIndex;k<ev.results.length;k++){var r=ev.results[k];if(r.isFinal)fin+=r[0].transcript+" ";else tmp+=r[0].transcript}ta.value=base+fin+tmp};
rec.onend=function(){if(ouvindo){try{rec.start()}catch(e){}}};
rec.onerror=function(ev){if(ev.error==="not-allowed"||ev.error==="service-not-allowed"){parar();msg("Permita o uso do microfone no navegador para falar.")}};
msg("");ouvindo=true;mic.textContent="⏹ Parar";try{rec.start()}catch(e){}}}
document.getElementById("lcan").onclick=function(){parar();fecharModal()};
document.getElementById("lok").onclick=function(){
parar();var txt=ta.value.trim();if(txt.length<3){msg("Fale ou digite algo primeiro.");return}
var b=this;b.disabled=true;b.textContent="Lula está organizando…";
function fim(o,via){fecharModal();lulaAplicar(o,via)}
sb.functions.invoke("lula-orcamento",{body:{texto:txt}}).then(function(r){
var o=r&&r.data&&r.data.ok?r.data.orcamento:null;
if(o)fim(o,"Lula");else fim(lulaLocal(txt),"local")
}).catch(function(){fim(lulaLocal(txt),"local")})}}
async function aprovar(forma,obs,assin){
if(ocupado)return;
ocupado=true;
try{
var ok=await gravar();if(!ok)return;
var r=await sb.rpc("aprovar_orcamento",{p_id:draft.id,p_forma:forma||"oficina_balcao",p_obs:obs||null,p_assinatura:assin||null});
if(r.error){toast("Erro ao aprovar: "+r.error.message);return}
await load();
var q=qById(draft.id);draft=q?JSON.parse(JSON.stringify(q)):null;
toast(on(r.data)+(q&&q.tipo==="complementar"?": itens adicionados.":" gerada a partir do "+oc(q.id)+"."));
render()}finally{ocupado=false}}
document.addEventListener("keydown",function(e){if(FP&&(e.key==="Enter"||e.key==="Escape")&&e.target.dataset&&e.target.dataset.cf){FP=null;render()}});
document.addEventListener("click",function(e){
var w=e.target.closest("[data-wa]");if(w){var q0=w.dataset.wa==="orc"?draft:osById(w.dataset.id);w.href=wa(q0,w.dataset.wa);return}
if(FP&&!e.target.closest(".pop")&&!e.target.closest("[data-a=fopen]")){FP=null;render()}
var t=e.target.closest("[data-a],[data-tab]");if(!t)return;
if(t.tagName==="A")e.preventDefault();
if(t.dataset.tab){flush().then(function(){FP=null;tab=t.dataset.tab;draft=null;busca="";osSel=null;render()});return}
var a=t.dataset.a;
if(delOs!==null&&a!=="excluirOS")delOs=null;
if(a==="novo"){draft=novo();delAsk=false;render()}
else if(a==="abrir"){var q=qById(t.dataset.id);if(!q)return;draft=JSON.parse(JSON.stringify(q));delAsk=false;render();window.scrollTo(0,0)}
else if(a==="verOS"){var o1=osById(t.dataset.id);draft=null;tab="os";fs="todos";busca="";osSel=o1?o1.id:null;render();window.scrollTo(0,0)}
else if(a==="compl"){var o=osById(t.dataset.id);if(!o)return;draft=novo();draft.tipo="complementar";draft.osId=o.id;draft.cliente=o.cliente;draft.tel=o.tel;draft.moto=o.moto;draft.placa=o.placa;draft.km=o.km;delAsk=false;render();window.scrollTo(0,0)}
else if(a==="imprimir"){if(window.abrirDoc)window.abrirDoc(draft,"orc")}
else if(a==="excluirOS"){var oid=+t.dataset.id;if(delOs!==oid){delOs=oid;render();return}
delOs=null;sb.rpc("excluir_os",{p_id:oid}).then(function(r){if(r.error){toast(/permiss/.test(r.error.message||"")?"Sem permissão para excluir esta OS.":"Não foi possível excluir a OS.");render();return}
toast("OS excluída. O orçamento de origem voltou a ficar aberto.");osSel=null;load().then(render)})}
else if(a==="ord"){var X=t.dataset.t==="q"?SQ:SO,kk=t.dataset.k;if(X.k===kk)X.d=-X.d;else{X.k=kk;X.d=(kk==="id"||kk==="data"||kk==="valor")?-1:1}render()}
else if(a==="fopen"){var same=FP&&FP.t===t.dataset.t&&FP.k===t.dataset.k;FP=same?null:{t:t.dataset.t,k:t.dataset.k};render();if(FP){var fi=document.getElementById("cf-"+FP.k);if(fi)fi.focus()}}
else if(a==="fsel"){var FF=t.dataset.t==="q"?FQ:FO,ar=FF.S[t.dataset.k]||(FF.S[t.dataset.k]=[]),ix=ar.indexOf(t.dataset.v);if(ix<0)ar.push(t.dataset.v);else ar.splice(ix,1);render()}
else if(a==="fclear"){var F2=t.dataset.t==="q"?FQ:FO;F2[t.dataset.k]="";F2.S[t.dataset.k]=[];FP=null;render()}
else if(a==="pdf"){if(window.enviarPDF)window.enviarPDF(t.dataset.w==="orc"?draft:osById(t.dataset.id),t.dataset.w)}
else if(a==="limpar"){FP=null;busca="";if(tab==="orc"){fo="todos";clrF(FQ)}else{fs="todos";clrF(FO)}render()}
else if(a==="osabrir"){osSel=+t.dataset.id;render();window.scrollTo(0,0)}
else if(a==="osvoltar"){osSel=null;render()}
else if(a==="imprimirOS"){var o2=osById(t.dataset.id);if(o2&&window.abrirDoc)window.abrirDoc(o2,"os")}
else if(a==="fo"){fo=t.dataset.v;render()}
else if(a==="fs"){fs=t.dataset.v;render()}
else if(a==="ditar"){ditar(t)}
else if(a==="lula"){abrirLula()}
else if(a==="additem"){draft.itens.push({t:"Serviço",d:"",q:1,v:""});items()}
else if(a==="rmitem"){draft.itens.splice(+t.dataset.n,1);if(!draft.itens.length)draft.itens.push({t:"Serviço",d:"",q:1,v:""});items();calc();agendar()}
else if(a==="voltar"){flush().then(function(){draft=null;render()})}
else if(a==="salvar"){gravar().then(function(ok){if(ok){draft=null;render()}})}
else if(a==="aprovar"){abrirAprov()}
else if(a==="recusar"){draft.status="recusado";gravar().then(function(ok){if(ok){draft=null;render()}else{draft.status="aberto"}})}
else if(a==="reabrir"){draft.status="aberto";gravar().then(function(ok){if(ok)render()})}
else if(a==="excluir"){if(!delAsk){delAsk=true;render();return}sb.from("orcamentos").delete().eq("id",draft.id).select("id").then(function(r){delAsk=false;if(r.error&&r.error.code==="23503"){toast("Este orçamento já está ligado a uma OS e não pode ser excluído.");render();return}if(r.error||!r.data.length){toast("Sem permissão para excluir este orçamento.");render();return}draft=null;load().then(render)})}});
document.getElementById("sair").onclick=sair;
if(sb){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot()}
