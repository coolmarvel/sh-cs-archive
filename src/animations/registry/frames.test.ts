import { describe, expect, it } from "vitest";
import { registryFrames, type RegScenario } from "./frames";
import { SCENE_TEXT, stageLabel, valueCells } from "./registry-demo";
import {
  BITS_W,
  INDENT,
  MAX_ROWS,
  MAX_VALUES,
  NAME_DX,
  NARROW,
  NOTE_GAP,
  ROW,
  splitQuery,
  TABLE_ROW,
  WIDE,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[\u3131-\uD7A3]/.test(c) ? px : px * 0.6), 0);
const SCENARIOS: RegScenario[] = ["hkcu", "hkcr", "wow64"];
const SID = "HKEY_USERS\\S-1-5-21-...-1001";

describe("CASE-063 HKCU 값 읽기", () => {
  it("HKCU 는 HKEY_USERS 의 SID 키, 그 키는 NTUSER.DAT. Environment 의 Path 는 REG_EXPAND_SZ 그대로, 펼치면 C:\\Users\\user\\bin", () => {
    const f = registryFrames("hkcu", "ko");
    expect(f.map((x) => stageLabel(x.state))).toEqual([
      "start | - | - | key - | hit -",
      `alias | - | HKEY_CURRENT_USER:alias ${SID}:path | key - | hit -`,
      `hive | - | HKEY_CURRENT_USER:alias ${SID}:path | key - | hit -`,
      "open | - | HKEY_CURRENT_USER:alias S-1-5-21-...-1001\\Environment:hit | key Environment | hit -",
      "find | - | HKEY_CURRENT_USER:alias S-1-5-21-...-1001\\Environment:hit | key Environment | hit Path",
      "expand | - | HKEY_CURRENT_USER:alias S-1-5-21-...-1001\\Environment:hit | key Environment | hit Path",
      "end | - | - | key Environment | hit -",
    ]);
    expect(f[2].state.notes.map((n) => n.path)).toEqual([SID, "C:\\Users\\user\\NTUSER.DAT"]);
    expect(f[4].state.result).toBe("Path REG_EXPAND_SZ %USERPROFILE%\\bin");
    expect(f[5].state.result).toBe("펼치면: C:\\Users\\user\\bin");
    // (기본값) 은 키마다 있고 여기서는 비어 있다
    expect(valueCells(f[3].state.values[0], "ko")).toEqual([
      "(기본값)",
      "REG_SZ",
      "(값 설정 안 됨)",
    ]);
    expect(valueCells(f[3].state.values[0], "en")).toEqual([
      "(Default)",
      "REG_SZ",
      "(value not set)",
    ]);
  });
});

describe("CASE-064 HKCR 합친 보기", () => {
  it(".txt 는 HKCU 쪽이 이겨 MyEditor.txt, .log 는 HKCU 쪽에 없어 HKLM 쪽 txtfile", () => {
    const f = registryFrames("hkcr", "en");
    expect(f.map((x) => stageLabel(x.state))).toEqual([
      "start | - | - | key - | hit -",
      "user | - | HKEY_CLASSES_ROOT:alias Classes\\.txt:hit | key .txt | hit -",
      "shadow | - | HKEY_CLASSES_ROOT:alias Classes\\.txt:hit Classes\\.txt:shadow | key .txt | hit -",
      "query | - | HKEY_CLASSES_ROOT:alias | key - | hit -",
      "miss | - | HKEY_CLASSES_ROOT:alias Software\\Classes:miss | key - | hit -",
      "fallback | - | HKEY_CLASSES_ROOT:alias Software\\Classes:miss Classes\\.log:hit | key .log | hit -",
      "end | - | HKEY_CLASSES_ROOT:alias Classes\\.log:hit | key .log | hit -",
    ]);
    // 가려진 쪽은 HKLM, 이긴 쪽은 HKCU
    const marks = f[2].state.rows.filter((r) => r.mark).map((r) => `${r.path}:${r.mark}`);
    expect(marks).toContain("HKEY_CURRENT_USER\\Software\\Classes\\.txt:hit");
    expect(marks).toContain("HKEY_LOCAL_MACHINE\\SOFTWARE\\Classes\\.txt:shadow");
    expect(f[2].state.result).toBe("(Default) = MyEditor.txt");
    expect(f[5].state.result).toBe("(Default) = txtfile");
    expect(f[4].state.rows.find((r) => r.mark === "miss")?.tag).toBe("no .log key");
  });
});

