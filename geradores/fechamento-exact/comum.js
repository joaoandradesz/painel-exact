// Comum aos painéis da Exact (fechamento e indicadores). Dados em const D (dados.json).
const MN=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const MNL=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const f=v=>(v==null||isNaN(v))?'—':Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const f0=v=>(v==null||isNaN(v))?'—':Number(v).toLocaleString('pt-BR',{maximumFractionDigits:0});
const k=v=>{if(v==null||isNaN(v))return'—';const a=Math.abs(v),s=v<0?'−':'';return a>=1e6?s+(a/1e6).toFixed(2).replace('.',',')+' mi':a>=1e3?s+(a/1e3).toFixed(1).replace('.',',')+' mil':s+a.toFixed(0);};
const pc=(a,b)=>b?((a/b)*100):null;
const pf=(v,d=1)=>v==null||!isFinite(v)?'—':(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(d).replace('.',',')+'%';
const pp=v=>v==null||!isFinite(v)?'—':(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' p.p.';
const p1=v=>v==null||!isFinite(v)?'—':v.toFixed(1).replace('.',',')+'%';
const esc=t=>String(t??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const cls=v=>v>0.004?'pos':v<-0.004?'neg':'zer';
const nomeM=m=>MN[+m.slice(5)-1]+'/'+m.slice(2,4);
const ant=m=>{let a=+m.slice(0,4),b=+m.slice(5)-1;if(!b){a--;b=12;}return a+'-'+String(b).padStart(2,'0');};
const tri=m=>m.slice(0,4)+'-T'+(Math.floor((+m.slice(5)-1)/3)+1);
const triMeses=t=>{const a=t.slice(0,4),q=+t.slice(6);return [1,2,3].map(i=>a+'-'+String((q-1)*3+i).padStart(2,'0'));};
const nomeT=t=>t.slice(6)+'T'+t.slice(2,4);
const FECH=D.meses.filter(m=>m<D.aberto);
const TRIS=[...new Set(FECH.map(tri))];
const triF=t=>triMeses(t).filter(m=>FECH.includes(m));       // meses fechados do trimestre
const nomeTP=t=>{const ms=triF(t);return nomeT(t)+(ms.length<3?` (${ms.map(m=>MN[+m.slice(5)-1]).join('–')})`:'');};
// soma por regime
const BASE=r=>r==='caixa'?D.itens:D.comp;
const somaL=(r,ln,ms)=>BASE(r).filter(i=>ms.includes(i.m)&&(ln.startsWith('=')?D.sub[ln].includes(i.ln):i.ln===ln)).reduce((a,i)=>a+i.v,0);
const somaG=(r,g,ms)=>BASE(r).filter(i=>ms.includes(i.m)&&D.grupo[i.cat]===g).reduce((a,i)=>a+i.v,0);
const somaC=(r,cats,ms)=>BASE(r).filter(i=>ms.includes(i.m)&&cats.includes(i.cat)).reduce((a,i)=>a+i.v,0);
const GRUPOS={imp:'Simples (DAS) e IOF',ent:'Prestadores na entrega',com:'Comercial e marketing',pes:'Pessoal',tar:'Tarifas bancárias'};

// ---------- tooltip único, ligado a qualquer elemento com data-tip ----------
const TIP=document.createElement('div');TIP.className='tip';document.body.appendChild(TIP);
document.addEventListener('mouseover',e=>{const t=e.target.closest('[data-tip]');if(!t){TIP.style.opacity=0;return;}TIP.innerHTML=t.getAttribute('data-tip');TIP.style.opacity=1;});
document.addEventListener('mousemove',e=>{const w=TIP.offsetWidth,x=e.clientX+14+w>innerWidth?e.clientX-w-14:e.clientX+14;TIP.style.left=x+'px';TIP.style.top=(e.clientY+14)+'px';});

// ---------- gráficos SVG (uma escala só; rótulo seletivo; hover em cada marca) ----------
function eixo(lo,hi,n=4){const r=hi-lo||1,st=Math.pow(10,Math.floor(Math.log10(r/n))),m=[1,2,2.5,5,10].map(x=>x*st).find(x=>r/x<=n)||st*10;
  const a=Math.floor(lo/m)*m,b=Math.ceil(hi/m)*m,t=[];for(let v=a;v<=b+1e-9;v+=m)t.push(+v.toFixed(6));return t;}
// barras verticais. P=[{x:rotulo,v:valor,tip:html,cor?,hatch?,on?}]
function barras(P,o={}){const W=o.w||640,H=o.h||200,L=46,R=8,T=14,B=26,fmt=o.fmt||k;
  const vs=P.map(p=>p.v).filter(v=>v!=null),tk=eixo(Math.min(0,...vs),Math.max(0,...vs)),lo=tk[0],hi=tk[tk.length-1];
  const Y=v=>T+(hi-v)/(hi-lo||1)*(H-T-B),bw=(W-L-R)/P.length,g=[];
  tk.forEach(t=>g.push(`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" class="${t===0?'z':'gr'}"/><text x="${L-6}" y="${Y(t)+3}" class="ax" text-anchor="end">${o.axfmt?o.axfmt(t):k(t)}</text>`));
  P.forEach((p,i)=>{const x=L+i*bw,w=Math.max(2,bw*.62),cx=x+bw/2;
    if(p.v!=null){const y0=Y(0),y1=Y(p.v),h=Math.max(1,Math.abs(y1-y0)),y=Math.min(y0,y1);
      g.push(`<rect x="${cx-w/2}" y="${y}" width="${w}" height="${h}" rx="3" class="bar ${p.cls||''}" ${p.cor?`style="fill:${p.cor}"`:''}/>`);
      if(p.lab)g.push(`<text x="${cx}" y="${p.v>=0?y-5:y+h+11}" class="vl" text-anchor="middle">${fmt(p.v)}</text>`);}
    g.push(`<rect x="${x}" y="${T}" width="${bw}" height="${H-T-B}" class="hit" data-tip="${esc(p.tip||'')}"/>`);
    if(!o.skip||i%o.skip===0||i===P.length-1)g.push(`<text x="${cx}" y="${H-8}" class="ax" text-anchor="middle">${p.x}</text>`);});
  return `<svg viewBox="0 0 ${W} ${H}" class="ch">${g.join('')}</svg>`;}
// linhas. S=[{nome,cor,pts:[v|null...]}], X=[rótulos], tips=[html por x]
function linhas(S,X,o={}){const W=o.w||640,H=o.h||200,L=46,R=o.r||64,T=14,B=26;
  const vs=S.flatMap(s=>s.pts).filter(v=>v!=null),tk=eixo(Math.min(o.zero===false?Infinity:0,...vs),Math.max(...vs)),lo=tk[0],hi=tk[tk.length-1];
  const Y=v=>T+(hi-v)/(hi-lo||1)*(H-T-B),dx=(W-L-R)/Math.max(1,X.length-1),XX=i=>L+i*dx,g=[];
  tk.forEach(t=>g.push(`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" class="${t===0?'z':'gr'}"/><text x="${L-6}" y="${Y(t)+3}" class="ax" text-anchor="end">${o.axfmt?o.axfmt(t):k(t)}</text>`));
  S.forEach(s=>{let d='';s.pts.forEach((v,i)=>{if(v==null)return;d+=(d&&s.pts[i-1]!=null?'L':'M')+XX(i)+' '+Y(v);});
    g.push(`<path d="${d}" class="ln" style="stroke:${s.cor}"/>`);
    s.pts.forEach((v,i)=>{if(v!=null&&(o.dots||i===s.pts.length-1))g.push(`<circle cx="${XX(i)}" cy="${Y(v)}" r="3.5" class="dt" style="fill:${s.cor}"/>`);});
    const li=s.pts.map((v,i)=>v==null?-1:i).filter(i=>i>=0).pop();
    if(li!=null&&li>=0&&o.rotulo!==false)g.push(`<text x="${XX(li)+8}" y="${Y(s.pts[li])+4}" class="dl">${esc(s.nome)} ${o.fmt?o.fmt(s.pts[li]):k(s.pts[li])}</text>`);});
  X.forEach((x,i)=>{if(!o.skip||i%o.skip===0||i===X.length-1)g.push(`<text x="${XX(i)}" y="${H-8}" class="ax" text-anchor="middle">${x}</text>`);
    g.push(`<rect x="${XX(i)-dx/2}" y="${T}" width="${dx}" height="${H-T-B}" class="hit" data-tip="${esc((o.tips||[])[i]||'')}"/>`);});
  return `<svg viewBox="0 0 ${W} ${H}" class="ch">${g.join('')}</svg>`;}
const leg=S=>`<div class="leg">${S.map(s=>`<span><i style="background:${s.cor}"></i>${esc(s.nome)}</span>`).join('')}</div>`;
