#!/usr/bin/env node
// 올리기: site/dist 를 GitHub Pages 가지(gh-pages)에 '최신 한 벌'로 갈아 끼운다.
// 영상이 바뀔 때마다 저장소가 불어나지 않도록, 올릴 때마다 기록 하나짜리 새 가지를 만들어 덮어쓴다.
//
//   node site/tools/build.mjs && node site/tools/verify.mjs && node site/tools/deploy.mjs
//
// 이승열 P가 "올려도 된다"고 한 뒤에만 돌린다.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { SITE } from "./lib/content.mjs";

const dist = path.join(SITE, "dist");
if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error("site/dist 가 없습니다. 먼저 node site/tools/build.mjs 를 돌리세요.");
  process.exit(1);
}

const own = (...args) => execFileSync("git", ["-C", SITE, ...args], { encoding: "utf8" }).trim();
const remote = own("remote", "get-url", "origin");
// 기록에 남는 이름표는 site 저장소에 정해 둔 것을 그대로 쓴다
const name = own("config", "user.name");
const email = own("config", "user.email");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "saenggibu-pages-"));
const env = { ...process.env, GIT_DIR: path.join(tmp, "git"), GIT_WORK_TREE: dist };
const git = (...args) => execFileSync("git", ["-c", `user.name=${name}`, "-c", `user.email=${email}`, ...args], { env, cwd: dist, stdio: "inherit" });

const message = process.argv[2] ?? `다시 보기 사이트 올리기 (${new Date().toISOString().slice(0, 10)})`;
try {
  git("init", "-q", "-b", "gh-pages");
  git("add", "-A");
  git("commit", "-q", "-m", message);
  git("push", "-f", remote, "gh-pages");
  console.log("올렸습니다 → gh-pages");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
