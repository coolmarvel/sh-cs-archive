// TCP/IP 4계층과 OSI (NET-002, RFC 1122 1.1.3절). OSI 의 일곱 판이 오른쪽으로 날아가 네 덩어리로 합쳐지고,
// 떠난 자리에는 점선 이름만 남는다. 점선은 지도(OSI), 속이 찬 것은 실제로 쓰는 층(TCP/IP)이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale, Localized } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type GroupId = "app" | "transport" | "internet" | "link";

export interface Merge {
  id: GroupId;
  name: Localized;
  /** 합쳐지는 OSI 층 (위에서부터) */
  from: readonly number[];
  /** 그 층의 프로토콜 */
  protocols: Localized;
}

const same = (text: string): Localized => ({ ko: text, en: text });

/** 위에서부터. 장면과 본문의 표가 같은 대응이다 */
export const MERGES: readonly Merge[] = [
  {
    id: "app",
    name: { ko: "응용", en: "Application" },
    from: [7, 6, 5],
    protocols: same("HTTP, DNS"),
  },
  {
    id: "transport",
    name: { ko: "전송", en: "Transport" },
    from: [4],
    protocols: same("TCP, UDP"),
  },
  { id: "internet", name: { ko: "인터넷", en: "Internet" }, from: [3], protocols: same("IP") },
  {
    id: "link",
    name: { ko: "링크", en: "Link" },
    from: [2, 1],
    protocols: { ko: "이더넷, Wi-Fi", en: "Ethernet, Wi-Fi" },
  },
];

export interface MergeState {
  /** 이미 합쳐진 덩어리 */
  done: readonly GroupId[];
  /** 이번에 날아가 합쳐지는 덩어리 */
  now: GroupId | null;
  /** OSI 번호로 부르는 층 */
  called: readonly number[];
}

export function describe(s: MergeState): string {
  const merged = MERGES.filter((m) => s.done.includes(m.id) || m.id === s.now);
  const text = merged.map((m) => `${m.from.join("+")} = ${m.name.en}`).join(", ");
  return `${text || "seven OSI layers"}${s.called.length ? ` | called L${s.called.join(", L")}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<MergeState>[] {
  const talk: Record<GroupId, Localized> = {
    app: {
      ko: "위의 세 층은 하나로 합칩니다. 프로그램이 스스로 다 하는 일입니다.",
      en: "The top three become one. The program does all of that itself.",
    },
    transport: {
      ko: "전송 계층은 그대로 옵니다. TCP 와 UDP 의 자리입니다.",
      en: "The transport layer comes over as it is: the home of TCP and UDP.",
    },
    internet: {
      ko: "네트워크 계층은 이름이 인터넷 계층이 됩니다. IP 의 자리입니다.",
      en: "The network layer is renamed the internet layer: the home of IP.",
    },
    link: {
      ko: "아래 두 층은 링크 계층 하나가 됩니다. 이더넷과 Wi-Fi 입니다.",
      en: "The bottom two become one link layer: Ethernet and Wi-Fi.",
    },
  };
  const frames: Frame<MergeState>[] = [
    {
      state: { done: [], now: null, called: [] },
      caption:
        locale === "ko"
          ? "OSI 의 일곱 층입니다. 인터넷이 실제로 쓰는 층은 넷입니다."
          : "These are OSI's seven layers. The Internet itself uses four.",
    },
  ];
  const done: GroupId[] = [];
  for (const m of MERGES) {
    frames.push({
      state: { done: [...done], now: m.id, called: [] },
      caption: talk[m.id][locale],
    });
    done.push(m.id);
  }
  frames.push({
    state: { done: [...done], now: null, called: [7, 4] },
    caption:
      locale === "ko"
        ? "OSI 는 지도로 남습니다. L7, L4 처럼 번호로 부를 때 씁니다."
        : "OSI stays on as a map. People still use its numbers: L7, L4.",
  });
  return [{ label: locale === "ko" ? "일곱이 넷으로" : "Seven into four", frames }];
}
