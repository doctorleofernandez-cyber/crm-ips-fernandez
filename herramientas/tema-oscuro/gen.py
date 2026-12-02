# Genera reglas de modo oscuro a partir de los <style> de cada página.
import re, sys, os
ROOT = sys.argv[1]
PAGES = ['metas','laboratorio','inventario-lab','equipos-lab','facturacion','facturacion-lab','marketing','gestion-humana','ajustes','inicio','modulo']
SHARED_CSS = ['sidebar.css']
SHARED_JS = ['animo.js','descargas.js','ambiente.js','sidebar.js']
SKIP_SEL = re.compile(r'prev-|tema-preview|tema-option|tema-check|tema-label|logo-icon|color-swatch(?!\.sel)|swatch')

def hx(h):
    h=h.lstrip('#').lower()
    if len(h) in (3,4): h=''.join(c*2 for c in h)
    a = int(h[6:8],16)/255 if len(h)==8 else 1
    return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),round(a,3))
def lum(c):
    f=lambda x:(x/255)/12.92 if x/255<=0.03928 else (((x/255)+0.055)/1.055)**2.4
    return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])
COLOR_RE = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)|\b(?:white|black)\b')
def parse(tok):
    t=tok.lower()
    if t=='white': return (255,255,255,1)
    if t=='black': return (0,0,0,1)
    if t.startswith('#'): return hx(t)
    v=[float(x) for x in re.findall(r'[\d.]+',t)]
    return (int(v[0]),int(v[1]),int(v[2]),v[3] if len(v)>3 else 1)
def key(c): return '%02x%02x%02x'%c[:3]
def rgba(r,g,b,a): return 'rgba(%d,%d,%d,%s)'%(r,g,b,('%.3f'%a).rstrip('0').rstrip('.'))

WHITE  = {'ffffff','fdfcfa','faf9f6','fffdf8','f5f5f5','fdf8f0','faf5ea','f7f1e4'}
FRANJA = {'efece5','ebe8e1','e6e3dc','f2f0eb','f5efe3','efe8d8','eeeeee','dddddd','f5f3ee','f5eee1','f0e8d8'}
TXT = {}
for k in ['2b2a26','1a1a1a','111111','000000','141414','3a3122','1a1400','1a1208','232220']: TXT[k]='var(--o-texto)'
for k in ['45423b','3a3228','4a463e','444444','666666','3a2e1c','333333']: TXT[k]='var(--o-cuerpo)'
for k in ['6b675e','8a8578','96928a','5a4e3a','5f5b53']: TXT[k]='var(--o-sub)'
for k in ['8a867c','a7a399','888888','999999','b8b2a5','9c8c72','aaaaaa']: TXT[k]='var(--o-tenue)'
for k in ['8a7444','8a7a52','a08a58','b49a62','c2ab78','c9a961','7a5c1e','c9a84c']: TXT[k]='var(--o-dorado)'
for k in ['d4c39a','e3c98f','e2c47a']: TXT[k]='var(--o-dorado-claro)'
for k in ['c0392b','d07070','ff0000','c97878']: TXT[k]='var(--o-rojo)'
for k in ['3f8a3f','4f9d4f','7ab648']: TXT[k]='var(--o-verde)'
for k in ['a8741c','cc8a2b','d4a85a','b5651d','c46a1c','e67e22','c9a25f']: TXT[k]='var(--o-ambar)'
for k in ['2f6fb0','3d6f9e','2f5a85','6f93bd','6f8db5']: TXT[k]='var(--o-azul)'
TXT['9b59b6']='#cfa6e0'; TXT['16a085']='#6fd3bb'
GOLDS = {'b49a62','a08a58','8a7444','c9a961','c2ab78','8a7a52','c9a84c'}
GOLDS_L = {'d4c39a','e3c98f','e2c47a'}
def is_gold_rgb(c): return (c[0],c[1],c[2]) in [(180,154,98),(160,138,88),(138,116,68),(212,168,90),(201,168,76)]
SEM = [(79,157,79),(192,57,43),(208,112,112),(111,147,189),(47,111,176),(230,126,34),(196,106,28),(22,160,133),(155,89,182),(193,53,132),(212,168,90)]

