// OSI 7계층 캡슐화: 보내는 쪽에서 7계층부터 1계층까지 내려가며 헤더(와 트레일러)가 붙고,
// 매체를 지나 받는 쪽에서 1계층부터 7계층까지 올라가며 떨어지는 과정을 Frame 으로 남긴다.
// 규칙: docs/domain-contract.md NET-002. 층 N 의 PDU 가 아래층 N-1 로 내려가면 그 층의 SDU 가 되고,
// N-1 은 거기에 자기 헤더(2계층은 트레일러도)를 붙여 N-1 PDU 를 만든다. 받는 쪽은 거꾸로 하나씩 뗀다.
import type { Locale, Localized } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Side = "sender" | "wire" | "receiver";
export type PartKind = "data" | "header" | "trailer";

export interface Part {
  id: string;
  /** 무대에 쓰는 짧은 이름 (TCP, IP, ETH, FCS, AH ...) */
  label: string;
  kind: PartKind;
  /** 이 조각을 붙이는 계층 */
  layer: number;
}

export interface OsiState {
  side: Side;
  /** 지금 처리 중인 계층. 매체 위에서는 null */
  layer: number | null;
  /** 바깥쪽부터 차례대로: [ETH, IP, TCP, 데이터, FCS] */
  parts: readonly Part[];
  /** 지금 PDU 를 비트로 보고 있는가 (1계층과 매체) */
  bits: boolean;
  /** 이번 단계에 붙거나 떨어진 조각 id */
  changed: readonly string[];
  /** 이 계층 PDU 가 무엇으로 이루어졌는지 한 줄 (예: "= IP 헤더 + 세그먼트") */
  formula: string;
  /** 데이터를 글자로 보나(7계층), 바이트로 보나(6계층 아래) */
  view: "text" | "bytes";
  /** 이 단계에서 계층이 실제로 보는 값 한 줄 (헤더 필드, UTF-8 바이트, 비트) */
  detail: string;
}

export const LAYER_NAMES: Record<number, Localized> = {
  7: { ko: "응용", en: "Application" },
  6: { ko: "표현", en: "Presentation" },
  5: { ko: "세션", en: "Session" },
  4: { ko: "전송", en: "Transport" },
  3: { ko: "네트워크", en: "Network" },
  2: { ko: "데이터 링크", en: "Data link" },
  1: { ko: "물리", en: "Physical" },
};

/** 계층 이름 아래에 적는 대표 예 (레슨의 일곱 계층 표와 같다) */
export const LAYER_EXAMPLES: Record<number, Localized> = {
  7: { ko: "HTTP, DNS, SMTP", en: "HTTP, DNS, SMTP" },
  6: { ko: "MIME, XDR, TLS", en: "MIME, XDR, TLS" },
  5: { ko: "NetBIOS, SOCKS", en: "NetBIOS, SOCKS" },
  4: { ko: "TCP, UDP", en: "TCP, UDP" },
  3: { ko: "IPv4, IPv6", en: "IPv4, IPv6" },
  2: { ko: "이더넷, Wi-Fi", en: "Ethernet, Wi-Fi" },
  1: { ko: "케이블, 광섬유, 전파", en: "cable, fiber, radio" },
};

/** TCP/IP 4계층(RFC 1122)과 OSI 계층의 대응. 위에서부터 */
export const TCPIP_LAYERS: readonly { id: string; name: Localized; from: number; to: number }[] = [
  { id: "app", name: { ko: "응용", en: "Application" }, from: 7, to: 5 },
  { id: "transport", name: { ko: "전송", en: "Transport" }, from: 4, to: 4 },
  { id: "internet", name: { ko: "인터넷", en: "Internet" }, from: 3, to: 3 },
  { id: "link", name: { ko: "링크", en: "Link" }, from: 2, to: 1 },
];

/** 글자를 UTF-8 바이트(16진수 두 자리)로. 영문자와 공백은 ASCII 와 같은 값이다 */
export function utf8Hex(text: string): string[] {
  return Array.from(new TextEncoder().encode(text)).map((b) =>
    b.toString(16).toUpperCase().padStart(2, "0"),
  );
}

/** 바이트를 두 줄로 나눠 보인다 (상자 폭을 줄이려고) */
export function byteLines(text: string): string[] {
  const hex = utf8Hex(text);
  const half = Math.ceil(hex.length / 2);
  return [hex.slice(0, half).join(" "), hex.slice(half).join(" ")].filter((l) => l.length > 0);
}

