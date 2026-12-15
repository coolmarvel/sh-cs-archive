import { describe, expect, it } from "vitest";
import {
  ACTIONS,
  SVC_TEXT,
  W32TIME_KEY,
  actionIndex,
  resultText,
  servicesFrames,
  type SvcScenario,
  type SvcState,
} from "./frames";
import {
  SCENARIO_LABELS,
  chipW,
  keyValue,
  lockKeyX,
  stageLabel,
  subRight,
  textW,
  topLine,
} from "./services-demo";
import { MARGIN, NARROW, SCENARIO_LAST_LINE, SCENARIO_ROWS, WIDE, panelTop } from "./layout";

const brief = (s: SvcState) =>
  s.rows.map(
    (r) => `${r.state}/${r.accepts ?? "-"}/${r.checkpoint}/${r.waitHint}/${r.extra ?? "-"}`,
  );

describe("윈도우 서비스 프레임", () => {
  it("CASE-078 시작하기: 잠금, 키 읽기, 프로세스, StartService 기본값, 보고, 잠금 풂", () => {
    const f = servicesFrames("start", "ko");
    expect(f).toHaveLength(7);
    expect(f.map((x) => brief(x.state)[0])).toEqual([
      "STOPPED/-/0/0/-",
      "STOPPED/-/0/0/-",
      "STOPPED/-/0/0/svchost.exe 4188",
      "START_PENDING/-/0/2000/svchost.exe 4188",
      "START_PENDING/-/1/2000/svchost.exe 4188",
      "RUNNING/STOP/0/0/svchost.exe 4188",
      "RUNNING/STOP/0/0/svchost.exe 4188",
    ]);
    expect(f.map((x) => x.state.lock)).toEqual([
      null,
      "held",
      "held",
      "held",
      "held",
      "held",
      "released",
    ]);
    expect(f.map((x) => x.state.result?.code ?? null)).toEqual([null, null, null, 0, 0, 0, 0]);
    expect(f.map((x) => x.state.keyFresh)).toEqual([
      false,
      true,
      false,
      false,
      false,
      false,
      false,
    ]);
    expect(f[1].state.command).toBe("sc.exe start W32Time");
    expect(f[3].state.changed).toEqual(["0:state", "0:waitHint"]);
    expect(f[5].state.changed).toEqual(["0:state", "0:accepts", "0:checkpoint", "0:waitHint"]);
    expect(f[6].state.changed).toEqual([]);
  });

  it("CASE-079 의존 서비스와 멈춤: 1051, 의존 서비스부터, 1062", () => {
    const f = servicesFrames("dependents", "ko");
    expect(f).toHaveLength(7);
    expect(f.map((x) => x.state.rows.map((r) => r.state).join(" "))).toEqual([
      "RUNNING RUNNING STOPPED",
      "RUNNING RUNNING STOPPED",
      "RUNNING STOP_PENDING STOPPED",
      "RUNNING STOPPED STOPPED",
      "STOP_PENDING STOPPED STOPPED",
      "STOPPED STOPPED STOPPED",
      "STOPPED STOPPED STOPPED",
    ]);
    expect(f.map((x) => x.state.result?.code ?? null)).toEqual([null, 1051, 0, 0, 0, 0, 1062]);
    expect(f[1].state.reason).toEqual(["1:state"]);
    expect(f[1].state.changed).toEqual([]);
    expect(f[6].state.reason).toEqual(["0:state"]);
    expect(brief(f[2].state)[1]).toBe("STOP_PENDING/-/1/3000/LanmanWorkstation");
    expect(f.map((x) => x.state.command)).toEqual([
      null,
      "sc.exe stop LanmanWorkstation",
      "sc.exe stop SessionEnv",
      null,
      "sc.exe stop LanmanWorkstation",
      null,
      "sc.exe stop LanmanWorkstation",
    ]);
    expect(resultText(f[1].state.result!, "en")).toBe("1051 ERROR_DEPENDENT_SERVICES_RUNNING");
  });

  it("CASE-080 실패와 복구: 다시 시작 둘, 셋째는 아무것도 하지 않음", () => {
    const f = servicesFrames("recovery", "ko");
    expect(f).toHaveLength(8);
    expect(f.map((x) => brief(x.state)[0])).toEqual([
      "RUNNING/STOP/0/0/spoolsv.exe 2484",
      "STOPPED/-/0/0/-",
      "START_PENDING/-/0/2000/spoolsv.exe 5120",
      "RUNNING/STOP/0/0/spoolsv.exe 5120",
      "STOPPED/-/0/0/-",
      "START_PENDING/-/0/2000/spoolsv.exe 6032",
      "RUNNING/STOP/0/0/spoolsv.exe 6032",
      "STOPPED/-/0/0/-",
    ]);
    expect(f.map((x) => x.state.failures)).toEqual([0, 1, 1, 1, 2, 2, 2, 3]);
    expect(f.map((x) => x.state.action)).toEqual([null, 0, 0, null, 1, 1, null, 2]);
    expect(f.map((x) => x.state.event)).toEqual([
      null,
      "exit",
      "restart",
      "report",
      "exit",
      "restart",
      "report",
      "exit",
    ]);
    // 동작 수보다 많은 실패는 마지막 칸을 되풀이한다
    expect([1, 2, 3, 4, 9].map(actionIndex)).toEqual([0, 1, 2, 2, 2]);
    expect(ACTIONS[2].kind).toBe("none");
  });

  it("두 언어의 단계 수와 장면 요약", () => {
    for (const sc of ["start", "dependents", "recovery"] as const) {
      expect(servicesFrames(sc, "en").length).toBe(servicesFrames(sc, "ko").length);
      for (const loc of ["ko", "en"] as const)
        expect(SVC_TEXT[loc].captions[sc].length).toBe(servicesFrames(sc, loc).length);
    }
    expect(stageLabel(servicesFrames("start", "en")[3].state)).toBe(
      "W32Time START_PENDING | success | lock held",
    );
    expect(stageLabel(servicesFrames("dependents", "ko")[1].state)).toBe(
      "LanmanWorkstation RUNNING, SessionEnv RUNNING, Netlogon STOPPED | 1051",
    );
    expect(stageLabel(servicesFrames("recovery", "ko")[7].state)).toBe(
      "Spooler STOPPED | - | failures 3 action 3",
    );
  });
});

