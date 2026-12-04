#!/usr/bin/env node
// 다시 보기 사이트 만들기. 몇 번을 다시 돌려도 같은 결과가 나온다.
//
//   node site/tools/build.mjs          → site/dist  (올릴 사이트. 확정 시안으로 만든다)
//   node site/tools/build.mjs --sian   → site/sian/a, b, c  (시안 비교용. 영상·글꼴은 site/dist 것을 함께 쓴다)
//   움짤 자리에는 요약 카드를 건다(먼저 node site/tools/cards.mjs 로 카드를 만들어 둔다). 2026-12-03 확정.
//   node site/tools/build.mjs --gifs   → 카드 대신 예전처럼 움짤을 건다
//
// 하는 일: ① 회차 문구 뽑기(content/epNN.ts) ② 영상·움짤 복사(바탕화면 결과 폴더) ③ 화면 만들기
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadEpisodes, SITE } from "./lib/content.mjs";
import { syncMedia } from "./lib/media.mjs";
import { esc, plain } from "./lib/html.mjs";
import { LABELS } from "../src/labels.mjs";

/** 확정 시안: C 「벽에 건 칠판」(2026-12-03 이승열 P 선택). 바꾸려면 여기만 고친다. */
const DESIGN = "c";
/** 올라간 주소(GitHub Pages). 메신저에 링크를 붙였을 때 뜨는 그림 주소에만 쓴다. */
const SITE_URL = "https://cleveranawim-source.github.io/saenggibu-yeonsu/";
const ALL_DESIGNS = ["a", "b", "c"];

const sian = process.argv.includes("--sian");
/** 요약 카드를 거는가. 2026-12-03 카드가 확정되어 늘 카드로 만든다(--gifs 를 주면 움짤). */
const USE_CARDS = !process.argv.includes("--gifs");
const dist = path.join(SITE, "dist");

const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

function copyDir(from, to, filter = () => true) {
  if (!fs.existsSync(from)) return [];
  fs.mkdirSync(to, { recursive: true });
  const names = fs.readdirSync(from).filter(filter);
  for (const name of names) fs.copyFileSync(path.join(from, name), path.join(to, name));
  return names;
}

