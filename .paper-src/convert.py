"""Convert Paper JSX exports into TSX page components (1:1 markup)."""
import re, sys, os

SRC = os.path.dirname(__file__)
OUT = os.path.join(SRC, "..", "components", "v2", "pages")
os.makedirs(OUT, exist_ok=True)

TAG = re.compile(r"<(/?)([A-Za-z][\w.]*)((?:[^>{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*?)(/?)>", re.S)


def tokens(s):
    """Yield (start, end, kind, name) for every tag; kind in open/close/self."""
    for m in TAG.finditer(s):
        close, name, _attrs, selfc = m.group(1), m.group(2), m.group(3), m.group(4)
        kind = "close" if close else ("self" if selfc else "open")
        yield m.start(), m.end(), kind, name


def subtrees(s):
    """Return list of (start, end) spans for every element."""
    stack, spans = [], []
    for st, en, kind, name in tokens(s):
        if kind == "open":
            stack.append(st)
        elif kind == "close":
            spans.append((stack.pop(), en))
        else:
            spans.append((st, en))
    return spans


def smallest(s, pred):
    best = None
    for a, b in subtrees(s):
        seg = s[a:b]
        if pred(seg) and (best is None or b - a < best[1] - best[0]):
            best = (a, b)
    return best


def is_nav(seg):
    head = seg[: seg.find(">") + 1]
    return "position: 'absolute'" in head and "feluda." in seg and ("Try Feluda" in seg or "Open Feluda" in seg) and "Review" in seg


def is_footer(seg):
    head = seg[: seg.find(">") + 1]
    return "THE CASE FILE · MONTHLY" in seg and "All systems operational" in seg and "paddingTop: '80px'" in head


LINKS = {
    "Continue with Puku": "https://puku.sh/login",
    "Open your workspace": "https://puku.sh/feluda",
    "Get Feluda with Puku Team": "https://puku.sh/upgrade?plan=team",
    "Start with Puku Team": "https://puku.sh/upgrade?plan=team",
    "See a sample report": "/attack",
    "Read the docs": "/docs",
    "Website": "/",
    "Sign in": "https://puku.sh/login",
    "Sign in →": "https://puku.sh/login",
    "Open Feluda": "https://puku.sh/feluda",
    "Install GitHub App": "https://puku.sh/feluda/install",
    "Read the release notes": "/changelog",
    "Join the waitlist": "/roadmap",
    "Edit on GitHub ↗": "https://github.com/puku-sh",
}


def text_of(seg):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]*>", " ", seg)).strip()


def linkify(s):
    for label, href in LINKS.items():
        while True:
            best = None
            linked = [(a, b) for a, b in subtrees(s) if s.startswith("<a data-l=", a)]
            for a, b in subtrees(s):
                if any(la <= a and b <= lb for la, lb in linked):
                    continue
                seg = s[a:b]
                if not seg.startswith("<div") or 'data-l=' in seg[:200]:
                    continue
                head = seg[: seg.find(">") + 1]
                if text_of(seg) != label or ("height:" not in head and "display: 'flex'" not in head):
                    continue
                if best is None or b - a > best[1] - best[0]:
                    best = (a, b)
            if not best:
                break
            a, b = best
            seg = s[a:b]
            ext = href.startswith("http")
            attrs = f'<a data-l="1" className="lnk" href="{href}"' + (' target="_blank" rel="noreferrer"' if ext and "puku.sh/" in href and "github" in href else "")
            seg = attrs + seg[4:-6] + "</a>"
            s = s[:a] + seg + s[b:]
    return s


def tree(s):
    """Return list of nodes: dict(start,end,head_end,children)."""
    stack, nodes = [], []
    for st, en, kind, name in tokens(s):
        if kind == "open":
            n = {"s": st, "h": en, "kids": []}
            if stack: stack[-1]["kids"].append(n)
            stack.append(n)
        elif kind == "close":
            n = stack.pop(); n["e"] = en; nodes.append(n)
        else:
            n = {"s": st, "h": en, "e": en, "kids": []}
            if stack: stack[-1]["kids"].append(n)
            nodes.append(n)
    return nodes