describe("윈도우 서비스 장면 배치 (넓은 640, 좁은 400)", () => {
  it("표 칸, 칩, 맨 위 줄, 아래 덩어리 글자가 제자리에 든다", () => {
    const SC: SvcScenario[] = ["start", "dependents", "recovery"];
    for (const l of [WIDE, NARROW])
      for (const loc of ["ko", "en"] as const) {
        const t = SVC_TEXT[loc];
        const tb = l.table;
        const tableW = tb.cols.reduce((a, b) => a + b, 0);
        expect(tb.x + tableW, `${l.w}`).toBeLessThanOrEqual(l.w - MARGIN);
        for (const sc of SC) {
          const head = [...t.cols, t.extra[sc]].slice(0, tb.cols.length);
          head.forEach((h, c) =>
            expect(textW(h, 11) + 6, `${l.w} ${loc} ${h}`).toBeLessThanOrEqual(tb.cols[c]),
          );
          for (const f of servicesFrames(sc, loc)) {
            const s = f.state;
            const tag = `${l.w} ${loc} ${sc}`;
            expect(s.rows.length).toBe(SCENARIO_ROWS[sc]);
            const top = topLine(s, loc);
            const topW =
              (top.tag ? textW(top.tag, top.mono ? 13 : 12) + 8 : 0) +
              textW(top.text, top.mono ? 13 : 12);
            expect(MARGIN + topW, `${tag} ${top.text}`).toBeLessThanOrEqual(l.w - MARGIN);
            for (const r of s.rows) {
              const values = [
                r.name,
                r.state,
                r.accepts ?? "-",
                String(r.checkpoint),
                String(r.waitHint),
                r.extra ?? "-",
              ];
              tb.cols.forEach((w, c) => {
                const vw = c === 1 ? chipW(values[c]) : textW(values[c], 12);
                expect(vw + 6, `${tag} ${values[c]}`).toBeLessThanOrEqual(w);
              });
              if (tb.sub) {
                const left = textW(t.sub(r.checkpoint, r.waitHint), 11);
                const right = textW(subRight(r, s, loc), 11);
                expect(left + right + 12 + 16, `${tag} sub ${r.name}`).toBeLessThanOrEqual(tableW);
              }
            }
            if (s.result) {
              const x = MARGIN + textW(t.result, 12) + 10;
              expect(x + chipW(resultText(s.result, loc)), `${tag} result`).toBeLessThanOrEqual(
                l.w - MARGIN,
              );
            }
          }
        }
        // 시작하기 덩어리
        expect(lockKeyX(loc) + textW(t.key("W32Time"), 11)).toBeLessThanOrEqual(l.w - MARGIN);
        for (const [name, v] of W32TIME_KEY) {
          expect(textW(name, 11) + 6 + 8, `${l.w} key ${name}`).toBeLessThanOrEqual(l.keyW);
          expect(
            MARGIN + l.keyW + textW(keyValue(v, loc), 12),
            `${l.w} ${loc} ${name}`,
          ).toBeLessThanOrEqual(l.w - MARGIN - 6);
        }
        // 실패와 복구 덩어리
        const fx = MARGIN + textW(t.recovery, 12) + 12;
        expect(fx + chipW(t.failures(3))).toBeLessThanOrEqual(l.w - MARGIN);
        for (const [when, what] of t.actionRows) {
          expect(textW(when, 11) + 6 + 8, `${l.w} ${loc} ${when}`).toBeLessThanOrEqual(l.actionW);
          expect(MARGIN + l.actionW + textW(what, 12), `${l.w} ${loc} ${what}`).toBeLessThanOrEqual(
            l.w - MARGIN - 6,
          );
        }
        expect(MARGIN + textW(t.reset, 11), `${l.w} ${loc} reset`).toBeLessThanOrEqual(
          l.w - MARGIN,
        );
        // 아래 덩어리 마지막 줄이 그림 안에
        for (const sc of SC) {
          const top = panelTop(l, SCENARIO_ROWS[sc]);
          expect(top + SCENARIO_LAST_LINE[sc] * l.lineH + 4).toBeLessThanOrEqual(l.h);
          expect(tb.y + tb.headH + SCENARIO_ROWS[sc] * tb.rowH + 8).toBeLessThan(top - 13);
        }
        // 잠금 칩 두 가지 모두 키 이름 앞에서 끝난다
        expect(MARGIN + Math.max(chipW(t.lock.held), chipW(t.lock.released))).toBeLessThan(
          lockKeyX(loc),
        );
        for (const sc of SC) expect(SCENARIO_LABELS[loc][sc]).toBeTruthy();
      }
  });
});
