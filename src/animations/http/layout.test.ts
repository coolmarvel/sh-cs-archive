import { describe, expect, it } from "vitest";
import { CLASS_NAME, SCENARIOS, httpFrames, type HttpScenario } from "./frames";
import {
  EOL_GAP,
  EOL_PX,
  FIELDS_MAX,
  NARROW,
  SLOTS,
  WIDE,
  chipPos,
  chipW,
  countRight,
  eolRight,
  eolW,
  phaseCell,
  slotTop,
  statusX,
  textW,
} from "./layout";
import {
  HTTP_SCENE_TEXT,
  bodyCell,
  bodyLine,
  chipText,
  ruleText,
  slotsOf,
  stageLabel,
} from "./http-demo";

const NAMES: HttpScenario[] = ["length", "chunked", "nobody"];
const LOCALES = ["ko", "en"] as const;
const all = () =>
  NAMES.flatMap((sc) =>
    LOCALES.flatMap((lc) => httpFrames(sc, lc).map((f) => ({ lc, s: f.state }))),
  );
const PAD = 8;

describe("HTTP 장면 글자", () => {
  it("둘째 응답 앞에 '응답 2' 칸을 하나 끼운다", () => {
    const s = httpFrames("nobody", "ko")[0].state;
    const { seg, label } = slotsOf(s);
    expect(label).toEqual([{ slot: 4, msg: 1 }]);
    expect(seg).toEqual([0, 1, 2, 3, 5, 6, 7]);
    expect(slotsOf(httpFrames("chunked", "ko")[0].state).label).toEqual([]);
  });

  it("규칙, 본문, 본문 줄의 글자", () => {
    const len = httpFrames("length", "ko");
    expect(ruleText(len[5].state, "ko")).toBe("규칙 6: Content-Length 12");
    expect(bodyCell(len[6].state, "ko")).toEqual({ left: "읽음 12 / 12바이트", right: null });
    expect(bodyLine(len[6].state, "en")).toBe("body: hello, http LF");
    const ch = httpFrames("chunked", "en");
    expect(ruleText(ch[4].state, "en")).toBe("Rule 4: chunked");
    expect(bodyCell(ch[7].state, "en")).toEqual({ left: "read 12 / ?", right: "chunk d = 13" });
    expect(bodyCell(ch[9].state, "ko").right).toBe("마지막 덩어리 0");
    expect(bodyLine(ch[10].state, "en")).toBe("body: hello, http LF bye, chunked LF");
    const nb = httpFrames("nobody", "ko");
    expect(ruleText(nb[4].state, "ko")).toBe("규칙 1: HEAD 의 응답");
    expect(bodyLine(nb[4].state, "ko")).toBe("본문: 없음");
    expect(ruleText(nb[7].state, "ko")).toBe("규칙 1: 304");
    expect(bodyCell(nb[7].state, "ko").left).toBe("저장된 사본 12바이트");
    expect(bodyLine(nb[7].state, "ko")).toBe("본문(저장된 사본): hello, http LF");
  });

  it("장면 요약에 파서 상태와 방금 읽은 조각이 들어간다", () => {
    expect(stageLabel(httpFrames("length", "ko")[6].state)).toBe(
      "cursor 5 done rule 6 read 12/12 keep | body 85 hello, http",
    );
    expect(stageLabel(httpFrames("nobody", "ko")[4].state)).toBe(
      "cursor 3 done rule 1 read 0/0 keep | blank 57",
    );
    expect(stageLabel(httpFrames("chunked", "ko")[0].state)).toBe(
      "cursor -1 wait rule - read 0/? - | -",
    );
  });
});

