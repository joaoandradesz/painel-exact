// Indicadores de acompanhamento mensal — Exact. Usa comum.js.
const MS=FECH;                                   // meses fechados
const X=MS.map(m=>MN[+m.slice(5)-1]+(m.endsWith('-01')?'/'+m.slice(2,4):''));
const rec=(r,m)=>somaL(r,'rec',[m]);
const g=(r,gr,m)=>-somaG(r,gr,[m]);
// clientes com receita no mês (competência = NFS-e emitida)
const cli=m=>{const c={};D.comp.filter(i=>i.m===m&&i.ln==='rec'&&i.v>0&&i.nome).forEach(i=>c[i.nome]=(c[i.nome]||0)+i.v);return c;};
const nCli=m=>Object.keys(cli(m)).length;
const top5=m=>{const v=Object.values(cli(m)).sort((a,b)=>b-a);return pc(v.slice(0,5).reduce((a,b)=>a+b,0),v.reduce((a,b)=>a+b,0));};
const ULT=FECH[FECH.length-1];
const III=[[180e3,.06,0],[360e3,.112,9360],[720e3,.135,17640],[1.8e6,.16,35640],[3.6e6,.21,125640],[4.8e6,.33,648000]];
const V=[[180e3,.155,0],[360e3,.18,4500],[720e3,.195,9900],[1.8e6,.205,17100],[3.6e6,.23,62100],[4.8e6,.305,540000]];
const efet=(T,r)=>{const x=T.find(t=>r<=t[0])||T[T.length-1];return (r*x[1]-x[2])/r*100;};
const rbt12=m=>{let ms=[],a=m;for(let i=0;i<12;i++){a=ant(a);ms.push(a);}return ms.every(x=>D.meses.includes(x))?somaL('comp','rec',ms):null;};