def m_bg(tok, ctx):
    c=parse(tok); k=key(c); a=c[3]
    if is_gold_rgb(c) and a<1: return rgba(214,181,108,min(a*1.25,0.45))
    if (c[0],c[1],c[2]) in SEM and a<1: return rgba(c[0],c[1],c[2],min(a*1.8,0.34))
    if k in GOLDS and a==1: return 'var(--o-dorado-fuerte)'
    if k in GOLDS_L and a==1: return 'var(--o-dorado-claro)'
    if (c[0],c[1],c[2])==(255,255,255) and a<0.5: return rgba(255,236,200,min(a,0.06))
    if k in WHITE or (lum(c)>0.80 and k not in FRANJA):
        if a<0.5: return rgba(255,236,200,min(a,0.06))
        d = 'var(--o-sup-2)' if (a==1 and k in ('ffffff','fffdf8')) else 'var(--o-sup)'
        return {'page':'var(--o-fondo)','field':'var(--o-campo)','button':'var(--o-boton)','modal':'var(--o-elev)'}.get(ctx,d)
    if k in FRANJA or (c[0],c[1],c[2])==(245,238,225):
        return 'var(--o-franja)' if ctx not in ('button',) else 'var(--o-boton)'
    if (c[0],c[1],c[2])==(0,0,0) and a<0.5: return rgba(0,0,0,min(0.10+a*2.2,0.45))
    if (c[0],c[1],c[2]) in [(40,30,12),(20,20,28),(43,42,38),(40,30,10)] and a<0.95: return rgba(8,6,4,max(a,0.62))
    if k=='2b2a26': return '#3a3229'
    if lum(c)>0.55: return 'var(--o-sup)'
    return None
def m_txt(tok, ctx):
    c=parse(tok); k=key(c)
    if ctx=='ongold':
        return 'var(--o-sobre-dorado)' if lum(c)<0.06 else None
    if (c[0],c[1],c[2])==(0,0,0) and c[3]<1: return rgba(242,233,216,max(c[3],0.5))
    if k in TXT: return TXT[k]
    return None
def m_border(tok, ctx):
    c=parse(tok); k=key(c); a=c[3]
    if (c[0],c[1],c[2])==(0,0,0): return 'var(--o-borde)' if a<0.09 else 'var(--o-borde-fuerte)'
    if is_gold_rgb(c) and a<1: return rgba(214,181,108,min(a*1.1,0.6))
    if (c[0],c[1],c[2]) in SEM and a<1: return rgba(c[0],c[1],c[2],min(a*1.4,0.6))
    if (c[0],c[1],c[2])==(255,255,255) and a<0.5: return rgba(255,236,200,min(a*1.6,0.14))
    if k in WHITE or k in FRANJA: return 'var(--o-borde)'
    if k in GOLDS: return 'var(--o-dorado)'
    if k=='2b2a26': return 'var(--o-texto)'
    return None
def m_shadow(tok, ctx):
    c=parse(tok)
    if (c[0],c[1],c[2]) in [(70,60,40),(0,0,0),(40,30,10),(40,30,12),(43,42,38)]: return rgba(0,0,0,min(c[3]*2.6,0.55))
    return None

def ctx_of(sel):
    s=sel.lower()
    if re.fullmatch(r'\s*(html|body|body::before|html,\s*body|:root)\s*',s): return 'page'
    if re.search(r'(^|[\s>+~,])(input|select|textarea)\b|inp-|-inp\b|input|select\b|campo|buscar|busca|search|textarea',s) and not re.search(r'selected',s): return 'field'
    if re.search(r'btn|button|\btab|tab\b|-tab|chip|pill|filtro|filter|seg\b|toggle|amb-mood|ctrl|opcion|\bop\b|dsc-op',s): return 'button'
    if re.search(r'modal|dialog|popup|menu|toast|amb-panel|dropdown|tooltip|sheet|drawer|aviso-flot|overlay-box|ficha|carpeta',s): return 'modal'
    return 'default'

PROP_ROLE = [(re.compile(r'^background(-color|-image)?$'),'bg'),(re.compile(r'^(color|fill|stroke|caret-color|-webkit-text-fill-color)$'),'txt'),
             (re.compile(r'^(border(-top|-bottom|-left|-right)?(-color)?|outline(-color)?|border-(block|inline)(-start|-end)?(-color)?)$'),'border'),
             (re.compile(r'^(box-shadow|text-shadow)$'),'shadow')]
