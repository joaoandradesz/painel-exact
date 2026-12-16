// Painel de fechamento mensal — Exact. Usa comum.js.
const LN0=Object.fromEntries(D.linhas);
let MODO='caixa';                                        // 'caixa' | 'comp'
const LN=new Proxy(LN0,{get:(o,ln)=>ln==='=gc'&&MODO==='comp'?'= Resultado do período':o[ln]});
const ANOS=[...new Set(D.meses.map(m=>m.slice(0,4)))];
let ANO=ANOS[ANOS.length-1], SEL=FECH[FECH.length-1];   // SEL: 'aaaa-mm' | 'aaaa-Tn' | null (ano)
const fechados=a=>FECH.filter(m=>m.startsWith(a));
const per=s=>{s=s===undefined?SEL:s;return !s?fechados(ANO):s.includes('-T')?triF(s):[s];};
const rotP=s=>{s=s===undefined?SEL:s;return !s?'ano de '+ANO:s.includes('-T')?nomeTP(s):nomeM(s);};
const prevS=()=>!SEL?String(+ANO-1):SEL.includes('-T')?(()=>{let a=+SEL.slice(0,4),q=+SEL.slice(6)-1;if(!q){a--;q=4;}return a+'-T'+q;})():ant(SEL);
const anoAtras=()=>!SEL?null:String(+SEL.slice(0,4)-1)+SEL.slice(4);
const perOf=s=>!s?[]:/^\d{4}$/.test(s)?fechados(s):per(s);
const its=(ln,ms)=>BASE(MODO).filter(i=>ms.includes(i.m)&&(ln.startsWith('=')?D.sub[ln].includes(i.ln):i.ln===ln));
const S=(ln,ms)=>somaL(MODO,ln,ms);
const SC=(cat,ms)=>BASE(MODO).filter(i=>ms.includes(i.m)&&i.cat===cat).reduce((a,i)=>a+i.v,0);
const REG=()=>MODO==='caixa'?'caixa':'competência';

function head(){
  const ms=Array.from({length:12},(_,i)=>ANO+'-'+String(i+1).padStart(2,'0'));
  const bm=m=>{const ok=D.meses.includes(m),ab=m>=D.aberto;return `<button class="${SEL===m?'on':''} ${ab?'ab':''}" ${ok&&!ab?`onclick="go('${m}')"`:'disabled'} title="${ab?'mês em andamento':''}">${MN[+m.slice(5)-1]}${D.ajustes[m]&&MODO==='caixa'?'<i></i>':''}</button>`;};
  const bt=q=>{const t=ANO+'-T'+q,ok=triF(t).length;return `<button class="${SEL===t?'on':''}" ${ok?`onclick="go('${t}')"`:'disabled'}>${q}T${triF(t).length&&triF(t).length<3?'<sup>*</sup>':''}</button>`;};
  document.getElementById('per').innerHTML=
   `<div class="seg">${ANOS.map(a=>`<button class="${a===ANO?'on':''}" onclick="ano('${a}')">${a}</button>`).join('')}</div>
    <div class="seg"><button class="${!SEL?'on':''}" onclick="go(null)">Ano</button>${[1,2,3,4].map(bt).join('')}</div>
    <div class="seg ms">${ms.map(bm).join('')}</div>
    <div class="seg rg"><button class="${MODO==='caixa'?'on':''}" onclick="modo('caixa')">Caixa</button><button class="${MODO==='comp'?'on':''}" onclick="modo('comp')">Competência</button></div>`;
  document.getElementById('sub').textContent=`${rotP()[0].toUpperCase()+rotP().slice(1)} · regime de ${REG()} · Omie de ${D.foto}`;}
function ano(a){ANO=a;SEL=fechados(a).slice(-1)[0]||null;render();}
function go(s){SEL=s;render(true);}
function modo(x){MODO=x;render(true);}