/** 모든 화면의 머리. 검색 사이트가 싣지 않도록 '검색 금지' 표시를 넣는다. */
function page({ title, css, rel, body, bodyClass, themeColor, ogImage }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="googlebot" content="noindex, nofollow">
<meta name="format-detection" content="telephone=no">
<meta name="theme-color" content="${themeColor}">
<title>${esc(title)}</title>
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(LABELS.notice)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='8' fill='%23A8774A'/%3E%3Crect x='7' y='7' width='50' height='50' rx='3' fill='%23215443'/%3E%3Crect x='17' y='20' width='30' height='24' rx='4' fill='%23FFE27A'/%3E%3C/svg%3E">
<link rel="stylesheet" href="${rel}style.css?v=${css}">
</head>
<body class="${bodyClass}">
${body}
</body>
</html>
`;
}

async function buildOne(designId, outDir, { mediaBase, fontBase, pdfHref, episodes }) {
  const mod = await import(pathToFileURL(path.join(SITE, "src", "designs", `${designId}.mjs`)).href + `?t=${Date.now()}`);
  const design = mod.default;
  const cssText = design.css({ fontBase });
  const cssV = createHash("sha1").update(cssText).digest("hex").slice(0, 8);
  write(path.join(outDir, "style.css"), cssText);

  const base = { L: LABELS, episodes, pdfHref };
  // 첫 화면
  const home = { ...base, rel: "", media: mediaBase };
  write(
    path.join(outDir, "index.html"),
    page({
      title: LABELS.name, // 「다시 보기」라는 이름은 쓰지 않는다 (이승열 P 2026-12-04)
      css: cssV,
      rel: "",
      body: design.home(home),
      bodyClass: `d-${designId} home`,
      themeColor: design.themeColor,
      ogImage: `${SITE_URL}og.png`,
    }),
  );
  // 회차 화면
  for (const ep of episodes) {
    const ctx = { ...base, rel: "../", media: `../${mediaBase}` };
    write(
      path.join(outDir, String(ep.no), "index.html"),
      page({
        title: `${LABELS.episode(ep.no)} ${plain(ep.title)} | ${LABELS.name}`,
        css: cssV,
        rel: "../",
        body: design.episode(ctx, ep),
        bodyClass: `d-${designId} ep`,
        themeColor: design.themeColor,
        // 회차 링크에는 그 회차 영상의 첫 장면을, 영상이 아직 없으면 첫 화면 그림을 띄운다
        ogImage: ep.media.poster ? `${SITE_URL}media/${ep.media.poster.file}?v=${ep.media.poster.v}` : `${SITE_URL}og.png`,
      }),
    );
  }
  return design.name;
}

console.log("① 회차 문구 뽑기");
const texts = await loadEpisodes();
console.log(`  ${texts.length}회차`);

console.log("② 영상·움짤 복사");
const media = syncMedia(path.join(dist, "media"), console.log);
const episodes = texts.map((ep) => ({ ...ep, media: media[ep.no] ?? {} }));

// 요약 카드: site/cards/epNN.png 를 올릴 폴더로 옮기고, 그 회차의 움짤은 올리지 않는다(결과 폴더의 움짤 파일은 그대로 둔다).
// 카드를 걸지 않을 때는 올릴 폴더에 남은 카드를 치운다.
const mediaDir = path.join(dist, "media");
for (const name of fs.readdirSync(mediaDir)) if (/^ep\d\d-card\.png$/.test(name)) fs.rmSync(path.join(mediaDir, name));
if (USE_CARDS) {
  const missing = [];
  for (const ep of episodes) {
    const id = `ep${String(ep.no).padStart(2, "0")}`;
    const src = path.join(SITE, "cards", `${id}.png`);
    if (!fs.existsSync(src)) {
      missing.push(`${ep.no}회차`);
      continue;
    }
    const file = `${id}-card.png`;
    fs.copyFileSync(src, path.join(mediaDir, file));
    const bytes = fs.readFileSync(src);
    ep.media = { ...ep.media, card: { file, bytes: bytes.length, v: createHash("sha1").update(bytes).digest("hex").slice(0, 8) } };
    if (ep.media.gif) {
      fs.rmSync(path.join(mediaDir, ep.media.gif.file), { force: true });
      delete ep.media.gif;
    }
  }
  if (missing.length) {
    console.error(`멈춤: 요약 카드가 없는 회차가 있습니다(${missing.join(", ")}). 먼저 node site/tools/cards.mjs 를 돌려 주세요.`);
    process.exit(1);
  }
  console.log(`  요약 카드 ${episodes.filter((e) => e.media.card).length}장 (움짤은 올리지 않음)`);
}
console.log(
  `  영상 ${episodes.filter((e) => e.media.video).length}편 · 움짤 ${episodes.filter((e) => e.media.gif).length}개` +
    `  (준비 중: ${episodes.filter((e) => !e.media.video).map((e) => e.no + "회차").join(", ") || "없음"})`,
);

copyDir(path.join(SITE, "assets", "fonts"), path.join(dist, "fonts"));
// 링크 미리보기 그림(site/assets/og.png)과, GitHub Pages 가 파일을 손대지 않고 그대로 싣게 하는 표시
if (fs.existsSync(path.join(SITE, "assets", "og.png"))) fs.copyFileSync(path.join(SITE, "assets", "og.png"), path.join(dist, "og.png"));
write(path.join(dist, ".nojekyll"), "");

// 정리 문서 PDF: site/pdf/ 에 넣은 파일이 있으면 올린다(병준 선생님 허락 뒤에만 넣는다).
const pdfs = copyDir(path.join(SITE, "pdf"), path.join(dist, "pdf"), (n) => n.toLowerCase().endsWith(".pdf"));
if (pdfs.length > 1) console.log(`  PDF 가 여러 개라 첫 파일만 씁니다: ${pdfs[0]}`);
const pdf = pdfs[0] ?? null;

console.log("③ 화면 만들기");
if (sian) {
  for (const id of ALL_DESIGNS) {
    if (!fs.existsSync(path.join(SITE, "src", "designs", `${id}.mjs`))) continue;
    const name = await buildOne(id, path.join(SITE, "sian", id), {
      mediaBase: "../../dist/media/",
      fontBase: "../../dist/fonts/",
      pdfHref: pdf ? `../../dist/pdf/${encodeURIComponent(pdf)}` : null,
      episodes,
    });
    console.log(`  시안 ${id.toUpperCase()} 「${name}」 → site/sian/${id}/`);
  }
} else {
  const name = await buildOne(DESIGN, dist, {
    mediaBase: "media/",
    fontBase: "fonts/",
    pdfHref: pdf ? `pdf/${encodeURIComponent(pdf)}` : null,
    episodes,
  });
  console.log(`  「${name}」 → site/dist/`);
}
