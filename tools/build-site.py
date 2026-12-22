#!/usr/bin/env python3
"""Claude artifact (ганц HTML) -> бие даасан статик сайт.

Хэрэглээ:
    python3 tools/build-site.py [src/artifact.html] [--out site] [--url https://user.github.io/shine-jil-urilga/]

--url өгвөл og:image, og:url бүрэн хаягтай болно (Facebook, Messenger-т хэрэгтэй).
Эх файл өөрчлөгдсөн тул аль нэг солих хэсэг олдохгүй бол скрипт алдаа өгч зогсоно.
"""
import argparse, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Сайт дээрх «загвар захиалах бол холбогдоорой» хэсгийн имэйл (artifact-ын утгыг үргэлж дарна)
CONTACT = 'luwsannyam210@gmail.com'

# Хэрэглэгчийн хүссэн үгийн засвар (artifact-д байвал сайтад солино)
TEXT_FIX = [('квиз', 'күйз'), ('Квиз', 'Күйз')]

DESC = ('Хэдэн асуултад хариулаад шинэ жилийн урилгаа зураг, видео болгон татаж, '
        'уншуулахад дуутай 3D урилга нээгддэг QR код хийгээрэй.')

SAVE_JS = r'''const inApp=/FBAN|FBAV|FB_IAB|Instagram|Line\/|KAKAOTALK|MicroMessenger/i.test(navigator.userAgent);
async function saveFile(fn,data){
 if(inApp||!('download' in HTMLAnchorElement.prototype))return false;
 try{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');
  a.href=u;a.download=fn;a.rel='noopener';a.style.display='none';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),60000);toast('Татаж авлаа: '+fn);return true}
 catch(e){return false}
}'''


def sub(text, pattern, repl, name, flags=re.S, literal=True):
    """Нэг удаа яг таарах ёстой солилт."""
    if literal:
        n = text.count(pattern)
        if n != 1:
            sys.exit(f'[build-site] "{name}" хэсэг {n} удаа олдлоо (1 байх ёстой). Эх файл өөрчлөгдсөн байж магадгүй.')
        return text.replace(pattern, repl)
    new, n = re.subn(pattern, lambda m: repl, text, flags=flags)
    if n != 1:
        sys.exit(f'[build-site] "{name}" хэсэг {n} удаа олдлоо (1 байх ёстой). Эх файл өөрчлөгдсөн байж магадгүй.')
    return new


def transform(html, url):
    abs_ = (lambda p: url.rstrip('/') + '/' + p) if url else (lambda p: p)
    head = f'''<script src="analytics.js" defer></script>
<meta name="description" content="{DESC}">
<meta name="theme-color" content="#b0102c">
<meta property="og:type" content="website">
<meta property="og:locale" content="mn_MN">
<meta property="og:site_name" content="Шинэ жилийн урилга">
<meta property="og:title" content="Танд шинэ жилийн урилга ирлээ">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="{abs_('og.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Шинэ жилийн өнгөлөг урилга">
{f'<meta property="og:url" content="{url}">' if url else ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Урилга">'''
    html = sub(html, r'<meta name="claude:search"[^>]*>', head, 'claude:search meta', literal=False)

    # downloads capability -> энгийн <a download> / Blob URL
    html = sub(html, r"let dlx=null;\s*\(async\(\)=>\{try\{dlx=await window\.claude[^\n]*\n"
                     r"async function saveFile\(fn,data\)\{.*?\n\}\n", SAVE_JS + '\n', 'dlx/saveFile', literal=False)
    html = sub(html, r"if\(dlx\)\{try\{await dlx\.save\(\{filename:(`[^`]*`),data:z\}\);.*?\}\}\}\n",
               '', 'ZIP dlx.save', literal=False)
    # «Илгээх» (зочин бүрт): хуваалцах боломжгүй үед зургийг татах
    html = sub(html, r"if\(dlx\)\{try\{await dlx\.save\(\{filename:fn,data:b\}\);saved=true\}.*?\}\}\}",
               'saved=await saveFile(fn,b);', 'send dlx.save', literal=False)
    # ZIP: dlx хэсгийг арилгасан тул оронд нь saveFile дуудна
    html = sub(html, " const z=zipStore(files);\n",
               " const z=zipStore(files);\n if(await saveFile(`shine-jiliin-urilga-${files.length}-zochin.zip`,z))return;\n",
               'ZIP saveFile')
    if 'dlx' in html:
        sys.exit('[build-site] dlx үлдсэн байна.')

    # QR / холбоос: сайтын өөрийн хаяг
    html = sub(html, r"const SITE='https://claude\.ai/artifact/[^']*';",
               "const SITE=location.origin+location.pathname.replace(/index\\.html$/,'');",
               'SITE', literal=False)
    html = sub(html, r'placeholder="https://claude\.ai/artifact/[^"]*"',
               'placeholder="https://…"', 'site placeholder', literal=False)
    html = sub(html, r'Зочид нээж чадахын тулд (?:энэ хуудсыг claude\.ai дээрх Share цэснээс нийтэд нээлттэй болгоно уу|claude\.ai дээрх «Share» \(Хуваалцах\) товчоор энэ хуудсыг нийтэд нээлттэй болгоорой)\. ',
               'QR код энэ сайтын хаягаар нээгдэх тул зочид нэвтрэх шаардлагагүй. ', 'share hint', literal=False)
    html = sub(html, r'<summary>(?:Хуваалцсан холбоос өөр бол|Нийтийн холбоос тань өөр бол энд оруулна уу)</summary>',
               '<summary>Сайт өөр хаягаар нээгддэг бол</summary>', 'site summary', literal=False)

    # Холбоо барих имэйл: artifact дахь утгыг сайтын тохиргоогоор солино
    if re.search(r"const CONTACT='[^']*';", html):
        html = sub(html, r"const CONTACT='[^']*';", f"const CONTACT='{CONTACT}';", 'CONTACT', literal=False)

    # 24 цагийн формат: <input type="time"> нь утасны хэлээр AM/PM гардаг тул текст талбар болгоно
    n_time = html.count('type="time"')
    html = html.replace('type="time"', 'type="text" inputmode="numeric" maxlength="5" placeholder="ЦЦ:ММ" pattern="([01][0-9]|2[0-3]):[0-5][0-9]" data-t24')
    if n_time:
        html = html.replace('<script src="analytics.js" defer></script>', '<script src="analytics.js" defer></script>\n<script src="time24.js"></script>', 1)

    for a, b in TEXT_FIX:
        html = html.replace(a, b)

    # artifact hot-reload hook -> шууд эхлүүлэх
    html = sub(html, r"window\.claude\?\.hot\?\.snapshot[^\n]*\n[^\n]*window\.claude\?\.hot\?\.ready[^\n]*\n",
               'start({});\n', 'claude.hot', literal=False)
    other = {e for e in re.findall(r'[\w.+-]+@[\w-]+\.[a-z]{2,}\b', html) if e != CONTACT}
    if other:
        sys.exit('[build-site] CONTACT-оос өөр имэйл хаяг сайтад байна (хувийн хаяг байж магадгүй): ' + ', '.join(sorted(other)))
    left = [m.group(0) for m in re.finditer(r'.{40}(window\.claude|claude\.ai|claude:).{40}', html)]
    if left:
        sys.exit('[build-site] claude-д хамаарах зүйл үлдсэн:\n' + '\n'.join(left))
    return html


