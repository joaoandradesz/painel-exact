# -*- coding: utf-8 -*-
"""Projeção de caixa da Exact Apoio — monta dados_caixa.json e estimativa.json
para o gera_dash.py (mesmo layout do caixa da Amana/Topázio).

Três camadas, nunca somadas escondido:
  título    = título do Omie a vencer, na data de previsão
  combinado = o que o João, o cliente ou o extrato de hoje confirmou
  estimado  = recorrente sem título, pelo padrão de nov/26 no banco (tracejado)
ponytail: lista à mão a partir do Omie de 04/12, saldos de 10/12; para virar rotina, ler
ListarContasReceber/ListarExtrato direto, como o coleta_dash.py da Amana."""
import json,os,datetime as dt
AQUI=os.path.dirname(os.path.abspath(__file__))
HOJE="10/12/2026"; FIM="06/01/2027"
f=lambda v: format(v,",.2f").replace(",","@").replace(".",",").replace("@",".")

CONTAS=[  # saldo documentado
 {"n":"Bradesco c/c (app do Bradesco, 10/12 12:52)","ini":-5250.75,"mov":-543.0,"hoje":-5793.75,"naoconc":0},
 {"n":"BTG (extrato PDF, 10/12 12:49)","ini":0.0,"mov":5150.0,"hoje":5150.0,"naoconc":0},
]
T=lambda d,nome,v,cat,doc="",orig="título": dict(lado="receber",d=d,nome=nome,v=v,cat=cat,doc=doc,st="A Vencer",fonte="titulo" if orig=="título" else "agenda",orig=orig)
P=lambda d,nome,v,cat,orig="combinado": dict(lado="pagar",d=d,nome=nome,v=v,cat=cat,doc="",st="A Vencer",fonte="agenda",orig=orig)
REC=[
 T("11/12","Qualità (BM Serviços)",3250,"BPO · vencido de out; Maria confirmou 11.000 em 11/12 (1286 + 1306 + NF 1112) · previsão 11/12 no Omie","RPS 1286","combinado"),
 T("10/12","Garrafão · Norpolim",4500,"9 mil/mês todo dia 10 (João) · boleto corrigido p/ 10/12","NFS-e 342","combinado"),
 T("10/12","Garrafão · American Polymers",4500,"9 mil/mês todo dia 10 (João) · boleto corrigido p/ 10/12","NFS-e 350","combinado"),
 T("10/12","Tecnocenter",4000,"2ª parcela · boleto corrigido","RPS 1361"),
 T("10/12","Translesto (P H de Lima)",4000,"título vence 04/12; paga por PIX perto do dia 10","RPS 1352"),
 T("11/12","BM Serviços",3250,"previsão 11/12 · parte dos 11.000 confirmados pela Maria","RPS 1306","combinado"),
 T("11/12","BM Serviços",4500,"NF 1112 · parte dos 11.000 confirmados pela Maria","—","combinado"),
 T("15/12","Renata (Lima&Netto)",1500,"2ª metade · a 1ª (1.500) entrou no BTG em 10/12","RPS 1345"),
 T("15/12","Azus",4000,"NFS-e 303 · boleto novo 15/12 (Gerson)","RPS 1307","combinado"),
 T("15/12","Alumifont",20000,"Consultoria","RPS 1337"),
 T("15/12","Pontual (RRP)",4000,"BPO","RPS 1334"),
 T("15/12","BM Serviços",3250,"BPO","RPS 1340"),
 T("15/12","Massa",2800,"BPO","RPS 1344"),
 T("15/12","Varejão",2000,"Consultoria","RPS 1355"),
 T("15/12","Amana",1750,"BPO","RPS 1358"),
 T("15/12","Boldró",1750,"BPO","RPS 1359"),
 T("20/12","WD Móveis (Dimare)",3000,"Consultoria","RPS 1356"),
 T("25/12","LD Distribuidora",4000,"Consultoria","RPS 1346"),
 T("25/12","Techlaser",3800,"Consultoria","RPS 1348"),
 T("21/12","Equiptech",5500,"Contrato 2026/00023 (5.500 dez-fev, venc. dia 20 = domingo; 7.000 de mar a nov no 2026/00024) · ainda não faturado","contrato 2026/00023","combinado"),
 T("27/12","JFS Auditores",967.45,"BPO","RPS 1335"),
 T("29/12","Drogaria Pedrosa",3000,"Consultoria","RPS 1353"),
 T("20/12","BMG",2463.94,"BPO · NF 335 (jun-nov descontados: ano adiantado)","RPS 1342"),
]
Q=lambda d,nome,v,cat: dict(lado="pagar",d=d,nome=nome,v=v,cat=cat,doc="PROV",st="A Vencer",fonte="titulo",orig="título")
PAG=[  # provisão PROV-* no Omie, corrigida em 04/12 pelos e-mails: um título por linha, com a categoria
 Q("04/12","Filipe",1923,"Salários · 1ª leva de dez (João)"),
 Q("07/12","iFood Saldo Alimentação+Refeição",1806,"Benefícios · Pix do iFood (nov: 1.806)"),
 Q("15/12","G4 Educação (Go.Bank) · NCO 11",4467.81,"Cursos e treinamentos · venceu dia 05; João jogou para 15/12"),
 Q("07/12","Vivo móvel · fatura 1381945134",64,"Telefone · vence 06 (domingo)"),
 Q("08/12","VExpenses",78,"Software e sistemas · fatura de 28/11"),
 Q("10/12","Daniel Hilquias (PJ)",6496.67,"Prestadores de serviços · média set-nov"),
 Q("10/12","Mariana Pinto (PJ)",2500,"Prestadores de serviços · 1º mês (João)"),
 Q("15/12","Aluguel sala 2714",4300,"Aluguel · PIX a J. Carlos M. da Cunha; João jogou para 15/12"),
 Q("10/12","Santal / ST eSocial · NF 1575",130,"Prestadores de serviços · SST"),
 Q("11/12","Daniel Vieira",8000,"Adiantamento a sócio (2.08.97) · só depois do dia 10 (João)"),
 Q("14/12","Cesta PJ Bradesco",168.5,"Tarifas bancárias"),
 Q("15/12","Claro",112.43,"Telefone"),
 Q("15/12","Safetec · NFS-e 46817 + 47001",1199.06,"Prestadores de serviços · 1.099,06 + 100,00"),
 Q("16/12","Parcelamento CIM Recife · 3/3",421.91,"CIM · última parcela"),
 Q("18/12","Fatura cartão Inter",2207.03,"Material de escritório · valor de dez informado pelo João"),
 Q("18/12","Equipe · bloco do dia 20",7076.55,"Salários · média set-nov: Rute 2.238, Katarine 962, Sabrina 1.731 (set e nov; os 5.819 de 15/10 foram férias em dobro, fora da média), João Cláudio 973, Filipe 1.174 · 20/12 é domingo"),
 Q("23/12","Omie (assinatura)",1674.4,"Prestadores de serviços · NF de nov 1.674,40, venc 23"),
 Q("24/12","Pedro Barbalho",14277.99,"Adiantamento a sócio (2.08.96) · 26/12 cai no sábado"),
 Q("28/12","iFood Colab+",159,"Benefícios · vence 25 (feriado)"),
 Q("29/12","DAS parcelamento (PARCSN 17/52)",572.14,"Simples Nacional (DAS)"),
 Q("04/01","iFood Saldo Alimentação+Refeição",1806,"Benefícios"),
 Q("04/01","Vivo Fixo · conta 899925579493",81.6,"Telefone"),
 Q("05/01","G4 Educação (Go.Bank)",4467.81,"Cursos e treinamentos"),
 Q("06/01","Encargos do limite Bradesco",867.48,"Juros sobre empréstimos"),
 Q("06/01","IOF do limite Bradesco",108.63,"IOF"),
 Q("06/01","Vivo móvel",64,"Telefone"),
 Q("06/01","Equipe · bloco do dia 05",10242.33,"Salários · com Filipe e João Eduardo 900"),
]
# estimativa: recorrente sem título, padrão de novembro/26 no extrato (BTG + Bradesco)
E=lambda lado,d,nome,v,cat,calc: dict(lado=lado,d=d,nome="Estimativa · "+nome,v=v,cat=cat,fonte="estimado",calc=calc)
EST=[
 E("receber","28/12","Miranda Advogados",3800,"Consultoria sem título","Pagou 3.800 em 26/10 e 25/11. Sem cadastro no Omie."),
 E("receber","28/12","J3",1800,"BPO sem título","Pagou 1.800 em 26/10 e 26/11. Sem título de dezembro."),
 E("receber","03/01","Tecnocenter · 3ª parcela",4000,"Contrato 2026/00021","3ª de 3 × 4.000, vencimento 03/01 (João, 04/12). Ainda não faturada."),
 E("receber","30/12","Center Fisio",2000,"BPO sem NF","Pagou 2.000 em 03/11 e 30/11. Sem cadastro no Omie."),
]
y=lambda d: d+("/2026" if d[3:5]=="12" else "/2027")
for L in (REC,PAG,EST):
    for k,i in enumerate(L): i["d"]=y(i["d"]); i.setdefault("id",hash((i["d"],i["nome"],i["v"]))%10**9)
