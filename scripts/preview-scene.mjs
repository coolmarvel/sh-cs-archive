// 장면 미리 보기: 개발 서버도 브라우저도 없이 장면의 모든 단계를 그림 한 장에 모아 그린다.
//   node scripts/preview-scene.mjs <slug> [ko|en] [시나리오 번호]
//   -> test-results/preview/<slug>-<ko|en>-<번호>-wide.png, -narrow.png 와 어림 검사 결과
//   SCENE_DIR=<폴더> 를 주면 src/animations 대신 그 폴더의 <slug>/ 를 그린다 (저장소에 넣기 전의 초안)
//   PREVIEW_OUT=<폴더> 를 주면 그림을 그 폴더에 쓴다 (e2e 가 도는 동안에는 test-results/ 를 건드리지 않는다)
// 사용자가 같은 PC 에서 일하므로(CLAUDE.md) 쓰는 동안의 눈 확인은 이것으로 하고, 마지막 검사는 e2e/stage.spec.ts 가
// 진짜 브라우저로 한다. 글자 폭은 어림이고 번짐과 흐림은 브라우저와 조금 다르다.
// rolldown, sharp, postcss 는 vitest 와 next 가 데려오는 것을 쓴다.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { pathToFileURL } from "node:url";
import postcss from "postcss";
import { rolldown } from "rolldown";
import sharp from "sharp";

const [slug, locale = "ko", only] = process.argv.slice(2);
if (!slug) {
  console.error("쓰는 법: node scripts/preview-scene.mjs <slug> [ko|en] [시나리오 번호]");
  process.exit(1);
}
const root = process.cwd();
const src = join(root, "src");
const scenes = process.env.SCENE_DIR ?? join(src, "animations");

// ---- 1. 장면을 묶는다. ScenePlayer 만 "고른 단계 하나를 그리는 것" 으로 바꿔치기한다 (자바의 테스트 대역)
const VIRTUAL = {
  "virtual:kit": `export * from "@/components/stage/index"; export { ScenePlayer } from "virtual:player";`,
  "virtual:player": `import { Stage, flattenActors } from "@/components/stage/stage";
    export function ScenePlayer({ scenarios, describe, children }) {
      const { s, i, twins } = globalThis.__preview;
      const { state } = scenarios[s].frames[i];
      return <Stage label={describe(state)}>{(view) => {
        const drawn = children(state, view);
        const keys = flattenActors(drawn).map((actor) => actor.key);
        for (const key of keys) if (keys.indexOf(key) !== keys.lastIndexOf(key)) twins.add(key);
        return drawn;
      }}</Stage>;
    }`,
  "virtual:entry": `import { renderToStaticMarkup } from "react-dom/server";
    import { LocaleProvider } from "@/lib/i18n/locale-context";
    import * as scene from "@/animations/${slug}/scene";
    export { scenarios } from "@/animations/${slug}/frames";
    const Scene = Object.values(scene).find((v) => typeof v === "function");
    export function draw(locale, s, i) {
      globalThis.__preview = { s, i, twins: new Set() };
      return renderToStaticMarkup(<LocaleProvider locale={locale}><Scene /></LocaleProvider>);
    }`,
};
const bundle = await rolldown({
  input: "virtual:entry",
  platform: "node",
  resolve: { alias: { [`@/animations/${slug}`]: join(scenes, slug), "@": src } },
  external: (id) =>
    !id.startsWith(".") && !id.startsWith("@/") && !id.startsWith("virtual:") && !isAbsolute(id),
  plugins: [
    {
      name: "preview",
      resolveId(id, importer) {
        if (id === "@/components/stage" && importer !== "virtual:kit") return "virtual:kit";
        return id in VIRTUAL ? id : null;
      },
      load: (id) => (id in VIRTUAL ? { code: VIRTUAL[id], moduleType: "jsx" } : null),
    },
  ],
  transform: { jsx: { runtime: "automatic" } },
  logLevel: "silent",
});
const cache = join(root, "node_modules", ".cache", "scene-preview");
mkdirSync(cache, { recursive: true });
// 두 언어를 나란히 그려도 서로의 파일을 읽지 않게 이름에 언어를 넣는다
const file = join(cache, `${slug}-${locale}.mjs`);
writeFileSync(file, (await bundle.generate({ format: "esm" })).output[0].code);
const { draw, scenarios } = await import(`${pathToFileURL(file)}?t=${Date.now()}`);

