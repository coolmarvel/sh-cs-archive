import { describe, expect, it } from "vitest";
import {
  CONTENT,
  DIRECT_PATH,
  FOLDER_PATH,
  find,
  scenarios,
  type FolderState,
  type LettersState,
} from "./frames";

describe("드라이브 문자와 볼륨 (OS-003, CASE-509)", () => {
  const letters = scenarios("ko")[0].frames.map((f) => f.state as LettersState);
  const folder = scenarios("ko")[1].frames.map((f) => f.state as FolderState);

  it("장면이 말하는 결과와 실제로 찾은 결과가 같다", () => {
    for (const s of letters) {
      if (s.reached === "volume") expect(find(s.labels, s.path)).toEqual({ volume: 4 });
      if (s.reached === "missing") expect(find(s.labels, s.path)).toBeNull();
    }
    expect(letters.map((s) => s.reached)).toEqual([
      "path",
      "label",
      "volume",
      "path",
      "missing",
      "volume",
    ]);
  });

  it("이름표를 바꿔도 볼륨은 그대로이고 경로의 앞 글자만 달라진다", () => {
    const last = letters.at(-1)!;
    expect(last.path.slice(2)).toBe(letters[0].path.slice(2));
    expect(last.labels.map((l) => l.volume)).toEqual(letters[0].labels.map((l) => l.volume));
  });

  it("붙인 폴더를 지난 나머지는 D: 뒤의 경로와 같다", () => {
    expect(FOLDER_PATH.slice(3)).toEqual(DIRECT_PATH.slice(1));
    expect(CONTENT[3]).toContain("\\" + FOLDER_PATH.slice(1, 3).join("\\"));
    expect(CONTENT[4]).toContain("\\" + FOLDER_PATH.slice(3).join("\\"));
    expect(folder.map((s) => s.at)).toEqual([null, 3, 3, 4, 4]);
  });
});