# a pagar vencido que não saiu do BTG nem do Bradesco até 10/12: fica em aberto, no dia de hoje
_d=lambda s: dt.datetime.strptime(s,"%d/%m/%Y").date()
for i in PAG:
    if _d(i["d"])<_d(HOJE): i["cat"]+=" · venceu %s, não saiu do BTG nem do Bradesco"%i["d"][:5]; i["d"]=HOJE
ATR=[  # vencido, fora do período e fora do saldo
 ("receber","ACPF (set, nov)",1776,"boleto 888; ACPF de dez (RPS 1350, 28/12) também fora"),
 ("receber","Albuquerque Eng",4000,"RPS 1360, emitida hoje, previsão 03/12"),
 ("receber","Consenso/Tatodesk (RPS 1338, 18/12)",7000,"sem previsão de pagamento (João, 04/12): fora do saldo"),
 ("receber","Geny (RPS 1336, 10/12)",3000,"recebida em dinheiro pelo Daniel; baixada no Fundo Fixo em 10/12: nunca entra no caixa"),
 ("pagar","DAS parcelamento 16/52 (29/11)",572.14,"previsto no BTG e não pago"),
 ("pagar","Vivo Fixo dez (venc 02/12)",81.6,"fatura de 81,60 · confirmar se já saiu"),
]
atr={"n":len(ATR),"receber":round(sum(v for l,_,v,_ in ATR if l=="receber"),2),"pagar":round(sum(v for l,_,v,_ in ATR if l=="pagar"),2),
     "lista":[dict(lado=l,d=HOJE,nome=n,v=v,cat=c) for l,n,v,c in ATR]}