// variação pela média mensal (trimestre parcial compara com trimestre cheio)
function delta(ln,inv){const P=per(),a=perOf(prevS()),y=perOf(anoAtras()),v=S(ln,P)/P.length;
  const ch=(ms,rot)=>{if(!ms.length)return'';const b=S(ln,ms)/ms.length,d=pc(v-b,Math.abs(b));if(d==null)return'';
    return `<span class="chip ${cls((v-b)*(inv?-1:1))}">${d>0?'▲':d<0?'▼':'▬'} ${pf(d).replace(/^[+−]/,'')}</span> ${rot}`;};
  const p=prevS(),y0=anoAtras(),r=[ch(a,'vs '+(!SEL?p:p.includes('-T')?nomeT(p):nomeM(p))),y0?ch(y,'vs '+(y0.includes('-T')?nomeT(y0):nomeM(y0))):''].filter(Boolean);
  return r.join('<br>');}
function kpis(){
  const P=per(),n=P.length,rb=S('rec',P),mc=S('=mc',P),eb=S('=eb',P),gc=S('=gc',P),di=S('dis',P);
  const med=v=>n>1?`<div class="md">${k(v/n)} por mês</div>`:'';
  const card=(e,v,sub,ln,neg)=>`<div class="kpi" ${ln?`onclick="abrir('${ln}',null)"`:''}><div class="e">${e}</div><div class="v ${neg&&v<0?'neg':''}">${typeof v==='number'?k(v):v}</div>${typeof v==='number'?med(v):''}<div class="s">${sub}</div></div>`;
  const sal=D.saldo[P[P.length-1]];
  return `<div class="kpis">
   ${card('Receita bruta',rb,delta('rec'),'rec')}
   ${card('Margem de contribuição',mc,`<b>${p1(pc(mc,rb))}</b> da receita<br>${delta('=mc')}`,'=mc',1)}
   ${card('EBITDA',eb,`<b class="${cls(eb)}">${p1(pc(eb,rb))}</b> da receita<br>${delta('=eb')}`,'=eb',1)}
   ${card('Retirada dos sócios',di,eb>0?`<b>${p1(pc(-di,eb))}</b> do EBITDA`:'EBITDA negativo no período','dis',0)}
   ${card(MODO==='caixa'?'Geração de caixa':'Resultado do período',gc,'depois de investimento, empréstimo e distribuição','=gc',1)}
   ${card('Saldo BTG + Bradesco',sal?f(sal.omie):'—',sal?`fim de ${nomeM(P[P.length-1])} · BTG ${f0(sal.BTG)} · Bradesco ${f0(sal.Bradesco)}`:'—',null)}
  </div>`;}

const CURTO={rec:'Receita',ded:'Simples',ent:'Prestadores',com:'Comercial','=mc':'Margem',pes:'Pessoal',adm:'Administrativo',
  '=eb':'EBITDA',fin:'Financeiro','=ro':'Operacional',inv:'Investimento',emp:'Empréstimo',dis:'Retirada',nop:'Não operac.','=gc':'Final'};