ACTIVE = ("backgroundColor: '#242620'", "borderColor: '#B0B3FC", "borderLeftColor: '#B0B3FC'", "backgroundColor: 'var(--color-hover)'")


def mark(s):
    """Insert data-fx attributes on interactive groups (insert from the end backwards)."""
    inserts = []
    for n in tree(s):
        head = s[n["s"]:n["h"]]
        if not head.startswith("<div") or "data-fx" in head: continue
        kids = [k for k in n["kids"] if s[k["s"]:k["s"]+4] in ("<div", "<a d")]
        if 2 <= len(kids) <= 8 and len(kids) == len(n["kids"]):
            act = [k for k in kids if any(a in s[k["s"]:k["h"]] for a in ACTIVE)]
            if len(act) == 1:
                inserts.append((n["s"] + 4, ' data-fx="seg"'))
    for label, fx in (("% feluda attack", "term"), ("Watch Feluda close a case", "play")):
        span = smallest(s, lambda seg, l=label: seg.startswith("<div") and l in seg)
        if span: inserts.append((span[0] + 4, f' data-fx="{fx}"'))
    m = re.search(r"<div(?= style=\{\{ backgroundImage: 'url\(https://app\.paper\.design/file-assets/[A-Z0-9]+/01M8TT91RN9)", s)
    if m: inserts.append((m.start() + 4, ' data-fx="three"'))
    for pos, txt in sorted(inserts, reverse=True):
        s = s[:pos] + txt + s[pos:]
    return s


def escape_text(s):
    """Escape bare > and } in JSX text runs (outside tags and {...})."""
    out, i, n = [], 0, len(s)
    spans = [(m.start(), m.end()) for m in TAG.finditer(s)]
    si = 0
    while i < n:
        if si < len(spans) and i == spans[si][0]:
            out.append(s[spans[si][0]:spans[si][1]]); i = spans[si][1]; si += 1; continue
        c = s[i]
        if c == "{":
            depth, j = 0, i
            while j < n:
                if s[j] == "{": depth += 1
                elif s[j] == "}":
                    depth -= 1
                    if depth == 0: break
                j += 1
            out.append(s[i:j + 1]); i = j + 1; continue
        if c == ">": out.append("{'>'}")
        elif c == "}": out.append("{'}'}")
        else: out.append(c)
        i += 1
    return "".join(out)


def convert(name, comp):
    s = open(os.path.join(SRC, name + ".jsx")).read().strip()
    if s.startswith("("): s = s[1:]
    if s.endswith(")"): s = s[:-1]
    s = s.strip()
    while (span := smallest(s, is_nav)):
        s = s[: span[0]] + s[span[1]:]
    span = smallest(s, is_footer)
    if span:
        s = s[: span[0]] + "<SiteFooter />" + s[span[1]:]
    s = linkify(s)
    s = mark(s)
    s = re.sub(r"https://app\.paper\.design/file-assets/[A-Z0-9]+/", "/paper/", s)
    s = escape_text(s)
    # root canvas: let it fill the fit wrapper
    s = s.replace("height: 'fit-content', ", "", 1)
    code = (
        "/* Generated 1:1 from Paper (Marketing site 2.0). Edit via .paper-src/convert.py */\n"
        "import SiteFooter from \"@/components/v2/SiteFooter\";\n\n"
        f"export default function {comp}() {{\n  return (\n    {s}\n  );\n}}\n"
    )
    open(os.path.join(OUT, comp + ".tsx"), "w").write(code)
    print(comp, "nav removed" if "Try Feluda" not in s else "NAV LEFT", "footer" if span else "NO FOOTER")


PAGES = {
    "home": "HomeOut", "home-signed-in": "HomeIn", "review": "Review", "attack": "Attack",
    "how": "How", "pricing": "Pricing", "model": "Model", "changelog": "Changelog",
    "roadmap": "Roadmap", "about": "About", "docs": "DocsOut", "docs-signed-in": "DocsIn",
}
for k, v in PAGES.items():
    convert(k, v)
