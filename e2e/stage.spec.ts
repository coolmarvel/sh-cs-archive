import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "@playwright/test";
import { lessonHref, publishedLessons } from "../src/content/catalog";
import { test } from "./test";

// 새 장면(ADR-0015)의 화면 검사. 장면 도구로 그린 레슨을 목록에서 스스로 찾으므로 레슨을 더해도 이 파일은 고치지 않는다.
// 모든 레슨, 두 언어, 모든 시나리오, 모든 단계에서: 무대 크기가 같고, 글자가 겹치거나 가려지거나 상자를 넘지 않고,
// 그림이 가장자리에 닿지 않고 가운데에 있으며, 단계 설명이 자리를 넘지 않는다.

const usesKit = (topic: string, slug: string) =>
  /@\/animations\/[a-z0-9-]+\/scene"/.test(
    readFileSync(join(process.cwd(), "src", "content", topic, `${slug}.ko.mdx`), "utf8"),
  );

export const KIT_LESSONS = publishedLessons().filter(({ topic, lesson }) =>
  usesKit(topic.id, lesson.slug),
);

interface Audit {
  problems: string[];
  stages: string[];
  steps: number;
}

for (const { topic, lesson } of KIT_LESSONS) {
  test(`장면: 크기, 겹침, 가운데 놓임 ${topic.id}/${lesson.slug}`, async ({ page, isMobile }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const locale of ["ko", "en"] as const) {
      const path = lessonHref(locale, topic.id, lesson.slug);
      await page.goto(path);
      const result = await page.evaluate(
        async ({ mobile }): Promise<Audit> => {
          const problems: string[] = [];
          const stages = new Set<string>();
          let steps = 0;
          const frame = () =>
            new Promise<void>((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done())),
            );
          const setValue = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value",
          )!.set!;
          const main = document.querySelector(".shell__main")!.clientHeight;
          const players = () => [...document.querySelectorAll("figure.anim")];
          for (let p = 0; p < players().length; p++) {
            let player = players()[p];
            const canvas = [...player.querySelectorAll<SVGSVGElement>("svg.stage-canvas")];
            if (canvas.length === 0) {
              problems.push(`재생기 ${p}: 장면 도구로 그리지 않음`);
              continue;
            }
            const radios = [
              ...player.querySelectorAll<HTMLButtonElement>(".anim__options [role=radio]"),
            ];
            for (let s = 0; s < Math.max(1, radios.length); s++) {
              if (radios.length) {
                [...player.querySelectorAll<HTMLButtonElement>(".anim__options [role=radio]")][
                  s
                ].click();
                await frame();
                // 시나리오를 바꾸면 재생기를 새로 그린다(key). 앞에서 잡은 요소는 문서에 없으므로 다시 찾는다
                player = players()[p];
              }
              const slider = player.querySelector<HTMLInputElement>("input[type=range]")!;
              const last = Number(slider.max);
              const all = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
              for (let i = 0; i <= last; i++) {
                setValue.call(slider, String(i));
                slider.dispatchEvent(new Event("input", { bubbles: true }));
                await frame();
                steps++;
                const at = `재생기 ${p} 시나리오 ${s} 단계 ${i}`;
                const svg = [...player.querySelectorAll<SVGSVGElement>("svg.stage-canvas")].find(
                  (el) => el.getBoundingClientRect().width > 0,
                )!;
                const box = svg.getBoundingClientRect();
                const vb = svg.viewBox.baseVal;
                // 넓은 쪽은 무대 높이에 맞춰 가운데 놓이므로(여백이 양옆에 생긴다) 실제 그림 자리를 셈한다
                const k = Math.min(box.width / vb.width, box.height / vb.height);
                const ox = box.left + (box.width - vb.width * k) / 2;
                const oy = box.top + (box.height - vb.height * k) / 2;
                const unit = (r: DOMRect) => ({
                  l: (r.left - ox) / k,
                  r: (r.right - ox) / k,
                  t: (r.top - oy) / k,
                  b: (r.bottom - oy) / k,
                });
                const scene = player.querySelector(".anim__scene")!.getBoundingClientRect();
                stages.add(`${vb.width}x${vb.height} ${Math.round(scene.height)}`);
                if (!mobile && player.getBoundingClientRect().height > main)
                  problems.push(`${at}: 재생기가 본문 칸보다 높다`);
                const caption = player.querySelector(".anim__caption")!;
                const line = parseFloat(getComputedStyle(caption).lineHeight);
                const range = document.createRange();
                range.selectNodeContents(caption);
                const lines = Math.round(range.getBoundingClientRect().height / line);
                if (lines > (mobile ? 3 : 2)) problems.push(`${at}: 설명이 ${lines}줄`);

                const texts = [...svg.querySelectorAll("text")]
                  .filter((t) => (t.textContent ?? "").trim() !== "")
                  .map((t) => ({
                    el: t,
                    text: t.textContent ?? "",
                    u: unit(t.getBoundingClientRect()),
                    size: parseFloat(getComputedStyle(t).fontSize),
                    block: t.closest(".st-block, .st-pill, .st-pointer"),
                  }));
                const min = vb.width < 600 ? 12 : 15;
                for (const t of texts) {
                  if (t.size < min - 0.01) problems.push(`${at}: 작은 글자 ${t.size} ${t.text}`);
                  if (t.u.l < 4 || t.u.r > vb.width - 4 || t.u.t < 4 || t.u.b > vb.height - 4)
                    problems.push(`${at}: 그림 밖 ${t.text}`);
                  // 상자 안 글자는 앞면 안에
                  const face = t.block?.matches(".st-block")
                    ? t.block.querySelector("rect.st-face, rect.st-ghost")
                    : null;
                  if (face) {
                    const f = unit(face.getBoundingClientRect());
                    if (t.u.l < f.l - 0.5 || t.u.r > f.r + 0.5)
                      problems.push(`${at}: 상자 넘침 ${t.text}`);
                  }
                }
                const faces = [...svg.querySelectorAll("rect.st-face")].map((el) => ({
                  block: el.closest(".st-block, .st-pointer, .st-device"),
                  u: unit(el.getBoundingClientRect()),
                }));
                for (let a = 0; a < texts.length; a++) {
                  const A = texts[a];
                  for (let b = a + 1; b < texts.length; b++) {
                    const B = texts[b];
                    const x = Math.min(A.u.r, B.u.r) - Math.max(A.u.l, B.u.l);
                    // 글자 상자는 줄 높이만큼 크다. 위아래로 조금 겹치는 것은 눈에 보이지 않는다
                    const y = Math.min(A.u.b, B.u.b) - Math.max(A.u.t, B.u.t);
                    if (x > 2 && y > Math.min(A.size, B.size) * 0.3)
                      problems.push(`${at}: 글자 겹침 ${A.text} / ${B.text}`);
                  }
                  for (const f of faces) {
                    if (!f.block || f.block === A.block || f.block.contains(A.el)) continue;
                    if (A.block && f.block.compareDocumentPosition(A.el) & 4) continue; // 글자가 나중에 그려져 위에 있다
                    const x = Math.min(A.u.r, f.u.r) - Math.max(A.u.l, f.u.l);
                    const y = Math.min(A.u.b, f.u.b) - Math.max(A.u.t, f.u.t);
                    if (x > 3 && y > A.size * 0.3)
                      problems.push(`${at}: 글자가 상자와 겹침 ${A.text}`);
                  }
                }
                // 그림 전체의 자리 (그림자와 빛은 뺀다)
                for (const el of svg.querySelectorAll(
                  "rect.st-face, rect.st-metal, rect.st-ghost, text, .st-zone__body, .st-cloud, .st-paper, circle.st-face, circle.st-metal",
                )) {
                  const r = el.getBoundingClientRect();
                  if (r.width === 0) continue;
                  const u = unit(r);
                  all.l = Math.min(all.l, u.l);
                  all.r = Math.max(all.r, u.r);
                  all.t = Math.min(all.t, u.t);
                  all.b = Math.max(all.b, u.b);
                }
              }
              const vb = canvas[0].viewBox.baseVal;
              const wide = [...player.querySelectorAll<SVGSVGElement>("svg.stage-canvas")].find(
                (c) => c.getBoundingClientRect().width > 0,
              )!.viewBox.baseVal;
              const W = (wide ?? vb).width;
              const H = (wide ?? vb).height;
              const edge = W < 600 ? 6 : 30;
              const where = `재생기 ${p} 시나리오 ${s}`;
              if (all.l < edge || all.r > W - edge || all.t < edge || all.b > H - edge)
                problems.push(
                  `${where}: 가장자리에 닿음 ${Math.round(all.l)},${Math.round(all.t)} ~ ${Math.round(all.r)},${Math.round(all.b)}`,
                );
              if (Math.abs((all.l + all.r) / 2 - W / 2) > W * 0.05)
                problems.push(`${where}: 가로 가운데가 아님 ${Math.round((all.l + all.r) / 2)}`);
              if (Math.abs((all.t + all.b) / 2 - H / 2) > H * 0.08)
                problems.push(`${where}: 세로 가운데가 아님 ${Math.round((all.t + all.b) / 2)}`);
            }
          }
          return { problems: [...new Set(problems)], stages: [...stages], steps };
        },
        { mobile: isMobile },
      );
      expect(result.problems, path).toEqual([]);
      expect(result.steps, path).toBeGreaterThan(0);
      // 모든 레슨의 무대가 같은 크기다
      expect(result.stages, path).toHaveLength(1);
      expect(result.stages[0], path).toMatch(isMobile ? /^400x460 / : /^960x540 540$/);
    }
  });
}
