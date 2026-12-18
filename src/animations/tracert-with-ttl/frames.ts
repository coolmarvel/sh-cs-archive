// TTL 로 길 찾기 (NET-004): TTL 을 1, 2, 3 으로 늘려 보내면 첫째, 둘째, 셋째 라우터에서 차례로 버려지고,
// 버린 라우터가 보낸 알림의 출발 주소가 tracert 의 한 줄이 된다. probe() 가 실제로 TTL 을 줄이며 걸어간다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 길 위의 장비. 주소는 문서용 예시(RFC 5737) */
export const PATH = [
  { name: "R1", addr: "198.51.100.1" },
  { name: "R2", addr: "198.51.100.2" },
  { name: "R3", addr: "198.51.100.3" },
  { name: "B", addr: "203.0.113.20" },
] as const;

export interface Row {
  /** 보낼 때의 TTL. 그대로 tracert 의 첫 칸이 된다 */
  ttl: number;
  /** 탐침이 멈춘 곳 (1 이면 첫째 라우터) */
  hop: number;
  left: number;
  /** 돌아온 주소. 아직이면 null, 답이 없으면 "*" */
  answer: string | null;
}

export interface TraceState {
  rows: readonly Row[];
  /** 이번 단계에 움직인 것 */
  now: "idle" | "send" | "answer";
  /** Time Exceeded 를 보내지 않는 라우터의 자리 (없으면 0) */
  silent: number;
}

/** 탐침 하나: 라우터마다 TTL 을 1 줄이고, 0 이 되거나 목적지에 닿으면 멈춘다 */
export function probe(ttl: number): { hop: number; left: number } {
  let left = ttl;
  for (let hop = 1; hop < PATH.length; hop++) {
    left -= 1;
    if (left === 0) return { hop, left };
  }
  return { hop: PATH.length, left };
}

export function describe(s: TraceState): string {
  if (s.rows.length === 0) return "nothing sent yet";
  return s.rows
    .map((r) => `${r.ttl} ${r.answer ?? `stopped at ${PATH[r.hop - 1].name}`}`)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<TraceState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const trace = (silent: number, done: number) => {
    const frames: Frame<TraceState>[] = [];
    let rows: Row[] = [];
    const answerOf = (hop: number) => (hop === silent ? "*" : PATH[hop - 1].addr);
    for (let ttl = 1; ttl <= done; ttl++) {
      const { hop, left } = probe(ttl);
      rows = [...rows, { ttl, hop, left, answer: answerOf(hop) }];
    }
    const push = (now: TraceState["now"], ko: string, en: string) =>
      frames.push({ state: { rows, now, silent }, caption: say(ko, en) });
    const send = (ko: string, en: string) => {
      const ttl = rows.length + 1;
      rows = [...rows, { ttl, ...probe(ttl), answer: null }];
      push("send", ko, en);
    };
    const answer = (ko: string, en: string) => {
      rows = rows.map((r) => (r.answer === null ? { ...r, answer: answerOf(r.hop) } : r));
      push("answer", ko, en);
    };
    return { frames, push, send, answer };
  };

  const all = trace(0, 0);
  all.push(
    "idle",
    "물음표는 아직 모르는 라우터입니다. A 가 TTL 로 하나씩 알아냅니다.",
    "The question marks are routers we do not know yet. A will find them with the TTL.",
  );
  all.send(
    "일부러 TTL 1 로 보냅니다. 첫 라우터에서 0 이 되어 버려집니다.",
    "Send one with TTL 1 on purpose. It reaches 0 at the first router and is dropped.",
  );
  all.answer(
    "버린 라우터가 시간 초과를 알려 옵니다. 그 출발 주소가 첫 줄입니다.",
    "That router reports Time Exceeded. Its source address is our first line.",
  );
  all.send(
    "둘째 줄은 TTL 2 로 보냅니다. 한 칸 더 가서 0 이 됩니다.",
    "Line 2 is sent with TTL 2. It goes one router further and reaches 0 there.",
  );
  all.answer(
    "둘째 라우터의 주소를 얻었습니다. 주소는 모두 문서용 예시입니다.",
    "Now we have the second router. All addresses here are documentation examples.",
  );
  all.send(
    "TTL 3 은 셋째 라우터에서 0 이 됩니다.",
    "The packet with TTL 3 reaches 0 at the third router.",
  );
  all.answer(
    "셋째 라우터도 주소를 알려 왔습니다.",
    "The third router has given its address as well.",
  );
  all.send(
    "TTL 4 는 버려지지 않고 B 에 닿습니다.",
    "With TTL 4 the packet is not dropped. It reaches B.",
  );
  all.answer(
    "B 는 시간 초과 대신 Echo Reply 로 답합니다. 네 줄이 B 까지 가는 길입니다.",
    "B answers with an Echo Reply instead. The four lines are the path to B.",
  );

  const quiet = trace(2, 1);
  quiet.push(
    "idle",
    "첫 줄은 이미 얻었습니다. 둘째 라우터는 시간 초과를 알리지 않습니다.",
    "We already have the first line. The second router never reports Time Exceeded.",
  );
  quiet.send(
    "TTL 2 가 둘째 라우터에서 버려집니다.",
    "The packet with TTL 2 is dropped at the second router.",
  );
  quiet.answer(
    "기다려도 알림이 없어 별표를 찍습니다. 진짜 tracert 는 세 번 보내 셋을 찍습니다.",
    "No report comes, so we print an asterisk. The real tracert tries three times and prints three.",
  );
  quiet.send(
    "TTL 3 은 그 라우터를 그냥 지나갑니다. 고장 난 것이 아닙니다.",
    "The packet with TTL 3 passes straight through that router. It is not broken.",
  );
  quiet.answer(
    "셋째 라우터의 알림이 왔습니다. 둘째는 알리지 않을 뿐, 넘기고는 있었습니다.",
    "The third router reports. The second only keeps quiet: it was forwarding all along.",
  );
  quiet.send("TTL 4 는 B 에 닿습니다.", "The packet with TTL 4 reaches B.");
  quiet.answer(
    "B 의 답까지 왔습니다. 별표가 끼어도 길은 끝까지 나옵니다.",
    "B has answered too. Even with an asterisk in it, the path is found to the end.",
  );
  return [
    { label: say("TTL 1, 2, 3, 4", "TTL 1, 2, 3, 4"), frames: all.frames },
    { label: say("별표가 찍힐 때", "An asterisk"), frames: quiet.frames },
  ];
}