# folga até o limite de 9 mil, de hoje em diante (só título + combinado)
def serie(extra=0, com_est=False):
    s=sum(c["hoje"] for c in CONTAS); d=_d(HOJE); out=[]
    L=REC+PAG+(EST if com_est else [])
    while d<=dt.date(2027,1,6):
        ds=d.strftime("%d/%m/%Y")
        s+=sum(i["v"]*(1 if i["lado"]=="receber" else -1) for i in L if i["d"]==ds)
        out.append((ds,round(s,2))); d+=dt.timedelta(1)
    return out
def folga(com_est, piso):
    m=min(v for d,v in serie(0,com_est))
    return round(m-piso,2)
R={k:folga(e,p) for k,(e,p) in {"titulo_zero":(False,0),"titulo_limite":(False,-9000),"est_zero":(True,0),"est_limite":(True,-9000)}.items()}

def pos(e):
    S=serie(0,e); i=min(range(len(S)),key=lambda k:S[k][1])
    return next((d[:5] for d,v in S[i:] if v>=0),"—")
D={"corte":None,"hoje":HOJE,"fim":FIM,"horizonte":30,"ancora":"01/12/2026","gerado":dt.datetime.now().strftime("%d/%m/%Y às %H:%M"),
   "alerta":("Contas a pagar vencidas entre 04 e 10/12 que não saíram do BTG nem do Bradesco estão no dia de hoje (Filipe, iFood, VExpenses, Vivo móvel, PJs). Folha do dia 05 já paga (João); G4 e aluguel em 15/12 (João). Só com títulos e combinados, o caixa (Bradesco + BTG) chega a <b>%s</b> em %s, %s. Com as estimativas, o fundo é <b>%s</b>.%s"%(f(min(v for d,v in serie(0,False))),min(serie(0,False),key=lambda x:x[1])[0][:5],("<b>%s além</b> do limite de 9 mil"%f(-R["titulo_limite"])) if R["titulo_limite"]<0 else ("%s dentro do limite de 9 mil"%f(R["titulo_limite"])),f(min(v for d,v in serie(0,True))),(" Só com títulos, o caixa volta ao positivo em %s; com as estimativas, em %s."%(pos(False),pos(True))) if min(v for d,v in serie(0,False))<0 else " O caixa não fica negativo no período.")),
   "est_nota":"Linha tracejada = soma também os clientes que pagam sem título no Omie (ALS, Recife Portas, Miranda, J3, Center Fisio, Tecnocenter 3ª), pelo que entrou em outubro e novembro. A linha cheia é só título do Omie e o que foi combinado (João, Gerson, extrato de hoje).",
   "nota_final":"<b>Ponto de partida (10/12).</b> Bradesco −5.793,75 pelo app do banco às 12:52 (sem movimento de 08 a 10/12) = Omie. BTG 5.150,00 pelo extrato PDF das 12:49; no Omie o BTG está em 6.250,00: faltam lançar SED 2.000 e Lima &amp; Netto 1.500 (baixa só na tela), Albatroz 2.200 (sem título) e o PIX de 6.800 de 08/12 para a Exact Apoio, que não caiu no Bradesco. Já recebidos e fora da projeção: Albatroz, SED, ALS, Recife Portas, Azus (NFS-e 294), RMS e a 1ª metade da Renata. <b>Saídas:</b> contas a pagar do Omie, provisão PROV-* corrigida em 04/12 pelos vencimentos dos e-mails (Safetec dia 15 com 2 NFs, Santal = ST eSocial dia 10, Vivo separada em fixo dia 02 e móvel dia 06, G4 dia 05 com 4.467,81, iFood 1.806 + Colab+ 159 dia 25, VExpenses dia 08, CIM 3/3 em 16/12). NET 519 saiu: era boleto do José Félix. Uma linha por título, com a categoria. <b>Fora da tela por falta de valor no documento:</b> DAS mensal e FGTS (só pelo link do Tareffa), parcelas do previdenciário e da PGFN, parcelas futuras de previdenciário e PGFN. G4 só até jan/27 (João). Inter de dez = 2.207,03 (João); jan em diante pelo histórico.",
   "ents":{"exact":{"nome":"Exact Apoio","contas":CONTAS,"itens":REC+PAG,"desfecho":{},"fora":[],"agenda":[],"atrasados":atr,"getnet":{"n":0,"bruto":0,"taxa":0}}}}
json.dump(D,open(os.path.join(AQUI,"dados_caixa.json"),"w",encoding="utf-8"),ensure_ascii=False)
desp=[dict(cat=i["nome"].replace("Estimativa · ",""),media=i["v"],dia=int(i["d"][:2]),base={"nov":i["v"]},mes={"dez" if i["d"][3:5]=="12" else "jan":{"lancado":0,"est":i["v"]}}) for i in EST if i["lado"]=="pagar"]
json.dump({"gerado":D["gerado"],"ents":{"exact":{"itens":EST,"despesa":desp,"base":"nov/26",
   "receita":{"texto":"Clientes recorrentes sem título no Omie, pelo dia e valor em que pagaram em outubro e novembro: "+"; ".join("%s %s em %s"%(i["nome"][13:],f(i["v"]),i["d"][:5]) for i in EST if i["lado"]=="receber")+"."}}}},
   open(os.path.join(AQUI,"estimativa.json"),"w",encoding="utf-8"),ensure_ascii=False)
print("folga:",R)
for (d,a),(_,b) in zip(serie(0,False),serie(0,True)):
    print(d[:5],f(a).rjust(12),f(b).rjust(12))
