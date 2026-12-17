// 캡슐화 (NET-002): 데이터가 층을 내려가며 헤더로 싸이고, 선을 건너, 받는 쪽에서 같은 층이 하나씩 벗긴다.
// 층마다 wrap 과 unwrap 을 실제로 돌려 상자 안 조각(parts)을 얻는다. 자바로 치면 push 와 pop 이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import type { Part } from "./parts";

export type Level = 7 | 4 | 3 | 2;
export const LEVELS: readonly Level[] = [7, 4, 3, 2];

/** 층이 붙이는 조각: 앞에 하나, 2계층은 뒤에도 하나 */
export const ADDS: Record<Level, { head?: Part; tail?: Part }> = {
  7: {},
  4: { head: "TCP" },
  3: { head: "IP" },
  2: { head: "ETH", tail: "FCS" },
};

export const wrap = (level: Level, sdu: readonly Part[]): Part[] => {
  const { head, tail } = ADDS[level];
  return [...(head ? [head] : []), ...sdu, ...(tail ? [tail] : [])];
};

export const unwrap = (level: Level, pdu: readonly Part[]): Part[] => {
  const { head, tail } = ADDS[level];
  return pdu.filter((p) => p !== head && p !== tail);
};

export interface EncapState {
  side: "sender" | "wire" | "receiver";
  level: Level;
  /** 바깥 앞쪽부터 차례대로 */
  parts: readonly Part[];
  /** 이 층이 이번에 붙였거나(보내는 쪽) 읽는(받는 쪽) 조각 */
  hot: readonly Part[];
}

export function describe(s: EncapState): string {
  const where = s.side === "wire" ? "on the wire" : `${s.side} layer ${s.level}`;
  return `${where}: ${s.parts.join(" ")} | ${s.side === "receiver" ? "reads" : "adds"} ${s.hot.join(" ") || "nothing"}`;
}

export function scenarios(locale: Locale): Scenario<EncapState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const down: Record<Level, string> = {
    7: say(
      "프로그램이 보낼 말을 만듭니다. 아직 아무것도 붙지 않았습니다.",
      "The program makes its message. Nothing is attached yet.",
    ),
    4: say(
      "전송 계층이 앞에 TCP 헤더를 붙입니다. 받을 프로그램을 적습니다.",
      "The transport layer puts a TCP header in front: which program it is for.",
    ),
    3: say(
      "네트워크 계층이 그 앞에 IP 헤더를 붙입니다. 목적지 주소를 적습니다.",
      "The network layer puts an IP header in front of that: the destination address.",
    ),
    2: say(
      "데이터 링크 계층은 앞에 이더넷 헤더, 뒤에 오류 검사용 FCS 를 붙입니다.",
      "The data link layer adds an Ethernet header in front and, at the end, an FCS to detect errors.",
    ),
  };
  const up: Record<Level, string> = {
    2: say(
      "받는 쪽은 바깥부터 풉니다. 데이터 링크 계층이 양 끝을 읽고 뗍니다.",
      "The receiver opens the outside first: the data link layer reads both ends.",
    ),
    3: say(
      "네트워크 계층이 IP 헤더를 읽고 뗍니다. 내 주소가 맞습니다.",
      "The network layer reads the IP header and removes it. The address is mine.",
    ),
    4: say(
      "전송 계층이 TCP 헤더를 읽고 뗍니다. 넘겨줄 프로그램을 압니다.",
      "The transport layer reads the TCP header and removes it. It knows the program.",
    ),
    7: say(
      "프로그램에는 처음 만든 말만 남습니다.",
      "The program is left with exactly the message that was made.",
    ),
  };
  const frames: Frame<EncapState>[] = [];
  const added = (level: Level) => Object.values(ADDS[level]);

  let parts: Part[] = ["DATA"];
  for (const level of LEVELS) {
    parts = wrap(level, parts);
    frames.push({
      state: { side: "sender", level, parts, hot: added(level) },
      caption: down[level],
    });
  }
  frames.push({
    state: { side: "wire", level: 2, parts, hot: [] },
    caption: say("다 싼 상자가 선을 건너갑니다.", "The wrapped box crosses the wire."),
  });
  for (const level of [...LEVELS].reverse()) {
    frames.push({
      state: { side: "receiver", level, parts, hot: added(level) },
      caption: up[level],
    });
    parts = unwrap(level, parts);
  }
  return [{ label: say("싸고 풀기", "Wrap and unwrap"), frames }];
}
