# -*- coding: utf-8 -*-
"""Base do painel de fechamento mensal da Exact Apoio (Omie exact-bso0dua).
Lê a fotografia do Omie em omie/ e grava dados.json para o gera.py.

Caixa: o lançamento conta no mês em que o dinheiro passou na conta; transferência
entre contas da própria Exact não é receita nem despesa.
Competência: títulos (sem cancelados) no mês do fato + lançamentos sem título no
mês do lançamento.
ponytail: fotografia de 10/12/2026 ~16h lida pelo conector; para atualizar, repuxar
ListarLancCC (01/01/2025 até 31/12/2026), ListarContasPagar/Receber, categorias e clientes."""
import json,os,glob,html,re,collections,datetime as dt
AQUI=os.path.dirname(os.path.abspath(__file__))
P=lambda *a: os.path.join(AQUI,*a)
def LST(f):
    r=json.load(open(f,encoding="utf-8")); r=r.get("resposta",r)
    return [v for v in r.values() if isinstance(v,list)][0]
PAG=lambda d:[x for f in sorted(glob.glob(P("omie",d,"p*.json"))) for x in LST(f)]
HOJE=dt.date(2026,12,10); FOTO="10/12/2026"

R=PAG("lanc")
CLI={c["codigo_cliente"]:html.unescape(c.get("nome_fantasia") or c.get("razao_social") or "") for f in glob.glob(P("omie","clientes_*.json")) for c in LST(f)}
CAT={c["codigo"]:html.unescape(c["descricao"]) for f in glob.glob(P("omie","categorias_*.json")) for c in LST(f)}
CONTA={c["nCodCC"]:html.unescape(c["descricao"]) for c in LST(P("omie","contas.json"))}
BANCOS={2124926374:"BTG",2486074156:"Bradesco"}

mes=lambda d: d[6:10]+"-"+d[3:5]
TRANSF=("TRAP","TRAR")
ITENS=[]
def add(l,cat,v):
    c=l["cabecalho"]
    ITENS.append(dict(id=l["nCodLanc"],d=c["dDtLanc"],m=mes(c["dDtLanc"]),cat=cat,v=round(v,2),
        nome=CLI.get(l["detalhes"].get("nCodCliente"),""),conta=CONTA.get(c["nCodCC"],str(c["nCodCC"])),conc=bool(l["diversos"].get("dDtConc"))))
for l in R:
    if l["diversos"]["cOrigem"] in TRANSF: continue
    if l["detalhes"].get("cCodCateg")=="2.08.93": continue   # ajuste de saldo de conta encerrada: não é dinheiro
    c=l["cabecalho"]; sg=1 if l["diversos"]["cNatureza"]=="R" else -1
    cat=l["detalhes"].get("cCodCateg") or ""
    if not cat and l["detalhes"].get("aCodCateg"):   # rateio: uma linha por categoria
        for r in l["detalhes"]["aCodCateg"]: add(l,r["cCodCateg"],sg*c["nValorLanc"]*r["nPerc"]/100)
    else: add(l,cat,sg*c["nValorLanc"])

# linhas da DRE pela árvore de categorias da própria Exact
def linha(cat):
    if cat.startswith("1.01."): return "rec"
    if cat.startswith("2.06."): return "ded"
    if cat.startswith("2.01."): return "ent"          # prestadores na entrega
    if cat.startswith("2.02."): return "com"          # comercial e marketing
    if cat.startswith("2.03."): return "pes"
    if cat.startswith("2.04.") or cat=="2.08.02": return "adm"
    if cat in ("2.05.03","1.04.98","2.08.95"): return "emp"
    if cat.startswith("1.02.") or cat.startswith("2.05."): return "fin"
    if cat.startswith("2.07."): return "inv"
    if cat in ("2.08.96","2.08.97","2.08.99"): return "dis"
    if cat[:4] in ("1.03","1.04","2.08"): return "nop"
    return None
sem=[i for i in ITENS if not linha(i["cat"])]
assert not sem, "categoria sem linha na DRE: %s"%sorted({i['cat'] for i in sem})
for i in ITENS: i["ln"]=linha(i["cat"])