/** 계층별 PDU 이름 (사람들이 흔히 부르는 이름) */
export const PDU_NAMES: Record<number, Localized> = {
  7: { ko: "데이터", en: "data" },
  6: { ko: "데이터", en: "data" },
  5: { ko: "데이터", en: "data" },
  4: { ko: "세그먼트", en: "segment" },
  3: { ko: "패킷", en: "packet" },
  2: { ko: "프레임", en: "frame" },
  1: { ko: "비트", en: "bits" },
};

interface LayerStep {
  layer: number;
  header?: string;
  trailer?: string;
  down: Localized;
  up: Localized;
  /** 이 계층이 보는 값 한 줄: 보내는 쪽(down), 받는 쪽(up) */
  detail: { down: Localized; up: Localized };
}

export interface OsiScenario {
  id: "tcpip" | "osi";
  data: string;
  steps: readonly LayerStep[];
  bitsSample: string;
}

/** 실제 인터넷(TCP/IP): 응용 프로그램이 5~7계층 일을 함께 맡고, 4~2계층만 헤더를 붙인다 */
const TCPIP: OsiScenario = {
  id: "tcpip",
  data: "Hello World",
  // 1계층에서는 프레임 전체가 비트가 된다. 그림에는 그중 데이터 'Hel' 부분(ASCII H=0x48, e=0x65, l=0x6C)을 보인다
  bitsSample: "... 01001000 01100101 01101100 ...",
  steps: [
    {
      layer: 7,
      down: {
        ko: "보내는 쪽 7계층(응용): 채팅 프로그램이 보낼 데이터 'Hello World' 를 만든다. 이 계층의 PDU 는 그냥 데이터",
        en: "Sender layer 7 (application): a chat program creates the data to send, 'Hello World'. At this layer the PDU is just data",
      },
      up: {
        ko: "받는 쪽 7계층(응용): 서버 프로그램이 'Hello World' 를 받는다. 보낸 쪽 7계층이 만든 데이터 그대로다",
        en: "Receiver layer 7 (application): the server program receives 'Hello World', exactly the data the sender's layer 7 created",
      },
      detail: {
        down: {
          ko: '프로그램 안의 문자열 "Hello World" (11글자)',
          en: 'a string in the program: "Hello World" (11 chars)',
        },
        up: {
          ko: '문자열 "Hello World" 로 프로그램에 전달',
          en: 'handed to the program as the string "Hello World"',
        },
      },
    },
    {
      layer: 6,
      down: {
        ko: "6계층(표현): 글자 11개를 UTF-8 바이트 11개로 바꾼다(H 는 48, e 는 65). 이제부터 상자 안은 글자가 아니라 바이트다. TCP/IP 에서는 이 일을 프로그램이 직접 해서 헤더를 붙이지 않는다",
        en: "Layer 6 (presentation): the 11 characters become 11 UTF-8 bytes (H is 48, e is 65). From here on the box holds bytes, not text. In TCP/IP the program does this itself, so no header is added",
      },
      up: {
        ko: "6계층(표현): 바이트 11개를 다시 글자로 되돌린다(48 은 H). 이 일도 서버 프로그램이 하고, 떼어 낼 헤더는 없다",
        en: "Layer 6 (presentation): the 11 bytes are turned back into characters (48 is H). The server program does this too; there is no header to remove",
      },
      detail: {
        down: { ko: "글자 11개를 UTF-8 바이트 11개로", en: "11 characters become 11 UTF-8 bytes" },
        up: { ko: "UTF-8 바이트 11개를 다시 글자로", en: "11 UTF-8 bytes become characters again" },
      },
    },
    {
      layer: 5,
      down: {
        ko: "5계층(세션): 연결을 열고 닫는 일은 프로그램과 TCP 가 맡아 이 계층도 헤더를 붙이지 않는다",
        en: "Layer 5 (session): opening and closing the connection is handled by the program and TCP, so this layer adds no header either",
      },
      up: {
        ko: "5계층(세션): 역시 떼어 낼 헤더가 없다",
        en: "Layer 5 (session): nothing to remove here either",
      },
      detail: {
        down: {
          ko: "TCP/IP 에서는 프로그램과 TCP 가 맡는다",
          en: "in TCP/IP the program and TCP handle this",
        },
        up: { ko: "떼어 낼 헤더 없음", en: "no header to remove" },
      },
    },
    {
      layer: 4,
      header: "TCP",
      down: {
        ko: "4계층(전송): TCP 헤더(출발 포트 50000, 도착 포트 5000)를 붙여 세그먼트가 된다. 포트는 컴퓨터 안의 어느 프로그램인지 가리킨다",
        en: "Layer 4 (transport): a TCP header (source port 50000, destination port 5000) is added, making a segment. A port says which program inside the computer",
      },
      up: {
        ko: "4계층(전송): 도착 포트 5000 을 보고 그 포트에서 기다리는 서버 프로그램에 넘길 것을 알고 TCP 헤더를 뗀다",
        en: "Layer 4 (transport): destination port 5000 says which waiting server program gets it, and the TCP header is removed",
      },
      detail: {
        down: {
          ko: "TCP 헤더: 출발 포트 50000, 도착 포트 5000",
          en: "TCP header: source port 50000, destination port 5000",
        },
        up: {
          ko: "도착 포트 5000: 기다리는 서버 프로그램에게",
          en: "destination port 5000: to the waiting server",
        },
      },
    },
    {
      layer: 3,
      header: "IP",
      down: {
        ko: "3계층(네트워크): IP 헤더(출발 192.0.2.10, 도착 198.51.100.20)를 붙여 패킷이 된다",
        en: "Layer 3 (network): an IP header (source 192.0.2.10, destination 198.51.100.20) is added, making a packet",
      },
      up: {
        ko: "3계층(네트워크): 도착 IP 가 자기 주소인지 확인하고, 프로토콜 번호 6(TCP)을 보고 4계층으로 올리며 IP 헤더를 뗀다",
        en: "Layer 3 (network): it checks the destination IP is its own, sees protocol number 6 (TCP), and removes the IP header",
      },
      detail: {
        down: {
          ko: "IP 헤더: 출발 192.0.2.10, 도착 198.51.100.20, 프로토콜 6",
          en: "IP header: from 192.0.2.10 to 198.51.100.20, protocol 6",
        },
        up: {
          ko: "도착 198.51.100.20 이 내 주소, 프로토콜 6 = TCP",
          en: "to 198.51.100.20 = me, protocol 6 = TCP",
        },
      },
    },
    {
      layer: 2,
      header: "ETH",
      trailer: "FCS",
      down: {
        ko: "2계층(데이터 링크): 앞에 이더넷 헤더(MAC 주소, 종류 0x0800 = IPv4), 뒤에 오류 검사용 FCS 를 붙여 프레임이 된다",
        en: "Layer 2 (data link): an Ethernet header (MAC addresses, type 0x0800 = IPv4) goes in front and an FCS for error checking at the end, making a frame",
      },
      up: {
        ko: "2계층(데이터 링크): FCS 로 오류를 검사하고 도착 MAC 이 자기 것인지 본 뒤, 종류 0x0800 을 보고 IPv4 로 올리며 헤더와 FCS 를 뗀다",
        en: "Layer 2 (data link): it checks the FCS and the destination MAC, sees type 0x0800 (IPv4), and removes the header and FCS",
      },
      detail: {
        down: {
          ko: "ETH 헤더: 도착 MAC 00:00:5E:00:53:02, 종류 0x0800",
          en: "ETH header: to MAC 00:00:5E:00:53:02, type 0x0800",
        },
        up: {
          ko: "FCS 검사 통과, 도착 MAC 이 내 것, 0x0800 = IPv4",
          en: "FCS OK, destination MAC is mine, 0x0800 = IPv4",
        },
      },
    },
    {
      layer: 1,
      down: {
        ko: "1계층(물리): 프레임의 바이트를 비트로 보고(바이트 48 은 01001000) 전기, 빛, 전파 신호로 바꿔 내보낸다. 새 헤더는 붙지 않는다",
        en: "Layer 1 (physical): the frame's bytes are treated as bits (byte 48 is 01001000) and turned into electrical, optical or radio signals. No new header",
      },
      up: {
        ko: "받는 쪽 1계층(물리): 신호를 비트로 읽어 프레임을 되살린다",
        en: "Receiver layer 1 (physical): the signal is read back as bits, rebuilding the frame",
      },
      detail: {
        down: {
          ko: "바이트 48 = 비트 01001000 (1바이트 = 8비트)",
          en: "byte 48 = bits 01001000 (1 byte = 8 bits)",
        },
        up: {
          ko: "신호를 비트로, 비트를 다시 바이트로",
          en: "signals back to bits, bits back to bytes",
        },
      },
    },
  ],
};

