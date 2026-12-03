#!/usr/bin/env node
// 화면에 나온 글이 회차 자료(content/epNN.ts)와 글자 그대로 같은지, 그 밖의 글이 섞이지 않았는지 대조한다.
//   node site/tools/verify.mjs            → site/dist
//   node site/tools/verify.mjs sian/a     → 시안
//   node site/tools/verify.mjs cards      → 요약 카드(site/cards/epNN.html). 금지어 쪽지를 넣은 견본은 cards/with-banned
import fs from "node:fs";
import path from "node:path";
import { cardData, stringsOf } from "./lib/card-data.mjs";
import { loadEpisodes, loadRawEpisodes, SITE } from "./lib/content.mjs";
import { plain } from "./lib/html.mjs";
import { LABELS } from "../src/labels.mjs";

const root = path.join(SITE, process.argv[2] ?? "dist");
const episodes = await loadEpisodes();

/** 화면에 보이는 글만 남긴다(태그·속성 제거, 빈칸 하나로). */
const visible = (html) =>
  html
    .replace(/^[\s\S]*<body[^>]*>/, "")
    .replace(/<(svg|script|style)[\s\S]*?<\/\1>/g, " ")
    .replace(/<(br|\/p|\/li|\/h\d|\/div|\/section|\/a|\/figure|\/span class="who")[^>]*>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
const squash = (s) => plain(s).replace(/\s+/g, "");

const labelTexts = Object.values(LABELS).flatMap((v) => (typeof v === "function" ? [] : [v]));
const epLabels = (n) => [LABELS.episode(n), LABELS.points(4), LABELS.points(n)];
/** 금지어 쪽지에 보여야 하는 글: 낱말, (있으면) 바꿀 말, (있으면) 갈래와 한마디 */
const bannedTexts = (d) => [
  ...d.banned.flatMap((w) => [["금지어", w.from], ...(w.to ? [["바꿀 말", w.to]] : [])]),
  ...(d.bannedLabel ? [["금지어 갈래", d.bannedLabel]] : []),
  ...(d.bannedNote ? [["금지어 한마디", d.bannedNote]] : []),
];
let problems = 0;
const fail = (msg) => {
  problems += 1;
  console.log("  ✗ " + msg);
};

function check(file, mustHave, mayHave) {
  const text = visible(fs.readFileSync(file, "utf8"));
  const flat = text.replace(/\s+/g, "");
  for (const [what, s] of mustHave) if (!flat.includes(squash(s))) fail(`${path.relative(SITE, file)}: ${what} 이(가) 글자 그대로 보이지 않음 → ${plain(s)}`);
  // 허락된 글을 모두 지우고 남는 글자가 있는지(긴 것부터 지운다)
  let rest = flat;
  for (const s of [...mustHave.map((m) => m[1]), ...mayHave].map(squash).sort((a, b) => b.length - a.length)) rest = rest.split(s).join("");
  rest = rest.replace(/[0-9\s·,.()→\-|/]/g, "");
  if (rest) fail(`${path.relative(SITE, file)}: 회차 자료·단추 이름에 없는 글 → "${rest.slice(0, 80)}"`);
}

// 요약 카드: 카드에 실린 글이 회차 자료의 그 자리 글과 글자 그대로 같은지, 다른 글이 섞이지 않았는지
if ((process.argv[2] ?? "").split("/")[0] === "cards") {
  const withBanned = process.argv[2].includes("with-banned");
  const raw = await loadRawEpisodes();
  let count = 0;
  for (const ep of raw) {
    const file = path.join(root, `ep${String(ep.no).padStart(2, "0")}.html`);
    if (!fs.existsSync(file)) {
      fail(`${path.relative(SITE, file)}: 카드가 없음`);
      continue;
    }
    count += 1;
    const d = cardData(ep);
    check(
      file,
      [
        ["주제", d.title],
        ["주 대상", d.audience],
        ["한 문장", d.shortLine],
        ...d.points.flatMap((p) => [[`핵심 ${p.no}`, p.title], ...p.lines.flatMap((l) => stringsOf(l).map((t) => [`핵심 ${p.no} 문구`, t]))]),
        ...(withBanned ? bannedTexts(d) : []),
      ],
      [LABELS.series, LABELS.audience, LABELS.oneLine, LABELS.banned, LABELS.stamp, LABELS.episode(d.no), LABELS.points(d.points.length)],
    );
  }
  console.log(problems ? `대조 결과: 문제 ${problems}건 (${path.relative(SITE, root)})` : `대조 결과: 모두 글자 그대로 (${path.relative(SITE, root)} · 요약 카드 ${count}장)`);
  process.exit(problems ? 1 : 0);
}

const allTitles = episodes.flatMap((e) => [e.title, LABELS.episode(e.no), e.audience]);
// 첫 화면
check(
  path.join(root, "index.html"),
  episodes.flatMap((e) => [
    [`${e.no}회차 주제`, e.title],
    [`${e.no}회차 주 대상`, e.audience],
    [`${e.no}회차 한 문장`, e.shortLine],
  ]).concat([["첫머리 안내", LABELS.notice]]),
  [...labelTexts, "PDF", ...episodes.flatMap((e) => epLabels(e.no))],
);
// 회차 화면
for (const e of episodes) {
  check(
    path.join(root, String(e.no), "index.html"),
    [
      ["주제", e.title],
      ["주 대상", e.audience],
      ["한 문장", e.shortLine],
      ...e.points.flatMap((p) => p.titles.map((t) => [`핵심 ${p.no}`, t])),
      ...bannedTexts(e),
    ],
    [...labelTexts, "PDF", ...allTitles, ...epLabels(e.points.length)],
  );
}
console.log(problems ? `대조 결과: 문제 ${problems}건 (${path.relative(SITE, root)})` : `대조 결과: 모두 글자 그대로 (${path.relative(SITE, root)} · 첫 화면 + ${episodes.length}회차)`);
process.exit(problems ? 1 : 0);
