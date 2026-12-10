"""Nomes (e nível) dos traços e características do que não é SRD no dnd5e.wikidot.com, para o esqueleto
das concessões. Guarda SÓ o nome e o nível — nenhuma descrição.
Uso: python -I trait_names.py <indice.json> <saida.json>"""
import html, json, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = 'https://dnd5e.wikidot.com'
UA = 'Mozilla/5.0 (campaign-wiki indexer)'

def get(path, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(BASE + path, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception:
            if i == tries - 1: return ''
            time.sleep(2 + 2 * i)

clean = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()
LV = re.compile(r'\b(\d{1,2})(?:st|nd|rd|th) level')

def body(h):
    i = h.find('id="page-content"')
    if i < 0: return ''
    j = h.find('id="page-info-break"', i)
    return h[i:j if j > 0 else None]

def level_after(c, pos):
    m = LV.search(clean(c[pos:pos + 400])[:220])
    return int(m.group(1)) if m else None

SKIP_RACE = {'ability score increase', 'ability score increases', 'age', 'alignment', 'size', 'speed', 'languages', 'creature type', 'subrace', 'subraces'}

def race(h):
    """Os traços do primeiro bloco (a versão mais nova vem primeiro): <strong>Nome.</strong> até o próximo livro (h1)."""
    c = body(h)
    h1 = [m for m in re.finditer(r'<h1[^>]*>', c)]
    if h1:
        start = h1[0].end()
        block = c[start:h1[1].start()] if len(h1) > 1 else c[start:]
    else:
        src = c.find('Source:')
        if src < 0: return []
        block = c[src:]
    out = []
    for m in re.finditer(r'<strong>(.*?)</strong>', block, re.S):
        n = clean(m.group(1)).rstrip('.').strip()
        if not n or n.lower() in SKIP_RACE or len(n) > 40 or n.endswith(':') or len(n.split()) > 6: continue
        if n not in [x['n'] for x in out]: out.append({'n': n})
    return out

def subclass(h):
    c = body(h)
    out = []
    for m in re.finditer(r'<h3[^>]*>(.*?)</h3>', c, re.S):
        n = clean(m.group(1))
        if not n or len(n) > 60: continue
        out.append({'n': n, 'lv': level_after(c, m.end())})
    return out

def background(h):
    c = body(h)
    heads = [(int(m.group(1)), clean(m.group(2)), m.start(), m.end()) for m in re.finditer(r'<h(\d)[^>]*>(.*?)</h\1>', c, re.S)]
    for _, n, _, _ in heads:
        if n.lower().startswith('feature:'): return n.split(':', 1)[1].strip()
    for k, (lv, n, _, _) in enumerate(heads):
        if lv == 1 and n.lower() in ('feature', 'features'):
            # a característica é a última seção sem tabela (as variantes e tabelas vêm antes)
            last = ''
            for j in range(k + 1, len(heads)):
                lv2, n2, _, end = heads[j]
                if lv2 == 1: break
                nxt = heads[j + 1][2] if j + 1 < len(heads) else len(c)
                if '<table' not in c[end:nxt]: last = n2
            if last: return last
    m = re.search(r'<strong>\s*Feature:\s*(.*?)</strong>', c, re.S)
    return clean(m.group(1)).rstrip('.') if m else ''

def artificer(h):
    c = body(h)
    out = []
    for m in re.finditer(r'<h3[^>]*>(.*?)</h3>', c, re.S):
        n = clean(m.group(1))
        if not n or len(n) > 60: continue
        out.append({'n': n, 'lv': level_after(c, m.end()) or 1})
    return out

def main(idx_path, dest):
    idx = json.load(open(idx_path, encoding='utf-8'))
    as_list = lambda v: v if isinstance(v, list) else list(v.values())
    jobs = []
    for r in as_list(idx['races']): jobs.append(('races', r['slug'], f"/lineage:{r['slug']}", race))
    only = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
    for s in as_list(idx['subclasses']): jobs.append(('subclasses', f"{s['cls']}:{s['slug']}", f"/{s['cls']}:{s['slug']}", subclass))
    for b in as_list(idx['backgrounds']): jobs.append(('backgrounds', b['slug'], f"/background:{b['slug']}", background))
    jobs.append(('classes', 'artificer', '/artificer', artificer))
    if only: jobs = [j for j in jobs if j[0] in only]
    try: out = json.load(open(dest, encoding='utf-8'))
    except Exception: out = {}
    for k in ('races', 'subclasses', 'backgrounds', 'classes'): out.setdefault(k, {})
    def one(j):
        kind, key, path, fn = j
        h = get(path); time.sleep(0.15)
        return kind, key, (fn(h) if h else None)
    with ThreadPoolExecutor(4) as ex:
        for kind, key, val in ex.map(one, jobs):
            if val: out[kind][key] = val
            else: print('vazio:', kind, key, file=sys.stderr)
    json.dump(out, open(dest, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in out.items()})

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
