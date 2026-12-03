// 영상·움짤을 바탕화면 결과 폴더에서 복사해 온다. 파일이 바뀌면 이 스크립트만 다시 돌리면 된다.
// 한글 파일 이름(1회차-공통원칙.mp4)은 주소에서 말썽이 나기 쉬워 ep01.mp4 처럼 영문 이름으로 바꿔 둔다.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SOURCE = path.join(os.homedir(), "Desktop", "생기부-5분-연수");
const KINDS = [
  { dir: "영상", ext: "mp4", key: "video" },
  { dir: "움짤", ext: "gif", key: "gif" },
];
/** 재생 전 그림으로 쓸 장면: 여는 화면이 다 나타난 때(초) */
const POSTER_AT = 3.5;

const pad2 = (n) => String(n).padStart(2, "0");

function sameFile(src, dest) {
  if (!fs.existsSync(dest)) return false;
  const a = fs.statSync(src);
  const b = fs.statSync(dest);
  return a.size === b.size && Math.abs(a.mtimeMs - b.mtimeMs) < 1000;
}

function copyKeepingTime(src, dest) {
  fs.copyFileSync(src, dest);
  const { atime, mtime } = fs.statSync(src);
  fs.utimesSync(dest, atime, mtime);
}

function makePoster(video, poster) {
  execFileSync(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-ss", String(POSTER_AT), "-i", video, "-frames:v", "1", "-vf", "scale=1280:-2", "-q:v", "3", poster],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
}

/** 파일 내용으로 만든 짧은 표시. 주소 끝에 붙여, 파일이 바뀌면 브라우저가 새로 받게 한다. */
function versionOf(file) {
  return createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
}

/**
 * 결과 폴더의 영상·움짤을 mediaDir 로 맞춰 복사하고, 회차마다 무엇이 있는지 돌려준다.
 * 결과 폴더에 없는 회차는 건드리지 않는다(이미 복사해 둔 것은 그대로 쓴다).
 */
export function syncMedia(mediaDir, log = () => {}) {
  fs.mkdirSync(mediaDir, { recursive: true });

  for (const kind of KINDS) {
    const dir = path.join(SOURCE, kind.dir);
    if (!fs.existsSync(dir)) {
      log(`  (없음) ${dir}`);
      continue;
    }
    for (const name of fs.readdirSync(dir)) {
      // 맥의 파일 이름은 자모가 풀린 꼴(NFD)이라 비교 전에 합친다
      const m = name.normalize("NFC").match(new RegExp(`^(\\d+)회차-.+\\.${kind.ext}$`));
      if (!m) continue;
      const src = path.join(dir, name);
      const dest = path.join(mediaDir, `ep${pad2(Number(m[1]))}.${kind.ext}`);
      if (sameFile(src, dest)) continue;
      copyKeepingTime(src, dest);
      log(`  복사 ${name.normalize("NFC")} → ${path.basename(dest)}`);
      if (kind.key === "video") {
        makePoster(dest, dest.replace(/\.mp4$/, ".jpg"));
        log(`  재생 전 그림 ${path.basename(dest).replace(/\.mp4$/, ".jpg")}`);
      }
    }
  }

  const found = {};
  for (const name of fs.readdirSync(mediaDir).sort()) {
    const m = name.match(/^ep(\d\d)\.(mp4|gif|jpg)$/);
    if (!m) continue;
    const key = { mp4: "video", gif: "gif", jpg: "poster" }[m[2]];
    const file = path.join(mediaDir, name);
    (found[Number(m[1])] ??= {})[key] = { file: name, bytes: fs.statSync(file).size, v: versionOf(file) };
  }
  // 영상이 있는데 그림이 없으면 만든다
  for (const [no, item] of Object.entries(found)) {
    if (item.video && !item.poster) {
      const poster = path.join(mediaDir, `ep${pad2(Number(no))}.jpg`);
      makePoster(path.join(mediaDir, item.video.file), poster);
      item.poster = { file: path.basename(poster), bytes: fs.statSync(poster).size, v: versionOf(poster) };
    }
  }
  return found;
}
