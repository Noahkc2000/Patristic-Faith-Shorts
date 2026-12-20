# -*- coding: utf-8 -*-
"""A small Word-file writer with no extra packages (2026-12-20). Used by make_top50.py so the document can be loaded
into an online doc (and from there copied to Google Docs) without retyping. blocks = the same list make_top50 builds:
('h1'|'h2'|'h3', text) ('p', text) ('ul', [text]) ('code', text) ('table', header, rows). **bold** and [text](url) work."""
import re, zipfile
from xml.sax.saxutils import escape

W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
TOK = re.compile(r'(\*\*.+?\*\*|\[[^\]]+\]\(https?://[^)]+\))')


def write_docx(blocks, path, title='Document'):
    rels = []

    def run(t, bold=False, mono=False, link=False):
        rp = ''
        if bold: rp += '<w:b/>'
        if mono: rp += '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="19"/>'
        if link: rp += '<w:rStyle w:val="Hyperlink"/><w:color w:val="1155CC"/><w:u w:val="single"/>'
        return f'<w:r>{"<w:rPr>" + rp + "</w:rPr>" if rp else ""}<w:t xml:space="preserve">{escape(t)}</w:t></w:r>'

    def inline(t, bold=False):
        out = []
        for part in TOK.split(t):
            if not part: continue
            if part.startswith('**') and part.endswith('**') and len(part) > 4:
                out.append(run(part[2:-2], bold=True))
            elif part.startswith('[') and '](' in part and part.endswith(')'):
                txt, url = part[1:-1].split('](', 1)
                rels.append(url)
                out.append(f'<w:hyperlink r:id="rId{100 + len(rels)}">{run(txt, link=True)}</w:hyperlink>')
            else:
                out.append(run(part, bold=bold))
        return ''.join(out)

    def para(t, style=None, bullet=False, bold=False):
        pp = ''
        if style: pp += f'<w:pStyle w:val="{style}"/>'
        if bullet: pp += '<w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'
        return f'<w:p>{"<w:pPr>" + pp + "</w:pPr>" if pp else ""}{inline(t, bold)}</w:p>'

    BORD = ''.join(f'<w:{s} w:val="single" w:sz="4" w:space="0" w:color="999999"/>' for s in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'))

    def table(rows_xml):
        return f'<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>{BORD}</w:tblBorders></w:tblPr>{rows_xml}</w:tbl><w:p/>'

    def cell(inner, shade=None):
        tp = f'<w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="{shade}"/></w:tcPr>' if shade else ''
        return f'<w:tc>{tp}{inner}</w:tc>'

    body = []
    for b in blocks:
        k = b[0]
        if k in ('h1', 'h2', 'h3'): body.append(para(b[1], style='Heading' + k[1]))
        elif k == 'p': body.append(para(b[1]))
        elif k == 'ul': body += [para(x, bullet=True) for x in b[1]]
        elif k == 'code':
            inner = ''.join(f'<w:p>{run(line, mono=True)}</w:p>' for line in b[1].split('\n'))
            body.append(table(f'<w:tr>{cell(inner, "F4F1EA")}</w:tr>'))
        elif k == 'table':
            head = '<w:tr>' + ''.join(cell(para(c, bold=True), 'EFE3C8') for c in b[1]) + '</w:tr>'
            rows = ''.join('<w:tr>' + ''.join(cell(para(c)) for c in r) + '</w:tr>' for r in b[2])
            body.append(table(head + rows))
    doc = (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document {W}><w:body>{"".join(body)}'
           '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1200" w:right="1200" w:bottom="1200" w:left="1200" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>'
           '</w:body></w:document>')

    def hstyle(n, sz, color):
        return (f'<w:style w:type="paragraph" w:styleId="Heading{n}"><w:name w:val="heading {n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>'
                f'<w:pPr><w:keepNext/><w:spacing w:before="{360 - 60 * n}" w:after="120"/><w:outlineLvl w:val="{n - 1}"/></w:pPr>'
                f'<w:rPr><w:b/><w:color w:val="{color}"/><w:sz w:val="{sz}"/></w:rPr></w:style>')
    styles = (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles {W}>'
              '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="22"/></w:rPr></w:rPrDefault>'
              '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'
              '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
              + hstyle(1, 44, '1B1611') + hstyle(2, 32, '1B1611') + hstyle(3, 26, '1F3A93') +
              '<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="720"/><w:contextualSpacing/></w:pPr></w:style>'
              '<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="1155CC"/><w:u w:val="single"/></w:rPr></w:style>'
              '</w:styles>')
    numbering = (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering {W}>'
                 '<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/>'
                 '<w:lvlText w:val="&#8226;"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>'
                 '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>')
    R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    docrels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
               f'<Relationship Id="rId1" Type="{R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="{R}/numbering" Target="numbering.xml"/>'
               + ''.join(f'<Relationship Id="rId{101 + i}" Type="{R}/hyperlink" Target="{escape(u, {chr(34): "&quot;"})}" TargetMode="External"/>' for i, u in enumerate(rels))
               + '</Relationships>')
    ctypes = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
              '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
              '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
              '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
              '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>'
              '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>')
    toprels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
               f'<Relationship Id="rId1" Type="{R}/officeDocument" Target="word/document.xml"/>'
               '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>')
    core = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
            f'xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>{escape(title)}</dc:title></cp:coreProperties>')
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml', ctypes)
        z.writestr('_rels/.rels', toprels)
        z.writestr('docProps/core.xml', core)
        z.writestr('word/document.xml', doc)
        z.writestr('word/styles.xml', styles)
        z.writestr('word/numbering.xml', numbering)
        z.writestr('word/_rels/document.xml.rels', docrels)
    return len(rels)
