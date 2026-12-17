// ARP 를 믿을 수 있을까 (NET-005). 같은 덮어쓰기 규칙이 정직한 알림에는 도움이 되고 거짓 답에는 구멍이 된다.
// 규칙은 merge 하나다: 고정 줄이 아니면 새 MAC 으로 덮어쓴다. 보낸 쪽이 진짜인지 묻는 줄은 어디에도 없다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const ROUTER_IP = "192.168.0.1";
export const ROUTER_MAC = "02:00:00:00:00:01";
export const NEW_ROUTER_MAC = "02:00:00:00:00:02";
export const OTHER_MAC = "02:00:00:00:00:66";

export interface Entry {
  mac: string;
  /** 관리자가 넣은 고정 줄 (리눅스의 nud permanent, 윈도우의 arp -s) */
  permanent: boolean;
}

/** 이미 아는 IP 에 새 MAC 이 왔을 때 캐시의 줄이 어떻게 되나 (RFC 826 의 덮어쓰기) */
export const merge = (entry: Entry, mac: string): Entry =>
  entry.permanent ? entry : { ...entry, mac };

export interface TrustState {
  cache: Entry;
  /** 오른쪽 아래 장비. 아직 없으면 null */
  other: { kind: "router" | "pc"; mac: string } | null;
  /** 원래 라우터가 자리에 있나 */
  router: boolean;
  /** A 앞에 와 있는 ARP 메시지 */
  claim: { mac: string; refused: boolean } | null;
  /** 데이터 프레임이 가는 곳: 캐시의 MAC 을 가진 장비 */
  data: "router" | "other" | null;
}

export function describe(s: TrustState): string {
  return [
    `cache ${ROUTER_IP} = ${s.cache.mac}${s.cache.permanent ? " permanent" : ""}`,
    `router ${s.router ? "present" : "gone"}`,
    `other ${s.other ? `${s.other.kind} ${s.other.mac}` : "-"}`,
    s.claim ? `claim ${s.claim.mac}${s.claim.refused ? " refused" : ""}` : "no claim",
    `data to ${s.data ?? "-"}`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<TrustState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(start: TrustState) {
    const frames: Frame<TrustState>[] = [];
    let s = start;
    const show = (next: Partial<TrustState>, ko: string, en: string) => {
      s = { ...s, ...next };
      frames.push({ state: s, caption: say(ko, en) });
    };
    return {
      frames,
      show,
      claim: (mac: string, ko: string, en: string) =>
        show({ claim: { mac, refused: false }, data: null }, ko, en),
      decide(ko: string, en: string) {
        const mac = s.claim!.mac;
        const cache = merge(s.cache, mac);
        show({ cache, claim: cache.mac === mac ? null : { mac, refused: true } }, ko, en);
      },
      send: (ko: string, en: string) =>
        show({ claim: null, data: s.cache.mac === ROUTER_MAC ? "router" : "other" }, ko, en),
    };
  }

  const start: TrustState = {
    cache: { mac: ROUTER_MAC, permanent: false },
    other: null,
    router: true,
    claim: null,
    data: null,
  };

  const honest = story(start);
  honest.send(
    "A 의 캐시에 라우터의 MAC 이 있습니다. 데이터는 그 MAC 으로 갑니다.",
    "A's cache holds the router's MAC, so its data goes to that MAC.",
  );
  honest.show(
    { router: false, other: { kind: "router", mac: NEW_ROUTER_MAC }, data: null },
    "라우터를 새것으로 바꿨습니다. IP 는 그대로인데 MAC 이 다릅니다.",
    "The router is replaced by a new one: the same IP, but a different MAC.",
  );
  honest.claim(
    NEW_ROUTER_MAC,
    "새 라우터가 모두에게 알립니다. 이 IP 는 이제 제가 씁니다.",
    "The new router announces to everyone: this IP is mine now.",
  );
  honest.decide(
    "A 는 이미 있던 줄을 새 MAC 으로 덮어씁니다.",
    "A overwrites the line it had with the new MAC.",
  );
  honest.send(
    "그래서 데이터가 곧바로 새 라우터로 갑니다. 덮어쓰기가 도움이 됐습니다.",
    "So the data goes to the new router right away. Overwriting helped.",
  );

  const other = { kind: "pc" as const, mac: OTHER_MAC };
  const fake = story({ ...start, other });
  fake.send(
    "이번에도 시작은 같습니다. 같은 네트워크에 다른 PC 가 하나 있습니다.",
    "The start is the same, but there is another PC on this network.",
  );
  fake.claim(
    OTHER_MAC,
    "그 PC 가 거짓 답을 보냅니다. 라우터의 IP 에 자기 MAC 을 적었습니다.",
    "That PC sends a false answer: the router's IP, with its own MAC.",
  );
  fake.decide(
    "A 는 진짜인지 확인할 방법이 없어 똑같이 덮어씁니다.",
    "A has no way to check who sent it, so it overwrites the line just the same.",
  );
  fake.send(
    "이제 라우터로 가야 할 데이터가 엉뚱한 PC 로 갑니다.",
    "Now data meant for the router goes to the wrong PC.",
  );

  const fixed = story({ ...start, other });
  fixed.show(
    { cache: { mac: ROUTER_MAC, permanent: true } },
    "관리자가 라우터의 줄을 고정해 두었습니다.",
    "An administrator has made the router's line permanent.",
  );
  fixed.claim(OTHER_MAC, "같은 거짓 답이 옵니다.", "The same false answer arrives.");
  fixed.decide(
    "고정된 줄은 ARP 메시지로 바뀌지 않습니다.",
    "A permanent line is not changed by an ARP message.",
  );
  fixed.send(
    "데이터는 그대로 라우터로 갑니다. 대신 바꿀 때도 사람이 고쳐야 합니다.",
    "The data still goes to the router. The price: a person has to change the line by hand.",
  );

  return [
    { label: say("새 라우터", "New router"), frames: honest.frames },
    { label: say("거짓 답", "False answer"), frames: fake.frames },
    { label: say("고정 줄", "Permanent line"), frames: fixed.frames },
  ];
}