def vendorize(html):
    """qrcode, three.js-ийг CDN-ээс биш сайтын vendor/ хавтаснаас ачаална."""
    html = sub(html, 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js',
               'vendor/qrcode-generator-1.4.4.js', 'qrcode CDN')
    html = sub(html, "const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';",
               "const THREE_URL=new URL('vendor/three-0.170.0.module.min.js',location.href).href;", 'three CDN')
    # 1797143052+ хувилбарт тээврийн 3D (R3) өөрийн three.js хаягтай; R3U2 (unpkg) нөөц хэвээр үлдэнэ
    html = sub(html, r"const R3U='https://cdn\.jsdelivr\.net/npm/three@0\.170\.0/build/three\.module\.min\.js'",
               "const R3U=new URL('vendor/three-0.170.0.module.min.js',location.href).href", 'R3 three CDN', literal=False)
    # 1797160301+ : GIF кодлогч gifenc (MIT)
    if 'gifenc@1.0.3' in html:
        html = sub(html, "'https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js'",
                   "new URL('vendor/gifenc-1.0.3.esm.js',location.href).href", 'gifenc CDN')
    # 1797328474+ : #u зочны хурдан нээлт — three.js-ийг урьдчилан ачаалах modulepreload
    if "l.rel='modulepreload'" in html:
        html = sub(html, "l.href='https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'",
                   "l.href='vendor/three-0.170.0.module.min.js'", 'three modulepreload')
    # 1797962768+ : face-api — сайт face/face-api.js-ийг өөрөө өгдөг тул CDN нөөц хэрэггүй
    if '@vladmandic/face-api' in html:
        html = sub(html, "catch(e){await fqScript('https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.js')}",
                   "catch(e){throw e}", 'face-api CDN')
    if 'cdn.jsdelivr.net' in html:
        sys.exit('[build-site] jsdelivr хаяг үлдсэн байна: vendorize()-д нэмнэ үү.')
    return html


def extract_r3kit(art):
    """Урилгын artifact-аас r3Kit (бодит 3D загварууд) болон PAL-ийг гаргаж авна."""
    i = art.index('function r3Kit(T,R){')
    j = art.index('{', i); d = 0; st = None; n = len(art)
    while j < n:
        c = art[j]
        if st:
            if c == '\\': j += 2; continue
            if c == st: st = None
        elif c in '"\'`': st = c
        elif c == '/' and art[j+1] == '/': j = art.index('\n', j); continue
        elif c == '/' and art[j+1] == '*': j = art.index('*/', j) + 2; continue
        elif c == '{': d += 1
        elif c == '}':
            d -= 1
            if d == 0: break
        j += 1
    kit = art[i:j+1]
    m = re.search(r'const PAL=\[.*?\n\];', art, re.S)
    return kit + '\n' + m.group(0).replace('const PAL=', 'const PALF=')


