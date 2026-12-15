import { bench, garage, coupe, model, part } from "./artwork.mjs";
// Generate plain HTML. No build step or Node runtime needed on Vercel.
import { writeFileSync } from "node:fs";
const domain = "https://astcat.vercel.app";
const map = "https://2gis.kz/astana/firm/70000001063376896";
const directions =
  "https://2gis.kz/astana/directions/points/%7C71.467945%2C51.184258%3B70000001063376896";
const gallery = "https://2gis.kz/astana/gallery/firm/70000001063376896";
const insta = "https://www.instagram.com/ast.cat01/";
const phones = ["+7 702 156 11 26", "+7 708 620 75 44"];
const digits = (n) => n.replaceAll(" ", "");
const greeting = "Здравствуйте! Я с сайта AST.CAT.";
const chat = (message) =>
  "https://wa.me/77021561126?text=" +
  encodeURIComponent(greeting + " " + message);
const ask = "Хочу записаться на осмотр. Когда можно подъехать?";
const info = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  name: "AST.CAT",
  url: domain + "/",
  telephone: phones.map(digits),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Жетиген, 14/3",
    addressLocality: "Астана",
    addressCountry: "KZ",
  },
  sameAs: [insta, map],
};
const services = [
  {
    id: "exhaust",
    name: "Ремонт глушителей",
    intro:
      "Если выхлоп стал громче, проверим гофру, крепления и стыки труб. После осмотра обсудим, что нужно отремонтировать.",
    message: "Хочу записаться на осмотр глушителя.",
  },
  {
    id: "cat",
    url: "udalenie-katalizatora",
    name: "Удаление катализатора",
    intro:
      "Потеря тяги или шум могут быть связаны с разными деталями. Сначала осмотрим выхлоп и проверим состояние катализатора.",
    message: "Хочу уточнить, нужно ли удалять катализатор.",
    steps: [
      "Расскажите, что изменилось в работе машины и когда вы это заметили.",
      "Мастер осмотрит выхлоп и проверит состояние сот катализатора.",
      "Обсудите варианты и согласуйте стоимость до начала ремонта.",
    ],
    faq: [
      [
        "Обязательно ли удалять катализатор?",
        "Нет. Решение зависит от причины неисправности и состояния детали.",
      ],
      [
        "Сколько стоит удаление?",
        "Точную стоимость мастер назовёт после осмотра автомобиля.",
      ],
    ],
  },
  {
    id: "flame",
    url: "ustanovka-plamegasiteley",
    name: "Установка пламегасителя",
    intro:
      "Проверим, подходит ли пламегаситель к выхлопной системе автомобиля. Подберём деталь по размеру трубы и согласуем установку.",
    message: "Подойдёт ли моей машине пламегаситель?",
    steps: [
      "Укажите марку, модель и год выпуска машины.",
      "Мастер осмотрит выхлоп и проверит совместимость детали.",
      "После согласования работ мастер вварит пламегаситель и проверит соединения.",
    ],
    faq: [
      [
        "Если выхлоп шумит, нужен пламегаситель?",
        "По одному шуму это определить нельзя. Сначала нужно найти источник звука.",
      ],
      [
        "Можно ли узнать цену заранее?",
        "Отправьте данные автомобиля, чтобы узнать ориентировочную цену. Точную стоимость согласуем после осмотра.",
      ],
    ],
  },
  {
    id: "ecu",
    url: "proshivka-evro-2",
    name: "Прошивка под Евро-2",
    intro:
      "Возможность прошивки зависит от модели автомобиля и блока управления двигателем. Считаем ошибки и проверим версию программы.",
    message: "Хочу узнать, возможна ли прошивка под Евро-2.",
    steps: [
      "Напишите марку, модель и год выпуска. Если есть коды ошибок, добавьте их.",
      "Мастер проверит блок управления и обсудит с вами варианты и стоимость.",
      "После прошивки мастер проверит работу двигателя и повторно считает ошибки.",
    ],
    faq: [
      [
        "Горит значок двигателя. Нужна прошивка?",
        "Не обязательно. Индикатор сообщает об ошибке, а её причину нужно проверить.",
      ],
      [
        "Когда можно узнать цену?",
        "После проверки блока управления, когда будет понятен объём работ.",
      ],
    ],
  },
  {
    id: "sensor",
    url: "prostavki-lyambda-zond",
    name: "Проставки на лямбда-зонд",
    intro:
      "Если появилась ошибка по лямбда-зонду, проверим показания датчика и уточним, подходит ли вашему автомобилю установка проставки.",
    message: "Хочу уточнить, подойдёт ли проставка на лямбда-зонд.",
    steps: [
      "Опишите проблему. Если сканер показал ошибку, укажите её код.",
      "Мастер проверит датчик и совместимость деталей, затем обсудит с вами стоимость.",
      "После установки мастер повторно проверит показания датчика.",
    ],
    faq: [
      [
        "Проставка подходит любой машине?",
        "Нет, совместимость зависит от автомобиля и датчика.",
      ],
      [
        "Можно решить по одному коду ошибки?",
        "Код помогает начать проверку. Решение об установке принимают по результатам диагностики.",
      ],
    ],
  },
  {
    id: "estimate",
    url: "priem-katalizatorov",
    name: "Приём катализаторов",
    intro:
      "Принимаем снятые автомобильные катализаторы в Астане. Для предварительной оценки пришлите данные машины и фотографии детали в WhatsApp.",
    message: "Хочу узнать предварительную стоимость снятого катализатора.",
    steps: [
      "Укажите марку, модель и год выпуска автомобиля.",
      "Сфотографируйте снятую деталь целиком. Если видна маркировка, сделайте ещё один снимок крупным планом.",
      "Прикрепите снимки в WhatsApp. Уточните предварительную оценку и время визита.",
    ],
    faq: [
      [
        "Можно ли узнать точную цену по фото?",
        "Фото и данные автомобиля помогают начать оценку. Окончательную сумму уточните у мастера.",
      ],
      [
        "Куда привезти катализатор?",
        "Астана, Жетиген, 14/3. Перед поездкой согласуйте время с мастером.",
      ],
    ],
  },
];
const photos = {
  exhaust: [
    "Выхлопная система FPV GT",
    "2010_FPV_GT_(FG)_Boss_335_sedan_(2010-10-16)_05.jpg",
    "OSX",
  ],
  cat: [
    "Катализатор в разрезе",
    "Aufgeschnittener_Metall_Katalysator_f%C3%BCr_ein_Auto.jpg",
    "Stahlkocher",
    "by-sa/2.0",
  ],
  flame: ["Дуговая сварка", "GMAW_application.jpg", "Mgschuler", "by/3.0"],
  ecu: [
    "Блок управления Chevrolet",
    "An_ECM_from_a_1996_Chevrolet_Beretta-_2013-10-24_23-13.jpg",
    "Mgiardina09",
    "by-sa/3.0",
  ],
  sensor: [
    "Кислородный датчик Volvo",
    "Lambda_sond_till_volvo240_etc.jpg",
    "Martin Olsson",
    "by-sa/3.0",
  ],
};
const paths = {
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  phone:
    "M7 3H4q-2 0-1.5 4C4 15 10 21 18 21.5q3 .3 3-2V16l-5-2-2 2q-4-2-6-6l2-2Z",
  route: "M3 10 21 3l-7 18-3-8Z",
  up: "M5 19 19 5M6 5h13v13",
  down: "M12 3v17m-7-7 7 7 7-7",
  next: "M3 12h17m-7-7 7 7-7 7",
  play: "M7 4v16l13-8Z",
  menu: "M2 8h20M2 16h20",
  close: "M5 5l14 14M5 19 19 5",
  plus: "M4 12h16m-8-8v16",
  camera: "M3 7h4l2-3h6l2 3h4v13H3Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  wa: "M3.6 16.9A10 10 0 1 1 7 20.6L2 22Z",
};
const icon = (id) =>
  `<svg class="icon" width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="${id === "play" ? "currentColor" : "none"}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/>${id === "wa" ? '<path stroke="none" fill="currentColor" d="M8 6.7h1l1.4 3-1.1 1.5q1.2 2.3 3.9 3.4l1.3-1.5 3 1.5q0 3-3.3 2.8-5.3-1.3-7.5-6.7Q6 8 8 6.7Z"/>' : ""}</svg>`;