describe("CASE-065 32비트 리디렉션", () => {
  it("64비트는 그 키, 32비트는 WOW6432Node 아래, KEY_WOW64_64KEY 를 주면 다시 64비트 쪽", () => {
    const f = registryFrames("wow64", "ko");
    expect(f.map((x) => stageLabel(x.state))).toEqual([
      "start | - | - | key - | hit -",
      "read64 | 64 | SOFTWARE\\ExampleApp:hit | key ExampleApp | hit InstallDir",
      "redirect | 32 | SOFTWARE\\ExampleApp:shadow WOW6432Node\\ExampleApp:redirect | key - | hit -",
      "read32 | 32 | WOW6432Node\\ExampleApp:hit | key ExampleApp | hit InstallDir",
      "flag | 32 | SOFTWARE\\ExampleApp:hit | key ExampleApp | hit InstallDir",
      "end | 32 | SOFTWARE\\ExampleApp:hit | key ExampleApp | hit InstallDir",
    ]);
    expect(f[1].state.result).toBe("C:\\Program Files\\ExampleApp");
    expect(f[3].state.result).toBe("C:\\Program Files (x86)\\ExampleApp");
    expect(f[4].state.query).toBe("reg query HKLM\\SOFTWARE\\ExampleApp /v InstallDir /reg:64");
  });
});

describe("레지스트리 장면 배치 (넓은 640, 좁은 400)", () => {
  it("트리 줄, 꼬리표, 메모, 결과, 값 표, 명령 줄이 그림 안에 있고 서로 겹치지 않는다", () => {
    for (const l of [WIDE, NARROW])
      for (const loc of ["ko", "en"] as const)
        for (const sc of SCENARIOS)
          for (const fr of registryFrames(sc, loc)) {
            const s = fr.state;
            const t = SCENE_TEXT[loc];
            const right = l.tree.x + l.tree.w;
            // 트리
            expect(s.rows.length).toBeLessThanOrEqual(MAX_ROWS);
            const treeBottom = l.tree.y + MAX_ROWS * ROW;
            if (l === NARROW) expect(treeBottom).toBeLessThan(l.notes.y - 14);
            for (const r of s.rows) {
              const nameEnd = l.tree.x + r.depth * INDENT + NAME_DX + textW(r.name, 12);
              const limit = r.tag ? right - 6 - textW(r.tag, 11) - 6 : right - 4;
              expect(nameEnd, `${sc} ${r.path} ${r.tag ?? ""}`).toBeLessThan(limit);
            }
            // 메모와 결과: 넓은 배치는 트리 오른쪽, 좁은 배치는 트리 아래
            if (l === WIDE) expect(l.notes.x).toBeGreaterThan(right + 8);
            expect(s.notes.length).toBeLessThanOrEqual(2);
            for (const n of s.notes) {
              expect(l.notes.x + textW(n.label, 12)).toBeLessThan(l.w - 8);
              expect(l.notes.x + textW(n.path, 12)).toBeLessThan(l.w - 8);
            }
            expect(l.notes.y + NOTE_GAP + 18).toBeLessThan(l.result.y - 14);
            if (s.result) expect(l.result.x + textW(s.result, 13)).toBeLessThan(l.w - 8);
            const lowest = l === WIDE ? Math.max(l.result.y + 18, treeBottom) : l.result.y + 18;
            expect(lowest).toBeLessThan(l.table.titleY - 12);
            // 명령 줄 (32비트 시나리오는 오른쪽 끝에 비트 칩)
            const lines = l.query.twoLines ? splitQuery(s.query) : [s.query];
            const room = l.w - 12 - 6 - (s.bits ? BITS_W + 8 : 0);
            expect(22 + textW(lines[0], 13), `${sc} ${lines[0]}`).toBeLessThan(room);
            if (lines[1]) expect(22 + textW(lines[1], 13)).toBeLessThan(l.w - 20);
            // 값 표
            expect(s.values.length).toBeLessThanOrEqual(MAX_VALUES);
            expect(l.table.x + textW(t.title(s.keyName ?? "ExampleApp"), 12)).toBeLessThan(l.w - 8);
            const per = l.table.dataBelow ? 2 : 1;
            expect(l.table.y + TABLE_ROW * (1 + MAX_VALUES * per)).toBeLessThanOrEqual(l.h - 4);
            const tableW = l.table.cols.reduce((a, b) => a + b, 0);
            expect(l.table.x + tableW).toBeLessThanOrEqual(l.w - 8);
            for (const v of s.values) {
              const cells = valueCells(v, loc);
              if (l.table.dataBelow) {
                expect(textW(cells[0], 12)).toBeLessThan(l.table.cols[0] - 8);
                expect(textW(cells[1], 12)).toBeLessThan(l.table.cols[1] - 8);
                expect(textW(cells[2], 12)).toBeLessThan(tableW - 8);
              } else
                cells.forEach((c, i) => expect(textW(c, 12)).toBeLessThan(l.table.cols[i] - 8));
            }
            t.heads.forEach((h, i) => {
              if (i < l.table.cols.length)
                expect(
                  textW(l.table.dataBelow && i === 1 ? `${h} / ${t.heads[2]}` : h, 12),
                ).toBeLessThan(l.table.cols[i] - 8);
            });
          }
  });
});
