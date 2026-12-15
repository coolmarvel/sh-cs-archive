import { describe, expect, it } from "vitest";
import { CODE, COMMAND, fdFrames, writersOf } from "./frames";
import { SCENE_TEXT, stageLabel } from "./fd-demo";
import {
  BOX_H,
  BOX_LINE_H,
  BOX_W,
  BOX_X,
  BOX_Y,
  PROC_SLOTS,
  TABLE_W,
  TARGET_W,
  VIEW_H,
  VIEW_W,
  rowY,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

describe("CASE-041 cmd > out.txt 2>&1", () => {
  it("open 이 3 을 받고, 1 과 2 가 차례로 out.txt 를 가리켜 OUT 과 ERR 가 모두 파일로 간다", () => {
    const f = fdFrames("outErr", "ko");
    expect(f.map((x) => stageLabel(x.state).split(" | ")[0])).toEqual([
      "start sh:TTT--",
      "fork sh:TTT-- sh:TTT--",
      "open sh:TTT-- sh:TTTO-",
      "dup2 sh:TTT-- sh:TOTO-",
      "close sh:TTT-- sh:TOT--",
      "dup2 sh:TTT-- sh:TOO--",
      "exec sh:TTT-- cmd:TOO--",
      "write sh:TTT-- cmd:TOO--",
      "done sh:TTT--",
    ]);
    const end = f.at(-1)!.state;
    expect(end.terminal).toEqual([]);
    expect(end.outFile).toEqual(["OUT", "ERR"]);
  });
});

describe("CASE-042 cmd 2>&1 > out.txt", () => {
  it("2 는 그때의 1(터미널)을 복사하므로 ERR 만 화면에 남는다", () => {
    const f = fdFrames("errOut", "ko");
    expect(stageLabel(f[2].state)).toBe("dup2 sh:TTT-- sh:TTT--");
    expect(stageLabel(f.at(-1)!.state)).toBe("done sh:TTT-- | tty ERR | out OUT");
    expect(f[2].line).toBe(3);
  });
});

describe("CASE-043 ls | wc -l", () => {
  it("pipe 는 3, 4. 자식마다 dup2 뒤 두 끝을 닫고, 셸도 닫아야 쓰는 쪽이 ls 하나만 남는다", () => {
    const f = fdFrames("pipe", "en");
    expect(stageLabel(f[1].state)).toBe("pipe sh:TTTRW");
    expect(stageLabel(f[5].state)).toBe("exec sh:TTTRW ls:TWT--");
    expect(stageLabel(f[9].state)).toBe("exec sh:TTTRW ls:TWT-- wc:RTT--");
    // 셸이 닫기 전에는 쓰는 쪽을 셸과 ls 가 들고 있다
    expect(writersOf(f[9].state)).toBe(2);
    expect(writersOf(f[10].state)).toBe(1);
    expect(f[11].state.pipeBuf).toEqual(["a.txt", "b.txt", "notes"]);
    expect(stageLabel(f.at(-1)!.state)).toBe("done sh:TTT-- | tty 3 | pipe 0");
    expect(f).toHaveLength(14);
  });

  it("코드 줄 번호는 코드 배열 안", () => {
    for (const sc of ["outErr", "errOut", "pipe"] as const)
      for (const fr of fdFrames(sc, "ko"))
        if (fr.line !== undefined) {
          expect(fr.line).toBeGreaterThanOrEqual(1);
          expect(fr.line).toBeLessThanOrEqual(CODE[sc].length);
        }
  });
});

describe("서술자 표 장면 배치", () => {
  it("표 셋과 출력 상자 둘이 그림 안에 들고 글자가 칸을 넘지 않는다", () => {
    expect(PROC_SLOTS[2] + TABLE_W).toBeLessThan(VIEW_W - 4);
    for (let k = 1; k < PROC_SLOTS.length; k++)
      expect(PROC_SLOTS[k] - PROC_SLOTS[k - 1]).toBeGreaterThan(TABLE_W + 8);
    expect(rowY(4) + 24).toBeLessThan(BOX_Y - 8);
    expect(BOX_X[1] + BOX_W).toBeLessThan(VIEW_W - 4);
    expect(BOX_Y + 36 + 2 * BOX_LINE_H).toBeLessThan(BOX_Y + BOX_H - 4);
    expect(BOX_Y + BOX_H).toBeLessThan(VIEW_H);
    for (const s of Object.values(COMMAND)) expect(8 + textW(s, 13)).toBeLessThan(VIEW_W - 8);
    for (const loc of ["ko", "en"] as const) {
      const t = SCENE_TEXT[loc];
      for (const s of Object.values(t.target)) expect(textW(s, 12)).toBeLessThan(TARGET_W - 12);
      for (const s of [t.terminal, t.outFile, t.pipe])
        expect(textW(s, 11)).toBeLessThan(BOX_W - 16);
    }
  });
});