const call = (i) =>
  `<a class="phone" href="tel:${digits(phones[i])}">${icon("phone")}${phones[i].replaceAll(" ", "&nbsp;")}</a>`;
const logo = `<a class="logo" href="/" aria-label="AST.CAT, на главную"><svg width="46" height="42" viewBox="0 0 48 44" fill="none" stroke="var(--signal)" stroke-width="4" aria-hidden="true"><path d="M4 9 14 3l10 6v11l-10 6-10-6zm20 0 10-6 10 6v11l-10 6-10-6zM14 26v10l10 6 10-6V26M14 3l10 6 10-6"/></svg>AST<span>.</span>CAT</a>`;
const nav = `<a href="/#services">Услуги</a><a href="/priem-katalizatorov.html">Приём катализаторов</a><a href="/#cases">Работы</a><a href="/#proof">Видео</a><a href="/#contacts">Контакты</a>`;
const header = `<a href="#main" class="skip">К содержанию</a>
<header><div class="wrap top">${logo}<nav aria-label="Основное">${nav}</nav>${call(0)}
<details class="menu"><summary aria-label="Меню">${icon("menu")}${icon("close")}</summary><nav aria-label="Мобильное">${nav}${call(1)}</nav></details></div></header>`;
const footer = `<footer><div class="wrap bottom">${logo}<a href="/photos.html">Источники фото</a><a href="${insta}">Instagram ${icon("up")}</a><a href="#top">Наверх ↑</a></div></footer>`;
const dock = (msg) =>
  `<nav class="dock" aria-label="Быстрая связь"><a href="tel:${digits(phones[0])}">${icon("phone")}Позвонить</a><a class="direct" href="${chat(msg)}">${icon("wa")}WhatsApp</a><a href="${directions}">${icon("route")}Маршрут</a></nav>`;
