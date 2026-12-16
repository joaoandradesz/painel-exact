# -*- coding: utf-8 -*-
"""Gera os três painéis da Exact Apoio, ligados por botões no topo:
index.html (fechamento mensal), indicadores.html (indicadores e variação) e
caixa.html (projeção de caixa, cópia de ../caixa-exact/caixa_exact.html com a navegação)."""
import os,base64
AQUI=os.path.dirname(os.path.abspath(__file__))
P=lambda *a: os.path.join(AQUI,*a)
L=lambda f: open(P(f),encoding="utf-8").read()
D=L("dados.json")
LOGO=base64.b64encode(open(P("..","caixa-exact","logo-branca.png"),"rb").read()).decode()
BOT=lambda at:"".join(f'<a class="{"pri" if h==at else ""}" href="{h}">{t}</a>' for h,t in
    (("index.html","Fechamento mensal"),("indicadores.html","Indicadores e variação"),("caixa.html","Projeção de caixa")))

def pagina(titulo,arq,per,nav,js):
    return f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Exact · {titulo}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Inter:wght@400;500;600;700&family=Fraunces:ital,wght@0,300;1,300;1,400&display=swap" rel="stylesheet">
<style>{L("painel.css")}</style></head><body>
<header><div class="hw"><div class="hr"><img src="data:image/png;base64,{LOGO}" alt="Exact BR">
<div class="tt"><div class="cl">Exact Apoio Administrativo</div><h1>{titulo}</h1><div id="sub"></div></div>
<div class="lk">{BOT(arq)}<button onclick="window.print()">Exportar PDF</button></div></div>
{per}</div>{nav}</header>
<main id="app"></main>
<div class="mbg" id="mbg" onclick="if(event.target===this)fechar()"><div class="mcard">
<div class="mhead"><h3 id="mtit"></h3><button onclick="fechar()">&times;</button></div><div class="mbody" id="mbody"></div></div></div>
<script>const D={D};
{L("comum.js")}
{js}</script></body></html>"""

nav=lambda L_:'<nav><div class="hw">'+"".join(f'<a href="#{a}">{b}</a>' for a,b in L_)+'</div></nav>'
PAGS={
 "index.html":pagina("Fechamento mensal","index.html",'<div id="per"></div>',
   nav([("geral","Visão geral"),("tri","Trimestres"),("margem","Margem"),("tend","Mês a mês"),("dre","DRE"),("receita","Receita"),("saidas","Saídas"),("abertos","A receber e a pagar"),("ler","Como ler")]),
   L("painel.js")),
 "indicadores.html":pagina("Indicadores e variação","indicadores.html",'',
   nav([("var","Variação"),("rec","Faturamento"),("cli","Clientes"),("tkt","Ticket"),("nov","Novos × perdidos"),("ina","Inadimplência"),("mc","Margem"),("eq","Equipe"),("das","Simples"),("ret","EBITDA × retirada"),("dc","Dias de caixa")]),
   L("indicadores.js")),
}
# projeção de caixa: o painel que já existe, com a mesma barra de botões
CX=open(P("..","caixa-exact","caixa_exact.html"),encoding="utf-8").read()
ANC='<button class="pbt" onclick="window.print()">Exportar PDF</button>'
assert CX.count(ANC)==1, "molde do caixa mudou: botão Exportar PDF não encontrado"
LKS="".join(f'<a class="pbt" href="{h}" style="text-decoration:none;margin-right:8px">{t}</a>' for h,t in (("index.html","Fechamento mensal"),("indicadores.html","Indicadores e variação")))
PAGS["caixa.html"]=CX.replace(ANC,LKS+ANC)
for nome,HTML in PAGS.items():
    open(P(nome),"w",encoding="utf-8").write(HTML)
    print("gravado %s | %d bytes"%(nome,len(HTML)))
