# Шинэ жилийн урилга

Хэдэн асуултад хариулаад шинэ жилийн урилгаа зураг (PNG), видео (MP4/WebM), бүх зочны ZIP эсвэл QR код болгон татах вэб сайт. QR кодыг уншуулахад дугтуй нээгдэж, дуутай 3D урилга гарна.

Энэ сайт claude.ai-аас хамааралгүй. Ганц статик хуудас тул GitHub Pages, Netlify, Cloudflare Pages гэх мэт ямар ч статик хостинг дээр ажиллана. Зочин нэвтрэх шаардлагагүй.

## Бүтэц

```
site/                 ← байршуулах бэлэн сайт (энэ хавтсыг л хостинг руу тавина)
  index.html          ← урилга бүтээгч + 3D үзүүлэгч
  404.html            ← буруу холбоосоос нүүр рүү буцаана (#урилгын өгөгдлийг хадгална)
  manifest.webmanifest, favicon.svg, icon-*.png, apple-touch-icon.png  ← PWA, «Нүүр дэлгэцэнд нэмэх»
  og.png              ← холбоос хуваалцахад гарах зураг
  vendor/             ← three.js 0.170.0, qrcode-generator 1.4.4, gifenc 1.0.3 (MIT)
src/artifact.html     ← эх код (Claude artifact)
static/               ← site/ руу хуулагдах нэмэлт файлууд
vendor/               ← site/vendor/ руу хуулагдах сангууд
tools/build-site.py   ← artifact → сайт хувиргагч
tools/make-assets.js  ← икон, og.png үүсгэгч (Playwright)
tools/test-site.js    ← автомат туршилт (Playwright)
```

## GitHub Pages-д байршуулах

1. GitHub дээр шинэ repo үүсгэнэ, жишээ нь `shine-jil-urilga` (Public).
2. Энэ хавтсыг тэр repo руу push хийнэ:
   ```bash
   git remote add origin https://github.com/<таны-нэр>/shine-jil-urilga.git
   git push -u origin main
   ```
3. Repo → **Settings → Pages** → **Build and deployment**:
   - **Source:** «GitHub Actions» гэж сонгоно. `.github/workflows/pages.yml` нь `site/` хавтсыг автоматаар нийтэлнэ.
4. Хэдэн минутын дараа сайт `https://<таны-нэр>.github.io/shine-jil-urilga/` хаягаар нээгдэнэ (Settings → Pages дээр холбоос нь гарна).
5. Сайтаа нээгээд урилгаа хийж, QR кодоо **дахин татаарай**. QR одоо сайтын хаягаар нээгддэг тул зочид нэвтрэхгүйгээр 3D урилгаа харна.

> Холбоос хуваалцахад зураг (og:image) бүрэн хаягтай байвал Facebook, Messenger илүү найдвартай харуулна. Сайтын хаягаа мэдсэний дараа:
> ```bash
> python3 tools/build-site.py --url https://<таны-нэр>.github.io/shine-jil-urilga/
> git commit -am "og:url тохируулав" && git push
> ```

### Өөр хостинг

`site/` хавтсыг Netlify Drop (app.netlify.com/drop), Cloudflare Pages гэх мэт рүү чирж тавихад л болно. Тусгай сервер, build алхам хэрэггүй.

## Хуучин QR кодууд

Урилгын мэдээлэл QR дотор `#u<цифрүүд>` хэлбэрээр хадгалагддаг бөгөөд энэ формат өөрчлөгдөөгүй. Тиймээс хуучин claude.ai хаягтай QR-ийн `#u…` хэсгийг шинэ сайтын хаяг дээр залгаж нээвэл яг ижил урилга гарна:

```
https://claude.ai/artifact/…#u0000…  →  https://<таны-нэр>.github.io/shine-jil-urilga/#u0000…
```

## Artifact шинэчлэгдвэл сайтаа дахин үүсгэх

1. Claude artifact-ын шинэ хувилбарыг `src/artifact.html` болгон хадгална.
2. Дараах тушаалыг ажиллуулна:
   ```bash
   python3 tools/build-site.py            # site/ дахин үүснэ
   ```
   Скрипт нь:
   - `window.claude.use('downloads')` (`dlx.save`)-г энгийн `<a download>` + Blob URL-аар солино. Facebook/Instagram-ийн доторх хөтөч зэрэг татаж чаддаггүй газар хуучин «зураг дээр удаан дар» цонх гарна;
   - QR/холбоосын `SITE`-ийг сайтын өөрийн хаяг (`location.origin + location.pathname`) болгоно;
   - `claude:search` meta-г OG, favicon, manifest-ээр солино;
   - three.js, qrcode-ийг `vendor/`-оос ачаална (`--cdn` өгвөл jsDelivr CDN-ээс).

   Эх файлд солих ёстой хэсэг олдохгүй бол скрипт тодорхой алдаа өгч зогсоно.