LINHAS=[("rec","Receita bruta"),("ded","(–) Simples Nacional e IOF"),("=rl","= Receita líquida"),
        ("ent","(–) Prestadores na entrega"),("com","(–) Comercial e marketing"),("=mc","= Margem de contribuição"),
        ("pes","(–) Despesas com pessoal"),("adm","(–) Despesas administrativas"),
        ("=eb","= EBITDA"),("fin","(±) Resultado financeiro"),("=ro","= Resultado operacional"),
        ("inv","(–) Investimentos"),("emp","(±) Empréstimos e mútuo"),("dis","(–) Retirada dos sócios"),
        ("nop","(±) Outras entradas e saídas não operacionais"),("=gc","= Geração de caixa do período")]
SUB={"=rl":["rec","ded"],"=mc":["rec","ded","ent","com"],"=eb":["rec","ded","ent","com","pes","adm"],
     "=ro":["rec","ded","ent","com","pes","adm","fin"],"=gc":["rec","ded","ent","com","pes","adm","fin","inv","emp","dis","nop"]}
MESES=sorted({i["m"] for i in ITENS if "2025-01"<=i["m"]<="2026-12"})

# saldo BTG + Bradesco no fim de cada mês: âncora no saldo do Omie de 10/12 (BTG 6.250,00, Bradesco −5.793,75,
# conferidos com o extrato do banco nesta data, ressalvadas as baixas do BTG que a integração não deixa fazer)
ANC={2124926374:6250.00,2486074156:-5793.75}
mov=collections.defaultdict(float)
for l in R:
    c=l["cabecalho"]
    if c["nCodCC"] in ANC: mov[(c["nCodCC"],mes(c["dDtLanc"]))]+=c["nValorLanc"]*(1 if l["diversos"]["cNatureza"]=="R" else -1)
SAL={}
for cc,a in ANC.items():
    s=a
    for m in sorted([m for m in MESES if m<="2026-12"],reverse=True):
        SAL.setdefault(m,{})[BANCOS[cc]]=round(s,2); s-=mov[(cc,m)]
SALDO={m:{"omie":round(sum(v.values()),2),**v} for m,v in SAL.items()}

dd=lambda s: dt.date(int(s[6:]),int(s[3:5]),int(s[:2]))
VENC=lambda t: dict(t,status_titulo="ATRASADO" if dd(t["data_previsao"])<HOJE else "VENCE HOJE" if dd(t["data_previsao"])==HOJE else "A VENCER") if t.get("status_titulo") in ("A VENCER","VENCE HOJE","ATRASADO") else t
TAP=[VENC(t) for t in PAG("pagar") if t["status_titulo"]!="CANCELADO"]
TAR=[VENC(t) for t in PAG("receber") if t["status_titulo"]!="CANCELADO"]
ABERTO=("A VENCER","VENCE HOJE","ATRASADO","PAGTO PARCIAL")
AR=[t for t in TAR if t["status_titulo"] in ABERTO]; AP=[t for t in TAP if t["status_titulo"] in ABERTO]
def aging(B):
    fx=collections.OrderedDict((k,[0,0.0]) for k in ("a vencer","1–30","31–60","61–90","90+"))
    for t in B:
        a=(HOJE-dd(t["data_previsao"])).days
        k="a vencer" if a<=0 else "1–30" if a<=30 else "31–60" if a<=60 else "61–90" if a<=90 else "90+"
        fx[k][0]+=1; fx[k][1]=round(fx[k][1]+t["valor_documento"],2)
    return fx
def top(B):
    c=collections.defaultdict(lambda:[0.0,0.0,0])
    for t in B:
        n=CLI.get(t["codigo_cliente_fornecedor"],""); c[n][0]+=t["valor_documento"]; c[n][2]+=1
        if dd(t["data_previsao"])<HOJE: c[n][1]+=t["valor_documento"]
    return [dict(nome=n,aberto=round(a,2),vencido=round(v,2),n=q) for n,(a,v,q) in sorted(c.items(),key=lambda x:-x[1][1])[:12]]

