import { describe, expect, it } from "vitest";
import { HINTED, LIMIT, NESTED, PICTURES, PLAIN } from "./frames";
import { finished, load, oneAtATime } from "./load";

const ends = (assets: Parameters<typeof load>[0]) =>
  Object.fromEntries(load(assets).map(({ name, until }) => [name, until]));

describe("페이지에 딸린 파일", () => {
  it("HTML 에 적힌 파일은 모두 왕복 한 번에 온다", () => {
    expect(ends(PLAIN)).toEqual({ "site.css": 100, "app.js": 100, "cat.png": 100 });
  });

  it("파일 안의 파일은 그 파일이 온 뒤에야 청한다. 미리 알려 주면 왕복이 하나 준다", () => {
    expect(ends(NESTED)).toEqual({ "site.css": 100, "text.css": 200, "face.woff2": 300 });
    expect(ends(HINTED)).toEqual({ "site.css": 100, "text.css": 200, "face.woff2": 100 });
  });

  it("HTTP/1.1 의 여섯 연결은 1, 1, 6, 4 개씩 네 번에 받는다", () => {
    const lines = oneAtATime(PICTURES, LIMIT);
    const at = (until: number) =>
      lines.flat().filter((job) => job.file && job.until === until).length;
    expect([100, 200, 300, 400].map(at)).toEqual([1, 1, 6, 4]);
    expect(finished(lines)).toBe(400);
    expect(
      lines.flatMap((jobs) => jobs.flatMap(({ file }) => file ?? [])).sort((a, b) => a - b),
    ).toEqual(Array.from({ length: PICTURES }, (_, i) => i + 1));
  });

  it("연결 하나로 하나씩 받으면 왕복이 파일의 수만큼 든다", () => {
    expect(finished(oneAtATime(PICTURES, 1))).toBe(PICTURES * 100);
  });
});
