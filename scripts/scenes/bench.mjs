// 장면의 시험대 (ADR-0022): 사이트를 빌드하지 않고 장면만 묶어 진짜 브라우저에 띄운다. 묶는 데 몇 초면 된다.
//   const bench = await openBench();     모든 장면을 묶어 127.0.0.1 에 띄운다
//   const page = await benchPage(browser, bench.url);   쪽 안의 window.bench 가 장면을 그린다 (page.mjs)
// 사람이 그림을 볼 때는 cli.mjs, 모든 장면의 자동 검사는 e2e/stage.spec.ts 가 이것을 쓴다.
// SCENE_DIR=<폴더> 를 주면 그 폴더의 <slug>/ 를 저장소의 장면보다 먼저 쓴다 (저장소에 넣기 전의 초안).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname, isAbsolute, join, resolve } from "node:path";
import { rolldown } from "rolldown"; // vitest 가 데려오는 것을 쓴다

const ROOT = resolve(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const APP = join(SRC, "app");
const SCENES = join(SRC, "animations");
const DRAFTS = process.env.SCENE_DIR ? resolve(process.env.SCENE_DIR) : null;

const hasScene = (folder) => existsSync(join(folder, "scene.tsx"));
const scenesIn = (folder) =>
  folder ? readdirSync(folder).filter((name) => hasScene(join(folder, name))) : [];
/** 모든 장면의 폴더 이름 */
export const sceneNames = () => [...new Set([...scenesIn(SCENES), ...scenesIn(DRAFTS)])].sort();
const folderOf = (name) =>
  DRAFTS && hasScene(join(DRAFTS, name)) ? join(DRAFTS, name) : join(SCENES, name);
const sourceOf = (path) => ["ts", "tsx"].map((ext) => `${path}.${ext}`).find(existsSync);

/** 모든 장면의 목록. 이름마다 그 파일을 읽는 함수다 */
const LIST = "virtual:scenes";

async function pack(names) {
  const list = names.map((name) => `"${name}": () => import("@/animations/${name}/scene")`);
  const bundle = await rolldown({
    input: { page: join(import.meta.dirname, "page.mjs") },
    platform: "browser",
    resolve: { alias: { "@": SRC } },
    transform: {
      jsx: { runtime: "automatic" },
      define: { "process.env.NODE_ENV": '"production"' },
    },
    logLevel: "silent",
    plugins: [
      {
        name: "scene-bench",
        resolveId(id, importer) {
          if (id === LIST) return id;
          // 장면 파일은 초안 폴더를 먼저 본다. 옆 장면의 파일을 가져오는 장면도 있다
          const scene =
            /^@\/animations\/([^/]+)\/(.+)$/.exec(id) ??
            (importer && !importer.includes("node_modules") && /^\.\.\/([^/]+)\/(.+)$/.exec(id));
          if (scene && existsSync(folderOf(scene[1])))
            return sourceOf(join(folderOf(scene[1]), scene[2])) ?? null;
          // 초안 폴더에는 node_modules 가 없다
          if (DRAFTS && importer?.startsWith(DRAFTS) && !/^[.@]\/|^\./.test(id) && !isAbsolute(id))
            return this.resolve(id, join(SRC, "mdx-components.tsx"));
          return null;
        },
        load: (id) =>
          id === LIST ? { code: `export const SCENES = { ${list} };`, moduleType: "js" } : null,
      },
    ],
  });
  const { output } = await bundle.generate({ format: "esm", entryFileNames: "[name].js" });
  await bundle.close();
  return new Map(output.map((file) => [`/${file.fileName}`, file.code ?? file.source]));
}

const HTML = `<!doctype html>
<html lang="ko">
<meta charset="utf-8" />
<link rel="stylesheet" href="/stage-fonts.css" />
<link rel="stylesheet" href="/stage.css" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; color: #fff; background: #2a3140; font: 14px/1.4 var(--app-stage-font); }
  .anim__scene { overflow: hidden; }
  .stage-svg { display: block; width: 100%; height: 100%; }
  .gallery { display: flex; flex-wrap: wrap; gap: 10px; width: max-content; max-width: 1990px; padding: 10px; }
  .gallery p { margin: 0; padding: 4px 6px; background: #161d29; }
</style>
<div id="host"></div>
<script type="module" src="/page.js"></script>
</html>`;
const TYPES = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
};

export async function openBench({ port = 0, names = sceneNames() } = {}) {
  const files = await pack(names);
  // 글꼴 이름은 화면과 같은 값을 쓴다
  const fonts = /--app-stage-font[^:]*:[^;]+;/g;
  const root = readFileSync(join(APP, "globals.css"), "utf8").match(fonts)?.join("\n") ?? "";
  files.set("/", HTML.replace("<style>", `<style>\n:root { ${root} }`));
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://bench").pathname);
    const asset = /^\/(stage(-fonts)?\.css|fonts\/[\w-]+\.woff2)$/.test(path) && join(APP, path);
    const body = files.get(path) ?? (asset && existsSync(asset) ? readFileSync(asset) : null);
    res.writeHead(body === null ? 404 : 200, {
      "content-type": TYPES[path === "/" ? ".html" : extname(path)] ?? "text/plain",
    });
    res.end(body);
  });
  await new Promise((done) => server.listen(port, "127.0.0.1", done));
  return {
    url: `http://127.0.0.1:${server.address().port}/`,
    close: () => new Promise((done) => server.close(done)),
  };
}

/** 시험대를 연 쪽. 움직임을 줄이면 모든 단계가 바로 끝 모습이 된다 */
export async function benchPage(browser, url, { reducedMotion = "reduce" } = {}) {
  const page = await browser.newPage({ viewport: { width: 2000, height: 1200 }, reducedMotion });
  await page.goto(url);
  await page.waitForFunction(() => window.bench);
  return page;
}