/** OSI 모델 그대로: 7계층부터 2계층까지 계층마다 자기 헤더를 붙인다 (교과서 그림) */
const OSI: OsiScenario = {
  id: "osi",
  data: "Hello World",
  bitsSample: "... 01001000 01100101 01101100 ...",
  steps: [7, 6, 5, 4, 3, 2, 1].map((layer) => {
    const header =
      layer >= 2 ? (["", "", "DH", "NH", "TH", "SH", "PH", "AH"][layer] as string) : undefined;
    const trailer = layer === 2 ? "DT" : undefined;
    const name = LAYER_NAMES[layer];
    if (layer === 1) {
      return {
        layer,
        detail: {
          down: {
            ko: "바이트 48 = 비트 01001000 (1바이트 = 8비트)",
            en: "byte 48 = bits 01001000 (1 byte = 8 bits)",
          },
          up: {
            ko: "신호를 비트로, 비트를 다시 바이트로",
            en: "signals back to bits, bits back to bytes",
          },
        },
        down: {
          ko: "1계층(물리): 2계층 프레임 전체를 비트로 보내기만 한다. 물리 계층은 헤더를 붙이지 않는다",
          en: "Layer 1 (physical): it just sends the whole layer 2 frame as bits. The physical layer adds no header",
        },
        up: {
          ko: "받는 쪽 1계층(물리): 비트를 받아 2계층에 넘긴다",
          en: "Receiver layer 1 (physical): bits are received and handed to layer 2",
        },
      };
    }
    const added = trailer ? `${header} + ${trailer}` : header;
    const both = trailer ? `${header}, ${trailer}` : header;
    const detail = {
      down:
        layer === 6
          ? {
              ko: "PH 를 붙이고, 글자는 UTF-8 바이트로",
              en: "PH is added; text becomes UTF-8 bytes",
            }
          : trailer
            ? {
                ko: `${both}: 받는 쪽 ${layer}계층만 읽는 헤더와 트레일러`,
                en: `${both}: read only by the receiver's layer ${layer}`,
              }
            : {
                ko: `${header}: 받는 쪽 ${layer}계층만 읽는 헤더`,
                en: `${header}: read only by the receiver's layer ${layer}`,
              },
      up:
        layer === 6
          ? { ko: "PH 를 떼고, 바이트는 다시 글자로", en: "PH is removed; bytes become text again" }
          : {
              ko: `${both}: 보낸 쪽 ${layer}계층이 붙인 것을 읽고 뗀다`,
              en: `${both}: read what the sender's layer ${layer} added, then remove`,
            },
    };
    return {
      layer,
      header,
      trailer,
      detail,
      down: {
        ko: `${layer}계층(${name.ko}): 위에서 받은 것(SDU) 앞에 ${added} 를 붙여 ${layer}계층 PDU 를 만든다`,
        en: `Layer ${layer} (${name.en}): ${added} is added to what came from above (the SDU), making the layer ${layer} PDU`,
      },
      up: {
        ko: `${layer}계층(${name.ko}): 보낸 쪽 ${layer}계층이 붙인 ${added} 를 읽고 떼어 위로 올린다`,
        en: `Layer ${layer} (${name.en}): it reads and removes the ${added} added by the sender's layer ${layer}, then passes the rest up`,
      },
    };
  }),
};