const address = `<a class="location" href="${directions}">${icon("pin")}Астана, Жетиген, 14/3 ${icon("up")}</a>`;
function page(
  path,
  title,
  desc,
  body,
  msg = ask,
  image = "catalyst-preview.jpg",
) {
  const canonical = domain + path;
  writeFileSync(
    path === "/" ? "index.html" : path.slice(1),
    `<!DOCTYPE html>
<html lang="ru" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ru_RU">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${domain}/media/${image}">
<link rel="icon" href="/media/favicon.svg">
<link rel="preload" href="/media/manrope-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/media/oswald-semibold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/base.css">
<script type="application/ld+json">${JSON.stringify(info)}</script>
<script src="/studio.js" defer></script>
</head>
<body>
${header}
<main id="main">
${body}
</main>
${footer}
${dock(msg)}
</body>
</html>
`,
  );
}

const photo = (key, small = false, lazy = true) => {
  const id = key === "estimate" ? "cat" : key;
  const exhaust = id === "exhaust";
  const src = exhaust ? "exhaust-960" : "part-" + id;
  const set = exhaust
    ? "exhaust-720.webp 720w, /media/exhaust-960.webp 960w, /media/exhaust-1920.webp 1920w"
    : `${id}-480.webp 480w, /media/${src}.webp 768w`;
  return `<img width="${exhaust ? 960 : 768}" height="${exhaust ? 356 : 512}" src="/media/${small ? id + "-192" : src}.webp" srcset="/media/${id}-192.webp 192w, /media/${set}" sizes="${small ? "(max-width: 680px) 68px, 114px" : "(max-width: 760px) 94vw, 540px"}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} alt="${small ? "" : photos[id][0]}">`;
};
const cta = (href, text) =>
  `<a class="btn" href="${href}">${icon("wa")}${text}</a>`;
const jump = (href, text, i = "up") =>
  `<a class="link" href="${href}">${text} ${icon(i)}</a>`;
const questions = (items) =>
  items
    .map(
      ([q, a]) =>
        `<details><summary>${q}${icon("plus")}</summary><p>${a}</p></details>`,
    )
    .join("\n");
