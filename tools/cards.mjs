// 요약 카드 만들기: 회차 자료 → site/cards/epNN.html → site/cards/epNN.png (1080×1920, 휴대폰 한 화면)
//
//   node site/tools/cards.mjs            10회차 모두
//   node site/tools/cards.mjs 6 9        고른 회차만
//   node site/tools/cards.mjs --out      다 만든 뒤 결과 폴더(~/Desktop/생기부-5분-연수/요약카드)에도 넣는다
//   node site/tools/cards.mjs --with-banned 「오늘의 금지어」 쪽지를 넣은 견본을 site/cards/with-banned/ 에 만든다(비교용)
//
// 카드에는 오늘의 한 문장과 핵심 4가지만 싣는다(2026-12-03 이승열 P "뺀 카드로": 금지어 쪽지는 싣지 않는다).
//
// 글은 회차 자료(content/epNN.ts)에서 읽은 것만 싣는다. 어느 자리의 글을 실을지는 site/src/card-picks.mjs.
// 한 화면에 들어오지 않거나 글꼴이 빠지면 멈춘다(작게 줄여서 억지로 넣지 않는다).
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { CARD_H, CARD_W, MIN_K, cardHtml } from "../src/card.mjs";
import { LABELS } from "../src/labels.mjs";
import { cardData } from "./lib/card-data.mjs";
import { PROJECT, SITE, loadRawEpisodes } from "./lib/content.mjs";
import { pad2 } from "./lib/html.mjs";

export const CARDS = path.join(SITE, "cards");
/** 메신저로 보낼 그림을 두는 곳(영상·움짤 결과 폴더 옆). */
export const OUT = path.join(os.homedir(), "Desktop/생기부-5분-연수/요약카드");

export const cardFile = (no) => `ep${pad2(no)}`;
export const outName = (data) => `${data.no}회차-${data.slug}.png`;

/** 화면 없이 그림을 뽑는 브라우저: 영상 만들 때 받아 둔 것을 쓰고, 없으면 크롬. */
function findBrowser() {
  const base = path.join(PROJECT, "node_modules/.remotion/chrome-headless-shell");
  if (fs.existsSync(base)) {
    for (const ver of fs.readdirSync(base).sort().reverse()) {
      const dir = path.join(base, ver);
      const hit = fs
        .readdirSync(dir, { recursive: true })
        .map((f) => path.join(dir, String(f)))
        .find((f) => path.basename(f) === "chrome-headless-shell" && fs.statSync(f).isFile());
      if (hit) return hit;
    }
  }
  const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (fs.existsSync(chrome)) return chrome;
  throw new Error("그림을 뽑을 브라우저를 찾지 못했습니다(node_modules/.remotion 또는 Google Chrome).");
}

const within = (promise, ms, what) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`${what}: ${ms / 1000}초 안에 끝나지 않았습니다`)), ms).unref())]);