3. Шалгах:
   ```bash
   (cd site && python3 -m http.server 8765) &
   NODE_PATH=$(npm root -g) node tools/test-site.js http://localhost:8765/
   NODE_PATH=$(npm root -g) node tools/test-ar.js http://localhost:8765/   # ar.html (AR туршилт)
   NODE_PATH=$(npm root -g) node tools/test-analytics.js http://localhost:8765/   # тоолуурын туршилт

   AR тавцангийн сэдэв: `ar.html?th=snow|toys|mongol`. Заагаагүй бол урилгын загвараас автоматаар сонгоно (хээ эсвэл гэр стикер → mongol, бөмбөлөг/конфетти → toys, бусад → snow).
   ```
   Урилга зурах, PNG/QR/ZIP/видео татах, QR холбоосоор 3D урилга нээх, 404 шилжилт, console алдааг шалгана.

## Хандалтын статистик (GoatCounter)

`static/analytics.js` нь https://shinejil.goatcounter.com руу cookie-гүйгээр тоо илгээнэ. Урилгын `#u…` өгөгдөл (нэр, утас) илгээгдэхгүй.

| Тоологдох нэр | Утга |
|---|---|
| `/` | Урилга хийх хуудас нээсэн |
| `/3d-urilga` | Зочин QR/холбоосоор 3D урилга нээсэн хуудас |
| `3d-neesen` | Зочин «Урилгаа нээх» дарсан |
| `tatah-zurag`, `tatah-video`, `tatah-zip`, `tatah-qr`, `tatah-gif` | Татсан файл |
| `zochin-irne`, `zochin-irehgui` | Зочин «Ирнэ» / «Ирэхгүй» дарсан |
| `hotolbor-neeh`, `hotolbor-delgets`, `hotolbor-sufler`, `hotolbor-hevleh`, `hotolbor-gif` | «Хөтөлбөр» хэсэг: нээсэн, үдэшлэгийн дэлгэц, суфлер, хэвлэсэн, GIF татсан |
| `togloom-nemeh` | Тоглоомын сангаас хөтөлбөрт тоглоом нэмсэн |
| `/ar`, `ar-qr`, `ar-kamer`, `ar-kamergui` | AR хуудас нээсэн, QR-ийн AR горимыг асаасан (унтраахыг тоолохгүй), AR-д камер асаасан / камергүй үзсэн |
| `/ar-urilga` | Зочин урилгын холбоосоор (#u…) AR хуудас нээсэн (hash-ийн агуулга илгээгдэхгүй) |
| `ar-marker-tatah`, `ar-dahin` | AR маркер татсан, AR дахин тоглуулсан |
| `ar-kamer-aldaa/NotAllowedError`, `/NoApi`, `/busad` | AR: камер нээгдсэнгүй (зөвшөөрөл өгөөгүй / хөтөч дэмжихгүй / бусад) |
| `tatah-qr-ar` | AR горим асаалттай QR татсан (`tatah-qr`-ээс гадна тусад нь) |
| `gacuur-torol/<төрөл>`, `gacuur-ongo/<өнгө>` | Урилгын гацуурын төрөл (classic, spiral, neon…) ба өнгө (pinkgold, ice…) сонгосон |
| `hamtran-holboos`, `hamtran-holboos-huulah`, `hamtran-kod-huulah`, `hamtran-shine-kod`, `hamtran-neesen` | Хамтран зохион байгуулах: холбоос үүсгэсэн, холбоос / нууц код хуулсан, шинэ код үүсгэсэн, ирсэн хөтөлбөрийг нээсэн |
| `hamt-zurag-neeh`, `hamt-zurag-tatah`, `hamt-zurag-video` | «Хамт олны зургаар QR-тэй зураг»: цонх нээсэн, PNG татсан, видео татсан |
| `nuur-hurdan`, `nuur-buten` | Шинэ хэрэглэгчийн нүүр: 3 алхмын хурдан горим / 8 алхмаар нарийвчлан сонгосон |
| `holboos-huulah`, `tekst-huulah` | Холбоос, мессеж хуулсан |
| `zagvar-…` | Татсан урилгын загвар (жишээ нь `zagvar-trans-truck`) |
| `zochin-oorooo-hiih` | Зочин «Өөрөө урилга хийх» дарсан |

Өөр GoatCounter бүртгэл ашиглах бол `static/analytics.js` доторх `CODE`-ийг солино.

## Хөгжмийн бичлэгүүд (`src/audio/`)

Artifact-ын `audio/*.mp3` файлууд; build үед `site/audio/` руу хуулагдана. Бүгд нийтийн өмч:
- Grieg (Morning, In the Hall of the Mountain King), Tchaikovsky (March) — Czech National Symphony Orchestra, Musopen 2012 (Public Domain Mark), archive.org/details/MusopenCollectionAsFlac
- Tchaikovsky (Trepak) — U.S. Marine Band «The President's Own» (АНУ-ын засгийн газрын бүтээл), archive.org/details/TrepakFromTheNutcracker

## Царай таних (`src/face/`)

«Хамт олны зургаар QR-тэй зураг» функцийн файлууд; build үед `site/face/` руу хуулагдана. `face-api.js` нь npm `@vladmandic/face-api@1.7.15` `dist/face-api.js`-тэй (лицензийн 4 мөрийн толгойгоос бусад нь) байт бүрээрээ ижил. MIT / Apache 2.0, лиценз `face/LICENSES.txt`-д. Зураг, царай хөтчөөс гадагш явахгүй; сайт дээр CDN нөөц ашиглахгүй.
