// 답은 서버가 곧장 (NET-022): 장비는 MAC 만 새로 적고 IP 는 그대로 둔다. 서버도 같은 주소를 가지므로 답에 고칠 것이 없다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const VIP = "203.0.113.10";
export const CLIENT = "198.51.100.7";
export type Host = "lb" | "s1" | "s2" | "s3";
export const HOSTS: readonly Host[] = ["lb", "s1", "s2", "s3"];
/** MAC 주소의 끝 두 자리. 앞은 모두 02:00:00:00:00 */
export const MAC: Record<Host | "r", string> = { r: "01", lb: "10", s1: "21", s2: "22", s3: "23" };
export const macOf = (id: Host | "r") => `02:00:00:00:00:${MAC[id]}`;

export interface HopState {
  view: "hop";
  /** 조각이 지금 닿은 곳 */
  at: "r" | "lb" | "s1" | "home";
  kind: "ask" | "answer";
  frame: { mac: string; from: string; to: string } | null;
  /** 이번 단계에 장비가 MAC 을 바꿨나 */
  changed: boolean;
}

export interface ArpState {
  view: "arp";
  /** 라우터가 적어 둔 MAC 의 주인 */
  known: Host | null;
  asking: boolean;
  /** 대답한 순서 */
  answers: readonly Host[];
  /** 서버들이 이 주소의 물음에 입을 다무나 */
  quiet: boolean;
  /** 서버마다 맡은 연결 */
  took: Partial<Record<Host, number>>;
}

export interface LoadState {
  view: "load";
  /** 답이 지나는 길 */
  mode: "rewrite" | "direct" | null;
  /** 장비가 내보낸 바이트. 재지 않았으면 0 */
  sent: { rewrite: number; direct: number };
  done: boolean;
}

export type DirectState = HopState | ArpState | LoadState;

/** 5MB 를 받을 때 장비가 내보낸 바이트 (실험에서 세 번씩 잰 가운데 값). 고쳐 넘길 때는 손님 쪽 5,482,162 와 서버 쪽 133,236 의 합 */
export const SENT = { rewrite: 5_615_398, direct: 133_158 } as const;

/** 연결 n 개가 누구에게 가나. 라우터가 적은 MAC 이 장비면 셋에 나뉘고, 서버면 그 서버가 다 맡는다 */
export function deal(known: Host, n: number): Partial<Record<Host, number>> {
  const took: Partial<Record<Host, number>> = { s1: 0, s2: 0, s3: 0 };
  const servers = HOSTS.slice(1);
  for (let i = 0; i < n; i++) {
    const to = known === "lb" ? servers[i % servers.length] : known;
    took[to] = (took[to] ?? 0) + 1;
  }
  return took;
}

export function describe(s: DirectState): string {
  if (s.view === "hop")
    return [
      `${s.kind} at ${s.at}`,
      s.frame
        ? `mac ${s.at === "home" ? "of the customer" : s.frame.mac} | ${s.frame.from} -> ${s.frame.to}`
        : "",
      s.changed ? "mac changed" : "",
    ]
      .filter(Boolean)
      .join(" | ");
  if (s.view === "arp")
    return [
      `router knows ${s.known ? macOf(s.known) : "nobody"}`,
      s.asking ? "asks everybody" : "",
      s.answers.length ? `answers ${s.answers.join(",")}` : "",
      s.quiet ? "servers keep quiet" : "",
      Object.entries(s.took)
        .map(([k, n]) => `${k} ${n}`)
        .join(" "),
    ]
      .filter(Boolean)
      .join(" | ");
  return `answers ${s.mode ?? "not yet"} | sent ${s.sent.rewrite} and ${s.sent.direct}${s.done ? " | done" : ""}`;
}