// ---- 2. stage.css 를 읽어 요소마다 값을 셈한다 (sharp 의 그림 엔진은 CSS 변수를 모른다)
const rules = [];
postcss.parse(readFileSync(join(src, "app", "stage.css"), "utf8")).each((node) => {
  if (node.type !== "rule") return;
  for (const selector of node.selectors) {
    const parts = selector.split(/\s+/).map((c) => ({
      tag: c.match(/^[a-z]+/)?.[0],
      classes: [...c.matchAll(/\.([\w-]+)/g)].map((m) => m[1]),
    }));
    const weight = parts.reduce((a, p) => a + p.classes.length * 10 + (p.tag ? 1 : 0), 0);
    const props = node.nodes.filter((d) => d.type === "decl").map((d) => [d.prop, d.value]);
    rules.push({ parts, weight, props });
  }
});
rules.sort((a, b) => a.weight - b.weight);
const FONT = {
  "--sh-font-family-ui": "Malgun Gothic",
  "--sh-font-family-mono": "Cascadia Mono, Consolas, Malgun Gothic",
};
const fits = (el, p) =>
  (!p.tag || p.tag === el.tag) && p.classes.every((c) => el.classes.includes(c));
function matches(el, parts) {
  if (!fits(el, parts.at(-1))) return false;
  let i = parts.length - 2;
  for (let up = el.parent; up && i >= 0; up = up.parent) if (fits(up, parts[i])) i--;
  return i < 0;
}
const hex = (c) => {
  const v = c.replace("#", "");
  const full = v.length === 3 ? [...v].map((x) => x + x).join("") : v;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};
