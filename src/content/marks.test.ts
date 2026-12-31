// 레슨 글의 표시가 풀리지 않고 글자 그대로 화면에 나오는 곳을 찾는다 (docs/writing-guide.md "레슨 글" 6).
// 마크다운은 괄호나 따옴표 바로 뒤에서 닫고 글자를 이어 쓴 ** 를 닫는 표시로 읽지 않는다:
//   **영역(zone)**이고   별표가 그대로 보인다
//   **영역**(zone)이고   굵게 표시가 된다
// 띄지 않은 물결표 둘(2~4번째, 5~7번째)은 그 사이에 취소선을 긋는다.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(process.cwd(), "src", "content");
const MARK = /[\p{P}\p{S}]/u;
const isOpenSide = (c: string) => c === "" || /\s/.test(c) || MARK.test(c);

/** 표시가 풀리지 않는 자리의 앞뒤 글. 코드와 링크 주소는 보지 않는다 */
export function looseMarks(mdx: string): string[] {
  const text = mdx
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\n]*`/g, (code) => `\`${"x".repeat(code.length - 2)}\``)
    .replace(/\]\([^)]*\)/g, "]");
  return text.split("\n").flatMap((line) => {
    const around = (at: number) => line.slice(Math.max(0, at - 20), at + 12);
    let open = false;
    const stars = [...line.matchAll(/\*\*/g)].flatMap(({ index }) => {
      const before = line[index - 1] ?? "";
      const after = line[index + 2] ?? "";
      // 표시의 안쪽 글자와 바깥쪽 글자
      const [inner, outer] = open ? [before, after] : [after, before];
      open = !open;
      const works = inner.trim() !== "" && (!MARK.test(inner) || isOpenSide(outer));
      return works ? [] : [around(index)];
    });
    const waves = [...line.matchAll(/[^\s(~]~[^\s~]/g)].map(({ index }) => around(index));
    return [...stars, ...(open ? [line] : []), ...waves];
  });
}

describe("풀리지 않는 표시", () => {
  it("괄호나 따옴표 뒤에서 닫고 글자를 이으면 걸린다", () => {
    expect(looseMarks("이 덩어리가 **영역(zone)**이고")).toHaveLength(1);
    expect(looseMarks('초깃값은 **"처음 수"**로 정한다')).toHaveLength(1);
    expect(looseMarks("이것은 **`closed`**이다")).toHaveLength(1);
    expect(looseMarks("닫지 않은 **표시")).toHaveLength(1);
  });

  it("표시 밖으로 뺐거나, 띄어 썼거나, 코드 속이면 걸리지 않는다", () => {
    expect(looseMarks("이 덩어리가 **영역**(zone)이고")).toEqual([]);
    expect(looseMarks("**영역(zone)** 이고, **구역(area)**, **(괄호)**")).toEqual([]);
    expect(looseMarks("The **zone (area)** is `**kept**`")).toEqual([]);
    expect(looseMarks("```\n**영역(zone)**이고\n```")).toEqual([]);
  });

  it("띄지 않은 물결표는 걸리고, 띄어 쓴 것과 어림을 뜻하는 것은 걸리지 않는다", () => {
    expect(looseMarks("2~4번째와 5~7번째")).toHaveLength(2);
    expect(looseMarks("2 ~ 4번째와 5 ~ 7번째 (~7.9 GiB)")).toEqual([]);
  });

  const lessons = readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) =>
      readdirSync(join(ROOT, d.name))
        .filter((f) => f.endsWith(".mdx"))
        .map((f) => `${d.name}/${f}`),
    );

  it("모든 레슨 글", () => {
    const found = lessons.flatMap((name) =>
      looseMarks(readFileSync(join(ROOT, name), "utf8")).map((near) => `${name}: ${near}`),
    );
    expect(found).toEqual([]);
  });
});