export function scenarios(locale: Locale): Scenario<DirectState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const hop: Frame<DirectState>[] = [];
  let h: HopState = { view: "hop", at: "r", kind: "ask", frame: null, changed: false };
  const pass = (change: Partial<HopState>, ko: string, en: string) => {
    h = { ...h, changed: false, ...change };
    hop.push({ state: h, caption: say(ko, en) });
  };
  pass(
    {},
    "장비와 s1 이 같은 주소 203.0.113.10 을 갖고 있습니다. MAC 은 저마다 다릅니다.",
    "The balancer and s1 both have the address 203.0.113.10. Their MACs differ.",
  );
  pass(
    { at: "lb", frame: { mac: macOf("lb"), from: CLIENT, to: VIP } },
    "라우터가 손님의 조각을 장비에게 넘깁니다. 받는 MAC 이 장비의 것(10)입니다.",
    "The router hands the customer's segment to the balancer. The target MAC is its own (10).",
  );
  pass(
    { at: "s1", frame: { mac: macOf("s1"), from: CLIENT, to: VIP }, changed: true },
    "장비는 s1 을 고르고 받는 MAC 을 21 로 바꿉니다. IP 주소는 건드리지 않습니다.",
    "The balancer picks s1 and changes the target MAC to 21. The IP addresses are untouched.",
  );
  pass(
    { at: "r", kind: "answer", frame: { mac: macOf("r"), from: VIP, to: CLIENT } },
    "s1 도 가진 주소라 받아서 답합니다. 답은 장비를 거치지 않고 라우터로 갑니다.",
    "s1 has that address too, so it accepts and answers. The answer goes straight to the router.",
  );
  pass(
    { at: "home" },
    "보낸 쪽이 처음부터 203.0.113.10 입니다. 되돌릴 것이 없어 손님이 그대로 받습니다.",
    "The source is 203.0.113.10 from the start. With nothing to put back, the customer takes it.",
  );

  const arp: Frame<DirectState>[] = [];
  let a: ArpState = {
    view: "arp",
    known: null,
    asking: false,
    answers: [],
    quiet: false,
    took: {},
  };
  const ask = (change: Partial<ArpState>, ko: string, en: string) => {
    a = { ...a, asking: false, answers: [], ...change };
    arp.push({ state: a, caption: say(ko, en) });
  };
  ask(
    { asking: true },
    "라우터가 203.0.113.10 의 MAC 을 모릅니다. 망의 모두에게 묻습니다(ARP).",
    "The router does not know the MAC of 203.0.113.10. It asks everyone on the network (ARP).",
  );
  ask(
    { answers: ["s3", "s2", "s1", "lb"] },
    "넷이 모두 그 주소를 가졌으니 넷이 모두 제 MAC 을 대답합니다.",
    "All four of them have that address, so all four answer with their own MAC.",
  );
  ask(
    { known: "s3" },
    "라우터는 맨 먼저 온 s3 의 답을 적습니다. 장비의 MAC 이 아닙니다.",
    "The router writes down the first answer to arrive, from s3. It is not the balancer's MAC.",
  );
  ask(
    { took: deal("s3", 8) },
    "연결 여덟이 모두 s3 로 갑니다. 장비를 지나지 않으니 나눠 줄 수가 없습니다.",
    "All eight connections go to s3. They never pass the balancer, so nothing is shared out.",
  );
  ask(
    { quiet: true, answers: ["lb"], known: null, took: {} },
    "서버 셋은 이 주소를 묻는 말에 대답하지 않게 합니다. 장비만 대답합니다.",
    "The servers are told not to answer questions about this address. Only the balancer does.",
  );
  ask(
    { known: "lb", took: deal("lb", 3) },
    "라우터가 장비의 MAC 을 적었습니다. 새 연결 셋이 장비를 거쳐 하나씩 나뉩니다.",
    "Now the router has the balancer's MAC. Three new connections pass it, one for each server.",
  );

  const load: Frame<DirectState>[] = [];
  let l: LoadState = {
    view: "load",
    mode: null,
    sent: { rewrite: 0, direct: 0 },
    done: false,
  };
  const measure = (change: Partial<LoadState>, ko: string, en: string) => {
    l = { ...l, ...change };
    load.push({ state: l, caption: say(ko, en) });
  };
  measure(
    {},
    "손님이 5MB 를 내려받습니다. 묻는 쪽은 다 합쳐 133KB, 답은 5.5MB 입니다.",
    "The customer downloads 5 MB. The asking side adds up to 133 KB, the answer to 5.5 MB.",
  );
  measure(
    { mode: "rewrite", sent: { ...l.sent, rewrite: SENT.rewrite } },
    "주소를 고쳐 넘기는 장비는 답도 되돌려야 합니다. 답이 모두 장비를 지납니다.",
    "A balancer that rewrites addresses must also restore the answer. All of it passes through.",
  );
  measure(
    { mode: "direct", sent: { ...SENT } },
    "답이 곧장 가면 장비는 묻는 쪽만 넘깁니다. 내보낸 것이 133,158바이트입니다.",
    "When answers go straight, it forwards only the asking side: 133,158 bytes in all.",
  );
  measure(
    { done: true },
    "대신 장비와 서버가 한 망에 있어야 합니다. MAC 으로 넘기는 것은 한 망 안의 일입니다.",
    "The price: balancer and servers must share one network. A MAC only works within one.",
  );

  return [
    { label: say("MAC 만 바꾼다", "Only the MAC"), frames: hop },
    { label: say("모두가 대답하면", "Everyone answers"), frames: arp },
    { label: say("장비를 지나는 양", "What passes"), frames: load },
  ];
}