# ============ COMPETÊNCIA ====================================================
#   1. a observação declara a competência ("COMP 09/2025", "REFERENTE A ABRIL 2026", "nov/2026") e aponta até 3 meses antes → manda;
#   2. parcela de empréstimo → mês do vencimento; DAS, INSS e FGTS → mês anterior ao vencimento;
#   3. emissão real → mês da emissão (a receita é a NFS-e, pelo mês em que foi emitida);
#   4. título criado por API com emissão = dia da carga (provisão PROV-*): folha e contrato mensal pagos até o dia 10
#      → mês anterior; o resto → mês do vencimento.
MESN={"JANEIRO":1,"FEVEREIRO":2,"MARCO":3,"MARÇO":3,"ABRIL":4,"MAIO":5,"JUNHO":6,"JULHO":7,"AGOSTO":8,"SETEMBRO":9,"OUTUBRO":10,"NOVEMBRO":11,"DEZEMBRO":12}
MESA={"JAN":1,"FEV":2,"MAR":3,"ABR":4,"MAI":5,"JUN":6,"JUL":7,"AGO":8,"SET":9,"OUT":10,"NOV":11,"DEZ":12}
RX=[re.compile(r"COMP(?:ET[ÊE]NCIA)?\s*:?\s*(\d{1,2})\s*[/.\-]\s*(\d{4})",re.I)]
RXN=re.compile(r"REFERENTE\s*(?:A|AO|À)?\s*[-:]?\s*(JANEIRO|FEVEREIRO|MAR[CÇ]O|ABRIL|MAIO|JUNHO|JULHO|AGOSTO|SETEMBRO|OUTUBRO|NOVEMBRO|DEZEMBRO)\s*(?:DE\s*)?(\d{4})?",re.I)
RXA=re.compile(r"\b(JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)\s*/\s*(\d{4})\b",re.I)
def obs_comp(o,ref):
    o=o or ""
    for r in RX:
        x=r.search(o)
        if x and 1<=int(x.group(1))<=12: return "%s-%02d"%(x.group(2),int(x.group(1)))
    x=RXN.search(o)
    if x:
        mm=MESN[x.group(1).upper()]; aa=int(x.group(2)) if x.group(2) else (ref.year if mm<=ref.month else ref.year-1)
        return "%d-%02d"%(aa,mm)
    x=RXA.search(o)
    if x: return "%s-%02d"%(x.group(2),MESA[x.group(1).upper()])
mm_=lambda d:"%d-%02d"%(d.year,d.month)
ant_=lambda d:mm_(d.replace(day=1)-dt.timedelta(days=1))
TRIB={"2.06.99","2.03.06","2.03.07"}
MENSAL={"2.03.01","2.03.12","2.04.01","2.01.04"}
def comp(t,cat):
    ve,em=dd(t["data_vencimento"]),dd(t["data_emissao"])
    o=obs_comp(t.get("observacao"),ve)
    gap=(ve.year*12+ve.month)-(int(o[:4])*12+int(o[5:])) if o else None
    if o and 0<=gap<=3: return o,"observação declara"
    if cat=="2.05.03": return mm_(ve),"empréstimo: parcela no mês do vencimento"
    if cat in TRIB: return ant_(ve),"tributo: mês anterior ao vencimento"
    sem_data=t.get("id_origem")=="APIP" and t["data_emissao"]==(t.get("info") or {}).get("dInc")
    if not sem_data: return mm_(em),"emissão"
    if cat in MENSAL and ve.day<=10: return ant_(ve),"provisão: folha/contrato pago até dia 10 → mês anterior"
    return mm_(ve),"provisão: mês do vencimento"
COMP=[]
for lado,B,sg in (("pagar",TAP,-1),("receber",TAR,1)):
    for t in B:
        parts=[(r["codigo_categoria"],r["valor"]) for r in (t.get("categorias") or []) if r.get("valor")] or [(t.get("codigo_categoria") or "",t["valor_documento"])]
        for cat,val in parts:
            m,met=comp(t,cat)
            COMP.append(dict(id=t["codigo_lancamento_omie"],d=t["data_vencimento"],em=t["data_emissao"],m=m,cat=cat,v=round(sg*val,2),
                nome=CLI.get(t["codigo_cliente_fornecedor"],""),conta=CONTA.get(t.get("id_conta_corrente"),""),st=t["status_titulo"],met=met,
                doc=t.get("numero_documento") or ""))
for l in R:                                    # avulsos: lançamento de conta sem título
    di=l["diversos"]
    if di["cOrigem"] in TRANSF or di.get("nCodLancCP") or di.get("nCodLancCR") or l["detalhes"].get("cCodCateg")=="2.08.93": continue
    c=l["cabecalho"]; sg=1 if di["cNatureza"]=="R" else -1; cat=l["detalhes"].get("cCodCateg") or ""
    parts=[(r["cCodCateg"],c["nValorLanc"]*r["nPerc"]/100) for r in l["detalhes"].get("aCodCateg") or []] if not cat else [(cat,c["nValorLanc"])]
    for cat,val in parts:
        COMP.append(dict(id=l["nCodLanc"],d=c["dDtLanc"],em=c["dDtLanc"],m=mes(c["dDtLanc"]),cat=cat,v=round(sg*val,2),
            nome=CLI.get(l["detalhes"].get("nCodCliente"),""),conta=CONTA.get(c["nCodCC"],""),st="lançado",met="lançamento avulso (sem título)",doc=""))
