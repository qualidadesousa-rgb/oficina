var KEY="oficina-v1",S={seq:0,q:[]},tab="home",draft=null,fo="todos",fs="todos",busca="",delAsk=false;
var CFG={dev:{url:"https://mgwihycilwtusndicyan.supabase.co",key:"sb_publishable_KqXSVmd9svWm8lXt3KLGOQ_cux1aGNV"},prod:{url:"https://wvmxmbttzhyrckhjgurq.supabase.co",key:"sb_publishable_NQixI9we0tmnsftiAZCkQQ_Lp6LwzuM"}};
var AMB=window.AMBIENTE==="dev"?"dev":"prod",SB_URL=CFG[AMB].url,SB_KEY=CFG[AMB].key,ME=null,sb=null;
try{sb=supabase.createClient(SB_URL,SB_KEY)}catch(e){document.getElementById("app").innerHTML='<div class="card">Não foi possível carregar o Supabase. Verifique a conexão.</div>'}
function save(){}
function brl(n){return (n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function tot(q){var s=0;q.itens.forEach(function(i){s+=(num(i.q)||1)*num(i.v)});return Math.max(0,s-num(q.desc))}
function dt(s){return new Date(s).toLocaleDateString("pt-BR")}
function novo(){return {id:0,cliente:"",tel:"",moto:"",placa:"",km:"",problema:"",itens:[{t:"Serviço",d:"",q:1,v:""}],desc:"",status:"aberto",data:new Date().toISOString()}}
var SL={aguardando:"Aguardando",andamento:"Em andamento",pronta:"Pronta p/ retirada",entregue:"Entregue"};
function hit(q){var b=busca.toLowerCase();return !b||(q.cliente+" "+q.placa+" "+q.moto+" "+q.id).toLowerCase().indexOf(b)>-1}
function render(){
document.querySelectorAll(".tab").forEach(function(t){t.classList.toggle("on",t.dataset.tab===tab)});
var a=document.getElementById("app");
document.getElementById("ttl").textContent=draft?"Orçamento":{home:"Painel",orc:"Orçamentos",os:"Ordens de serviço"}[tab];
if(!draft&&tab==="home"){a.innerHTML=home();return}
if(draft){a.innerHTML=editor();items();calc();return}
var h='<div class="bar"><input id="busca" placeholder="Buscar por cliente, placa ou nº" value="'+esc(busca)+'" style="flex:1;min-width:160px">';
if(tab==="orc"){
h+='<button class="btn pri" data-a="novo">+ Novo orçamento</button></div><div class="bar">';
["todos","aberto","aprovado","recusado"].forEach(function(f){h+='<button class="chip'+(fo===f?" on":"")+'" data-a="fo" data-v="'+f+'">'+f[0].toUpperCase()+f.slice(1)+'</button>'});
h+='</div>';
var L=S.q.filter(function(q){return (fo==="todos"||q.status===fo)&&hit(q)}).slice().reverse();
if(!L.length)h+='<div class="empty">Nenhum orçamento ainda. Clique em “Novo orçamento”.</div>';
L.forEach(function(q){h+='<div class="card item" data-a="abrir" data-id="'+q.id+'"><div class="row"><div><span class="num">#'+q.id+'</span> · '+esc(q.cliente)+'<div class="mu">'+esc(q.moto)+(q.placa?" · "+esc(q.placa):"")+' · '+dt(q.data)+'</div></div><div style="text-align:right"><span class="badge b-'+q.status+'">'+q.status+'</span><div class="num" style="margin-top:4px">'+brl(tot(q))+'</div></div></div></div>'});
}else{
h+='</div><div class="bar">';
["todos","aguardando","andamento","pronta","entregue"].forEach(function(f){h+='<button class="chip'+(fs===f?" on":"")+'" data-a="fs" data-v="'+f+'">'+(f==="todos"?"Todas":SL[f])+'</button>'});
h+='</div>';
var O=S.q.filter(function(q){return q.status==="aprovado"&&(fs==="todos"||q.os===fs)&&hit(q)}).slice().reverse();
if(!O.length)h+='<div class="empty">Nenhuma ordem de serviço. Aprove um orçamento para gerar uma OS.</div>';
O.forEach(function(q){
h+='<div class="card"><div class="row"><div><span class="num">OS #'+q.id+'</span> · '+esc(q.cliente)+'<div class="mu">'+esc(q.moto)+(q.placa?" · "+esc(q.placa):"")+(q.km?" · "+esc(q.km)+" km":"")+(q.tel?" · "+esc(q.tel):"")+'</div></div><span class="badge b-'+q.os+'">'+SL[q.os]+'</span></div>';
if(q.problema)h+='<p class="mu">'+esc(q.problema)+'</p>';
h+='<table>';q.itens.forEach(function(i){h+='<tr><td>'+esc(i.t)+' · '+esc(i.d)+' ('+(+i.q||0)+'×)</td><td>'+brl((+i.q||0)*(+i.v||0))+'</td></tr>'});
if(+q.desc)h+='<tr><td>Desconto</td><td>− '+brl(+q.desc)+'</td></tr>';
h+='<tr><td><b>Total</b></td><td><b>'+brl(tot(q))+'</b></td></tr></table>';
h+='<div class="g" style="margin-top:10px"><div><label>Status</label><select data-os="'+q.id+'">';
Object.keys(SL).forEach(function(k){h+='<option value="'+k+'"'+(q.os===k?" selected":"")+'>'+SL[k]+'</option>'});
h+='</select></div><div><label>Observações da oficina</label><input data-obs="'+q.id+'" value="'+esc(q.obs||"")+'"></div></div><div class="acts"><a class="btn" target="_blank" rel="noopener" data-wa="os" data-id="'+q.id+'" href="#" style="text-decoration:none">Avisar cliente no WhatsApp</a></div></div>'});
}
a.innerHTML=h}
function k(a,b,c){return '<div class="kpi"><small>'+a+'</small><b>'+b+'</b><span>'+c+'</span></div>'}
function lista(L,t){if(!L.length)return '<div class="card mu">Nada por aqui ainda.</div>';
return L.map(function(q){return '<div class="card item" data-a="abrir" data-id="'+q.id+'"><div class="row"><div><span class="num">#'+q.id+'</span> · '+esc(q.cliente)+'<div class="mu">'+esc(q.moto)+(q.placa?" · "+esc(q.placa):"")+'</div></div><div style="text-align:right"><span class="badge b-'+(t==="os"?q.os:q.status)+'">'+(t==="os"?SL[q.os]:q.status)+'</span><div class="num" style="margin-top:4px">'+brl(tot(q))+'</div></div></div></div>'}).join("")}
function home(){
var Q=S.q,ab=Q.filter(function(q){return q.status==="aberto"}),va=0;ab.forEach(function(q){va+=tot(q)});
var A=Q.filter(function(q){return q.status==="aprovado"}),ex=A.filter(function(q){return q.os==="aguardando"||q.os==="andamento"}),pr=A.filter(function(q){return q.os==="pronta"}),fat=0;
A.filter(function(q){return q.os==="entregue"}).forEach(function(q){fat+=tot(q)});
var dec=A.length+Q.filter(function(q){return q.status==="recusado"}).length,tx=dec?Math.round(A.length/dec*100)+"%":"—";
var h='<div class="bar"><button class="btn pri" data-a="novo">+ Novo orçamento</button></div><div class="kpis">'+k("Orçamentos abertos",ab.length,brl(va)+" a aprovar")+k("OS em execução",ex.length,"aguardando ou em andamento")+k("Prontas p/ retirada",pr.length,"avise o cliente")+k("Faturado (entregues)",brl(fat),"OS entregues")+k("Taxa de aprovação",tx,dec+" orçamentos decididos")+'</div>';
h+='<h3 class="sec">Prontas para retirada</h3>'+lista(pr,"os");
h+='<h3 class="sec">Últimos orçamentos</h3>'+lista(Q.slice(-5).reverse(),"orc");
return h}
function editor(){
var d=draft,ro=d.status!=="aberto"&&d.id;
return '<div class="card"><div class="row"><h1>'+(d.id?"Orçamento #"+d.id:"Novo orçamento")+'</h1>'+(d.id?'<span class="badge b-'+d.status+'">'+d.status+'</span>':'')+'</div>'+
'<div class="g" style="margin-top:12px"><div><label>Cliente *</label><input data-f="cliente" value="'+esc(d.cliente)+'"></div><div><label>Telefone</label><input data-f="tel" inputmode="tel" value="'+esc(d.tel)+'"></div>'+
'<div><label>Moto (modelo/ano) *</label><input data-f="moto" value="'+esc(d.moto)+'"></div><div class="g3 g" style="gap:10px;padding:0"><div><label>Placa</label><input data-f="placa" value="'+esc(d.placa)+'"></div><div><label>Km</label><input data-f="km" inputmode="numeric" value="'+esc(d.km)+'"></div></div>'+
'<div class="full"><label>Problema relatado</label><textarea data-f="problema">'+esc(d.problema)+'</textarea></div></div>'+
'<h3 style="margin:16px 0 8px">Itens</h3><div id="its"></div><button class="btn" data-a="additem">+ Adicionar item</button>'+
'<div class="g" style="margin-top:12px"><div><label>Desconto (R$)</label><input data-f="desc" inputmode="decimal" value="'+esc(d.desc)+'"></div></div>'+
'<div class="tot">Total: <span id="tot"></span></div><div class="msg" id="msg"></div>'+
'<div class="acts"><button class="btn pri" data-a="salvar">Salvar</button>'+(d.status==="aberto"?'<button class="btn ok" data-a="aprovar">Aprovar e gerar OS</button><button class="btn" data-a="recusar">Recusar</button>':'')+(d.status==="recusado"?'<button class="btn" data-a="reabrir">Reabrir</button>':'')+(d.id&&ME&&ME.papel==="admin"?'<button class="btn er" data-a="excluir">'+(delAsk?"Confirmar exclusão":"Excluir")+'</button>':'')+'<a class="btn" target="_blank" rel="noopener" data-wa="orc" href="#" style="text-decoration:none">Enviar por WhatsApp</a><button class="btn" data-a="voltar">Voltar</button></div></div>'}
function items(){
var c=document.getElementById("its");if(!c)return;var h="";
draft.itens.forEach(function(i,n){h+='<div class="it"><select data-i="'+n+'" data-k="t"><option'+(i.t==="Serviço"?" selected":"")+'>Serviço</option><option'+(i.t==="Peça"?" selected":"")+'>Peça</option></select><input class="d" placeholder="Descrição" data-i="'+n+'" data-k="d" value="'+esc(i.d)+'"><input placeholder="Qtd" inputmode="decimal" data-i="'+n+'" data-k="q" value="'+esc(i.q)+'"><input placeholder="Valor" inputmode="decimal" data-i="'+n+'" data-k="v" value="'+esc(i.v)+'"><button class="btn er x" data-a="rmitem" data-n="'+n+'">✕</button></div>'});
c.innerHTML=h}
function calc(){var e=document.getElementById("tot");if(e)e.textContent=brl(tot(draft))}
function num(v){return parseFloat(String(v).replace(",","."))||0}
function fone(t){var n=String(t||"").replace(/\D/g,"");if(n&&n.length<=11)n="55"+n;return n}
function wa(q,tipo){
var nome=(q.cliente||"").trim().split(" ")[0],m=q.moto+(q.placa?" ("+q.placa+")":""),s;
if(tipo==="orc"){
var L=[],sum=0;q.itens.forEach(function(i){var a=num(i.q)||1,b=num(i.v);if(!i.d.trim()&&!b)return;sum+=a*b;L.push("• "+i.d+" ("+a+"×): "+brl(a*b))});
if(num(q.desc))L.push("Desconto: − "+brl(num(q.desc)));
s="Olá, "+nome+"! Segue o orçamento"+(q.id?" nº "+q.id:"")+" da sua moto "+m+":\n\n"+L.join("\n")+"\n\n*Total: "+brl(Math.max(0,sum-num(q.desc)))+"*\n\nFicamos no aguardo da sua aprovação."
}else{
var t={aguardando:"foi recebida e está aguardando atendimento",andamento:"está em andamento",pronta:"está pronta! Pode vir retirar",entregue:"foi entregue. Obrigado pela preferência!"};
s="Olá, "+nome+"! Sobre a OS nº "+q.id+" da sua moto "+m+": ela "+t[q.os]+"."+(q.obs?"\n\n"+q.obs:"")}
return "https://wa.me/"+fone(q.tel)+"?text="+encodeURIComponent(s)}
async function gravar(){
var d=draft;
if(!d.cliente.trim()||!d.moto.trim()){document.getElementById("msg").textContent="Preencha pelo menos o cliente e a moto.";return false}
d.itens=d.itens.filter(function(i){return i.d.trim()||num(i.v)});
d.itens.forEach(function(i){i.q=num(i.q)||1;i.v=num(i.v)});d.desc=num(d.desc);
return await persist(d)}
async function persist(d){
var row={cliente:d.cliente,telefone:d.tel||null,moto:d.moto,placa:d.placa||null,km:d.km||null,problema:d.problema||null,desconto:d.desc,status:d.status,os_status:d.status==="aprovado"?(d.os||"aguardando"):null,observacoes:d.obs||null,aprovado_em:d.aprov||null};
var id=d.id,e;
if(id){e=(await sb.from("orcamentos").update(row).eq("id",id)).error}
else{var r=await sb.from("orcamentos").insert(row).select("id").single();e=r.error;if(!e){id=r.data.id;d.id=id}}
if(e)return fail(e);
e=(await sb.from("orcamento_itens").delete().eq("orcamento_id",id)).error;if(e)return fail(e);
if(d.itens.length){e=(await sb.from("orcamento_itens").insert(d.itens.map(function(i){return {orcamento_id:id,tipo:i.t,descricao:i.d,quantidade:i.q,valor_unitario:i.v}}))).error;if(e)return fail(e)}
await load();return true}
function fail(e){var m=document.getElementById("msg");if(m)m.textContent="Erro ao salvar: "+e.message;toast("Erro: "+e.message);return false}
function fromDb(r){return {id:r.id,cliente:r.cliente,tel:r.telefone||"",moto:r.moto,placa:r.placa||"",km:r.km||"",problema:r.problema||"",desc:+r.desconto||0,status:r.status,os:r.os_status,obs:r.observacoes||"",data:r.criado_em,aprov:r.aprovado_em,itens:(r.orcamento_itens||[]).slice().sort(function(a,b){return a.id-b.id}).map(function(i){return {t:i.tipo,d:i.descricao,q:+i.quantidade,v:+i.valor_unitario}})}}
async function load(){var r=await sb.from("orcamentos").select("*, orcamento_itens(*)").order("id");if(r.error){toast("Erro ao carregar: "+r.error.message);return}S.q=r.data.map(fromDb)}
function toast(m){var t=document.getElementById("toast");t.textContent=m;t.className="show";setTimeout(function(){t.className=""},4500)}
function val(i){return document.getElementById(i).value.trim()}
function loginView(){
var a=document.getElementById("auth");
a.innerHTML='<div class="login card"><h1>🏍️ Oficina Pro</h1>'+(AMB==="dev"?'<div class="env">AMBIENTE DE TESTE</div>':'')+'<label>E-mail</label><input id="em" type="email" autocomplete="username"><label style="margin-top:10px">Senha</label><input id="pw" type="password" autocomplete="current-password"><div class="msg" id="lm"></div><div class="acts"><button class="btn pri" id="go">Entrar</button>'+(AMB==="dev"?'<button class="btn" id="reg">Criar conta</button>':'')+'</div></div>';
var lm=document.getElementById("lm");
document.getElementById("go").onclick=async function(){var r=await sb.auth.signInWithPassword({email:val("em"),password:document.getElementById("pw").value});if(r.error){lm.textContent="Não foi possível entrar: "+r.error.message}else{boot()}};
var rg=document.getElementById("reg");
if(rg)rg.onclick=async function(){var r=await sb.auth.signUp({email:val("em"),password:document.getElementById("pw").value,options:{data:{nome:val("em")}}});if(r.error){lm.textContent=r.error.message}else if(r.data.session){boot()}else{lm.textContent="Conta criada. Se o e-mail pedir confirmação, confirme e depois clique em Entrar."}}}
function sair(){sb.auth.signOut().then(boot)}
async function boot(){
var sh=document.querySelector(".shell"),au=document.getElementById("auth");
var s=(await sb.auth.getSession()).data.session;
if(!s){sh.style.display="none";loginView();return}
var p=(await sb.from("perfis").select("nome,papel").eq("id",s.user.id).maybeSingle()).data;
if(!p||p.papel==="pendente"){sh.style.display="none";au.innerHTML='<div class="login card"><h1>Quase lá</h1><p class="mu">A conta '+esc(s.user.email)+' foi criada e aguarda liberação de um administrador.</p><button class="btn" id="out">Sair</button></div>';document.getElementById("out").onclick=sair;return}
ME=p;au.innerHTML="";sh.style.display="";
document.getElementById("who").textContent=s.user.email+" · "+p.papel;
if(AMB==="dev"){var ev=document.getElementById("env");ev.textContent="AMBIENTE DE TESTE";ev.style.display=""}
await load();render()}
document.addEventListener("input",function(e){
var t=e.target;
if(t.id==="busca"){busca=t.value;var p=t.selectionStart;render();var b=document.getElementById("busca");b.focus();b.setSelectionRange(p,p);return}
if(!draft)return;
if(t.dataset.f){draft[t.dataset.f]=t.value;if(t.dataset.f==="desc")calc()}
else if(t.dataset.i){draft.itens[t.dataset.i][t.dataset.k]=t.value;calc();
var q=draft.itens;draft.itens=q.map(function(i){return {t:i.t,d:i.d,q:num(i.q),v:num(i.v)}});var s=draft.itens;draft.itens=q;
var sum=0;s.forEach(function(i){sum+=i.q*i.v});var e2=document.getElementById("tot");e2.textContent=brl(Math.max(0,sum-num(draft.desc)))}});
document.addEventListener("change",function(e){
var t=e.target;
if(t.dataset.os){sb.from("orcamentos").update({os_status:t.value}).eq("id",t.dataset.os).select("id").then(function(r){if(r.error||!r.data.length){toast("Não foi possível atualizar o status.")}else{load().then(render)}})}
if(t.dataset.obs){sb.from("orcamentos").update({observacoes:t.value||null}).eq("id",t.dataset.obs).select("id").then(function(r){if(r.error||!r.data.length){toast("Não foi possível salvar a observação.")}else{var o=S.q.filter(function(x){return x.id==t.dataset.obs})[0];if(o)o.obs=t.value}})}});
document.addEventListener("click",function(e){
var w=e.target.closest("[data-wa]");if(w){var q0=w.dataset.wa==="orc"?draft:S.q.filter(function(x){return x.id==w.dataset.id})[0];w.href=wa(q0,w.dataset.wa);return}
var t=e.target.closest("[data-a],[data-tab]");if(!t)return;
if(t.dataset.tab){tab=t.dataset.tab;draft=null;render();return}
var a=t.dataset.a;
if(a==="novo"){draft=novo();delAsk=false;render()}
else if(a==="abrir"){var q=S.q.filter(function(x){return x.id==t.dataset.id})[0];if(q.status==="aprovado"){tab="os";busca="#"+q.id;busca=String(q.id);render();return}draft=JSON.parse(JSON.stringify(q));delAsk=false;render()}
else if(a==="fo"){fo=t.dataset.v;render()}
else if(a==="fs"){fs=t.dataset.v;render()}
else if(a==="additem"){draft.itens.push({t:"Serviço",d:"",q:1,v:""});items()}
else if(a==="rmitem"){draft.itens.splice(+t.dataset.n,1);if(!draft.itens.length)draft.itens.push({t:"Serviço",d:"",q:1,v:""});items();calc()}
else if(a==="voltar"){draft=null;render()}
else if(a==="salvar"){gravar().then(function(ok){if(ok){draft=null;render()}})}
else if(a==="aprovar"){draft.status="aprovado";draft.os="aguardando";draft.aprov=new Date().toISOString();gravar().then(function(ok){if(ok){draft=null;tab="os";busca="";render()}else{draft.status="aberto"}})}
else if(a==="recusar"){draft.status="recusado";gravar().then(function(ok){if(ok){draft=null;render()}else{draft.status="aberto"}})}
else if(a==="reabrir"){draft.status="aberto";gravar().then(function(ok){if(ok)render()})}
else if(a==="excluir"){if(!delAsk){delAsk=true;render();return}sb.from("orcamentos").delete().eq("id",draft.id).select("id").then(function(r){delAsk=false;if(r.error||!r.data.length){toast("Sem permissão para excluir este orçamento.");render();return}draft=null;load().then(render)})}});
document.getElementById("sair").onclick=sair;
if(sb){boot()}