const DIAS=v=>v==null?'—':v.toFixed(0)+' dias';
// diferença: em p.p. para percentual, em dias para dias de caixa, em % para o resto
const DIF=(I,a,b)=>a==null||b==null?'—':I.fmt===p1?pp(a-b):I.fmt===DIAS?((a-b>0?'+':a-b<0?'−':'')+Math.abs(a-b).toFixed(0)+' dias'):pf(pc(a-b,Math.abs(b)));
const IND=[
 {id:'rec',eb:'Crescimento',nome:'Faturamento',reg:'competência',def:'Notas emitidas no mês (títulos a receber de BPO e consultoria, pela emissão).',
  v:m=>rec('comp',m),fmt:k,tipo:'barra'},
 {id:'rcx',eb:'Crescimento',nome:'Recebido no mês',reg:'caixa',def:'O que de fato entrou na conta como receita de clientes, contra o faturado do mês.',
  v:m=>rec('caixa',m),fmt:k,tipo:'duas',n1:'Recebido',s2:{nome:'Faturado',cor:'var(--or)',f:m=>rec('comp',m)}},
 {id:'cli',eb:'Carteira',nome:'Clientes faturados',reg:'competência',def:'Clientes diferentes com nota emitida no mês.',
  v:nCli,fmt:v=>f0(v),tipo:'barra'},
 {id:'tkt',eb:'Carteira',nome:'Ticket médio',reg:'competência',def:'Faturamento do mês dividido pelos clientes faturados.',
  v:m=>nCli(m)?rec('comp',m)/nCli(m):null,fmt:k,tipo:'linha'},
 {id:'nov',eb:'Carteira',nome:'Clientes novos × perdidos',reg:'competência',def:'Novo: primeira nota do cliente em todo o histórico do Omie (desde 2020). Perdido: mês da última nota do cliente; os últimos dois meses ainda podem voltar a faturar.',
  v:m=>D.novos[m]||0,fmt:v=>f0(v),tipo:'duas',n1:'Novos',s2:{nome:'Perdidos',cor:'var(--vm)',f:m=>D.perdidos[m]||0},s2fmt:v=>f0(v)},
 {id:'con',eb:'Carteira',nome:'Concentração · 5 maiores',reg:'competência',def:'Parte do faturamento do mês que vem dos 5 maiores clientes.',
  v:top5,fmt:p1,tipo:'linha'},
 {id:'ina',eb:'Cobrança',nome:'Inadimplência',reg:'títulos',def:'Dos títulos a receber que venceram no mês, quanto continua em aberto hoje.',
  v:m=>{const x=D.inad[m];return x&&x[0]?pc(x[1],x[0]):null;},fmt:p1,tipo:'barra'},
 {id:'mc',eb:'Rentabilidade',nome:'Margem de contribuição',reg:'competência',def:'Receita menos Simples, prestadores na entrega e comercial, sobre a receita.',
  v:m=>pc(somaL('comp','=mc',[m]),rec('comp',m)),fmt:p1,tipo:'linha'},
 {id:'eq',eb:'Rentabilidade',nome:'Custo da equipe · % da receita',reg:'competência',def:'Pessoal (salários, encargos, benefícios, cursos) + prestadores na entrega, sobre a receita.',
  v:m=>pc(g('comp','pes',m)+g('comp','ent',m),rec('comp',m)),fmt:p1,tipo:'linha'},
 {id:'ebm',eb:'Rentabilidade',nome:'Margem EBITDA',reg:'competência',def:'EBITDA sobre a receita.',
  v:m=>pc(somaL('comp','=eb',[m]),rec('comp',m)),fmt:p1,tipo:'linha'},
 {id:'das',eb:'Tributos',nome:'Alíquota efetiva do Simples',reg:'competência',def:'DAS da competência sobre a receita. Referências: alíquota da tabela nos Anexos III e V para a receita dos 12 meses anteriores.',
  v:m=>pc(-somaC('comp',['2.06.99'],[m]),rec('comp',m)),fmt:p1,tipo:'linha',
  ref:[{nome:'Anexo III',cor:'#8A93A6',f:m=>{const r=rbt12(m);return r?efet(III,r):null;}},{nome:'Anexo V',cor:'#C9CCD3',f:m=>{const r=rbt12(m);return r?efet(V,r):null;}}]},
 {id:'ret',eb:'Sócio',nome:'EBITDA × retirada dos sócios',reg:'caixa',def:'Quanto a operação gerou de caixa no mês contra quanto saiu como adiantamento aos sócios.',
  v:m=>somaL('caixa','=eb',[m]),fmt:k,tipo:'duas',n1:'EBITDA',s2:{nome:'Retirada',cor:'var(--or)',f:m=>-somaL('caixa','dis',[m])}},
 {id:'dc',eb:'Liquidez',nome:'Dias de caixa',reg:'caixa',def:'Saldo BTG + Bradesco no fim do mês dividido pela saída média por dia do mês. Negativo: usando o limite do Bradesco.',
  v:m=>{const s=D.saldo[m];if(!s)return null;const sa=-D.itens.filter(i=>i.m===m&&i.v<0).reduce((a,i)=>a+i.v,0);return sa?s.omie/(sa/30):null;},fmt:DIAS,tipo:'barra'},
];