/** 브라우저를 켜고 직접 말을 건다(관 두 개로 주고받는다. 네트워크는 쓰지 않는다). */
function openBrowser(file, profile) {
  const proc = spawn(
    file,
    ["--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--allow-file-access-from-files", "--remote-debugging-pipe", `--user-data-dir=${profile}`],
    { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
  );
  const [, , , toBrowser, fromBrowser] = proc.stdio;
  let seq = 0;
  let buf = Buffer.alloc(0);
  const waiting = new Map();
  const listeners = new Set();
  let dead = null;
  const fail = (err) => {
    dead = err;
    for (const { reject } of waiting.values()) reject(err);
    waiting.clear();
  };
  proc.on("error", fail);
  proc.on("exit", (code) => fail(new Error(`브라우저가 꺼졌습니다(${code})`)));
  fromBrowser.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    for (let end = buf.indexOf(0); end !== -1; end = buf.indexOf(0)) {
      const msg = JSON.parse(buf.subarray(0, end).toString("utf8"));
      buf = buf.subarray(end + 1);
      if (msg.id && waiting.has(msg.id)) {
        const { resolve, reject } = waiting.get(msg.id);
        waiting.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else for (const fn of listeners) fn(msg);
    }
  });
  const send = (method, params = {}, sessionId) =>
    within(
      new Promise((resolve, reject) => {
        if (dead) return reject(dead);
        const id = ++seq;
        waiting.set(id, { resolve, reject });
        toBrowser.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`);
      }),
      30000,
      method,
    );
  const once = (method, sessionId) =>
    within(
      new Promise((resolve) => {
        const fn = (msg) => {
          if (msg.method === method && msg.sessionId === sessionId) {
            listeners.delete(fn);
            resolve(msg.params);
          }
        };
        listeners.add(fn);
      }),
      30000,
      method,
    );
  const close = async () => {
    try {
      await send("Browser.close");
    } catch {}
    proc.kill("SIGKILL");
  };
  return { send, once, close };
}

/** 카드 화면 하나를 열어 글자 크기를 맞추고 그림으로 찍는다. */
async function shoot(browser, url, png) {
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  const s = (method, params) => browser.send(method, params, sessionId);
  try {
    await s("Emulation.setDeviceMetricsOverride", { width: CARD_W, height: CARD_H, deviceScaleFactor: 1, mobile: false });
    await s("Page.enable");
    const loaded = browser.once("Page.loadEventFired", sessionId);
    await s("Page.navigate", { url });
    await loaded;
    const fit = await s("Runtime.evaluate", { expression: "window.__fit", awaitPromise: true, returnByValue: true });
    if (fit.exceptionDetails) throw new Error(`카드 화면에서 오류: ${fit.exceptionDetails.exception?.description ?? fit.exceptionDetails.text}`);
    const shot = await s("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: CARD_W, height: CARD_H, scale: 1 } });
    fs.writeFileSync(png, Buffer.from(shot.data, "base64"));
    return fit.result.value;
  } finally {
    await browser.send("Target.closeTarget", { targetId }).catch(() => {});
  }
}

/** PNG 머리에서 가로·세로를 읽는다. */
function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

async function main() {
  const args = process.argv.slice(2);
  const wantOut = args.includes("--out");
  const withBanned = args.includes("--with-banned");
  const dir = withBanned ? path.join(CARDS, "with-banned") : CARDS;
  if (withBanned && wantOut) throw new Error("--with-banned 은 비교용 견본입니다. --out 과 함께 쓰지 않습니다.");
  const only = args.filter((a) => /^\d+$/.test(a)).map(Number);

  const episodes = (await loadRawEpisodes()).filter((ep) => !only.length || only.includes(ep.no));
  if (!episodes.length) throw new Error("만들 회차가 없습니다.");

  fs.mkdirSync(dir, { recursive: true });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "card-chrome-"));
  const browser = openBrowser(findBrowser(), profile);

  const bad = [];
  const made = [];
  try {
    for (const ep of episodes) {
      const data = cardData(ep);
      const name = cardFile(ep.no);
      const html = path.join(dir, `${name}.html`);
      const png = path.join(dir, `${name}.png`);
      // 카드 화면은 site/cards/ 에서 열리므로 글꼴은 한 칸 위 assets/fonts
      const fontBase = `${path.relative(dir, path.join(SITE, "assets/fonts")).split(path.sep).join("/")}/`;
      fs.writeFileSync(html, cardHtml(data, { L: LABELS, fontBase, banned: withBanned }));
      fs.rmSync(png, { force: true });

      const fit = await shoot(browser, pathToFileURL(html).href, png);
      const size = pngSize(png);

      const problems = [];
      if (fit.fit !== "ok") problems.push(`한 화면에 다 들어오지 않습니다(가장 작은 크기 ×${MIN_K} 에서도 ${fit.over}px 넘침). site/src/card-picks.mjs 에서 더 짧은 자리를 골라 주세요`);
      if (fit.fonts !== "ok") problems.push("에이투지체가 실리지 않았습니다");
      if (size.w !== CARD_W || size.h !== CARD_H) problems.push(`그림 크기가 ${size.w}×${size.h} 입니다(${CARD_W}×${CARD_H} 여야 함)`);
      if (problems.length) bad.push(`${ep.no}회차: ${problems.join(" / ")}`);
      else made.push({ data, png });

      console.log(
        `${String(ep.no).padStart(2)}회차  배율 ×${fit.k.toFixed(2)}  본문 ${Math.round(fit.body)}px  가장 작은 글자 ${Math.round(fit.small)}px  ${problems.length ? `✗ ${problems.join(" / ")}` : "✓"}`,
      );
    }
  } finally {
    await browser.close();
    fs.rmSync(profile, { recursive: true, force: true });
  }

  if (bad.length) {
    console.error(`\n멈춤: 고칠 카드가 있습니다.\n- ${bad.join("\n- ")}`);
    process.exit(1);
  }

  if (wantOut) {
    fs.mkdirSync(OUT, { recursive: true });
    for (const { data, png } of made) fs.copyFileSync(png, path.join(OUT, outName(data)));
    console.log(`\n결과 폴더에 ${made.length}장: ${OUT}`);
  }
  console.log(`\n카드 ${made.length}장 → ${path.relative(PROJECT, dir)}/`);
  process.exit(0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
