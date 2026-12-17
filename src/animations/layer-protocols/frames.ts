// 계층별 프로토콜 이름 (NET-002). https 주소 하나를 여는 동안 프로토콜이 하나씩 떨어져 쌓인다.
// 블록은 자기가 맡는 계층의 높이를 그대로 차지한다: TLS 는 5, 6계층에, DNS 는 5 ~ 7계층에 걸친다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale, Localized } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Proto = "eth" | "ip" | "udp" | "dns" | "tcp" | "tls" | "http" | "mime";

export interface ProtoInfo {
  label: Localized;
  sub: Localized;
  /** 차지하는 계층 (아래, 위) */
  from: number;
  to: number;
  /** 어느 탑인가: 둘이 함께 쓰는 바탕, 이름을 묻는 탑, 문서를 받는 탑 */
  tower: "base" | "name" | "page";
}

const same = (text: string): Localized => ({ ko: text, en: text });

export const PROTOS: Record<Exclude<Proto, "mime">, ProtoInfo> = {
  eth: {
    label: { ko: "이더넷", en: "Ethernet" },
    sub: { ko: "바로 옆 장비까지", en: "to the next device" },
    from: 2,
    to: 2,
    tower: "base",
  },
  ip: {
    label: same("IP"),
    sub: { ko: "여러 네트워크를 건너", en: "across networks" },
    from: 3,
    to: 3,
    tower: "base",
  },
  udp: {
    label: same("UDP"),
    sub: { ko: "메시지 하나씩", en: "one message" },
    from: 4,
    to: 4,
    tower: "name",
  },
  dns: {
    label: same("DNS"),
    sub: { ko: "이름을 주소로", en: "name to address" },
    from: 5,
    to: 7,
    tower: "name",
  },
  tcp: {
    label: same("TCP"),
    sub: { ko: "빠짐없이 순서대로", en: "complete, in order" },
    from: 4,
    to: 4,
    tower: "page",
  },
  tls: {
    label: same("TLS"),
    sub: { ko: "암호화", en: "encryption" },
    from: 5,
    to: 6,
    tower: "page",
  },
  http: {
    label: same("HTTP"),
    sub: { ko: "문서 요청", en: "request" },
    from: 7,
    to: 7,
    tower: "page",
  },
};

export interface TowerState {
  /** 아래부터 쌓인 차례 */
  stack: readonly Proto[];
  /** 이번에 놓인 것 */
  now: readonly Proto[];
}

export function describe(s: TowerState): string {
  return `stack ${s.stack.join(" ")} | now ${s.now.join(" ") || "none"}`;
}

export function scenarios(locale: Locale): Scenario<TowerState>[] {
  const steps: [Proto[], Localized][] = [
    [
      [],
      {
        ko: "PC 가 네트워크에 연결되어 있습니다. 이더넷과 IP 가 바탕입니다.",
        en: "The PC is on the network. Ethernet and IP are the ground floor.",
      },
    ],
    [
      ["udp", "dns"],
      {
        ko: "주소창의 이름부터 풉니다. DNS 가 UDP 를 타고 IP 주소를 묻습니다.",
        en: "First the name in the address bar. DNS asks for its IP address over UDP.",
      },
    ],
    [
      ["tcp"],
      {
        ko: "주소를 알았으니 웹 서버와 TCP 로 연결을 맺습니다.",
        en: "With the address known, TCP sets up a connection to the web server.",
      },
    ],
    [
      ["tls"],
      {
        ko: "https 이므로 TLS 를 얹습니다. 5계층과 6계층에 걸칩니다.",
        en: "It is https, so TLS goes on top. It spans layers 5 and 6.",
      },
    ],
    [
      ["http"],
      {
        ko: "맨 위에서 HTTP 가 문서를 달라고 요청합니다.",
        en: "At the very top, HTTP asks for the document.",
      },
    ],
    [
      ["mime"],
      {
        ko: "응답에는 MIME 이름표가 붙습니다. text/html, 곧 웹 문서입니다.",
        en: "The response carries a MIME label: text/html, a web document.",
      },
    ],
    [
      [],
      {
        ko: "이름을 묻는 탑과 문서를 받는 탑이 같은 IP 와 이더넷 위에 서 있습니다.",
        en: "One tower asks for the name, one gets the document. Both stand on the same IP and Ethernet.",
      },
    ],
  ];
  let stack: Proto[] = ["eth", "ip"];
  const frames: Frame<TowerState>[] = steps.map(([now, caption]) => {
    stack = [...stack, ...now];
    return { state: { stack, now }, caption: caption[locale] };
  });
  return [{ label: locale === "ko" ? "https 열기" : "Open https", frames }];
}