export const OSI_SCENARIOS: readonly OsiScenario[] = [TCPIP, OSI];

const WIRE: Localized = {
  ko: "매체: 신호가 케이블이나 전파를 지나 받는 쪽에 도착한다. 이제부터 거꾸로 1계층부터 올라간다",
  en: "Medium: the signal crosses the cable or radio link to the receiver. From here it goes back up from layer 1",
};

const WIRE_DETAIL: Localized = {
  ko: "같은 비트가 전기, 빛, 전파 신호로 전달된다",
  en: "the bits travel as electrical, optical or radio signals",
};

const WIRE_FORMULA: Localized = {
  ko: "프레임 전체가 0 과 1 신호로 매체를 지난다",
  en: "the frame travels as 0 and 1 signals",
};

/** n계층 PDU 의 구성: [헤더 +] 위에서 받은 것(SDU) [+ 트레일러] */
function formulaOf(step: LayerStep, sdu: readonly Part[], locale: Locale): string {
  const ko = locale === "ko";
  if (step.layer === 1) {
    return ko
      ? "= 2계층 PDU(프레임) 전체를 0 과 1 로"
      : "= the whole layer 2 PDU (frame) as 0s and 1s";
  }
  const onlyData = sdu.every((p) => p.kind === "data");
  const bytes = utf8Hex(sdu.find((p) => p.kind === "data")!.label).length;
  const upper = step.layer + 1;
  if (!step.header) {
    if (step.layer === 7) {
      return ko
        ? "= 문자열 그 자체 (프로그램 안의 값)"
        : "= the string itself (a value inside the program)";
    }
    if (step.layer === 6) {
      return ko
        ? `= 문자열을 UTF-8 로 바꾼 ${bytes}바이트 (헤더 없음)`
        : `= the string as ${bytes} UTF-8 bytes (no header)`;
    }
    return ko
      ? "= 위에서 받은 바이트 그대로 (헤더 없음)"
      : "= the bytes from above, unchanged (no header)";
  }
  const inner =
    step.layer === 7
      ? ko
        ? "문자열"
        : "the string"
      : onlyData
        ? ko
          ? `데이터 ${bytes}바이트`
          : `${bytes} data bytes`
        : upper >= 5
          ? ko
            ? `${upper}계층 PDU`
            : `layer ${upper} PDU`
          : PDU_NAMES[upper][locale];
  const head = ko ? `${step.header} 헤더` : `${step.header} header`;
  const tail = step.trailer
    ? ko
      ? ` + ${step.trailer} 트레일러`
      : ` + ${step.trailer} trailer`
    : "";
  return `= ${head} + ${inner}${tail}`;
}

