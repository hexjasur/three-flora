import { plants } from './plants.js';

export const SITE = 'https://hexjasur.github.io/three-flora/';
export const REPO = 'https://github.com/hexjasur/three-flora';

const strings = {
  en: {
    path: '', other: 'uz', otherName: 'O‘zbekcha', locale: 'en_US',
    title: 'Rare flowers in 3D: 12 real plants you can open and turn',
    description: 'Turn, open and download 12 rare flowers in 3D, from the ghost orchid to rafflesia. Every plant has sourced facts and its Red List status. Free and open source.',
    ogAlt: 'Three 3D flowers on colored posters next to the words Rare flowers in 3D',
    brand: 'Rare flowers in 3D', gallery: 'Gallery', sections: 'Sections', stage: '3D stage', pick: 'Choose a flower',
    bloom: 'Bloom', wind: 'Wind', again: 'Open again', another: 'Another plant', save: 'Download 3D file (GLB)',
    fail: 'WebGL is not available in this browser, so the 3D flowers cannot be shown.',
    range: 'Grows wild in', origin: 'Origin', size: 'Size', status: 'IUCN Red List', family: 'Family', named: 'Current name published by', sources: 'Sources',
    galleryIntro: '12 plants from 12 families. Four of them are endangered or critically endangered.',
    footer: 'Every flower is drawn by code: no 3D models and no image files.', code: 'Source code on GitHub', top: 'Back to top',
    statuses: { LC: 'Least concern', EN: 'Endangered', CR: 'Critically endangered', NE: 'Not evaluated yet', CV: 'Garden cultivar, not listed' },
  },
  uz: {
    path: 'uz/', other: 'en', otherName: 'English', locale: 'uz_UZ',
    title: 'Noyob gullar 3D: aylantirib ko‘riladigan 12 ta haqiqiy o‘simlik',
    description: 'Arvoh orxideyadan raffleziyagacha 12 ta noyob gulni 3D ko‘rinishda aylantiring, oching va yuklab oling. Har birida manbali ma’lumot va Qizil ro‘yxatdagi holati bor.',
    ogAlt: 'Rangli fonda uchta 3D gul va “Noyob gullar 3D” yozuvi',
    brand: 'Noyob gullar 3D', gallery: 'Galereya', sections: 'Bo‘limlar', stage: '3D sahna', pick: 'Gul tanlash',
    bloom: 'Ochilishi', wind: 'Shamol', again: 'Qayta ochish', another: 'Boshqa nusxa', save: '3D faylni yuklab olish (GLB)',
    fail: 'Brauzeringizda WebGL ishlamayapti, shuning uchun 3D gullar ko‘rinmaydi.',
    range: 'Tabiatda o‘sadigan joyi', origin: 'Kelib chiqishi', size: 'O‘lchami', status: 'IUCN Qizil ro‘yxati', family: 'Oilasi', named: 'Hozirgi nomini bergan', sources: 'Manbalar',
    galleryIntro: '12 ta oiladan 12 ta o‘simlik. To‘rttasi yo‘qolib ketish xavfi ostida.',
    footer: 'Hamma gul kod bilan chizilgan: tayyor 3D model ham, rasm fayli ham ishlatilmagan.', code: 'GitHub’dagi kodi', top: 'Tepaga qaytish',
    statuses: { LC: 'Xavf past', EN: 'Yo‘qolib ketish xavfi ostida', CR: 'Yo‘qolib ketish xavfi juda yuqori', NE: 'Hali baholanmagan', CV: 'Bog‘ navi, ro‘yxatga kirmaydi' },
  },
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The fact sheet under the stage. Used for the static page and again when another plant is chosen. */
export function profile(p, lang) {
  const t = strings[lang];
  const own = p[lang];
  const rows = [
    [p.status === 'CV' ? t.origin : t.range, own.range],
    [t.size, own.size],
    [t.status, t.statuses[p.status]],
    [t.family, p.family],
    [t.named, p.named],
  ].filter(([, value]) => value);
  return `<p class="story">${esc(own.story)}</p>
<dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<p class="sources">${esc(t.sources)}: ${p.sources.map(([name, url]) => `<a href="${esc(url)}" rel="noopener">${esc(name)}</a>`).join(', ')}</p>`;
}

const card = (p, lang) => `<a class="card" href="#${p.id}" style="--c:${p.field};--i:${p.ink}">
  <canvas width="640" height="640" aria-hidden="true"></canvas>
  <h3>${esc(p[lang].name)}</h3>
  <p class="latin" lang="la">${esc(p.latin)}</p>
  <p class="where">${esc(p[lang].range)}</p>
  <p class="status">${esc(strings[lang].statuses[p.status])}</p>
</a>`;

const FLOWER_ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-16 -16 32 32'%3E%3Cg fill='%23d4160c'%3E%3Cellipse cy='-8' rx='5' ry='8'/%3E%3Cellipse cy='-8' rx='5' ry='8' transform='rotate(72)'/%3E%3Cellipse cy='-8' rx='5' ry='8' transform='rotate(144)'/%3E%3Cellipse cy='-8' rx='5' ry='8' transform='rotate(216)'/%3E%3Cellipse cy='-8' rx='5' ry='8' transform='rotate(288)'/%3E%3C/g%3E%3Ccircle r='4' fill='%23ffc531'/%3E%3C/svg%3E";

/** The whole page as static HTML, so search engines read every plant without running WebGL. */
export function page(lang) {
  const t = strings[lang];
  const url = SITE + t.path;
  const root = t.path ? '../' : './';
  const first = plants[0];
  const image = `${SITE}og-${lang}.jpg`;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': url, url, name: t.title, description: t.description, inLanguage: lang, primaryImageOfPage: image,
        author: { '@type': 'Person', name: 'Jasurbek Haydarov', url: 'https://github.com/hexjasur' },
        mainEntity: {
          '@type': 'ItemList', numberOfItems: plants.length,
          itemListElement: plants.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Thing', name: p[lang].name, alternateName: p.latin, description: p[lang].text, url: `${url}#${p.id}`, sameAs: p.sources.map((s) => s[1]) } })),
        },
      },
      { '@type': 'SoftwareSourceCode', name: 'three-flora', codeRepository: REPO, programmingLanguage: 'JavaScript', runtimePlatform: 'Three.js', license: 'https://opensource.org/license/mit' },
    ],
  };
  return `<!DOCTYPE html>
<html lang="${lang}" style="--field:${first.field};--ink:${first.ink}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t.title)}</title>
  <meta name="description" content="${esc(t.description)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${SITE}">
  <link rel="alternate" hreflang="uz" href="${SITE}uz/">
  <link rel="alternate" hreflang="x-default" href="${SITE}">
  <meta name="theme-color" content="${first.field}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="three-flora">
  <meta property="og:title" content="${esc(t.title)}">
  <meta property="og:description" content="${esc(t.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:locale" content="${t.locale}">
  <meta property="og:locale:alternate" content="${strings[t.other].locale}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(t.ogAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${FLOWER_ICON}">
  <script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <link rel="stylesheet" href="${root}style.css">
</head>
<body>
  <main>
    <section class="stage" id="stage" aria-label="${esc(t.stage)}">
      <canvas id="view" role="img"></canvas>
      <header class="top">
        <h1><a href="#stage">${esc(t.brand)}</a></h1>
        <nav aria-label="${esc(t.sections)}">
          <a href="#gallery">${esc(t.gallery)}</a>
          <a href="${REPO}">GitHub</a>
          <a id="lang" href="${lang === 'en' ? './uz/' : '../'}" lang="${t.other}" hreflang="${t.other}">${esc(t.otherName)}</a>
        </nav>
      </header>
      <div class="about" aria-live="polite">
        <h2 id="name">${esc(first[lang].name)}</h2>
        <p class="latin" id="latin" lang="la">${esc(first.latin)}</p>
        <p id="text">${esc(first[lang].text)}</p>
      </div>
      <form class="panel" id="panel">
        <div class="field">
          <label for="bloom">${esc(t.bloom)}</label><output id="bloom-out" for="bloom">100%</output>
          <input type="range" id="bloom" min="0" max="100" value="100">
        </div>
        <div class="field">
          <label for="wind">${esc(t.wind)}</label><output id="wind-out" for="wind">1.0</output>
          <input type="range" id="wind" min="0" max="3" step="0.1" value="1">
        </div>
        <div class="buttons">
          <button type="button" id="again">${esc(t.again)}</button>
          <button type="button" id="another">${esc(t.another)}</button>
          <button type="button" id="save">${esc(t.save)}</button>
        </div>
      </form>
      <nav class="picker" id="picker" aria-label="${esc(t.pick)}">${plants.map((p) => `<a href="#${p.id}" data-id="${p.id}">${esc(p[lang].short)}</a>`).join('')}</nav>
      <p class="fail" id="fail" hidden>${esc(t.fail)}</p>
    </section>

    <section class="profile" id="profile">${profile(first, lang)}</section>

    <section class="gallery" id="gallery">
      <h2>${esc(t.gallery)}</h2>
      <p>${esc(t.galleryIntro)}</p>
      <div class="cards" id="cards">${plants.map((p) => card(p, lang)).join('\n')}</div>
    </section>
  </main>
  <footer>
    <p>${esc(t.footer)}</p>
    <nav><a href="${REPO}">${esc(t.code)}</a> <a href="#stage">${esc(t.top)}</a></nav>
  </footer>
  <script type="module" src="${root}main.js"></script>
</body>
</html>
`;
}

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['', 'uz/'].map((path) => `  <url><loc>${SITE}${path}</loc><xhtml:link rel="alternate" hreflang="en" href="${SITE}"/><xhtml:link rel="alternate" hreflang="uz" href="${SITE}uz/"/></url>`).join('\n')}
</urlset>
`;
