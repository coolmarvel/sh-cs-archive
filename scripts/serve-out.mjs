// 빌드한 정적 사이트(out/)를 http://localhost:8084 에 띄운다. 작업 컨테이너가 켜질 때 이것을 돌린다 (ADR-0021).
// Docker 가 없는 PC 에서는 직접 돌린다 (ADR-0018).
// 응답 규칙은 deploy/nginx.conf 와 같다: 파일 -> 디렉터리 -> .html 차례로 찾고, 없으면 404.html.
// 쓰기: npm run build 다음에 npm run serve:out (다른 포트는 PORT=8090). 멈추기: Ctrl+C.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { basename, dirname, extname, join, resolve, sep } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", process.env.SITE_DIR ?? "out");
const PORT = Number(process.env.PORT ?? 8084);
const TYPES = {
  ".css": "text/css",
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
  ".woff2": "font/woff2",
};

/** 파일이면 "file", 디렉터리면 "dir", 없으면 null */
function kind(path) {
  const s = statSync(path, { throwIfNoEntry: false });
  return s?.isFile() ? "file" : s?.isDirectory() ? "dir" : null;
}

/**
 * 화면을 미리 읽는 파일 `__next.a.b.txt` 의 다른 자리. 윈도우에서 빌드하면 Next 16.5 가 역슬래시 경로를
 * 점으로 바꾸지 못해 `__next.a/b.txt` 처럼 하위 폴더로 나눠 쓴다. 리눅스에서 빌드한 out/ 에는 없는 일이다.
 */
function nestedPrefetch(path) {
  const [head, first, ...rest] = basename(path, ".txt").split(".");
  if (head !== "__next" || rest.length === 0) return null;
  const file = `${join(dirname(path), `${head}.${first}`, ...rest)}.txt`;
  return kind(file) === "file" ? file : null;
}

/** 주소 하나에 돌려줄 것. location 이 있으면 끝 슬래시로 보낸다 */
function route(pathname, search) {
  const path = join(ROOT, pathname);
  if (path !== ROOT && !path.startsWith(ROOT + sep)) return { status: 400 };
  const found = kind(path);
  if (pathname.endsWith("/")) {
    if (found !== "dir") return { status: 404 };
    const index = join(path, "index.html");
    return kind(index) ? { status: 200, file: index } : { status: 403 };
  }
  if (found === "file") return { status: 200, file: path };
  const prefetch = nestedPrefetch(path);
  if (prefetch) return { status: 200, file: prefetch };
  // 해시가 붙는 산출물은 다른 이름으로 찾아 주지 않는다
  if (pathname.startsWith("/_next/static/")) return { status: 404 };
  if (found === "dir") return { status: 301, location: `${pathname}/${search}` };
  return kind(`${path}.html`) ? { status: 200, file: `${path}.html` } : { status: 404 };
}

function handle(req, res) {
  let url;
  let pathname;
  try {
    url = new URL(req.url, "http://localhost");
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  const { status, location, file = join(ROOT, "404.html") } = route(pathname, url.search);
  if (location) {
    res.writeHead(status, { Location: encodeURI(location) }).end();
    return;
  }
  if (status === 400 || status === 403) {
    res.writeHead(status).end();
    return;
  }
  const headers = { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" };
  if (status === 200 && pathname.startsWith("/_next/static/"))
    headers["Cache-Control"] = "public, max-age=31536000, immutable";
  const body = createReadStream(file);
  body.on("open", () => {
    res.writeHead(status, headers);
    if (req.method === "HEAD") {
      body.destroy();
      res.end();
    } else body.pipe(res);
  });
  body.on("error", () => (res.headersSent ? res.destroy() : res.writeHead(404).end()));
}

if (kind(join(ROOT, "index.html")) !== "file") {
  console.error("out/ 이 없습니다. 먼저 npm run build 를 돌립니다.");
  process.exit(1);
}
// 이 PC 에서만 열리게 루프백 주소 둘에 건다. localhost 는 브라우저마다 어느 쪽을 먼저 부를지 다르다.
// 컨테이너 안에서는 HOST=0.0.0.0 으로 건다. 밖으로는 docker-compose.yml 이 127.0.0.1 에만 내보낸다
const HOSTS = process.env.HOST ? [process.env.HOST] : ["127.0.0.1", "::1"];
for (const host of HOSTS) {
  createServer(handle)
    .on("error", (e) => {
      console.error(`${host}:${PORT} 에 띄우지 못했습니다: ${e.message}`);
      if (host === HOSTS[0]) process.exit(1);
    })
    .listen(PORT, host);
}
console.log(`http://localhost:${PORT} 에서 out/ 을 보여 줍니다. 멈추려면 Ctrl+C.`);
