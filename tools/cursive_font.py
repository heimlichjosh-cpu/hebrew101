"""Adds Hebrew vowel marks to the embedded cursive font (Ktav Yad), which ships without any.
Usage: python3 tools/cursive_font.py in.woff2 out.woff2   (needs fonttools, brotli)"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
f=TTFont(sys.argv[1]);cff=f['CFF '].cff;top=cff.topDictIndex[0];cs=top.CharStrings;gs=f.getGlyphSet();cmap=f.getBestCmap()
K=.5523
def dot(p,x,y,r):
    k=r*K;p.moveTo((x+r,y));p.curveTo((x+r,y+k),(x+k,y+r),(x,y+r));p.curveTo((x-k,y+r),(x-r,y+k),(x-r,y));p.curveTo((x-r,y-k),(x-k,y-r),(x,y-r));p.curveTo((x+k,y-r),(x+r,y-k),(x+r,y));p.closePath()
def bar(p,x0,y0,x1,y1):p.moveTo((x0,y0));p.lineTo((x1,y0));p.lineTo((x1,y1));p.lineTo((x0,y1));p.closePath()
R=36
sheva=lambda p,x=0:(dot(p,x,-R,R),dot(p,x,-R-108,R))
patah=lambda p,x=0:bar(p,x-105,-56,x+105,0)
def qamats(p,x=0):
    for a in ((x-105,-56,x+105,0),(x-28,-150,x+28,-50)):bar(p,*a)
segol=lambda p,x=0:(dot(p,x-62,-R,R),dot(p,x+62,-R,R),dot(p,x,-R-98,R))
G={0x5b0:sheva,0x5b1:lambda p:(segol(p,-60),sheva(p,95)),0x5b2:lambda p:(patah(p,-60),sheva(p,110)),0x5b3:lambda p:(qamats(p,-60),sheva(p,110)),
0x5b4:lambda p:dot(p,0,-R,R),0x5b5:lambda p:(dot(p,-62,-R,R),dot(p,62,-R,R)),0x5b6:segol,0x5b7:patah,0x5b8:qamats,0x5c7:qamats,
0x5b9:lambda p:dot(p,0,R,R),0x5bb:lambda p:(dot(p,-95,-R,R),dot(p,0,-R-50,R),dot(p,95,-R-100,R)),0x5bc:lambda p:dot(p,0,0,R),0x5c1:lambda p:dot(p,0,R,R),0x5c2:lambda p:dot(p,0,R,R)}
order=f.getGlyphOrder()
def add(name,draw,w):
    p=T2CharStringPen(w,None);draw(p);c=p.getCharString(private=top.Private,globalSubrs=cff.GlobalSubrs)
    top.charset.append(name) if name not in top.charset else None
    cs.charStringsIndex.append(c);cs.charStrings[name]=len(cs.charStringsIndex)-1;f['hmtx'].metrics[name]=(w,0)
for u,d in G.items():
    n='uni%04X'%u;add(n,d,0)
    for t in f['cmap'].tables:
        if t.isUnicode():t.cmap[u]=n
def box(n):
    b=BoundsPen(gs);gs[n].draw(b);return b.bounds
# vav with a dot (shuruk) gets its own wider glyph, so the dot never lands on the next letter
vav=cmap[0x5d5];vb=box(vav);vw=f['hmtx'].metrics[vav][0];EX=110
from fontTools.pens.transformPen import TransformPen
def shuruk(p):gs[vav].draw(TransformPen(p,(1,0,0,1,EX,0)));dot(p,vb[0]+EX-52,(vb[1]+vb[3])/2+10,36)
add('vavdot',shuruk,vw+EX)
f.setGlyphOrder(top.charset);f['maxp'].numGlyphs=len(top.charset)
L=[c for c in range(0x5d0,0x5eb)]
# hand-tuned spots, in font units from the left edge / baseline, where the letter's shape needs it
from json import loads;import os
T=loads(open(os.path.join(os.path.dirname(__file__),'cursive_marks.json')).read())
n=lambda u:'uni%04X'%u;fea='languagesystem DFLT dflt;languagesystem hebr dflt;\n'
for m in (0x5b0,0x5b1,0x5b2,0x5b3,0x5b4,0x5b5,0x5b6,0x5b7,0x5b8,0x5c7,0x5bb):fea+=f'markClass {n(m)} <anchor 0 0> @LOW;\n'
fea+=f'markClass {n(0x5b9)} <anchor 0 0> @HOL;markClass {n(0x5bc)} <anchor 0 0> @DAG;markClass {n(0x5c1)} <anchor 0 0> @SHIN;markClass {n(0x5c2)} <anchor 0 0> @SIN;\n'
fea+=f'feature ccmp {{ sub {vav} {n(0x5bc)} by vavdot; }} ccmp;\nfeature mark {{\n'
rows=[]
for u in L:
    g=cmap[u];x0,y0,x1,y1=box(g);t=T.get(chr(u),{});cx=(x0+x1)/2
    low=t.get('low',[cx,min(y0,0)-55]);hol=t.get('hol',[x0-5,min(y1,540)+60]);dag=t.get('dag',[cx,(max(y0,0)+min(y1,450))/2])
    shi=t.get('shin',[x1-20,y1+35]);sin=t.get('sin',[x0+20,y1+35])
    rows.append((chr(u),[round(v) for v in(x0,y0,x1,y1)],f['hmtx'].metrics[g][0]))
    a=lambda p:f'<anchor {round(p[0])} {round(p[1])}>'
    fea+=f' pos base {g} {a(low)} mark @LOW {a(hol)} mark @HOL {a(dag)} mark @DAG {a(shi)} mark @SHIN {a(sin)} mark @SIN;\n'
fea+='} mark;\n'
fea+='table GDEF { GlyphClassDef ['+' '.join([cmap[u] for u in L]+['vavdot'])+'],,['+' '.join(n(u) for u in G)+'],; } GDEF;\n'
addOpenTypeFeaturesFromString(f,fea);f.flavor='woff2';f.save(sys.argv[2])
if len(sys.argv)>3:
    for r in rows:print(*r)