describe.each([
  ["넓은 배치", WIDE],
  ["좁은 배치", NARROW],
])("HTTP %s", (_name, l) => {
  it("요청 칩이 그림 안에 들고 받은 바이트 머리글보다 위에 있다", () => {
    for (const sc of NAMES) {
      const widths = SCENARIOS[sc].requests.map((r) => chipW(chipText(r)));
      widths.forEach((w, i) => {
        const p = chipPos(l, widths, i);
        expect(p.x + w, `${sc} ${i}`).toBeLessThanOrEqual(l.w - 4);
        expect(p.y + l.chipH).toBeLessThanOrEqual(l.headY - 14);
      });
    }
    for (const lc of LOCALES)
      expect(l.reqLabelX + textW(HTTP_SCENE_TEXT[lc].sent, 12) + 6).toBeLessThanOrEqual(l.chipX);
  });

  it("받은 바이트: 줄 칸이 모자라지 않고, 글자와 줄 끝 칩과 바이트 수가 겹치지 않는다", () => {
    for (const sc of NAMES) {
      const s = httpFrames(sc, "ko")[0].state;
      const { seg } = slotsOf(s);
      expect(Math.max(...seg) + 1).toBeLessThanOrEqual(SLOTS);
      for (const g of s.segments) {
        const chips = g.eol.reduce((a, e) => a + eolW(e) + EOL_GAP, -EOL_GAP);
        for (const lc of LOCALES) {
          const text = g.text === "" ? HTTP_SCENE_TEXT[lc].blank : g.text;
          expect(l.textX + textW(text, 12) + 6, `${sc} ${text}`).toBeLessThanOrEqual(
            eolRight(l) - chips,
          );
        }
        expect(eolRight(l) + 4).toBeLessThanOrEqual(countRight(l) - textW(String(g.bytes), 11));
        expect(l.offRight - textW(String(g.offset), 11)).toBeGreaterThanOrEqual(l.colX);
      }
    }
    expect(eolW("CRLF")).toBeGreaterThanOrEqual(textW("CRLF", EOL_PX) + 6);
  });

  it("머리글 넷이 겹치지 않는다", () => {
    for (const lc of LOCALES) {
      const h = HTTP_SCENE_TEXT[lc].head;
      expect(l.offRight - textW(h[0], 11)).toBeGreaterThanOrEqual(2);
      expect(l.textX + textW(h[1], 11) + 6).toBeLessThanOrEqual(eolRight(l) - textW(h[2], 11));
      expect(eolRight(l) + 4).toBeLessThanOrEqual(countRight(l) - textW(h[3], 11));
    }
  });

  it("파서 상태 칸의 글자가 칸 안에 든다", () => {
    for (const lc of LOCALES) {
      const t = HTTP_SCENE_TEXT[lc];
      t.phases.forEach((p, i) => expect(textW(p, 12) + PAD).toBeLessThanOrEqual(phaseCell(l, i).w));
      const cls = [2, 3].map((c) => `${c}xx ${CLASS_NAME[lc][c]}`);
      for (const c of cls) expect(l.classX + textW(c, 12)).toBeLessThanOrEqual(l.w - 4);
      for (const muted of [t.rule, t.body, t.conn, t.keep, t.close])
        expect(textW(muted, 12) + 2 * PAD).toBeLessThanOrEqual(l.panelW);
    }
    expect(textW("HTTP/1.1", 12) + PAD).toBeLessThanOrEqual(l.statusCols[0]);
    expect(textW("304", 12) + PAD).toBeLessThanOrEqual(l.statusCols[1]);
    expect(textW("Not Modified", 12) + PAD).toBeLessThanOrEqual(l.statusCols[2]);
    expect(statusX(l, 3)).toBeLessThanOrEqual(l.panelX + l.panelW);
    for (const { lc, s } of all()) {
      for (const f of s.fields) {
        expect(textW(f.name, 12) + PAD).toBeLessThanOrEqual(l.nameW);
        expect(textW(f.value, 12) + PAD).toBeLessThanOrEqual(l.panelW - l.nameW);
      }
      expect(s.fields.length).toBeLessThanOrEqual(FIELDS_MAX);
      const rule = ruleText(s, lc);
      if (rule) expect(textW(rule, 12) + 2 * PAD).toBeLessThanOrEqual(l.panelW);
      const b = bodyCell(s, lc);
      const used = (b.left ? textW(b.left, 12) : 0) + (b.right ? textW(b.right, 12) + 12 : 0);
      expect(used + 2 * PAD).toBeLessThanOrEqual(l.panelW);
      expect(l.colX + textW(bodyLine(s, lc), 12)).toBeLessThanOrEqual(l.w - 4);
    }
  });

  it("세로 순서: 칸이 겹치지 않고 그림 안에 든다", () => {
    if (l.narrow) expect(slotTop(l, SLOTS)).toBeLessThanOrEqual(l.phaseY - 6);
    else {
      expect(slotTop(l, SLOTS)).toBeLessThanOrEqual(l.bodyLineY - 18);
      expect(l.colX + l.colW).toBeLessThan(l.panelX);
      expect(l.classY - 12).toBeGreaterThanOrEqual(l.statusY + l.cellH);
      expect(l.classY + 4).toBeLessThanOrEqual(l.fieldsY);
    }
    if (l.narrow) expect(l.classX).toBeGreaterThanOrEqual(statusX(l, 3) + 8);
    expect(l.phaseY + l.cellH).toBeLessThanOrEqual(l.statusY);
    expect(l.statusY + l.cellH).toBeLessThanOrEqual(l.fieldsY);
    expect(l.fieldsY + FIELDS_MAX * l.cellH).toBeLessThanOrEqual(l.ruleY);
    expect(l.ruleY + l.cellH).toBeLessThanOrEqual(l.bodyY);
    expect(l.bodyY + l.cellH).toBeLessThanOrEqual(l.connY);
    expect(l.connY + l.cellH).toBeLessThanOrEqual(l.bodyLineY - 16);
    expect(l.bodyLineY).toBeLessThanOrEqual(l.h - 6);
    expect(l.panelX + l.panelW).toBeLessThanOrEqual(l.w - 8);
  });
});