function card(I){
  const ms=MS.filter(m=>!I.ini||m>=I.ini),xs=ms.map(m=>X[MS.indexOf(m)]),vs=ms.map(I.v);
  const li=vs.map((x,i)=>x==null?-1:i).filter(i=>i>=0).pop()??vs.length-1,ult=ms[li],v=vs[li],pv=vs[li-1],t3=vs.slice(-3).filter(x=>x!=null),m3=t3.length?t3.reduce((a,b)=>a+b,0)/t3.length:null;
  const t12=vs.slice(-12).filter(x=>x!=null),m12=t12.length?t12.reduce((a,b)=>a+b,0)/t12.length:null;
  const tips=ms.map((m,i)=>`<b>${nomeM(m)}</b><br>${esc(I.nome)}: ${I.fmt(vs[i])}${I.s2?`<br>${I.s2.nome}: ${(I.s2fmt||k)(I.s2.f(m))}`:''}${I.ref?I.ref.map(r=>`<br>${r.nome}: ${p1(r.f(m))}`).join(''):''}${''}`);
  let ch,lg='';
  if(I.tipo==='barra')ch=barras(ms.map((m,i)=>({x:xs[i],v:vs[i],tip:tips[i],cls:m===ult?'hl':''})),{h:170,skip:ms.length>14?3:1,axfmt:I.fmt===p1?(t=>t+'%'):undefined});
  else{const S=[{nome:I.n1||I.nome.split(' ')[0],cor:'var(--nv)',pts:vs}];
    if(I.s2)S.push({nome:I.s2.nome,cor:I.s2.cor,pts:ms.map(I.s2.f)});
    if(I.ref)I.ref.forEach(r=>S.push({nome:r.nome,cor:r.cor,pts:ms.map(r.f)}));
    if(S.length>1)lg=leg(S);
    ch=linhas(S,xs,{h:170,skip:ms.length>14?3:1,fmt:I.fmt,axfmt:I.fmt===p1?(t=>t+'%'):undefined,tips,r:72});}
  const dl=(a,b)=>a==null||b==null?'':DIF(I,a,b);
  return `<div class="ic" id="${I.id}"><div class="top"><div class="nm"><div class="eb">${I.eb} · ${I.reg}</div><h2>${I.nome}</h2><p>${I.def}</p></div>
    <div class="vv"><div class="v ${typeof v==='number'&&v<0?'neg':''}">${I.fmt(v)}</div><div class="q">${nomeM(ult)}</div></div></div>
    ${lg}${ch}
    <div class="rd"><div><b>${dl(v,pv)||'—'}</b>vs mês anterior</div><div><b>${I.fmt(m3)}</b>média 3 meses</div><div><b>${I.fmt(m12)}</b>média 12 meses</div></div></div>`;}
function render(){
  const ult=MS[MS.length-1];
  document.getElementById('sub').textContent=`Meses fechados até ${nomeM(ult)} · Omie de ${D.foto}`;
  const ya=m=>String(+m.slice(0,4)-1)+m.slice(4),pv=ant(ult),aa=ya(ult);
  const dv=DIF;
  const tab=`<section class="sec" id="var"><div class="eb">Variação</div><h2>${nomeM(ult)} contra o mês anterior e o mesmo mês do ano passado</h2><p class="sub">Clique no nome para ir ao gráfico.</p>
   <div class="tw"><table class="tb"><thead><tr><th class="l">Indicador</th><th class="n">${nomeM(aa)}</th><th class="n">${nomeM(pv)}</th><th class="n">${nomeM(ult)}</th><th class="n">vs ${nomeM(pv)}</th><th class="n">vs ${nomeM(aa)}</th></tr></thead><tbody>
   ${IND.map(I=>{const v=I.v(ult),p=I.v(pv),y=D.meses.includes(aa)?I.v(aa):null;return `<tr><td class="l"><a href="#${I.id}">${esc(I.nome)}</a> <span class="av">${I.reg}</span></td><td class="n">${I.fmt(y)}</td><td class="n">${I.fmt(p)}</td><td class="n"><b>${I.fmt(v)}</b></td><td class="n">${dv(I,v,p)}</td><td class="n">${dv(I,v,y)}</td></tr>`;}).join('')}
   </tbody></table></div></section>`;
  document.getElementById('app').innerHTML=tab+`<div class="ind">${IND.map(card).join('')}</div>
   <section class="sec" style="margin-top:22px"><div class="eb">Como ler</div><h2>De onde vem cada número</h2><div class="txt">
   <p>Os indicadores usam a mesma base do fechamento. <b>Competência</b>: notas e títulos pelo mês do fato; lançamentos sem título pelo mês do lançamento (regras na seção “Como ler” do fechamento). <b>Caixa</b>: data em que o dinheiro passou na conta. Cada cartão mostra o último mês fechado, a variação contra o mês anterior e as médias de 3 e 12 meses.</p>
   <p><b>Clientes</b> contam pelo nome do cadastro no Omie. <b>Inadimplência</b> é a posição de hoje: um mês antigo só cai quando o título é baixado.</p>
   <p><b>Alíquota do Simples</b>: as referências calculam a tabela de cada anexo com a receita dos 12 meses anteriores (RBT12) desta base. Gerado em ${D.gerado}.</p></div></section>`;}
render();