def transform_ar(html, art=None):
    """AR туршилтын хуудас (тусдаа artifact) -> site/ar.html"""
    html = sub(html, r'<meta name="claude:search"[^>]*>\s*', '', 'ar claude:search', literal=False)
    html = re.sub(r'<meta name="claude:[^"]*"[^>]*>\s*', '', html)
    html = html.replace('<html>', '<html lang="mn">', 1)
    html = html.replace('<meta charset=utf8>', '<meta charset="utf-8"><link rel="icon" href="favicon.svg" type="image/svg+xml"><script src="analytics.js" defer></script><meta name="theme-color" content="#b0102c">', 1)
    html = sub(html, r"const QRTXT='https://claude\.ai/artifact/[^']*';",
               "const QRTXT=new URL('./',location.href).href;", 'ar QRTXT', literal=False)
    html = sub(html, r"let dlx=null;\(async\(\)=>\{try\{dlx=await window\.claude[^\n]*?\}\)\(\);",
               'let dlx=null;', 'ar dlx', literal=False)
    html = sub(html, 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js', 'vendor/qrcode-generator-1.4.4.js', 'ar qrcode')
    html = sub(html, "'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'", "'./vendor/three-0.170.0.module.min.js'", 'ar three')
    if '/*@@R3KIT@@*/' in html and art:
        html = html.replace('/*@@R3KIT@@*/', extract_r3kit(art), 1)
    left = re.findall(r'.{30}(?:window\.claude|claude\.ai/artifact|cdn\.jsdelivr).{30}', html)
    if left:
        sys.exit('[build-site] ar.html-д үлдсэн: ' + ' | '.join(left))
    return html


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src', nargs='?', default=os.path.join(ROOT, 'src', 'artifact.html'))
    ap.add_argument('--out', default=os.path.join(ROOT, 'site'))
    ap.add_argument('--url', default=os.environ.get('SITE_URL', ''))
    ap.add_argument('--cdn', action='store_true', help='qrcode, three.js-ийг CDN-ээс ачаалах (vendor/ хуулахгүй)')
    a = ap.parse_args()
    url = a.url.strip()
    if url and not url.endswith('/'):
        url += '/'
    html = transform(open(a.src, encoding='utf-8').read(), url)
    if not a.cdn:
        html = vendorize(html)
    os.makedirs(a.out, exist_ok=True)
    vdir = os.path.join(a.out, 'vendor')
    shutil.rmtree(vdir, ignore_errors=True)
    if not a.cdn:
        shutil.copytree(os.path.join(ROOT, 'vendor'), vdir)
    with open(os.path.join(a.out, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    ar_src = os.path.join(ROOT, 'src', 'ar.html')
    if os.path.exists(ar_src):
        with open(os.path.join(a.out, 'ar.html'), 'w', encoding='utf-8') as f:
            f.write(transform_ar(open(ar_src, encoding='utf-8').read(), open(a.src, encoding='utf-8').read()))
    static = os.path.join(ROOT, 'static')
    for name in os.listdir(static):
        shutil.copy2(os.path.join(static, name), os.path.join(a.out, name))
    # Artifact-ын нийтийн өмчийн бичлэгүүд (audio/*.mp3) — хуудас харьцангуй замаар ачаална
    adir = os.path.join(a.out, 'audio')
    shutil.rmtree(adir, ignore_errors=True)
    asrc = os.path.join(ROOT, 'src', 'audio')
    if os.path.isdir(asrc):
        shutil.copytree(asrc, adir)
        refs = set(re.findall(r'audio/[\w.-]+\.mp3', html))
        miss = [r for r in refs if not os.path.exists(os.path.join(a.out, r))]
        assert not miss, f'audio файл дутуу: {miss}'
    # 1797962768+ : «Хамт олны зургаар QR-тэй зураг» — face/*.js (face-api MIT, LICENSES.txt-тэй)
    fdir = os.path.join(a.out, 'face')
    shutil.rmtree(fdir, ignore_errors=True)
    fsrc = os.path.join(ROOT, 'src', 'face')
    if os.path.isdir(fsrc):
        shutil.copytree(fsrc, fdir)
        refs = set(re.findall(r"face/[\w.-]+\.js", html))
        miss = [r for r in refs if not os.path.exists(os.path.join(a.out, r))]
        assert not miss, f'face файл дутуу: {miss}'
    print(f'[build-site] {a.out}/index.html ({len(html.encode())//1024} KB) + {len(os.listdir(static))} статик файл')


if __name__ == '__main__':
    main()