const films = {
  visit: [
    "Как проходит обращение",
    "Укажите марку, модель и год машины. Опишите, что изменилось и когда. На осмотре мастер проверит выхлоп. Обсудите варианты и цену до начала работы.",
  ],
  estimate: [
    "Как подготовить фото для оценки",
    "Снимите катализатор целиком и отдельно маркировку, если она видна. Добавьте марку, модель и год автомобиля. Прикрепите фото в WhatsApp для предварительной оценки.",
  ],
};
// Both still and animated versions use the same local SVG geometry as Remotion.
function filmCover(id) {
  const intro = `<svg class="film-art" fill="none" viewBox="0 0 600 270" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 ${id === "visit" ? garage : bench}
 <defs><radialGradient id="shadow-${id}"><stop stop-color="#193653" stop-opacity=".48"/><stop offset="1" stop-color="#203c60" stop-opacity="0"/></radialGradient></defs>`;
  if (id === "visit")
    return (
      intro +
      `
 <g class="ride" transform="translate(96 65)">
 <ellipse cx="209" cy="126" rx="216" ry="11" fill="url(#shadow-visit)"/>
 <g transform="scale(.47)">${coupe}</g></g>
 <g stroke="var(--signal)" stroke-width="3.5" stroke-linecap="round" fill="none" class="waves"><path d="M102 150q-8 9 0 18"/><path d="M91 143q-16 16 0 32"/><path d="M80 136q-23 23 0 46"/></g></svg>`
    );
  const shell = part
    .replaceAll('id="', 'id="film-')
    .replaceAll("url(#", "url(#film-")
    .replaceAll('href="#', 'href="#film-');
  return (
    intro +
    `
 <ellipse cx="303" cy="193" rx="191" ry="37" fill="url(#shadow-estimate)"/>
 <g transform="translate(85 0) scale(.50)">${shell}
 <g transform="translate(380 219) skewX(6)"><rect width="111" height="43" fill="#cacfd6" stroke="#292e32" stroke-width="2"/>
 <path d="M10 8v26m8-26v26m16-26v26m8-26v26m16-26v26m6-26v26m16-26v26m15-26v26" stroke="#21262e" stroke-width="3"/>
 <path d="M26 8v26m24-26v26m24-26v26m13-26v26m16-26v26" stroke="#21262e" stroke-width="6"/></g></g>
 <path class="brackets" d="M149 54h-39v29M451 54h39v29M149 214h-39v-29M451 214h39v-29" stroke="var(--signal)" stroke-width="4" stroke-linecap="square" fill="none"/>
 <path class="scan" d="M277 102v40" stroke="#1265ff" stroke-width="3" opacity="0"/></svg>`
  );
}

const film = (id) => `<article class="film">
<div class="screen">
<button hidden type="button" data-film="${id}" aria-label="Смотреть видео «${films[id][0]}» · 0:16">
${filmCover(id)}<span>${icon("play")}</span><small>0:16</small>
</button>
<video hidden controls playsinline preload="none" aria-label="${films[id][0]}" aria-describedby="text-${id}"></video>
</div>
<h3>${films[id][0]}</h3>
<p id="text-${id}">${films[id][1]}</p>
<noscript>${jump("/media/" + id + ".mp4", "Смотреть MP4")}</noscript></article>`;
const requests = [
  ["noise", "Шумит выхлоп", "Выхлоп стал громче. Хочу записаться на осмотр."],
  [
    "check",
    "Горит значок двигателя",
    "Горит значок двигателя. Хочу уточнить, что проверить.",
  ],
  ["estimate", "Приём катализатора", services.at(-1).message],
  ["other", "Другая проблема", "Хочу проконсультироваться по поводу ремонта."],
];
const booking = `<div class="booking" id="diagnostics">
<form id="request" data-services='${JSON.stringify(Object.fromEntries(services.map((s) => [s.id, s.message])))}' data-greeting="${greeting}" data-default="${ask}" hidden>
<fieldset><legend>С чем нужна помощь?</legend><div class="choices">
${requests.map(([id, label, msg]) => `<label><input type="radio" name="issue" value="${id}" data-msg="${msg}"><span>${label}</span></label>`).join("\n")}
</div></fieldset>
<label class="field">Марка и модель <small>необязательно</small><input autocomplete="off" name="car" maxlength="90" placeholder="Например, Toyota Camry 2018"></label>
<label class="field">Сообщение<textarea name="details" rows="3" maxlength="500" placeholder="Опишите проблему своими словами"></textarea></label>
<details class="draft"><summary>Текст для WhatsApp ${icon("plus")}</summary><p></p></details>
<button type="submit" class="btn">${icon("wa")}Открыть WhatsApp</button>
<p class="hint">Текст можно изменить и дополнить фотографиями в чате. Вы сами нажмёте «Отправить».</p>
</form>
<noscript>${cta(chat(ask), "Открыть WhatsApp")}</noscript></div>`;
const numbers = `<div class="numbers">${call(0)}${call(1)}</div>
${address}
<p>Перед поездкой уточните удобное время у мастера.</p>
${jump(directions, "Построить маршрут", "route")}`;
const contacts = `<section id="contacts" class="contact"><div class="wrap columns">
<div><h2>Запись в сервис</h2>${numbers}</div>
${booking}</div></section>`;

