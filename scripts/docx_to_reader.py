"""Convert the book and workbook .docx into Markdown for the portal Reader. Needs python-docx."""
import docx, pathlib, re
from docx.table import Table
from docx.oxml.ns import qn
OUT = pathlib.Path("website/public/content/books")
MONO = ("courier", "consolas", "mono", "menlo")

def mono(p):
    runs = [r for r in p.runs if r.text.strip()]
    return bool(runs) and all(any(m in (r.font.name or "").lower() for m in MONO) for r in runs)

def inline(p):
    return "".join(f"`{r.text}`" if any(m in (r.font.name or "").lower() for m in MONO) and r.text.strip() else r.text for r in p.runs).replace("``", "").replace("\n", " ").strip()

for name in ("main-book", "companion-workbook"):
    d = docx.Document(f"books/{name}.docx"); out = []; started = False; n = 0
    for block in d.iter_inner_content():
        if isinstance(block, Table):
            if not started: continue
            if len(block.columns) == 1 and len(block.rows) == 1:
                ps = block.cell(0, 0).paragraphs
                code = sum(mono(p) for p in ps) > len([p for p in ps if p.text.strip()]) / 2
                if code: out.append("```\n" + "\n".join(p.text for p in ps).strip("\n") + "\n```")
                else: out += ["> " + inline(p) for p in ps if p.text.strip()]
            else:
                rows = ["| " + " | ".join(" ".join(inline(p) for p in c.paragraphs).replace("|", "/") for c in r.cells) + " |" for r in block.rows]
                rows.insert(1, "|" + "---|" * len(block.columns))
                out.append("\n".join(rows))
            continue
        style = block.style.name
        if style.startswith("Heading"):
            started = True
            out.append("#" * min(int(style.split()[-1]), 3) + " " + block.text.strip())
        if not started: continue
        for blip in block._p.iter(qn("a:blip")):
            part = d.part.related_parts[blip.get(qn("r:embed"))]; n += 1
            file = f"{name}-{n}.{part.partname.ext}"
            (OUT / file).write_bytes(part.blob); out.append(f"![Figure {n}]({file})")
        if not style.startswith("Heading") and block.text.strip():
            out.append(("- " if style.startswith("List") else "") + inline(block))
    md = re.sub(r"(?m)^(- .*)\n\n(?=- )", r"\1\n", "\n\n".join(out))
    (OUT / f"{name}.md").write_text(md + "\n", encoding="utf-8")
    print(name, len(md.split()), "words", md.count("```") // 2, "code blocks", n, "figures")
