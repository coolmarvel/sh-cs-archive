import { describe, expect, it } from "vitest";
import { MVCC_TEXT, ctidText, mvccFrames, snapText, type MvccState } from "./frames";
import { MARGIN, NARROW, WIDE } from "./layout";
import { chipW, resultText, rowCells, snapshotLine, textW } from "./mvcc-demo";

/** 페이지 한 줄 요약: "lp1 600/601 (0,2) 100 V:xmax-future" */
function pageText(s: MvccState): string[] {
  return s.page.map((l, i) => {
    if (l.kind === "redirect") return `lp${l.lp} -> lp${l.to}`;
    const v = s.verdicts[i];
    const verdict = v ? ` ${v.visible ? "V" : "H"}:${v.reason}` : "";
    return `lp${l.lp} ${l.xmin}/${l.xmax} ${ctidText(l.next)} ${l.value}${verdict}`;
  });
}
const snapOf = (s: MvccState) => (s.snapshot ? snapText(s.snapshot) : `-${s.snapNote}`);
const readOf = (s: MvccState) =>
  s.result === null
    ? ""
    : s.result.kind === "read"
      ? `read ${s.result.value}`
      : `vacuum ${s.result.cutoff} ${s.result.removed} ${s.result.kept}`;

describe("MVCC 프레임", () => {
  it("CASE-087 갱신 읽기, READ COMMITTED: 100, 100, 150. 문장 사이에는 스냅숏이 없다", () => {
    const f = mvccFrames("update", "rc", "ko");
    expect(f).toHaveLength(7);
    expect(f.map((x) => snapOf(x.state))).toEqual([
      "-none",
      "601:601:",
      "-between",
      "601:601:",
      "-between",
      "602:602:",
      "-ended",
    ]);
    expect(f.map((x) => readOf(x.state))).toEqual([
      "",
      "read 100",
      "",
      "read 100",
      "",
      "read 150",
      "",
    ]);
    expect(pageText(f[2].state)).toEqual(["lp1 600/601 (0,2) 100", "lp2 601/0 (0,2) 150"]);
    expect(pageText(f[3].state)).toEqual([
      "lp1 600/601 (0,2) 100 V:xmax-future",
      "lp2 601/0 (0,2) 150 H:xmin-future",
    ]);
    expect(pageText(f[5].state)).toEqual([
      "lp1 600/601 (0,2) 100 H:xmax-committed",
      "lp2 601/0 (0,2) 150 V:xmax-zero",
    ]);
    expect(f.map((x) => `${x.state.status[1]}/${x.state.status[2]}`)).toEqual([
      "idle/idle",
      "idle/running",
      "running/running",
      "running/running",
      "committed/running",
      "committed/running",
      "committed/committed",
    ]);
    // T1 의 UPDATE: lp1 의 xmax 와 t_ctid, 새 줄 lp2 네 칸, pg_xact 의 601
    expect(f[2].state.changed.sort()).toEqual(
      ["1:ctid", "1:xmax", "2:ctid", "2:value", "2:xmax", "2:xmin", "xact:601"].sort(),
    );
    expect(f[4].state.changed).toEqual(["xact:601"]);
    expect(f[2].state.sql).toEqual(["BEGIN;", "UPDATE accounts SET balance = 150 WHERE id = 'A';"]);
  });

  it("CASE-087 갱신 읽기, REPEATABLE READ: 스냅숏 601:601: 을 쥐어 끝까지 100", () => {
    const f = mvccFrames("update", "rr", "ko");
    expect(f).toHaveLength(7);
    expect(f.map((x) => snapOf(x.state))).toEqual([
      "-none",
      "601:601:",
      "601:601:",
      "601:601:",
      "601:601:",
      "601:601:",
      "-ended",
    ]);
    expect(f.map((x) => readOf(x.state))).toEqual([
      "",
      "read 100",
      "",
      "read 100",
      "",
      "read 100",
      "",
    ]);
    expect(pageText(f[5].state)).toEqual([
      "lp1 600/601 (0,2) 100 V:xmax-future",
      "lp2 601/0 (0,2) 150 H:xmin-future",
    ]);
    expect(f[1].state.sql[0]).toBe("BEGIN ISOLATION LEVEL REPEATABLE READ;");
  });

  it("CASE-088 되돌린 갱신: xmax 601 은 남고 판정은 되돌림으로 바뀐다", () => {
    const f = mvccFrames("rollback", "rc", "ko");
    expect(f).toHaveLength(6);
    expect(f.map((x) => snapOf(x.state))).toEqual([
      "-none",
      "-none",
      "601:601:",
      "-between",
      "602:602:",
      "-ended",
    ]);
    expect(f.map((x) => readOf(x.state))).toEqual(["", "", "read 100", "", "read 100", ""]);
    expect(pageText(f[2].state)).toEqual([
      "lp1 600/601 (0,2) 100 V:xmax-future",
      "lp2 601/0 (0,2) 999 H:xmin-future",
    ]);
    expect(pageText(f[4].state)).toEqual([
      "lp1 600/601 (0,2) 100 V:xmax-aborted",
      "lp2 601/0 (0,2) 999 H:xmin-aborted",
    ]);
    expect(f[3].state.xact).toEqual([
      [600, "committed"],
      [601, "aborted"],
    ]);
    expect(f[3].state.changed).toEqual(["xact:601"]);
    expect(f[2].caption).toContain("100");
  });

  it("CASE-089 청소: T2 가 쥔 동안 지움 0, 끝난 뒤 지움 1 과 redirect", () => {
    const f = mvccFrames("vacuum", "rr", "ko");
    expect(f).toHaveLength(8);
    expect(f.map((x) => readOf(x.state))).toEqual([
      "",
      "read 100",
      "",
      "",
      "vacuum 601 0 1",
      "read 100",
      "",
      "vacuum 602 1 0",
    ]);
    expect(pageText(f[4].state)).toEqual([
      "lp1 600/601 (0,2) 100 V:xmax-future",
      "lp2 601/0 (0,2) 150 H:xmin-future",
    ]);
    expect(pageText(f[7].state)).toEqual(["lp1 -> lp2", "lp2 601/0 (0,2) 150"]);
    expect(f[7].state.changed).toEqual(["1:redirect"]);
  });

  it("두 언어의 단계 수가 같다", () => {
    for (const [sc, lv] of [
      ["update", "rc"],
      ["update", "rr"],
      ["rollback", "rc"],
      ["vacuum", "rr"],
    ] as const) {
      const ko = mvccFrames(sc, lv, "ko");
      const en = mvccFrames(sc, lv, "en");
      expect(en.length).toBe(ko.length);
      expect(en.map((x) => x.state.result)).toEqual(ko.map((x) => x.state.result));
    }
  });

  it("배치: 두 배치 모두 글자와 칩이 그림 폭 안, 서로 겹치지 않는다", () => {
    // 비례 글꼴(까닭)은 한글 1em, 공백 0.3em, 그 밖 0.55em 으로 어림
    const propW = (t: string, px: number) =>
      [...t].reduce(
        (w, ch) => w + (/[ㄱ-힣]/.test(ch) ? px : ch === " " ? px * 0.3 : px * 0.55),
        0,
      );
    for (const locale of ["ko", "en"] as const) {
      const t = MVCC_TEXT[locale];
      for (const [sc, lv] of [
        ["update", "rc"],
        ["update", "rr"],
        ["rollback", "rc"],
        ["vacuum", "rr"],
      ] as const) {
        for (const f of mvccFrames(sc, lv, locale)) {
          const s = f.state;
          for (const l of [WIDE, NARROW]) {
            const narrow = l.table.reasonH > 0;
            const where = `${locale} ${sc} ${lv} ${narrow ? "narrow" : "wide"}`;
            for (const line of s.sql)
              expect(l.sql.x + textW(line, 12), `${where} ${line}`).toBeLessThanOrEqual(
                l.w - MARGIN,
              );
            // 상태 칩: T1 칩이 T2 글자 앞에서 끝난다
            expect(MARGIN + 22 + chipW(t.tx[s.status[1]]) + 6, where).toBeLessThanOrEqual(l.t2X);
            const t2End = l.t2X + 22 + chipW(t.tx[s.status[2]]);
            const snap = `${t.snapshot} ${snapshotLine(s, locale)}`;
            if (!narrow) expect(t2End + 12, where).toBeLessThanOrEqual(l.snap.x);
            expect(l.snap.x + textW(snap, 12), `${where} ${snap}`).toBeLessThanOrEqual(
              l.w - MARGIN,
            );
            // pg_xact 칩 줄
            let x = MARGIN + Math.ceil(textW("pg_xact", 12)) + 10;
            for (const [xid, st] of s.xact) x += chipW(`${xid} ${t.xact[st]}`) + 8;
            expect(x - 8, where).toBeLessThanOrEqual(l.w - MARGIN);
            // 결과
            expect(MARGIN + chipW(resultText(s, locale)), where).toBeLessThanOrEqual(l.w - MARGIN);
            // 표 칸 글자: 고정폭 12px 이 칸 폭 - 8 안, 까닭은 넓은 배치 마지막 칸이나 좁은 배치 아래 칸 안
            const cols = l.table.cols;
            const tableW = cols.reduce((a, b) => a + b, 0);
            expect(tableW, where).toBeLessThanOrEqual(l.w - 2 * MARGIN);
            const heads = narrow ? t.head.slice(0, 6) : t.head;
            heads.forEach((h, c) =>
              expect(textW(h, 12), `${where} ${h}`).toBeLessThanOrEqual(cols[c] - 8),
            );
            s.page.forEach((line, i) => {
              const cells = rowCells(s, i, locale);
              const reason = cells[cells.length - 1];
              const widths =
                line.kind === "redirect"
                  ? [cols[0], cols[1] + cols[2] + cols[3] + cols[4], cols[5]]
                  : cols.slice(0, 6);
              widths.forEach((w, c) =>
                expect(textW(cells[c], 12), `${where} ${cells[c]}`).toBeLessThanOrEqual(w - 8),
              );
              const room = narrow ? tableW - 12 : cols[6] - 12;
              const shown = narrow ? `${t.head[6]}: ${reason}` : reason;
              expect(propW(shown, 12), `${where} ${shown}`).toBeLessThanOrEqual(room);
            });
            expect(l.resultY + 6, where).toBeLessThanOrEqual(l.h);
          }
        }
      }
    }
  });
});
