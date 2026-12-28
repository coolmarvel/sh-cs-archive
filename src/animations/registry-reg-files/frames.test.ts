import { describe as suite, expect, it } from "vitest";
import {
  CLEAN,
  HEADER,
  KEY,
  LINES,
  TEMP,
  exportLines,
  importLines,
  scenarios,
  type LinesState,
  type RestoreState,
} from "./frames";

suite(".reg 파일 (CASE-530)", () => {
  const [restore, lines] = scenarios("ko");

  it("가져오면 파일에 있는 값만 돌아오고, 뒤에 더한 값은 남는다", () => {
    const rows = restore.frames.map((f) => (f.state as RestoreState).registry[KEY]);
    expect(rows).toEqual([
      { Color: "blue", Size: "10" },
      { Color: "red", New: "1" },
      { Color: "blue", New: "1", Size: "10" },
      { Color: "blue", New: "1", Size: "10" },
      { Color: "blue", Size: "10" },
    ]);
    expect(CLEAN[1]).toBe(`[-${KEY}]`);
  });

  it("줄마다 키를 열고, 적고, 지운다", () => {
    const last = lines.frames[lines.frames.length - 1].state as LinesState;
    expect(last.registry).toEqual({ [KEY]: { Color: "blue" } });
    expect((lines.frames[3].state as LinesState).registry).toEqual({
      [KEY]: { Color: "blue" },
      [TEMP]: {},
    });
    expect(lines.frames.map((f) => (f.state as LinesState).at)).toEqual(LINES.map((_, i) => i));
  });

  it("머리말이 없으면 아무것도 하지 않고, 없는 키는 만든다", () => {
    expect(importLines({}, LINES.slice(1))).toBeNull();
    expect(importLines({}, [HEADER, "[HKCU\\A]"])).toEqual({ "HKCU\\A": {} });
    expect(exportLines({ [KEY]: { Color: "blue" } }, KEY)).toEqual(LINES.slice(0, 3));
  });
});