def role(p):
    for r,n in PROP_ROLE:
        if r.match(p): return n
    return None

def transform(decls, sel):
    ctx=ctx_of(sel)
    bgtxt=' '.join(v for p,v,_ in decls if role(p)=='bg').lower()
    ongold = bool(re.search(r'b49a62|d4c39a|var\(--dorado|c9a84c|#2b2a26|#000\b|#111|rgba\(14,14,22|var\(--negro|#3a3229|#1a1a1a|c0392b|4f9d4f|3f8a3f|#e1306c|#25d366|#0a66c2|#4285f4|#9b59b6|#16a085|#2f6fb0|#cc8a2b|#d07070|#a8741c|#7ab648|#e67e22', bgtxt))
    out=[]
    for p,v,imp in decls:
        r=role(p)
        if not r: continue
        if '${' in v or "'+" in v: continue
        fn={'bg':m_bg,'txt':m_txt,'border':m_border,'shadow':m_shadow}[r]
        c2 = 'ongold' if (r=='txt' and ongold) else ctx
        changed=[False]
        def rep(m):
            n=fn(m.group(0),c2)
            if n is None: return m.group(0)
            changed[0]=True; return n
        nv=COLOR_RE.sub(rep,v)
        if not changed[0]:
            if COLOR_RE.search(v) or 'var(--' in v: out.append(('__keep__'+p, v.strip(), imp))
            continue
        prop=p
        if r=='border' and p.startswith('border') and not p.endswith('color'):
            cols=[n for n in re.findall(r'var\(--o-[\w-]+\)|rgba\([^)]*\)|#[0-9a-fA-F]{3,8}\b',nv)]
            if not cols: continue
            prop=p+'-color'; nv=cols[-1]
        if r=='border' and p.startswith('outline') and not p.endswith('color'):
            cols=re.findall(r'var\(--o-[\w-]+\)|rgba\([^)]*\)|#[0-9a-fA-F]{3,8}\b',nv)
            if not cols: continue
            prop='outline-color'; nv=cols[-1]
        if r=='bg' and p=='background' and not re.search(r'gradient|url\(',nv):
            # solo color: usar background-color para no pisar imágenes en línea
            if re.fullmatch(r'\s*(var\(--o-[\w-]+\)|rgba\([^)]*\)|#[0-9a-fA-F]{3,8})\s*',nv): prop='background-color'
        out.append((prop,nv.strip(),imp))
    if not any(not p.startswith('__keep__') for p,_,_ in out): return []
    res=[]
    for p,v,imp in out:
        if p.startswith('__keep__'):
            p=p[8:]
            if p.startswith('border') and not p.endswith('color'): continue
            if p.startswith('outline') and not p.endswith('color'): continue
        res.append((p,v,imp))
    return res

def strip_comments(t): return re.sub(r'/\*.*?\*/','',t,flags=re.S)
def parse_css(t):
    """devuelve lista de (media, selector, decls)"""
    t=strip_comments(t); res=[]; i=0; n=len(t)
    def block(i, media):
        while i<n:
            j=t.find('{',i); k=t.find('}',i)
            if j==-1 or (k!=-1 and k<j): return k+1 if k!=-1 else n
            head=t[i:j].strip()
            if head.startswith('@media') or head.startswith('@supports'):
                i=block(j+1, head); continue
            # buscar cierre de este bloque (sin anidamiento salvo keyframes)
            depth=1; m=j+1
            while m<n and depth:
                if t[m]=='{': depth+=1
                elif t[m]=='}': depth-=1
                m+=1
            body=t[j+1:m-1]
            if not head.startswith('@'):
                decls=[]
                for d in body.split(';'):
                    if ':' not in d: continue
                    p,v=d.split(':',1); p=p.strip().lower(); v=v.strip()
                    imp='!important' in v; v=v.replace('!important','').strip()
                    decls.append((p,v,imp))
                res.append((media,head,decls))
            i=m
        return n
    block(0,None); return res

def prefix(sel, scope):
    out=[]
    for s in [x.strip() for x in sel.split(',')]:
        if not s: continue
        if SKIP_SEL.search(s): continue
        if s.startswith(':root'): continue
        if re.match(r'html\b',s): out.append(scope+s[4:])
        else: out.append(scope+' '+s)
    return out

