// TCP 흐름 제어와 혼잡 제어 엔진 검사 (NET-014, CASE-200 ~ 215). 단계 번호는 진행 막대 값과 같은 0부터다.
import { describe, expect, it } from "vitest";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  josa,
  rtoOf,
  stateLine,
  tcpFrames,
  type TcpScenario,
} from "./frames";

const F = (sc: TcpScenario) => tcpFrames(sc, "ko").map((f) => f.state);
const BANNED =
  /[\u2013\u2014\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u2600-\u27bf\u2026\u{1f300}-\u{1faff}]/u;

describe("CASE-200 ~ 202 받는 창과 창 0", () => {
  const s = F("flow");

  it("CASE-200 받는 창이 줄면 cwnd 가 커도 min(cwnd, rwnd) 만큼만 보낸다", () => {
    expect(s).toHaveLength(8);
    expect(s[1].sent.map((x) => x.n)).toEqual([1, 2, 3, 4]);
    expect(s[1].cwnd).toBe(10);
    expect(s[2].acks.map((a) => [a.ack, a.win])).toEqual([
      [2, 3],
      [3, 2],
      [4, 1],
      [5, 1],
    ]);
    expect(s[2].sent.map((x) => x.n)).toEqual([5]);
    expect(s[2].buffer).toEqual([2, 3, 4]);
    expect(s[3].acks).toEqual([{ ack: 6, win: 0, dup: 0, probeReply: false }]);
    expect(s[3].rwnd).toBe(0);
    expect(s[3].buffer).toEqual([2, 3, 4, 5]);
  });

  it("CASE-201 창 0 이면 RTO 뒤 창을 두드리고 간격을 두 배로 늘린다", () => {
    expect(s[3].chips).toContain("zeroWindow");
    expect(s[3].persist).toBe(1000);
    expect(s[4].t).toBe(1230);
    expect(s[4].sent).toEqual([{ n: 6, rtx: false, probe: true, lost: false, limited: false }]);
    expect(s[4].persist).toBe(2000);
    expect(s[5].acks).toEqual([{ ack: 6, win: 0, dup: -1, probeReply: true }]);
    expect(s[5].nxt).toBe(6);
  });

  it("CASE-202 앱이 읽으면 받는 쪽이 창 갱신을 보내고 보내는 쪽이 다시 보낸다", () => {
    expect(s[6].t).toBe(2000);
    expect(s[6].buffer).toEqual([]);
    expect(s[6].appRead).toBe(5);
    expect(s[7].chips).toContain("windowUpdate");
    expect(s[7].acks).toEqual([{ ack: 6, win: 4, dup: -1, probeReply: false }]);
    expect(s[7].sent.map((x) => x.n)).toEqual([6, 7, 8, 9]);
    expect(s[7].persist).toBeNull();
    expect(s[7].history.map((h) => h.rwnd)).toEqual([4, 4, 1, 0, 0, 0, 0, 4]);
  });
});

describe("CASE-203 ~ 204 느린 시작과 혼잡 회피", () => {
  const s = F("slowstart");

  it("CASE-203 느린 시작은 RTT 마다 두 배, ssthresh 에 닿으면 혼잡 회피", () => {
    expect(s.map((x) => x.cwnd)).toEqual([2, 2, 4, 8, 9, 10, 11]);
    expect(s.every((x) => x.ssthresh === 8)).toBe(true);
    expect(s[2].chips).toEqual(["slowStart"]);
    expect(s[3].chips).toEqual(["slowStart", "ssthreshReached"]);
    expect(s[4].chips).toEqual(["congAvoid"]);
  });

  it("CASE-204 혼잡 회피는 한 RTT 의 ACK 를 모두 받아야 1 늘린다 (바이트 세기)", () => {
    expect(s[4].acks).toHaveLength(8);
    expect(s[5].acks).toHaveLength(9);
    expect(s[6].acks).toHaveLength(10);
    for (const i of [4, 5, 6]) expect(s[i].flight).toBe(s[i].cwnd);
  });
});

describe("CASE-205 ~ 208 중복 ACK 셋, 빠른 재전송과 빠른 회복 (RFC 5681)", () => {
  const s = F("fastrecovery");

  it("CASE-205 첫째와 둘째 중복 ACK 는 cwnd 를 두고 한정 전송으로 새 조각 하나씩", () => {
    expect(s).toHaveLength(14);
    expect(s[1].sent.find((x) => x.n === 3)?.lost).toBe(true);
    expect(s[4].acks[0]).toMatchObject({ ack: 3, dup: 1 });
    expect(s[4].sent).toEqual([{ n: 11, rtx: false, probe: false, lost: false, limited: true }]);
    expect(s[5].sent[0]).toMatchObject({ n: 12, limited: true });
    expect([s[4].cwnd, s[5].cwnd]).toEqual([8, 8]);
  });

  it("CASE-206 셋째 중복 ACK: 잃은 조각을 다시 보내고 ssthresh = max(FlightSize / 2, 2), cwnd = ssthresh + 3", () => {
    expect(s[6].chips).toEqual(["dupAck", "fastRetransmit"]);
    expect(s[6].sent).toEqual([{ n: 3, rtx: true, probe: false, lost: false, limited: false }]);
    expect(s[6].ssthresh).toBe(4); // 한정 전송분 둘을 뺀 8 의 반
    expect(s[6].cwnd).toBe(7);
  });

  it("CASE-207 중복 ACK 하나마다 1 부풀리고, cwnd 가 확인 안 된 양을 넘어야 새 조각", () => {
    expect(s.slice(7, 13).map((x) => x.cwnd)).toEqual([8, 9, 10, 11, 12, 13]);
    expect(s.slice(7, 10).every((x) => x.sent.length === 0)).toBe(true);
    expect(s.slice(10, 13).map((x) => x.sent.map((y) => y.n))).toEqual([[13], [14], [15]]);
    expect(s[9].recv.slice(0, 12).every((m) => m === "read")).toBe(true); // 다시 보낸 3 이 도착해 빈자리가 메워졌다
  });

  it("CASE-208 새 데이터를 확인하는 ACK 가 오면 cwnd 를 ssthresh 로 줄인다", () => {
    expect(s[13].acks).toEqual([{ ack: 13, win: 64, dup: 0, probeReply: false }]);
    expect(s[13].chips).toEqual(["recovered"]);
    expect([s[13].cwnd, s[13].ssthresh, s[13].dupAcks]).toEqual([4, 4, 0]);
    expect(s[13].sent.map((x) => x.n)).toEqual([16]);
  });
});

