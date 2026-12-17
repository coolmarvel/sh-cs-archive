import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TONES } from "./tone";
import { NARROW_VIEW, WIDE_VIEW, fitSize, spread, textUnits } from "./view";

const css = readFileSync(join(process.cwd(), "src", "app", "stage.css"), "utf8");
const color = (name: string) => {
  const hex = new RegExp(`--${name}: #([0-9a-f]{6});`).exec(css)?.[1];
  if (!hex) throw new Error(`stage.css 에 --${name} 이 없다`);
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
};
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const STAGE = [0x1d, 0x2c, 0x42].map((c) => c / 255);

describe("장면 색", () => {
  it("색마다 물건 색과 글자 색이 있고, 물건 위 글자의 대비는 4.5 이상이다", () => {
    for (const tone of TONES) {
      if (tone === "ghost") continue;
      expect(contrast(color(`tone-${tone}`), color(`ink-${tone}`)), tone).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });

  it("무대에서 가장 밝은 곳 위에서도 글자는 4.5, 색으로 쓴 글자도 4.5 이상이다", () => {
    for (const name of ["say", "say-dim", "ink-ghost"])
      expect(contrast(color(name), STAGE), name).toBeGreaterThanOrEqual(4.5);
    for (const tone of ["idle", "active", "done", "focus", "danger", "violet", "teal"])
      expect(contrast(color(`tone-${tone}`), STAGE), tone).toBeGreaterThanOrEqual(4.5);
  });
});

describe("장면 크기와 글자", () => {
  it("캔버스는 둘뿐이고 가운데 좌표가 맞는다", () => {
    expect([WIDE_VIEW.w, WIDE_VIEW.h, NARROW_VIEW.w, NARROW_VIEW.h]).toEqual([960, 540, 400, 460]);
    expect([WIDE_VIEW.cx, WIDE_VIEW.cy]).toEqual([480, 270]);
    expect(WIDE_VIEW.pick("넓은", "좁은")).toBe("넓은");
    expect(NARROW_VIEW.pick("넓은", "좁은")).toBe("좁은");
  });

  it("글자가 폭을 넘으면 줄이고, 하한 아래로는 줄이지 않는다", () => {
    expect(fitSize("ABC", 200, 20, 12, true)).toBe(20);
    expect(fitSize("192.168.0.10:50000", 180, 20, 12, true)).toBeLessThan(20);
    expect(fitSize("192.168.0.10:50000", 10, 20, 12, true)).toBe(12);
    expect(textUnits("가나다")).toBe(3);
  });

  it("같은 간격으로 놓으면 가운데가 맞는다", () => {
    const xs = [0, 1, 2, 3].map((i) => spread(480, 4, 100, i));
    expect(xs).toEqual([330, 430, 530, 630]);
  });
});