const sec=(id,eb,tit,sub,html)=>`<section class="sec" id="${id}"><div class="eb">${eb}</div><h2>${tit}</h2>${sub?`<p class="sub">${sub}</p>`:''}${html}</section>`;
function cascata(){
  const P=per(),rb=S('rec',P)||1,st=[['rec',1],['ded',0],['ent',0],['com',0],['=mc',2],['pes',0],['adm',0],['=eb',2],['fin',0],['inv',0],['emp',0],['dis',0],['nop',0],['=gc',2]];
  let acc=0;const W=1100,H=270,L=10,B=44,T=24,bw=(W-L*2)/st.length,vals=[];
  st.forEach(([ln,t])=>{const v=S(ln,P);if(t){vals.push([0,v]);acc=v;}else{vals.push([acc,acc+v]);acc+=v;}});
  const all=vals.flat().concat(0),lo=Math.min(...all),hi=Math.max(...all),Y=v=>T+(hi-v)/((hi-lo)||1)*(H-B-T);
  let g=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" class="z"/>`;
  st.forEach(([ln,t],i)=>{const [a,b]=vals[i],x=L+i*bw+bw*.18,w=bw*.64,y=Math.min(Y(a),Y(b)),h=Math.max(2,Math.abs(Y(a)-Y(b))),v=t?b:b-a;
    const c=t===1?'var(--nv)':t===2?(b>=0?'var(--or)':'var(--vm)'):(v>=0?'var(--vd)':'var(--vml)');
    if(i)g+=`<line x1="${x-bw*.36}" x2="${x}" y1="${Y(t?0:a)}" y2="${Y(t?0:a)}" class="cn"/>`;
    g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" style="fill:${c}"/>
     <text x="${x+w/2}" y="${y-7}" class="vl" text-anchor="middle">${k(v)}</text>
     <text x="${x+w/2}" y="${H-B+17}" class="ax" text-anchor="middle">${CURTO[ln]}</text>
     <text x="${x+w/2}" y="${H-B+30}" class="ax mu" text-anchor="middle">${p1(pc(v,rb))}</text>
     <rect x="${L+i*bw}" y="0" width="${bw}" height="${H}" class="hit" style="cursor:pointer" onclick="abrir('${ln}',null)" data-tip="<b>${esc(LN[ln])}</b><br>${f(v)} · ${p1(pc(v,rb))} da receita"/>`;});
  return sec('geral','Visão geral',`Da receita ao ${MODO==='caixa'?'caixa':'resultado'} · ${rotP()}`,'Cada barra soma ou subtrai do total anterior. Percentual sobre a receita bruta; clique para ver os lançamentos.',
   `<svg viewBox="0 0 ${W} ${H}" class="ch">${g}</svg>`);}

// ---------- trimestres ----------
function trimestres(){
  const T=TRIS,rb=t=>S('rec',triF(t)),nm=t=>triF(t).length;
  const lin=(rot,fn,fmt,dica)=>`<tr><td class="l">${rot}${dica?`<div class="av">${dica}</div>`:''}</td>${T.map(t=>`<td class="n">${fmt(fn(t))}</td>`).join('')}</tr>`;
  const pR=fn=>t=>pc(fn(t),rb(t)),g=gr=>t=>-somaG(MODO,gr,triF(t));
  const X=T.map(nomeT),tips=T.map(t=>`<b>${nomeTP(t)}</b><br>Receita/mês ${f0(rb(t)/nm(t))}<br>Margem ${p1(pc(S('=mc',triF(t)),rb(t)))} · EBITDA ${p1(pc(S('=eb',triF(t)),rb(t)))}`);
  const C1=barras(T.map((t,i)=>({x:X[i],v:rb(t)/nm(t),lab:1,tip:tips[i],cls:SEL&&SEL.includes('-T')&&SEL===t?'hl':''})),{h:220});
  const SS=[{nome:'Margem',cor:'var(--nv)',pts:T.map(t=>pc(S('=mc',triF(t)),rb(t)))},{nome:'EBITDA',cor:'var(--or)',pts:T.map(t=>pc(S('=eb',triF(t)),rb(t)))}];
  const C2=linhas(SS,X,{h:220,dots:1,fmt:p1,axfmt:v=>v+'%',tips});
  return sec('tri','Trimestres',`Trimestre a trimestre · ${REG()}`,`Receita em média por mês, para o trimestre em andamento (${nomeTP(T[T.length-1])}) comparar com os cheios. Percentuais sobre a receita bruta do trimestre.`,
   `<div class="g2"><div class="cbox"><h3>Receita bruta · média por mês</h3>${C1}</div><div class="cbox"><h3>Margem de contribuição e EBITDA · % da receita</h3>${leg(SS)}${C2}</div></div>
   <div class="tw"><table class="tb"><thead><tr><th class="l"></th>${T.map(t=>`<th class="n">${nomeTP(t)}</th>`).join('')}</tr></thead><tbody>
   ${lin('Receita bruta por mês',t=>rb(t)/nm(t),f0)}
   ${lin('Clientes novos por mês',t=>triF(t).reduce((a,m)=>a+(D.novos[m]||0),0)/nm(t),v=>v.toFixed(1).replace('.',','),'primeira receita com o nome do cliente')}
   ${lin('Simples (DAS) e IOF',pR(g('imp')),p1)}
   ${lin('Prestadores na entrega',pR(g('ent')),p1)}
   ${lin('Comercial e marketing',pR(g('com')),p1)}
   <tr class="st"><td class="l">Margem de contribuição</td>${T.map(t=>`<td class="n">${p1(pc(S('=mc',triF(t)),rb(t)))}</td>`).join('')}</tr>
   ${lin('Despesas fixas por mês',t=>-(S('pes',triF(t))+S('adm',triF(t)))/nm(t),f0,'pessoal + administrativo')}
   ${lin('Pessoal',pR(t=>-S('pes',triF(t))),p1,'salários, encargos, benefícios e cursos')}
   <tr class="st"><td class="l">EBITDA</td>${T.map(t=>`<td class="n ${cls(S('=eb',triF(t)))}">${p1(pc(S('=eb',triF(t)),rb(t)))}</td>`).join('')}</tr>
   ${lin('Retirada dos sócios por mês',t=>-S('dis',triF(t))/nm(t),f0)}
   ${lin(MODO==='caixa'?'Geração de caixa por mês':'Resultado do período por mês',t=>S('=gc',triF(t))/nm(t),f0)}
   </tbody></table></div>`);}

// ---------- por que a margem mudou ----------
let MA=null,MB=null;
function margem(){
  const T=TRIS;MA=MA&&T.includes(MA)?MA:T[Math.max(0,T.length-5)];MB=MB&&T.includes(MB)?MB:T[T.length-1];
  const A=triF(MA),B=triF(MB),rA=S('rec',A),rB=S('rec',B),mA=pc(S('=mc',A),rA),mB=pc(S('=mc',B),rB);
  const gs=['imp','ent','com'];
  const ded=gr=>pc(somaG(MODO,gr,B),rB)-pc(somaG(MODO,gr,A),rA);   // negativo = tirou margem
  const outros=(mB-mA)-gs.reduce((a,gr)=>a+ded(gr),0);
  const L=gs.map(gr=>[GRUPOS[gr],ded(gr),gr]).concat([['Outros',outros,'o']]).sort((a,b)=>a[1]-b[1]);
  const mx=Math.max(...L.map(x=>Math.abs(x[1])),1),piores=L.filter(x=>x[1]<-0.5).slice(0,3);
  const opt=s=>T.map(t=>`<option value="${t}" ${t===s?'selected':''}>${nomeTP(t)}</option>`).join('');
  const linha=([rot,v,gr])=>`<div class="br2" data-tip="<b>${esc(rot)}</b><br>${nomeTP(MA)}: ${gr==='o'?'—':p1(-pc(somaG(MODO,gr,A),rA))} da receita<br>${nomeTP(MB)}: ${gr==='o'?'—':p1(-pc(somaG(MODO,gr,B),rB))} da receita">
     <div class="bl">${esc(rot)}</div><div class="bz"><span class="mid"></span><i class="${v<0?'neg':'pos'}" style="${v<0?'right:50%':'left:50%'};width:${Math.abs(v)/mx*50}%"></i></div><div class="bv ${cls(v)}">${pp(v)}</div></div>`;
  const txt=`A margem ${mB<mA?'caiu':'foi'} de <b>${p1(mA)}</b> para <b>${p1(mB)}</b> da receita (${pp(mB-mA)}).${mB<mA&&piores.length?' O que mais pesou: '+piores.map(x=>`${x[0].toLowerCase()} (${pp(x[1])})`).join(', ')+'.':''}`;
  return sec('margem','Margem de contribuição','Por que a margem mudou',
   `Variação de cada grupo de custo em pontos percentuais da receita, de <select onchange="MA=this.value;render(true)">${opt(MA)}</select> para <select onchange="MB=this.value;render(true)">${opt(MB)}</select> · ${REG()}. Vermelho tirou margem; verde devolveu.`,
   `<p class="lead">${txt}</p><div class="pont">${L.map(linha).join('')}</div>
    <div class="nota">Grupos montados com as categorias da própria Exact. O imposto sobe com a faixa do Simples: a alíquota efetiva cresce junto com a receita dos últimos 12 meses.</div>`);}

function mesames(){
  const ms=D.meses.filter(m=>m.startsWith(ANO)),F=fechados(ANO);
  const row=(rot,fn,fmt,arrow,tot)=>`<tr><td class="l">${rot}</td>${ms.map((m,i)=>{const v=fn([m]),p=i?fn([ms[i-1]]):null;
     return `<td class="n ${m>=D.aberto?'ab':''}">${fmt(v,[m])}${arrow&&p!=null&&m<D.aberto?`<div class="ar ${cls(v-p)}">${v-p>0?'▲':v-p<0?'▼':'▬'} ${pf(pc(v-p,Math.abs(p))).replace(/^[+−]/,'')}</div>`:''}</td>`;}).join('')}<td class="n t">${tot?tot(F):fmt(fn(F),F)}</td></tr>`;
  const vv=ln=>ms_=>S(ln,ms_),mo=v=>f0(v),pr=ln=>(v,m)=>`${f0(v)}<div class="av">${p1(pc(S(ln,m),S('rec',m)))}</div>`;
  const fixos=m=>S('pes',m)+S('adm',m);
  return sec('tend','Mês a mês',`${ANO} mês a mês · ${REG()}`,'Setas: variação contra o mês anterior. Total: só os meses fechados.',
   `<div class="tw"><table class="tb mm"><thead><tr><th></th>${ms.map(m=>`<th class="n ${m>=D.aberto?'ab':''}">${MN[+m.slice(5)-1]}${m>=D.aberto?'<br><small>em andamento</small>':''}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>
   ${row('Receita bruta',vv('rec'),mo,true)}
   ${row('Margem de contribuição',vv('=mc'),pr('=mc'))}
   ${row('Despesas fixas (pessoal + administrativo)',fixos,(v,m)=>`${f0(v)}<div class="av">${p1(pc(fixos(m),S('rec',m)))}</div>`)}
   ${row('<b>EBITDA</b>',vv('=eb'),pr('=eb'),true)}
   ${row('Retirada dos sócios',vv('dis'),mo)}
   ${row(`<b>${MODO==='caixa'?'Geração de caixa':'Resultado do período'}</b>`,vv('=gc'),pr('=gc'))}
   ${row('Saldo BTG + Bradesco (fim do mês)',m=>D.saldo[m[0]]?D.saldo[m[0]].omie:null,v=>v==null?'—':f0(v),false,()=>'—')}
   </tbody></table></div>`);}

const ABERTO=new Set();function tog(ln){ABERTO.has(ln)?ABERTO.delete(ln):ABERTO.add(ln);render(true);}
function dre(){
  const ms=D.meses.filter(m=>m.startsWith(ANO)),F=fechados(ANO),rbF=S('rec',F);
  const cell=(v,ln,cat,m)=>`<td class="n ${m&&m>=D.aberto?'ab':''} ${cls(v)}" onclick="abrir('${ln}','${m||'Y'}'${cat?`,'${cat}'`:''})">${Math.abs(v)<0.005?'–':f0(v)}</td>`;
  let h='';
  D.linhas.forEach(([ln])=>{const sub=ln.startsWith('=');
    const cats=sub?[]:[...new Set(BASE(MODO).filter(i=>i.ln===ln&&i.m.startsWith(ANO)).map(i=>i.cat))].sort((a,b)=>SC(a,F)-SC(b,F)*(ln==='rec'?-1:1));
    if(ln==='inv')h+=`<tr class="sep"><td colspan="${ms.length+3}">Abaixo do resultado operacional</td></tr>`;
    h+=`<tr class="${sub?'st':'ln'}">${sub?`<td class="l">${LN[ln]}</td>`:`<td class="l" onclick="tog('${ln}')"><span class="tg">${ABERTO.has(ln)?'▾':'▸'}</span>${LN[ln]}</td>`}
      ${ms.map(m=>cell(S(ln,[m]),ln,null,m)).join('')}${cell(S(ln,F),ln,null,null)}<td class="n av">${p1(pc(S(ln,F),rbF))}</td></tr>`;
    if(ABERTO.has(ln))cats.forEach(c=>{h+=`<tr class="ct"><td class="l">${esc(D.cat[c])}${c.startsWith('AJ.')?' <span class="aj">ajuste</span>':''}</td>
      ${ms.map(m=>cell(SC(c,[m]),ln,c,m)).join('')}${cell(SC(c,F),ln,c,null)}<td class="n av">${p1(pc(SC(c,F),rbF))}</td></tr>`;});});
  return sec('dre','DRE gerencial',`DRE ${MODO==='caixa'?'pelo caixa':'por competência'} · ${ANO}`,'Clique na seta para abrir as categorias e em qualquer número para ver os lançamentos. Total e AV% só com os meses fechados.',
   `<div class="tw"><table class="tb dre"><thead><tr><th class="l">Linha</th>${ms.map(m=>`<th class="n ${m>=D.aberto?'ab':''}">${MN[+m.slice(5)-1]}</th>`).join('')}<th class="n">Total</th><th class="n">AV%</th></tr></thead><tbody>${h}</tbody></table></div>`);}

function hbar(L,tot,cor){const mx=Math.max(...L.map(x=>Math.abs(x[1])),1);
  return L.map(([r,v,on])=>`<div class="br" ${on||''} data-tip="<b>${esc(r)}</b><br>${f(Math.abs(v))}${tot?' · '+p1(pc(Math.abs(v),Math.abs(tot))):''}"><div class="bl">${esc(r)}</div><div class="bt"><i style="width:${Math.abs(v)/mx*100}%;background:${cor}"></i></div><div class="bv">${k(Math.abs(v))}<small>${tot?p1(pc(Math.abs(v),Math.abs(tot))):''}</small></div></div>`).join('');}
function receita(){
  const P=per(),rb=S('rec',P);
  const cats=[...new Set(its('rec',P).map(i=>i.cat))].map(c=>[D.cat[c]+(c.startsWith('AJ.')?' (ajuste)':''),SC(c,P),`onclick="abrir('rec',null,'${c}')"`]).sort((a,b)=>b[1]-a[1]);
  const cl={};its('rec',P).forEach(i=>{const n=i.cat==='AJ.REP'?'(repasse de plataforma, sem cliente)':(i.nome||'(sem cliente)');cl[n]=(cl[n]||0)+i.v;});
  const top=Object.entries(cl).sort((a,b)=>b[1]-a[1]).slice(0,10);
  return sec('receita','Receita',`De onde veio a receita · ${rotP()}`,`Receita bruta de ${f(rb)} por produto e pelos maiores clientes.`,
   `<div class="g2"><div><h3>Por produto</h3>${hbar(cats,rb,'var(--nv)')}</div><div><h3>Maiores clientes</h3>${hbar(top.map(([n,v])=>[n,v]),rb,'var(--or)')}</div></div>`);}
function saidas(){
  const P=per(),out=['ded','ent','com','pes','adm','fin','inv','emp','dis','nop'].map(l=>[LN[l].replace(/^\(.\)\s*/,''),Math.min(0,its(l,P).filter(i=>i.v<0).reduce((a,i)=>a+i.v,0)),`onclick="abrir('${l}',null)"`]).filter(x=>x[1]<-0.5);
  const T=out.reduce((a,x)=>a+x[1],0),cc={};BASE(MODO).filter(i=>P.includes(i.m)&&i.v<0).forEach(i=>cc[i.cat]=(cc[i.cat]||0)+i.v);
  const top=Object.entries(cc).sort((a,b)=>a[1]-b[1]).slice(0,12).map(([c,v])=>[D.cat[c]+(c.startsWith('AJ.')?' (ajuste)':''),v,`onclick="abrir('${BASE(MODO).find(i=>i.cat===c).ln}',null,'${c}')"`]);
  return sec('saidas','Saídas',`Para onde foi o dinheiro · ${rotP()}`,`Saídas de ${f(-T)}, por grupo e pelas 12 maiores categorias.`,
   `<div class="g2"><div><h3>Por grupo</h3>${hbar(out.sort((a,b)=>a[1]-b[1]),T,'var(--vm)')}</div><div><h3>Maiores categorias</h3>${hbar(top,T,'#B45309')}</div></div>`);}
function abertos(){
  const tb=(x,lado)=>`<table class="tb"><thead><tr><th class="l">Faixa (dias de atraso)</th><th class="n">Títulos</th><th class="n">Valor</th></tr></thead><tbody>
     ${Object.entries(x.aging).map(([q,[n,v]])=>`<tr><td class="l">${q}</td><td class="n">${n}</td><td class="n ${q!=='a vencer'?'neg':''}">${f(v)}</td></tr>`).join('')}
     <tr class="st"><td class="l">Total em aberto</td><td class="n">${x.n}</td><td class="n">${f(Object.values(x.aging).reduce((a,b)=>a+b[1],0))}</td></tr></tbody></table>
     <table class="tb" style="margin-top:14px"><thead><tr><th class="l">${lado==='r'?'Cliente':'Fornecedor'} (maior vencido)</th><th class="n">Vencido</th><th class="n">Em aberto</th></tr></thead><tbody>
     ${x.top.filter(t=>t.vencido>0).slice(0,8).map(t=>`<tr><td class="l">${esc(t.nome)}</td><td class="n neg">${f(t.vencido)}</td><td class="n">${f(t.aberto)}</td></tr>`).join('')}</tbody></table>`;
  return sec('abertos','A receber e a pagar',`Posição de ${D.foto}`,'Títulos em aberto no Omie, pela data de previsão. Fotografia do dia: não muda com o período escolhido.',
   `<div class="g2"><div><h3>A receber</h3>${tb(D.receber,'r')}</div><div><h3>A pagar</h3>${tb(D.pagar,'p')}</div></div>
   <div class="nota">O a pagar inclui a provisão PROV-* cadastrada até nov/27.</div>`);}
function comoler(){
  const P=per(),q=D.itens.filter(i=>P.includes(i.m)),c=q.filter(i=>i.conc).length;
  const mt={};D.comp.filter(i=>P.includes(i.m)).forEach(i=>mt[i.met]=(mt[i.met]||0)+1);
  return sec('ler','Como ler','Regras do painel','',`<div class="txt">
   <p><b>Regime de caixa.</b> Cada lançamento conta no mês em que o dinheiro passou na conta (data do lançamento no Omie, de 01/01/2025 até ${D.foto}). As linhas seguem a árvore de categorias da própria Exact, sem reclassificação: receita = 1.01 (BPO e consultoria); Simples e IOF = 2.06; prestadores na entrega = 2.01; comercial e marketing = 2.02; pessoal = 2.03; administrativas = 2.04 e 2.08.02 (demais despesas); resultado financeiro = 1.02, 2.05.01 e 2.05.04; empréstimos e mútuo = 2.05.03, 1.04.98 e 2.08.95; investimentos = 2.07; retirada dos sócios = 2.08.96, 2.08.97 e 2.08.99 (adiantamento ao João); o restante de 1.03, 1.04 e 2.08 é não operacional. Transferência entre contas da Exact e o ajuste de saldo de conta encerrada (2.08.93) não são receita nem despesa.</p>
   <p><b>Regime de competência.</b> Títulos a pagar e a receber (sem cancelados) no mês do fato, mais lançamentos de conta sem título no mês do lançamento. Ordem: <b>(1)</b> observação que declara a competência e aponta até 3 meses antes do vencimento; <b>(2)</b> parcela de empréstimo no mês do vencimento; DAS, INSS e FGTS no mês anterior ao vencimento; <b>(3)</b> emissão — a receita é a NFS-e, no mês em que foi emitida; <b>(4)</b> provisão PROV-* criada por API (emissão = dia da carga): folha, aluguel e prestador pagos até o dia 10 no mês anterior, o resto no mês do vencimento. No período: ${Object.entries(mt).sort((a,b)=>b[1]-a[1]).map(([a,b])=>b+' por '+a).join(' · ')}.</p>
   <p><b>Saldo BTG + Bradesco.</b> Ancorado no saldo do Omie de ${D.foto} (BTG 6.250,00 e Bradesco −5.793,75) e recuado mês a mês pelos lançamentos de cada conta. Não inclui Fundo Fixo, Inter, InfinitePay e aplicação. O Bradesco tem limite de 9 mil.</p>
   <p><b>Trimestre em andamento</b> usa só os meses fechados e compara pela média mensal. <b>Base do período:</b> ${q.length} lançamentos, ${q.length?Math.round(c/q.length*100):0}% conciliados com o banco. Gerado em ${D.gerado}.</p></div>`);}

function abrir(ln,m,cat){
  const ms=m==='Y'?fechados(ANO):m?[m]:per();let L=its(ln,ms);if(cat)L=L.filter(i=>i.cat===cat);
  L=L.slice().sort((a,b)=>(MODO==='comp'?a.m.localeCompare(b.m):0)||a.d.split('/').reverse().join('').localeCompare(b.d.split('/').reverse().join(''))||a.v-b.v);
  const T=L.reduce((a,i)=>a+i.v,0);
  document.getElementById('mtit').textContent=(cat?D.cat[cat]:LN[ln])+' · '+(m==='Y'?'ano de '+ANO:m?nomeM(m):rotP());
  document.getElementById('mbody').innerHTML=`<p class="ms">${L.length} lançamentos · total <b>${f(T)}</b> · ${REG()}</p>
   ${MODO==='caixa'?`<table class="tb"><thead><tr><th>Data</th><th class="l">Nome</th><th class="l">Categoria</th><th class="l">Conta</th><th class="n">Valor</th><th></th></tr></thead><tbody>
   ${L.map(i=>`<tr><td>${i.d}</td><td class="l">${esc(i.nome)||'—'}</td><td class="l">${esc(D.cat[i.cat])}</td><td class="l">${esc(i.conta)}</td><td class="n ${cls(i.v)}">${f(i.v)}</td><td title="${i.conc?'conciliado':'não conciliado'}">${i.cat.startsWith('AJ.')?'<span class="aj">ajuste</span>':i.conc?'✓':'·'}</td></tr>`).join('')}
   <tr class="st"><td colspan="4">Total</td><td class="n">${f(T)}</td><td></td></tr></tbody></table>`
   :`<table class="tb"><thead><tr><th>Competência</th><th>Emissão</th><th>Vencimento</th><th class="l">Nome</th><th class="l">Categoria</th><th class="l">Situação</th><th class="l">Como foi datado</th><th class="n">Valor</th></tr></thead><tbody>
   ${L.map(i=>`<tr><td>${nomeM(i.m)}</td><td>${i.em}</td><td>${i.d}</td><td class="l">${esc(i.nome)||'—'}</td><td class="l">${esc(D.cat[i.cat])}</td><td class="l">${esc(i.st)}</td><td class="l av">${esc(i.met)}</td><td class="n ${cls(i.v)}">${f(i.v)}</td></tr>`).join('')}
   <tr class="st"><td colspan="7">Total</td><td class="n">${f(T)}</td></tr></tbody></table>`}`;
  document.getElementById('mbg').classList.add('on');}
function fechar(){document.getElementById('mbg').classList.remove('on');}
document.addEventListener('keydown',e=>{if(e.key==='Escape')fechar();});
function render(keep){const y=window.scrollY;head();
  document.getElementById('app').innerHTML=kpis()+cascata()+trimestres()+margem()+mesames()+dre()+receita()+saidas()+abertos()+comoler();
  if(keep)window.scrollTo(0,y);}
render();