describe("CASE-209 ~ 211 타임아웃", () => {
  const s = F("timeout");

  it("CASE-209 첫 타임아웃: ssthresh = max(4 / 2, 2), cwnd = LW = 1, RTO 두 배", () => {
    expect(s[1].sent.every((x) => x.lost)).toBe(true);
    expect(s[2].t).toBe(1000);
    expect([s[2].ssthresh, s[2].cwnd, s[2].rto]).toEqual([2, 1, 2000]);
    expect(s[2].sent).toEqual([{ n: 1, rtx: true, probe: false, lost: true, limited: false }]);
  });

  it("CASE-210 같은 조각을 타이머로 또 보내면 ssthresh 는 그대로, RTO 는 또 두 배", () => {
    expect(s[3].t).toBe(3000);
    expect([s[3].ssthresh, s[3].cwnd, s[3].rto]).toEqual([2, 1, 4000]);
    expect(s[3].sent[0]).toMatchObject({ n: 1, rtx: true, lost: false });
  });

  it("CASE-211 다시 보낸 조각으로는 RTT 를 재지 않고, 새 표본이 RTO 를 1초로 되돌린다", () => {
    expect(s[4].rto).toBe(4000);
    expect(s[5].rto).toBe(4000);
    expect(s[6].rto).toBe(1000);
    expect(s[6].chips).toContain("rttSample");
    expect(s.map((x) => x.cwnd)).toEqual([4, 4, 1, 1, 2, 3, 4]);
  });
});

describe("CASE-212 ~ 215 공통", () => {
  it("CASE-212 새로 보낸 조각은 언제나 una + min(cwnd, rwnd) 안이다", () => {
    for (const sc of SCENARIOS)
      for (const st of F(sc)) {
        const fresh = st.sent.filter((x) => !x.probe && !x.limited && !x.rtx).map((x) => x.n);
        if (fresh.length) expect(Math.max(...fresh)).toBeLessThan(st.una + st.window);
        expect(st.window).toBe(Math.min(st.cwnd, st.rwnd));
      }
  });

  it("CASE-213 두 언어의 단계 수와 그래프 기록이 맞고, 설명에 금지 글리프와 굵게가 없다", () => {
    for (const sc of SCENARIOS) {
      const ko = tcpFrames(sc, "ko");
      const en = tcpFrames(sc, "en");
      expect(en).toHaveLength(ko.length);
      ko.forEach((f, i) => {
        expect(f.state.history).toHaveLength(i + 1);
        expect(f.state.history[i]).toEqual({
          cwnd: f.state.cwnd,
          ssthresh: f.state.ssthresh,
          rwnd: f.state.rwnd,
        });
        for (const c of [f.caption, en[i].caption, stateLine(f.state)]) {
          expect(c.length).toBeGreaterThan(0);
          expect(c).not.toMatch(BANNED);
          expect(c).not.toMatch(/\*\*/);
        }
        expect(en[i].caption).not.toMatch(/[가-힣]/);
        // 닫는 괄호 바로 뒤에 조사를 붙이지 않는다
        expect(f.caption).not.toMatch(/[)\]](은|는|이|가|을|를|에|의|와|과|도|로)[ ,.]/);
      });
    }
    expect(Object.keys(SCENARIO_LABELS.ko)).toEqual([...SCENARIOS]);
  });

  it("CASE-214 숫자 뒤 조사는 읽는 소리를 따른다", () => {
    expect(josa(3, "을/를")).toBe("3 을");
    expect(josa(4, "을/를")).toBe("4 를");
    expect(josa(10, "이/가")).toBe("10 이");
    expect(josa(9, "이/가")).toBe("9 가");
    expect(josa(1, "으로/로")).toBe("1 로");
    expect(josa(6, "으로/로")).toBe("6 으로");
    expect(josa("1초", "으로/로")).toBe("1초로");
    expect(josa("ACK 13", "은/는")).toBe("ACK 13 은");
    // 모든 한국어 설명에서 받침 있는 숫자 뒤의 를/가/는/와, 받침 없는 숫자 뒤의 을/이/은/과 를 찾는다
    for (const sc of SCENARIOS)
      for (const f of tcpFrames(sc, "ko")) {
        expect(f.caption).not.toMatch(/(?<![0-9.])[0-9]*[013678] (를|가|는|와)[ ,.]/);
        expect(f.caption).not.toMatch(/(?<![0-9.])[0-9]*[2459] (을|이|은|과)[ ,.]/);
      }
  });

  it("CASE-215 RTO = SRTT + max(G, 4 RTTVAR), 1초 아래로는 내려가지 않는다", () => {
    expect(rtoOf(100, 25)).toBe(1000);
    expect(rtoOf(800, 100)).toBe(1200);
    expect(rtoOf(10, 0)).toBe(1000);
  });
});
