(function(){
var W=794,PH=1123,S=2,M=24;
function nomeArq(q,tipo){var n=tipo==="os"?on(q.id):(q.id?oc(q.id):"Orcamento");return (n+" "+(q.cliente||"")).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\\\/:*?"<>|]/g,"").replace(/\s+/g," ").trim()}
function css(){var o="";for(var i=0;i<document.styleSheets.length;i++){try{var r=document.styleSheets[i].cssRules;for(var j=0;j<r.length;j++){var x=r[j];if(x.type===4&&/print/.test(x.media.mediaText))continue;o+=x.cssText+"\n"}}catch(e){}}return o.replace(/&/g,"&amp;").replace(/</g,"&lt;")}
var OV=".paper{margin:0!important;box-shadow:none!important;width:"+W+"px!important;max-width:none!important;min-height:0!important;box-sizing:border-box}";
function imgLoad(src){return new Promise(function(ok,er){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){er(new Error("img"))};i.src=src})}
function toBlob(c,t,q){return new Promise(function(ok){c.toBlob(ok,t,q)})}
async function paginas(paper){
var box=document.createElement("div");box.style.cssText="position:fixed;left:-10000px;top:0;width:"+W+"px";
var st=document.createElement("style");st.textContent=OV;box.appendChild(st);
var cl=paper.cloneNode(true);box.appendChild(cl);document.body.appendChild(box);
var H=Math.ceil(cl.getBoundingClientRect().height),top=cl.getBoundingClientRect().top,cuts=[];
[].slice.call(cl.querySelectorAll("tr")).concat([].slice.call(cl.children)).forEach(function(e){cuts.push(Math.round(e.getBoundingClientRect().bottom-top))});
var xhtml=new XMLSerializer().serializeToString(cl);box.remove();
var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><foreignObject x="0" y="0" width="'+W+'" height="'+H+'"><div xmlns="http://www.w3.org/1999/xhtml"><style>'+css()+OV+'</style>'+xhtml+'</div></foreignObject></svg>';
var im=await imgLoad("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg));
var big=document.createElement("canvas");big.width=W*S;big.height=H*S;var g=big.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,big.width,big.height);g.scale(S,S);g.drawImage(im,0,0);
var out=[],y=0;
while(y<H){var UP=PH-2*M,lim=y+UP,end;if(H<=lim)end=H;else{end=0;cuts.forEach(function(c){if(c<=lim&&c>y+UP*0.5&&c>end)end=c});if(!end)end=lim}
var pc=document.createElement("canvas");pc.width=W*S;pc.height=(end-y+2*M)*S;var pg=pc.getContext("2d");pg.fillStyle="#fff";pg.fillRect(0,0,pc.width,pc.height);pg.drawImage(big,0,y*S,W*S,(end-y)*S,0,M*S,W*S,(end-y)*S);
var b=await toBlob(pc,"image/jpeg",0.92);out.push({w:pc.width,h:pc.height,hp:(end-y+2*M),jpg:new Uint8Array(await b.arrayBuffer())});y=end}
return out}
function montaPdf(pgs){
var enc=new TextEncoder(),parts=[],pos=0,offs=[];
function add(x){var u=typeof x==="string"?enc.encode(x):x;parts.push(u);pos+=u.length}
function obj(n,s){offs[n]=pos;add(n+" 0 obj\n"+s+"\nendobj\n")}
add("%PDF-1.4\n");
var kids=[],N=pgs.length;
for(var i=0;i<N;i++)kids.push((3+i*3)+" 0 R");
obj(1,"<</Type/Catalog/Pages 2 0 R>>");
obj(2,"<</Type/Pages/Count "+N+"/Kids["+kids.join(" ")+"]>>");
pgs.forEach(function(p,i){var a=3+i*3,hpt=(p.hp*595/W),cs="q 595 0 0 "+hpt.toFixed(2)+" 0 "+(842-hpt).toFixed(2)+" cm /Im0 Do Q";
obj(a,"<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</Im0 "+(a+2)+" 0 R>>>>/Contents "+(a+1)+" 0 R>>");
obj(a+1,"<</Length "+cs.length+">>\nstream\n"+cs+"\nendstream");
offs[a+2]=pos;add((a+2)+" 0 obj\n<</Type/XObject/Subtype/Image/Width "+p.w+"/Height "+p.h+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+p.jpg.length+">>\nstream\n");add(p.jpg);add("\nendstream\nendobj\n")});
var total=3+N*3,xr=pos;add("xref\n0 "+total+"\n0000000000 65535 f \n");
for(var k=1;k<total;k++)add(("0000000000"+offs[k]).slice(-10)+" 00000 n \n");
add("trailer\n<</Size "+total+"/Root 1 0 R>>\nstartxref\n"+xr+"\n%%EOF");
return new Blob(parts,{type:"application/pdf"})}
window.gerarPDF=async function(q,tipo){
window.abrirDoc(q,tipo);var el=document.getElementById("doc"),paper=el&&el.querySelector(".paper");
if(!paper)throw new Error("doc");
try{var pgs=await paginas(paper);return montaPdf(pgs)}finally{el.remove()}};
window.enviarPDF=async function(q,tipo){
toast("Gerando o PDF…");
try{var blob=await window.gerarPDF(q,tipo),nome=nomeArq(q,tipo),f=new File([blob],nome+".pdf",{type:"application/pdf"});
if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:nome})}catch(e){if(e&&e.name==="AbortError")return;throw e}}
else{var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nome+".pdf";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000);toast("PDF salvo em Downloads. Anexe no WhatsApp.")}
}catch(e){toast("Não consegui gerar o PDF. Use o botão do WhatsApp (texto).")}};
})();