def gen(css, scope, label):
    rules=parse_css(css); lines=[]; cur=None
    blocks=[]
    vs=[]
    for media,sel,decls in rules:
        if media or sel.strip()!=':root': continue
        for p,v,imp in decls:
            if not p.startswith('--'): continue
            m=COLOR_RE.fullmatch(v.strip())
            if not m: continue
            c=parse(v.strip()); k=key(c)
            if k=='000000' or c[3]<1: continue
            if re.search(r'negro|panel|fondo|bg|sombra|borde',p): continue
            if k in GOLDS: nv='var(--o-dorado)'
            elif k in GOLDS_L: nv='var(--o-dorado-claro)'
            elif k in TXT: nv=TXT[k]
            else: continue
            vs.append('%s: %s;'%(p,nv))
    if vs: blocks.append((None, scope+' { '+' '.join(vs)+' }'))
    for media,sel,decls in rules:
        sels=prefix(sel,scope)
        if not sels: continue
        nd=transform(decls,sel)
        if not nd: continue
        body='; '.join('%s: %s%s'%(p,v,' !important' if imp else '') for p,v,imp in nd)
        blocks.append((media, ',\n'.join(sels)+' { '+body+'; }'))
    out=['/* ── %s ── */'%label]
    for media,txt in blocks:
        if media: out.append(media+' {\n'+txt+'\n}')
        else: out.append(txt)
    return '\n'.join(out)

parts=[]
for p in PAGES:
    t=open(os.path.join(ROOT,p+'.html'),encoding='utf-8').read()
    css='\n'.join(re.findall(r'<style[^>]*>(.*?)</style>',t,re.S))
    parts.append(gen(css,'html[data-theme="oscuro"][data-pagina="%s"]'%p, p+'.html'))
for f in SHARED_CSS:
    parts.append(gen(open(os.path.join(ROOT,f),encoding='utf-8').read(),'html[data-theme="oscuro"]',f))
for f in SHARED_JS:
    t=open(os.path.join(ROOT,f),encoding='utf-8').read()
    lits=re.findall(r"'((?:[^'\\]|\\.)*)'",t)
    css=''.join(l.replace("\\'","'") for l in lits if re.search(r'\{[^{}]*:[^{}]*\}',l) or l.startswith('@media'))
    parts.append(gen(css,'html[data-theme="oscuro"]',f+' (estilos que inyecta el script)'))

# ── estilos escritos directamente en el HTML (style="…") ──
att=['/* ── estilos en línea (style="...") ── */']
def forms(prop,hexs):
    o=[]
    ext=[]
    for h in hexs:
        if h.startswith('#') and len(h) in (4,7):
            c=hx(h); ext.append('rgb(%d, %d, %d)'%c[:3])
    for h in list(hexs)+ext:
        for sp in ('',' '):
            o.append('html[data-theme="oscuro"] [style*="%s:%s%s"]'%(prop,sp,h))
    return o
groups={}
for k,v in TXT.items():
    groups.setdefault(v,[]).append(k)
for v,ks in groups.items():
    hs=[]
    for k in ks:
        hs.append('#'+k)
        if k[0]==k[1] and k[2]==k[3] and k[4]==k[5]: hs.append('#'+k[0]+k[2]+k[4])
    att.append(',\n'.join(forms('color',hs))+' { color: %s !important; }'%v)
att.append(',\n'.join(forms('background',['#fff','#ffffff','rgba(255,255,255','#fdfcfa','white'])+forms('background-color',['#fff','#ffffff','rgba(255,255,255','#fdfcfa']))+' { background-color: var(--o-sup-2) !important; }')
att.append(',\n'.join(forms('background',['#faf9f6'])+forms('background-color',['#faf9f6']))+' { background-color: var(--o-fondo) !important; }')
att.append(',\n'.join(forms('background',['rgba(0,0,0,0.0','#efece5','#f5efe3']))+' { background-color: rgba(0,0,0,0.22) !important; }')
att.append(',\n'.join(forms('border',['1px solid rgba(0,0,0','1px dashed rgba(0,0,0'])+forms('border-bottom',['1px solid rgba(0,0,0','1px solid #ebe8e1','1px solid #efece5'])+forms('border-top',['1px solid rgba(0,0,0','1px solid #ebe8e1','1px solid #efece5']))+' { border-color: var(--o-borde-fuerte) !important; }')
parts.append('\n'.join(att))
print('\n\n'.join(parts))