const hero = `<div class="bay"><section class="wrap hero" id="start">
<div class="intro">${address}
<h1>Ремонт выхлопа<br><span>в Астане</span></h1>
<p>Ремонтируем глушители и меняем гофры. Удаляем и принимаем катализаторы.</p>
<div class="actions">${cta("#diagnostics", '<span>Записаться<span class="long"> на осмотр</span></span>')}${jump("#services", "Все услуги", "down")}</div>
</div>
<figure class="explorer">
<div class="stage">${model}</div>
<figcaption><span>Катализатор</span>
<div class="modes" hidden>
<button type="button" data-view="cut" aria-pressed="true">В разрезе</button>
<button type="button" data-view="whole" aria-pressed="false">В сборе</button>
<button class="replay" type="button" aria-label="Повторить анимацию" title="Повторить анимацию"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 1 3 6M3 5v7h7"/></svg></button>
</div></figcaption></figure>
</section></div>`;
const tools = {
  exhaust:
    '<path d="M2 23h15l5-8h28l6 6h9v10h-9l-6 7H22l-5-7H2zM24 16v21m24-20v20"/><path class="accent" d="M30 23h12m-12 6h12"/>',
  cat: '<path d="M2 23h10l10-11h23l11 11h10v8H56L45 42H22L12 31H2zM23 13v28m21-28v28"/><path class="accent" d="M28 19v16m6-16v16m5-16v16"/>',
  flame:
    '<path d="M1 22h12v-8h42v8h12v10H55v8H13v-8H1zM18 15v24m32-24v24"/><path class="accent" d="M25 22h2m6 0h2m6 0h2m-18 9h2m6 0h2m6 0h2"/>',
  ecu: '<path d="M13 7h42v39H13zM21 2v5m9-5v5m9-5v5m9-5v5M21 46v5m9-5v5m9-5v5m9-5v5M7 15h6m-6 9h6m-6 9h6m42-18h6m-6 9h6m-6 9h6"/><path class="accent" d="M20 28h7l5-11 6 20 4-9h6"/>',
  sensor:
    '<g transform="rotate(-27 34 27)"><path d="M4 21h14v-3h14v-5h9v6h12v4h7v8h-7v4H41v6h-9v-5H18v-3H4zM41 19v16M32 18v18M53 23v8"/><path class="accent" d="M21 19v16m6-16v16M9 27h4"/></g>',
  estimate:
    '<path d="M8 15h14l5-7h14l5 7h14v28H8zM14 21h4"/><circle class="accent" cx="35" cy="28" r="10"/>',
};
const glyph = (id) =>
  `<svg class="glyph" viewBox="-1 0 70 54" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${tools[id]}</svg>`;
const catalog = `<section id="services" class="wrap section columns">
<div><h2>Услуги</h2><p>Не знаете, с чего начать?</p>${jump("#diagnostics", "Описать проблему", "next")}
<a class="real" href="${gallery}">${icon("camera")} Фото работ в 2ГИС ${icon("up")}</a></div>
<div class="catalog">
${services
  .map(
    (
      s,
    ) => `<details name="services"><summary>${glyph(s.id)}<span>${s.name}</span>${icon("plus")}</summary>
<div class="answer">${photo(s.id, true)}<p>${s.intro}</p>${s.url ? jump("/" + s.url + ".html", "Подробнее", "next") : jump("#proof", "Как проходит осмотр", "down")} ${jump("/zapis.html?service=" + s.id, "Написать мастеру")}</div></details>`,
  )
  .join("\n")}
</div></section>`;