export function osiFrames(scenario: OsiScenario, locale: Locale = "ko"): Frame<OsiState>[] {
  const data: Part = { id: "data", label: scenario.data, kind: "data", layer: 7 };
  let parts: Part[] = [data];
  const frames: Frame<OsiState>[] = [];
  const formulas = new Map<number, string>();

  // 보내는 쪽: 7 -> 1, 위층 PDU 를 감싼다
  for (const step of scenario.steps) {
    formulas.set(step.layer, formulaOf(step, parts, locale));
    const changed: string[] = [];
    if (step.layer === 7) changed.push("data");
    if (step.header) {
      parts = [
        { id: `h${step.layer}`, label: step.header, kind: "header", layer: step.layer },
        ...parts,
      ];
      changed.push(`h${step.layer}`);
    }
    if (step.trailer) {
      parts = [
        ...parts,
        { id: `t${step.layer}`, label: step.trailer, kind: "trailer", layer: step.layer },
      ];
      changed.push(`t${step.layer}`);
    }
    frames.push({
      state: {
        side: "sender",
        layer: step.layer,
        parts,
        bits: step.layer === 1,
        changed,
        formula: formulas.get(step.layer)!,
        view: step.layer === 7 ? "text" : "bytes",
        detail: step.detail.down[locale],
      },
      caption: step.down[locale],
    });
  }

  frames.push({
    state: {
      side: "wire",
      layer: null,
      parts,
      bits: true,
      changed: [],
      formula: WIRE_FORMULA[locale],
      view: "bytes",
      detail: WIRE_DETAIL[locale],
    },
    caption: WIRE[locale],
  });

  // 받는 쪽: 1 -> 7, 바깥 조각부터 뗀다
  for (const step of [...scenario.steps].reverse()) {
    const removed = parts
      .filter((p) => p.kind !== "data" && p.layer === step.layer)
      .map((p) => p.id);
    frames.push({
      state: {
        side: "receiver",
        layer: step.layer,
        parts,
        bits: step.layer === 1,
        changed: removed,
        formula: formulas.get(step.layer)!,
        view: step.layer === 7 ? "text" : "bytes",
        detail: step.detail.up[locale],
      },
      caption: step.up[locale],
    });
    parts = parts.filter((p) => !removed.includes(p.id));
  }
  return frames;
}
