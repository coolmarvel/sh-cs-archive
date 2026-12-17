// 같은 서브넷인가 (NET-006). 보내는 기계가 자기 마스크로 두 주소를 뽑아 견준다(RFC 1122 3.3.1.1절).
// 두 장면의 주소와 선은 같고 A 의 마스크만 다르다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { dotted, networkOf, toInt } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

export type Host = "a" | "b";
export const IP: Record<Host, string> = { a: "192.0.2.10", b: "192.0.2.70" };
const other = (h: Host): Host => (h === "a" ? "b" : "a");

export interface Verdict {
  host: Host;
  mine: string;
  peer: string;
  same: boolean;
}

export interface SubnetState {
  masks: Record<Host, number>;
  /** 지금 판단하는 기계와 그 결과. 정리하는 단계에는 둘 다 */
  views: readonly Verdict[];
  packet: { from: Host; at: Host | "router" } | null;
}

/** 자바의 (mine & mask) == (peer & mask) */
export function judge(host: Host, prefix: number): Verdict {
  const mine = networkOf(toInt(IP[host]), prefix);
  const peer = networkOf(toInt(IP[other(host)]), prefix);
  return { host, mine: dotted(mine), peer: dotted(peer), same: mine === peer };
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: SubnetState): string {
  const view =
    s.views
      .map(
        (d) =>
          `${d.host.toUpperCase()} sees ${d.mine} and ${d.peer}: ${d.same ? "same subnet" : "different subnet"}`,
      )
      .join(", ") || "nobody decides";
  const packet = s.packet
    ? `${s.packet.from === "a" ? "request" : "reply"} at ${s.packet.at === "router" ? "router" : s.packet.at.toUpperCase()}`
    : "no packet";
  return `A /${s.masks.a}, B /${s.masks.b} | ${view} | ${packet}`;
}

export function scenarios(locale: Locale): Scenario<SubnetState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (masks: Record<Host, number>) => {
    const frames: Frame<SubnetState>[] = [];
    let s: SubnetState = { masks, views: [], packet: null };
    const push = (next: Partial<SubnetState>, ko: string, en: string) => {
      s = { ...s, ...next };
      frames.push({ state: s, caption: say(ko, en) });
    };
    return { frames, push };
  };

  const same = build({ a: 24, b: 24 });
  same.push(
    {},
    "A 와 B 가 한 스위치에 꽂혀 있습니다. 위의 라우터는 다른 망으로 나가는 문입니다.",
    "A and B share a switch. The router above is the door to other networks.",
  );
  same.push(
    { views: [judge("a", 24)] },
    "A 가 두 주소를 자기 /24 로 뽑으니 둘 다 192.0.2.0 입니다. 테두리 안이 같은 망입니다.",
    "A masks both addresses with its own /24 and gets 192.0.2.0 twice. To A, the frame is one network.",
  );
  same.push(
    { packet: { from: "a", at: "b" } },
    "값이 같으니 같은 서브넷입니다. 스위치만 거쳐 B 에게 바로 보냅니다.",
    "Equal values mean the same subnet. The request goes straight to B through the switch.",
  );
  same.push(
    { views: [judge("b", 24)], packet: null },
    "답하기 전에 B 도 자기 마스크 /24 로 뽑습니다. 역시 같습니다.",
    "Before answering, B does the same with its own /24. Equal again.",
  );
  same.push(
    { packet: { from: "b", at: "a" } },
    "답장도 바로 갑니다. 라우터는 할 일이 없습니다.",
    "The reply goes straight back too. The router has nothing to do.",
  );
  same.push(
    { views: [judge("a", 24), judge("b", 24)], packet: null },
    "두 기계가 저마다 자기 마스크로 정했고, 답이 같아 오가는 길도 같았습니다.",
    "Each machine decided with its own mask. They agreed, so both directions took the same road.",
  );

  const mixed = build({ a: 26, b: 24 });
  mixed.push(
    {},
    "누군가 A 의 마스크를 /26 으로 잘못 넣었습니다. 주소와 선은 그대로입니다.",
    "Someone set A's mask to /26 by mistake. The wires and the addresses are the same.",
  );
  mixed.push(
    { views: [judge("a", 26)] },
    "/26 은 64개씩 끊습니다. .10 은 .0 조각, .70 은 .64 조각이라 B 는 테두리 밖입니다.",
    "A /26 cuts every 64 addresses. .10 is in the .0 block, .70 in the .64 block, so B is outside the frame.",
  );
  mixed.push(
    { packet: { from: "a", at: "router" } },
    "A 에게 B 는 다른 망입니다. 그래서 라우터에게 맡깁니다.",
    "To A, B is on another network, so A hands the packet to the router.",
  );
  mixed.push(
    { packet: { from: "a", at: "b" } },
    "라우터가 B 에게 넘깁니다. 옆자리인데 돌아서 갔습니다.",
    "The router passes it to B: a detour to the next seat.",
  );
  mixed.push(
    { views: [judge("b", 24)], packet: null },
    "B 의 마스크는 /24 입니다. 두 값이 같으니 B 에게 A 는 같은 망입니다.",
    "B's mask is /24. Its two values are equal, so to B, A is on the same network.",
  );
  mixed.push(
    { packet: { from: "b", at: "a" } },
    "그래서 답장은 바로 갑니다. 오가는 길이 서로 달라졌습니다.",
    "So the reply goes straight. The two directions take different roads.",
  );
  mixed.push(
    { views: [judge("a", 26), judge("b", 24)], packet: null },
    "상대의 마스크는 알 수 없어 저마다 자기 것으로 정합니다. 길이가 다르면 답도 갈립니다.",
    "Neither knows the other's mask, so each uses its own. Different lengths, different answers.",
  );
  return [
    { label: say("둘 다 /24", "Both /24"), frames: same.frames },
    { label: say("A 만 /26", "Only A is /26"), frames: mixed.frames },
  ];
}