const work = `<section class="work" id="cases"><div class="wrap columns"><div>
<h2>Работы AST.CAT</h2><p>В профиле мастерской можно посмотреть замену гофры на Renault Duster. Фотографии сервиса и входа со стороны Жетиген есть в 2ГИС.</p>
<div class="actions">${jump(gallery, "Фото в 2ГИС")}${jump(insta, "Instagram")}</div></div>
<figure>${photo("exhaust")}<figcaption>Выхлопная система FPV GT · <a href="/photos.html">Фото для иллюстрации, OSX</a></figcaption></figure></div></section>`;
const proof = `<section id="proof" class="wrap section"><h2>Перед визитом</h2><div class="videos">${film("visit")}${film("estimate")}</div></section>`;
const faq = `<section class="wrap section columns" id="faq"><h2>Частые вопросы</h2><div>${questions(
  [
    [
      "Как узнать стоимость ремонта?",
      "Укажите автомобиль и опишите проблему. Точную стоимость мастер согласует с вами после осмотра.",
    ],
    [
      "Как узнать цену катализатора?",
      'Для предварительной оценки отправьте фото детали и данные машины. <a href="/priem-katalizatorov.html">Что нужно сфотографировать</a>.',
    ],
    [
      "Где посмотреть отзывы?",
      'Клиенты оставляют отзывы <a href="' +
        map +
        '/tab/reviews">в карточке AST.CAT в 2ГИС</a>.',
    ],
  ],
)}</div></section>`;
page(
  "/",
  "Ремонт глушителей в Астане и приём катализаторов | AST.CAT",
  "Ремонт выхлопной системы автомобиля, замена гофры, удаление и приём катализаторов в Астане. Жетиген, 14/3. Запись на осмотр по телефону и в WhatsApp.",
  [hero, catalog, work, proof, faq, contacts].join("\n"),
);
const back = `<a class="back" href="/">← На главную</a>`;
for (const s of services.slice(1)) {
  const id = s.id === "estimate" ? "cat" : s.id;
  const body = `<div class="wrap inner">${back}
<section class="detail columns">
<div>${address}<h1>${s.name}</h1><p>${s.intro}</p>
${cta("/zapis.html?service=" + s.id, s.id === "estimate" ? "Запросить оценку" : "Написать мастеру")}</div>
<figure>${photo(id, false, false)}<figcaption>${photos[id][0]} · <a href="/photos.html">Фото для иллюстрации</a></figcaption></figure></section>
<section class="columns section steps"><div><h2>${id !== s.id ? "Что отправить" : "С чего начать"}</h2><ol>${s.steps.map((t) => `<li>${t}</li>`).join("")}</ol></div>
<div>${id !== s.id ? film("estimate") : questions(s.faq)}</div></section>
${id !== s.id ? `<section class="section columns"><h2>Частые вопросы</h2><div>${questions(s.faq)}</div></section>` : ""}
<section class="section columns"><h2>Другие услуги</h2><div class="other">${services
    .filter((t) => t !== s)
    .map((t) =>
      jump(t.url ? "/" + t.url + ".html" : "/#services", t.name, "next"),
    )
    .join("\n")}</div></section></div>`;
  page(
    "/" + s.url + ".html",
    s.name + " в Астане | AST.CAT",
    s.intro,
    body,
    s.message,
    "part-" + id + ".webp",
  );
}
page(
  "/zapis.html",
  "Запись в WhatsApp | AST.CAT",
  "Подготовьте сообщение для мастера AST.CAT в Астане. Выберите причину обращения или опишите её своими словами.",
  `<div class="wrap inner">${back}</div><section id="contacts" class="contact standalone"><div class="wrap columns"><h1>Запись в WhatsApp</h1>${booking}<div>${numbers}</div></div></section>`,
);
page(
  "/photos.html",
  "Фотографии и иллюстрации | AST.CAT",
  "Авторы, источники и лицензии фотографий деталей на сайте AST.CAT. Ссылки на фотографии автосервиса в Астане.",
  `<div class="wrap inner credits">${back}
<h1>Фотографии и иллюстрации</h1>
<p>Снимки мастерской и работ AST.CAT смотрите в <a href="${gallery}">галерее 2ГИС</a> и <a href="${insta}">Instagram</a>.</p>
<p>Катализатор, автомобиль, бокс и верстак нарисованы в SVG. Бокс в ролике условный. Разрез показывает устройство детали в общих чертах. Две видеопамятки собраны в Remotion.</p>
<h2>Фотографии деталей</h2>
<p>Снимки с Wikimedia Commons служат иллюстрациями. Для сайта они кадрированы, уменьшены и переведены в WebP. Версии распространяются на условиях оригиналов.</p>
${Object.entries(photos)
  .map(
    ([id, [label, file, author, license]]) =>
      `<div class="credit">${photo(id, true)}<div>${jump("https://commons.wikimedia.org/wiki/File:" + file, label)}<br>${author} · ${license ? `<a href="https://creativecommons.org/licenses/${license}/">CC ${license.toUpperCase().replace("/", " ")}</a>` : "Общественное достояние"}</div></div>`,
  )
  .join("\n")}</div>`,
);
