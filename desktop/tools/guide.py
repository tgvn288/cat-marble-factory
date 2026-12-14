"""Render the project's Chinese player guide for the EXE and offline readers."""
from base64 import b64encode
from html import escape
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

desktop = Path(__file__).resolve().parents[1]
game = desktop.parent
output = desktop / 'build'
manual = output / '游戏说明.html'
data = output / 'Windows版' / 'Data' / 'Handbook.pak'
source = game / '游戏说明.md'


def inline(text):
    """Only support the small Markdown subset used by the player guide."""
    text = escape(text)
    text = re.sub(r'\x60([^\x60]+)\x60', r'<kbd>\1</kbd>', text)
    return re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', text)


def render(text):
    pictures = {}
    chapters, body = [], []
    title, group = '', ''

    def end_group():
        nonlocal group
        if group:
            body.append('</tbody></table></div>' if group == 'table' else '</' + group + '>')
            group = ''

    for raw in text.splitlines():
        line = raw.strip()
        kind = ('table' if line.startswith('|') else 'ul' if line.startswith('- ') else
                'ol' if re.match(r'^\d+\. ', line) else '')
        if group and group != kind:
            end_group()
        if not line:
            continue
        if line.startswith('# '):
            title = escape(line[2:])
            body.append('<h1 id="start-book">' + title + '</h1>')
        elif line.startswith('## '):
            if chapters:
                body.append('</section>')
            link = 'chapter-' + str(len(chapters) + 1)
            heading = escape(line[3:])
            chapters.append(f'<a href="#{link}"><span>{len(chapters)+1:02}</span>{heading}</a>')
            body.append(f'<section id="{link}"><h2>{heading}</h2>')
        elif line.startswith('### '):
            body.append('<h3>' + inline(line[4:]) + '</h3>')
        elif line.startswith('!['):
            image = re.fullmatch(r'!\[([^\]]+)\]\(docs/images/([a-z0-9-]+\.png)\)', line)
            if not image:
                raise ValueError('Invalid screenshot link ' + line)
            caption, name = image.groups()
            pictures[name] = (game / 'docs' / 'images' / name).read_bytes()
            if not pictures[name].startswith(b'\x89PNG\r\n\x1a\n'):
                raise ValueError(name)
            label = escape(caption)
            body.append(f'<figure><img src="manual/{name}" alt="{label}" width="1280" height="720" loading="lazy" decoding="async"><figcaption>{label}</figcaption></figure>')
        elif kind == 'table':
            if re.fullmatch(r'[|\s:-]*', line):
                continue
            cells = [inline(v.strip()) for v in line.strip('|').split('|')]
            if not group:
                group = kind
                width = len(cells)
                body.append('<div class="table-wrap"><table><thead><tr>' +
                            ''.join(f'<th scope="col">{v}</th>' for v in cells) + '</tr></thead><tbody>')
            else:
                if len(cells) != width:
                    raise ValueError('Invalid number of table columns ' + line)
                body.append('<tr>' + ''.join(f'<td>{v}</td>' for v in cells) + '</tr>')
        elif kind:
            if not group:
                group = kind
                body.append('<' + kind + '>')
            body.append('<li>' + inline(line.split(' ', 1)[1]) + '</li>')
        else:
            body.append('<p>' + inline(line) + '</p>')
    end_group()
    if not title or not chapters:
        raise ValueError('Expected a title and chapters')
    body.append('</section>')
    pictures['logo.png'] = (game / 'art' / 'logo.png').read_bytes()
    nav = ('<nav aria-label="章节"><a class="book-home" href="#start-book">'
           '<img src="manual/logo.png" width="248" height="76" alt="猫猫弹珠厂"></a>'
           + ''.join(chapters) + '</nav>')
    return title, nav + '<article>' + '\n'.join(body) + '</article>', pictures


def as_data(blob):
    return 'data:image/png;base64,' + b64encode(blob).decode('ascii')


def build():
    text = source.read_text(encoding='utf-8')
    version = json.loads((game / 'game.modules.json').read_text(encoding='utf-8'))['version']
    if version not in text[:160] or version not in (desktop / '快速开始.txt').read_text(encoding='utf-8')[:120]:
        raise ValueError('Update both guides to version ' + version)
    title, fragment, pictures = render(text)
    data.parent.mkdir(parents=True, exist_ok=True)
    # This archive is opened on the first F1 request, never during startup.
    pending = data.with_suffix('.building')
    with ZipFile(pending, 'w') as z:
        files = {'guide.html': fragment.encode('utf-8'), **pictures}
        for name, blob in files.items():
            info = ZipInfo('manual/' + name, date_time=(2026, 1, 1, 0, 0, 0))
            z.writestr(info, blob, compress_type=ZIP_DEFLATED, compresslevel=7)
    if data.exists() and data.read_bytes() == pending.read_bytes():
        pending.unlink()
    else:
        pending.replace(data)
    offline = re.sub(r'src="manual/([a-z0-9-]+\.png)"',
                     lambda m: 'src="' + as_data(pictures[m.group(1)]) + '"', fragment)
    css = (desktop / 'assets' / 'guide.css').read_text(encoding='utf-8')
    icon = as_data((game / 'art' / 'favicon.png').read_bytes())
    html = f"""<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>{title} · {version}</title>
<link rel="icon" href="{icon}">
<style>body{{margin:0;background:#19152c}}{css}</style></head>
<body><main class="book">{offline}</main></body></html>"""
    manual.write_text(html, encoding='utf-8')
    print('Guide', version, '-', len(pictures) - 1, 'screenshots,', data.stat().st_size, 'bytes packed')


if __name__ == '__main__':
    build()
