// 시험대의 쪽 안에서 도는 코드. bench.mjs 가 모든 장면과 함께 묶는다.
import { createElement as h } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { flatten, Stage } from "@/components/stage/stage";
import { NARROW_VIEW, WIDE_VIEW } from "@/components/stage/view";
import { sampleScenarios } from "@/lib/player/input";
import { SCENES } from "virtual:scenes";
import { audit } from "./audit.mjs";

const host = document.getElementById("host");
let root = null;
const render = (node) => flushSync(() => root.render(node));
const clear = () => {
  root?.unmount();
  root = createRoot(host);
};
const count = (query) => host.querySelectorAll(query).length;
/**
 * 글꼴을 모두 받고 화면이 한 번 그려질 때까지. 글꼴 파일은 쓰는 글자가 나올 때 받으므로 미리 다 부른다.
 * 무대는 제 폭을 재기 전까지 넓은 그림과 좁은 그림을 둘 다 그려 둔다. 바쁜 PC 에서는 그 일이 늦어,
 * 기다리지 않으면 좁은 화면을 재면서 넓은 그림을 잰다. 장면마다 그림이 하나만 남을 때까지 기다린다.
 */
async function settled() {
  await Promise.all([...document.fonts].map((font) => font.load()));
  const frame = () => new Promise(requestAnimationFrame);
  await frame();
  do await frame();
  while (count("svg.stage-canvas") > count(".anim__scene"));
}

/** 재생기 없이 장면만: 단계들과, 상태를 물건으로 바꾸는 draw. 직접 입력의 보기는 시나리오 뒤에 이어진다 */
async function load(name, locale) {
  const { scenarios, input, draw } = (await SCENES[name]()).default.parts;
  return {
    scenarios: [...scenarios(locale), ...sampleScenarios(input, locale)],
    draw: (state, view) => draw(state, view, locale === "ko"),
  };
}

function Canvas({ scene, s, i, wide, zoom }) {
  const { state } = scene.scenarios[s].frames[i];
  const size = wide ? { width: 960, height: 540 } : { width: 400, height: 460 };
  return h(
    "div",
    { className: "anim__scene", style: { ...size, zoom } },
    h(Stage, { step: state, label: "", children: (view) => scene.draw(state, view) }),
  );
}

let shown = null;
const go = (i) => render(h(Canvas, { ...shown, i, zoom: 1 }));

window.bench = {
  load,
  settled,
  go,
  /** 시나리오 하나를 제 크기로 연다. 그다음은 go(단계) */
  async open(name, locale, s, wide, i = 0) {
    shown = { scene: await load(name, locale), s, wide };
    clear();
    go(i);
    return shown.scene.scenarios[s].frames.length;
  },
  /** 한 단계 안에서 같은 key 를 쓰는 물건. 단계를 넘길 때 앞의 물건이 남는다 */
  twins(i) {
    const { scene, s, wide } = shown;
    const view = wide ? WIDE_VIEW : NARROW_VIEW;
    const list = flatten(scene.draw(scene.scenarios[s].frames[i].state, view), view);
    const keys = list.map((actor) => actor.key);
    return keys.filter((key, at) => keys.indexOf(key) !== at);
  },
  /** 여러 장면의 여러 단계를 한 장에. 단계가 음수면 뒤에서부터 */
  async gallery(list, zoom) {
    const cells = [];
    for (const { name, locale, s: wanted, i, wide } of list) {
      const scene = await load(name, locale);
      const s = Math.min(wanted, scene.scenarios.length - 1);
      const { frames } = scene.scenarios[s];
      const at = i < 0 ? frames.length + i : Math.min(i, frames.length - 1);
      const width = (wide ? 960 : 400) * zoom;
      cells.push(
        h(
          "div",
          { key: cells.length },
          h(Canvas, { scene, s, i: at, wide, zoom }),
          h("p", { style: { width } }, `${name}:${s}:${at}  ${frames[at].caption}`),
        ),
      );
    }
    clear();
    render(h("div", { className: "gallery" }, cells));
    await settled();
  },
  audit: (name, locale, wide) => audit(window.bench, name, locale, wide),
};