function value(text, env) {
  let v = text;
  for (let n = 0; n < 6 && v.includes("var("); n++)
    v = v.replace(/var\((--[\w-]+)\)/g, (_, k) => env[k] ?? FONT[k] ?? "#f0f");
  const mix = v.match(/^color-mix\(in srgb, (#\w+) (\d+)%, (#\w+|transparent)\)$/);
  if (mix) {
    const [a, p] = [hex(mix[1]), Number(mix[2]) / 100];
    if (mix[3] === "transparent") return `rgba(${a.join(",")},${p})`;
    const b = hex(mix[3]);
    return `rgb(${a.map((x, i) => Math.round(x * p + b[i] * (1 - p))).join(",")})`;
  }
  return v.replace(/rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/, "rgba($1,$2,$3,$4)");
}

// ---- 3. 그린 글(SVG)을 나무로 읽고, 값을 속성으로 옮기고, 자리를 셈한다
const plain = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");
function parse(markup) {
  const top = { tag: "#", classes: [], attrs: {}, children: [], parent: null };
  let at = top;
  for (const m of markup.matchAll(
    /<(\/?)([a-zA-Z]\w*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*>|([^<]+)/g,
  )) {
    if (m[4] !== undefined) at.children.push(m[4]);
    else if (m[1]) at = at.parent;
    else {
      const attrs = Object.fromEntries(
        [...m[3].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map((a) => [a[1], a[2] ?? ""]),
      );
      const el = { tag: m[2], attrs, children: [], parent: at };
      el.classes = (attrs.class ?? "").split(/\s+/).filter(Boolean);
      at.children.push(el);
      at = el;
    }
  }
  return top.children.filter((c) => c.tag === "svg");
}
const SHAPE = new Set(
  "fill stroke stroke-width stroke-linejoin stroke-linecap stroke-dasharray opacity font-family".split(
    " ",
  ),
);
/** 글자 폭의 어림(em). 고정폭 0.586 은 브라우저에서 잰 Cascadia Mono 의 값이다. 작게 잡으면 넘침을 놓친다 */
function units(text, mono) {
  let n = 0;
  for (const ch of text) {
    const c = ch.codePointAt(0);
    n +=
      c >= 0x1100 && (c <= 0x11ff || (c >= 0x2e80 && c <= 0xffdc))
        ? 0.94
        : mono
          ? 0.586
          : ch === " "
            ? 0.32
            : 0.54;
  }
  return n;
}
/** 요소 하나를 다시 글로. list 에 글자와 상자의 자리를 모은다 (e2e/stage.spec.ts 와 같은 규칙으로 본다) */
function write(el, env, at, list) {
  if (typeof el === "string") return el;
  const mine = { ...env };
  const attrs = { ...el.attrs };
  const css = {};
  for (const rule of rules)
    if (matches(el, rule.parts))
      for (const [k, v] of rule.props)
        (k.startsWith("--") ? mine : css)[k] = k.startsWith("--") ? value(v, mine) : v;
  const place = { ...at };
  const moves = [];
  for (const part of (attrs.style ?? "").split(";")) {
    const cut = part.indexOf(":");
    if (cut < 0) continue;
    const [k, v] = [part.slice(0, cut).trim(), part.slice(cut + 1).trim()];
    if (k.startsWith("--")) mine[k] = value(v, mine);
    if (k === "transform")
      for (const [, fn, arg] of v.matchAll(/(\w+)\(([^)]*)\)/g)) {
        const n = parseFloat(arg);
        if (fn === "translateX") moves.push(`translate(${n} 0)`);
        else if (fn === "translateY") moves.push(`translate(0 ${n})`);
        else if (fn === "translate3d" || fn === "translate")
          moves.push(`translate(${arg.split(",").slice(0, 2).map(parseFloat).join(" ")})`);
        else if (fn === "scale" || fn === "rotate") moves.push(`${fn}(${n})`);
      }
  }
  delete attrs.style;
  if (moves.length) attrs.transform = moves.join(" ");
  for (const [, fn, arg] of (attrs.transform ?? "").matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [a, b = 0] = arg.split(/[\s,]+/).map(Number);
    if (fn === "translate") {
      place.x += a * place.k;
      place.y += b * place.k;
    } else if (fn === "scale") place.k *= a;
  }
  for (const [k, v] of Object.entries(css)) if (SHAPE.has(k)) attrs[k] = value(v, mine);
  if (css.filter?.startsWith("blur")) attrs.filter = "url(#pv-blur)";
  if (css.filter?.startsWith("saturate")) attrs.opacity = "0.5";
  if (
    el.classes.some(
      (c) => c === "st-block" || c === "st-pill" || c === "st-pointer" || c === "st-device",
    )
  )
    place.block = el;
  const num = (k) => parseFloat(attrs[k] ?? 0);
  const box = (l, t, w, h) => ({
    l: place.x + l * place.k,
    t: place.y + t * place.k,
    r: place.x + (l + w) * place.k,
    b: place.y + (t + h) * place.k,
  });
  const has = (c) => el.classes.includes(c);
  if (el.tag === "text") {
    const text = plain(el.children.filter((c) => typeof c === "string").join(""));
    const size = num("font-size");
    if (text.trim()) {
      const w = units(text, has("st-mono")) * size;
      const from =
        attrs["text-anchor"] === "middle" ? w / 2 : attrs["text-anchor"] === "end" ? w : 0;
      const owner = place.block;
      const block = owner?.classes.includes("st-device") ? null : owner;
      list.push({
        kind: "text",
        text,
        size: size * place.k,
        block,
        owner,
        ...box(num("x") - from, num("y") - size * 0.66, w, size * 1.32),
      });
    }
    if (attrs["dominant-baseline"]) {
      attrs.y = num("y") + size * 0.35;
      delete attrs["dominant-baseline"];
    }
  } else if (
    el.tag === "rect" &&
    (has("st-face") || has("st-metal") || has("st-ghost") || has("st-zone__body"))
  )
    list.push({
      kind: has("st-face") || has("st-ghost") ? "face" : "body",
      ghost: has("st-ghost"),
      block: place.block,
      ...box(num("x"), num("y"), num("width"), num("height")),
    });
  else if (el.tag === "circle" && (has("st-face") || has("st-metal")))
    list.push({
      kind: "body",
      block: place.block,
      ...box(num("cx") - num("r"), num("cy") - num("r"), num("r") * 2, num("r") * 2),
    });
  else if (has("st-paper"))
    list.push({ kind: "body", block: place.block, ...box(-30, -44, 62, 88) });
  else if (has("st-cloud"))
    list.push({ kind: "body", block: place.block, ...box(-52, -36, 96, 64) });
  const inside = el.children.map((c) => write(c, mine, place, list)).join("");
  const text = Object.entries(attrs)
    .filter(([k]) => k !== "class" && !k.startsWith("aria-") && k !== "role")
    .map(([k, v]) => ` ${k}="${v}"`)
    .join("");
  return `<${el.tag}${text}>${inside}</${el.tag}>`;
}

// ---- 4. 어림 검사: 작은 글자, 그림 밖, 글자끼리 겹침, 상자 넘침, 가운데 놓임. key 가 겹치는 물건은 5에서 본다
const problems = new Set();
function audit(list, vb, where, all) {
  const texts = list.filter((o) => o.kind === "text");
  const faces = list.filter((o) => o.kind === "face");
  const min = vb.w < 600 ? 12 : 15;
  for (const [i, a] of texts.entries()) {
    if (a.size < min - 0.01) problems.add(`${where}: 작은 글자 ${a.size.toFixed(1)} ${a.text}`);
    if (a.l < 4 || a.r > vb.w - 4 || a.t < 2 || a.b > vb.h - 2)
      problems.add(`${where}: 그림 밖 ${a.text}`);
    const own = a.block?.classes.includes("st-block")
      ? faces.find((f) => f.block === a.block)
      : null;
    // e2e/stage.spec.ts 의 허용(0.5)보다 조금 엄하게 본다
    if (own && (a.l < own.l - 0.3 || a.r > own.r + 0.3))
      problems.add(`${where}: 상자 넘침 ${a.text}`);
    for (const b of texts.slice(i + 1)) {
      const x = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      const y = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (x > 2 && y > Math.min(a.size, b.size) * 0.3)
        problems.add(`${where}: 글자 겹침 ${a.text} / ${b.text}`);
    }
    for (const f of faces) {
      if (!f.block || f.block === a.owner) continue;
      if (a.block && list.indexOf(a) > list.indexOf(f)) continue;
      const x = Math.min(a.r, f.r) - Math.max(a.l, f.l);
      const y = Math.min(a.b, f.b) - Math.max(a.t, f.t);
      if (x > 3 && y > a.size * 0.3) problems.add(`${where}: 글자가 상자와 겹침 ${a.text}`);
    }
  }
  for (const o of list) {
    all.l = Math.min(all.l, o.l);
    all.r = Math.max(all.r, o.r);
    all.t = Math.min(all.t, o.t);
    all.b = Math.max(all.b, o.b);
  }
}

// ---- 5. 단계마다 그려 한 장에 붙인다
const out = process.env.PREVIEW_OUT ?? join(root, "test-results", "preview");
mkdirSync(out, { recursive: true });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
function wrap(text, room) {
  const lines = [""];
  for (const word of text.split(" ")) {
    if (units(`${lines.at(-1)} ${word}`, false) > room) lines.push(word);
    else lines[lines.length - 1] += (lines.at(-1) ? " " : "") + word;
  }
  return lines;
}
for (const [s, scenario] of scenarios(locale).entries()) {
  if (only !== undefined && Number(only) !== s) continue;
  const cells = { wide: [], narrow: [] };
  const all = {
    wide: { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity },
    narrow: { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity },
  };
  for (const [i, frame] of scenario.frames.entries()) {
    const drawing = parse(draw(locale, s, i));
    // 단계를 넘길 때 앞의 물건이 남아 겹친다. 단계마다 새로 그린 이 그림에는 보이지 않는다
    for (const key of globalThis.__preview.twins)
      problems.add(`시나리오 ${s} 단계 ${i}: 같은 key 를 둘이 씀 ${key}`);
    for (const svg of drawing) {
      const [, , w, h] = svg.attrs.viewBox.split(" ").map(Number);
      const kind = w < 600 ? "narrow" : "wide";
      const list = [];
      const inner = svg.children
        .map((c) => write(c, value0(), { x: 0, y: 0, k: 1, block: null }, list))
        .join("");
      audit(list, { w, h }, `시나리오 ${s} 단계 ${i} ${kind}`, all[kind]);
      cells[kind].push({ w, h, inner, caption: `${i}. ${frame.caption}` });
    }
  }
  for (const [kind, k, columns] of [
    ["wide", 0.66, 2],
    ["narrow", 0.8, 4],
  ]) {
    const { w, h } = cells[kind][0];
    const [cw, ch] = [Math.round(w * k) + 12, Math.round(h * k) + 46];
    const rowsN = Math.ceil(cells[kind].length / columns);
    const sheet = cells[kind]
      .map((c, i) => {
        const [x, y] = [(i % columns) * cw + 6, Math.floor(i / columns) * ch + 6];
        const lines = wrap(c.caption, (w * k) / 12.5)
          .map(
            (line, n) =>
              `<text x="${x + 4}" y="${y + h * k + 15 + n * 15}" font-size="12.5" font-family="Malgun Gothic" fill="#111">${esc(line)}</text>`,
          )
          .join("");
        return `<svg x="${x}" y="${y}" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#16202f"/>${c.inner}</svg>${lines}`;
      })
      .join("");
    const png = join(out, `${slug}-${locale}-${s}-${kind}.png`);
    await sharp(
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${columns * cw}" height="${rowsN * ch + 6}"><defs><filter id="pv-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter></defs><rect width="100%" height="100%" fill="#fff"/>${sheet}</svg>`,
      ),
    )
      .png()
      .toFile(png);
    const box = all[kind];
    // 브라우저가 잰 값은 소수점이 조금 어긋난다. 기준에 딱 맞닿은 것도 미리 잡는다
    const edge = (kind === "narrow" ? 6 : 30) + 0.5;
    const where = `시나리오 ${s} ${kind}`;
    if (box.l < edge || box.r > w - edge || box.t < edge || box.b > h - edge)
      problems.add(
        `${where}: 가장자리에 닿음 ${[box.l, box.t, box.r, box.b].map(Math.round).join(",")}`,
      );
    if (Math.abs((box.l + box.r) / 2 - w / 2) > w * 0.05)
      problems.add(`${where}: 가로 가운데가 아님 ${Math.round((box.l + box.r) / 2)}`);
    if (Math.abs((box.t + box.b) / 2 - h / 2) > h * 0.08)
      problems.add(`${where}: 세로 가운데가 아님 ${Math.round((box.t + box.b) / 2)}`);
    console.log(`${png}  자리 ${[box.l, box.t, box.r, box.b].map(Math.round).join(",")}`);
  }
}
console.log(problems.size ? [...problems].join("\n") : "어림 검사: 문제 없음");

/** 장면 바탕의 색 변수 (.anim__scene) */
function value0() {
  const env = {};
  for (const r of rules)
    if (r.parts.length === 1 && r.parts[0].classes[0] === "anim__scene")
      for (const [k, v] of r.props) env[k] = v;
  return env;
}
