// pagina.ts — a UI é uma caixa de sugestões de madeira pendurada na
// parede: tábuas com veios, fenda no topo, plaquinha de latão, bilhetes
// de papel espetados em ordem de urgência com carimbo vermelho, e a
// gavetinha de exportação. Nada de painel genérico.
export const paginaHtml = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 669 · Ponte de Reviews</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Georgia,'Times New Roman',serif;color:#3d2a18;
background:#d9c9a8;background-image:repeating-linear-gradient(0deg,#e0d0ae 0 46px,#d3bf96 46px 50px)}
.parede{max-width:900px;margin:0 auto;padding:28px 14px 48px}
.caixa{background:linear-gradient(180deg,#96683c,#7d5229);border:8px solid #5b3a22;border-radius:12px;
padding:22px 26px 26px;box-shadow:0 16px 34px rgba(60,38,16,.45),inset 0 0 0 3px #a97a48;
background-image:repeating-linear-gradient(0deg,transparent 0 54px,rgba(60,38,16,.35) 54px 58px),
linear-gradient(180deg,#96683c,#7d5229)}
.fenda{height:18px;background:#2e1c0e;border-radius:9px;margin:2px 18% 18px;
box-shadow:inset 0 4px 8px #000,0 2px 0 rgba(255,240,210,.35)}
.plaquinha{background:#c9a227;border:3px solid #8a6a10;border-radius:8px;text-align:center;
padding:12px 10px;color:#3d2c05;box-shadow:0 4px 10px rgba(0,0,0,.35)}
.plaquinha small{letter-spacing:.32em;text-transform:uppercase;font-size:10.5px}
.plaquinha h1{margin:3px 0;font-size:clamp(26px,5vw,40px)}
.plaquinha p{margin:0;font-style:italic}
.resumo{text-align:center;color:#f7ead2;margin:16px 0 4px;font-size:17px}
.resumo b{color:#ffd95e}
.bilhetes{margin-top:14px;display:grid;gap:14px}
.bilhete{background:#fffaf0;border:1px solid #cbb27f;border-radius:3px;padding:13px 16px;position:relative;
box-shadow:0 6px 12px rgba(60,38,16,.35)}
.bilhete:nth-child(odd){transform:rotate(-.6deg)}.bilhete:nth-child(even){transform:rotate(.5deg)}
.bilhete::before{content:"";position:absolute;top:-9px;left:50%;width:16px;height:16px;border-radius:50%;
background:radial-gradient(circle at 35% 35%,#e88,#a33327);box-shadow:0 2px 4px rgba(0,0,0,.4)}
.carimbo{position:absolute;top:10px;right:12px;border:3px solid #a33327;color:#a33327;border-radius:6px;
padding:2px 9px;font-weight:700;transform:rotate(6deg);text-transform:uppercase;font-size:13px;letter-spacing:.06em}
.carimbo.medio{border-color:#b07a1e;color:#b07a1e}.carimbo.baixo{border-color:#4a6b4f;color:#4a6b4f}
.bilhete .quem{font-size:18px}.bilhete .meta{color:#7a5c3e;font-size:14px}
.bilhete .texto{margin:6px 0;font-style:italic}
.bilhete .motivos{font-size:13.5px;color:#8a5a33}
.gaveta{margin-top:20px;background:#6f4525;border:6px solid #5b3a22;border-radius:10px;padding:16px 18px;color:#f7ead2}
.gaveta h2{margin:0 0 8px;font-size:19px}
textarea{width:100%;min-height:120px;font-family:ui-monospace,monospace;font-size:12.5px;
background:#fffaf0;border:1px solid #b08d57;border-radius:6px;padding:10px;color:#3d2a18}
button{font-family:inherit;font-size:15.5px;background:#c9a227;color:#3d2c05;border:2px solid #8a6a10;
border-radius:8px;padding:8px 18px;cursor:pointer;margin:10px 8px 0 0;font-weight:700}
button:hover{background:#dcb63a}
pre{background:#fffaf0;color:#3d2a18;border-radius:6px;padding:12px;overflow:auto;font-size:12.5px;display:none}
.rodape{text-align:center;color:#6b4e2e;margin-top:20px;font-size:13.5px;font-style:italic}
</style></head><body><div class="parede">
<div class="caixa"><div class="fenda"></div>
<header class="plaquinha"><small>família ARA 6xx · automação &amp; integrações</small>
<h1>Ponte de Reviews</h1><p>reviews de todas as plataformas numa caixa única</p></header>
<p class="resumo" id="resumo">abrindo a caixa…</p>
<div class="bilhetes" id="bilhetes"></div>
<section class="gaveta"><h2>Gavetinha de importação e exportação</h2>
<p style="margin:0 0 8px">Cole o JSON dos reviews exportados por você de cada plataforma
(com <code>escala_max</code> de cada uma). Nada sai desta máquina.</p>
<textarea id="entrada" spellcheck="false"></textarea>
<button id="montar">Depositar na caixa</button>
<button id="csv">Exportar CSV</button><button id="md">Exportar Markdown</button>
<span id="erro" style="color:#ffb3a7"></span>
<pre id="saida"></pre></section></div>
<p class="rodape">ARA 669 · servidor só em 127.0.0.1:6690 · notas normalizadas para 0–5, duplicatas fundidas</p>
</div>
<script>
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let atual=null;
function mostrar(c){atual=c;
 $('resumo').innerHTML='<b>'+c.total+' bilhetes</b> na caixa · '+c.duplicatas_removidas+' duplicata(s) fundida(s) · média normalizada <b>'+c.media.toFixed(2)+'/5</b> · referência '+esc(c.referencia);
 $('bilhetes').innerHTML=c.caixa.map(r=>{
  const cls=r.urgencia>=70?'':(r.urgencia>=40?' medio':' baixo');
  return '<article class="bilhete"><span class="carimbo'+cls+'">urgência '+r.urgencia+'</span>'+
  '<div class="quem"><b>'+esc(r.autor)+'</b> <span class="meta">'+esc(r.plataforma)+' · '+esc(r.data)+'</span></div>'+
  '<div class="meta">nota '+r.nota_original+'/'+r.escala_max+' → <b>'+r.nota.toFixed(2)+'/5</b>'+(r.respondida?' · respondida ✓':' · sem resposta')+(r.duplicatas?' · '+r.duplicatas+' cópia(s) fundida(s)':'')+'</div>'+
  '<p class="texto">“'+esc(r.texto)+'”</p>'+
  (r.motivos.length?'<div class="motivos">'+esc(r.motivos.join(' · '))+'</div>':'')+'</article>'}).join('');}
async function postar(rota){const r=await fetch(rota,{method:'POST',headers:{'Content-Type':'application/json'},body:$('entrada').value});
 const j=await r.json();if(!r.ok)throw new Error(j.erro||r.status);return j}
fetch('/api/demo').then(r=>r.json()).then(c=>{mostrar(c);
 $('entrada').value=JSON.stringify({referencia:'2026-12-15',reviews:[
  {plataforma:'Google',autor:'Você',nota:2,escala_max:5,data:'2026-12-10',texto:'Demora e descaso.'},
  {plataforma:'Booking',autor:'Hóspede',nota:8,escala_max:10,data:'2026-12-14',texto:'Quarto ótimo.'}]},null,2);});
$('montar').onclick=async()=>{$('erro').textContent='';$('saida').style.display='none';
 try{mostrar(await postar('/api/caixa'))}catch(e){$('erro').textContent='erro: '+e.message}};
for(const [id,rota] of [['csv','/api/exportar?formato=csv'],['md','/api/exportar?formato=md']]){
 $(id).onclick=async()=>{$('erro').textContent='';
  try{const j=await postar(rota);$('saida').textContent=j.conteudo;$('saida').style.display='block';}
  catch(e){$('erro').textContent='erro: '+e.message}};}
</script></body></html>`;