sem=[x for x in COMP if "2025-01"<=x["m"]<="2026-12" and not linha(x["cat"])]
assert not sem, "categoria sem linha (competência): %s"%sorted({x['cat'] for x in sem})
# cliente novo = primeira receita com nome, em todo o histórico de títulos (desde 2020)
prim={}
for x in sorted([x for x in COMP if x["cat"].startswith("1.01.") and x["nome"] and x["v"]>0],key=lambda x:x["m"]): prim.setdefault(x["nome"],x["m"])
ultimo={}
for x in COMP:
    if x["cat"].startswith("1.01.") and x["nome"] and x["v"]>0: ultimo[x["nome"]]=max(ultimo.get(x["nome"],""),x["m"])
COMP=[x for x in COMP if "2025-01"<=x["m"]<="2026-12"]
for x in COMP: x["ln"]=linha(x["cat"])
tot=collections.defaultdict(float)
for i in ITENS: tot[(i["ln"],i["m"])]+=i["v"]
for B in (ITENS,COMP):   # trava: subtotal = soma das linhas = soma do que o clique abre
    for m in MESES:
        assert abs(sum(x["v"] for x in B if x["m"]==m)-sum(sum(x["v"] for x in B if x["m"]==m and x["ln"]==l) for l in SUB["=gc"]))<0.01

# inadimplência: dos títulos a receber que venceram no mês, quanto continua em aberto hoje
INAD={}
for t in TAR:
    m=mm_(dd(t["data_vencimento"]))
    if "2025-01"<=m<="2026-12":
        a=INAD.setdefault(m,[0.0,0.0]); a[0]+=t["valor_documento"]
        if t["status_titulo"] in ABERTO: a[1]+=t["valor_documento"]
D=dict(foto=FOTO,gerado=dt.datetime.now().strftime("%d/%m/%Y às %H:%M"),meses=MESES,aberto="2026-12",
       linhas=LINHAS,sub=SUB,cat={c:CAT.get(c,c) for c in {i["cat"] for i in ITENS+COMP}},
       comp=[{k:x[k] for k in ("id","d","em","m","cat","ln","v","nome","conta","st","met")} for x in COMP],
       itens=[{k:i[k] for k in ("id","d","m","cat","ln","v","nome","conta","conc")} for i in ITENS if i["m"]>="2025-01"],
       saldo=SALDO,ajustes={},dup=[],
       inad={m:[round(a,2),round(b,2)] for m,(a,b) in INAD.items()},
       novos=dict(collections.Counter(m for m in prim.values() if m>="2025-01")),
       perdidos=dict(collections.Counter(m for m in ultimo.values() if m>="2025-01")),
       receber=dict(aging=aging(AR),top=top(AR),n=len(AR)),pagar=dict(aging=aging(AP),top=top(AP),n=len(AP)))
G={"imp":("2.06.",),"ent":("2.01.",),"com":("2.02.",),"pes":("2.03.",),"tar":("2.05.04",)}
D["grupo"]={c:g for c in D["cat"] for g,pre in G.items() if c.startswith(pre)}
json.dump(D,open(P("dados.json"),"w",encoding="utf-8"),ensure_ascii=False)
f=lambda v: format(v,",.0f").replace(",",".")
print("itens",len(D["itens"]),"| comp",len(D["comp"]),"| meses",MESES[0],"a",MESES[-1])
for m in MESES:
    cs=lambda l: sum(x["v"] for x in COMP if x["m"]==m and (x["ln"] in SUB[l] if l[0]=="=" else x["ln"]==l))
    print(m,"CAIXA"," ".join("%s %s"%(l,f(tot[(l,m)] if l[0]!="=" else sum(tot[(x,m)] for x in SUB[l]))) for l in("rec","=eb","dis","=gc")),
          "| COMP rec %s eb %s | saldo %s"%(f(cs("rec")),f(cs("=eb")),f(SALDO[m]["omie"])))
