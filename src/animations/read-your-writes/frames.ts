// 방금 쓴 값을 대기 서버에서 읽을 때: 바로 읽기, 위치를 들고 가서 기다리기, 두 대기 서버를 오가기 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Pair } from "@/animations/streaming-replication/pair";

export interface ServerBox {
  name: string;
  value: number;
  /** 주 서버는 로그의 끝, 대기 서버는 다시 한 곳 */
  at: number;
  role: "end" | "replayed";
  note: { text: string; tone: Tone } | null;
}
export interface Line {
  text: string;
  tone: Tone;
  /** 서버에서 앱으로 오는 답 */
  back: boolean;
}
export interface ReadState {
  servers: readonly [ServerBox, ServerBox];
  lines: readonly [Line | null, Line | null];
  /** 앱이 들고 있는 위치 */
  holds: number | null;
  /** 앱이 마지막으로 읽은 값. ok 는 바로 앞에 본 것보다 옛 값이 아닌가 */
  saw: { value: number; ok: boolean } | null;
  /** 로그가 주 서버에서 대기 서버로 건너가는 중 */
  shipping: boolean;
}

export function scenarios(locale: Locale): Scenario<ReadState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: ReadState[], captions: string[]): Scenario<ReadState> => ({
    label,
    frames: captions.map((caption, i): Frame<ReadState> => ({ state: states[i], caption })),
  });
  const pair = new Pair({ A: 100 });
  const names = ko
    ? { primary: "주 서버", standby: "대기 서버", one: "대기 서버 1", two: "대기 서버 2" }
    : { primary: "primary", standby: "standby", one: "standby 1", two: "standby 2" };
  const primary = (): ServerBox => ({
    name: names.primary,
    value: pair.primary().reads.A,
    at: pair.position(pair.log.length),
    role: "end",
    note: null,
  });
  const standby = (note: ServerBox["note"] = null, name = names.standby): ServerBox => ({
    name,
    value: pair.standby().reads.A,
    at: pair.position(pair.replayed),
    role: "replayed",
    note,
  });
  const see = (part: Partial<ReadState> = {}): ReadState => ({
    servers: [primary(), standby()],
    lines: [null, null],
    holds: null,
    saw: null,
    shipping: false,
    ...part,
  });
  const say = (text: string, tone: Tone, back = false): Line => ({ text, tone, back });
  const got = (value: number, tone: Tone) => say(String(value), tone, true);

  const direct = [see()];
  pair.change("A", 70).commit();
  direct.push(see({ lines: [say("A=70", "done"), null] }));
  const old = pair.standby().reads.A;
  direct.push(see({ lines: [null, got(old, "danger")], saw: { value: old, ok: false } }));
  const behind = standby();
  const carry = [see()];
  const end = pair.position(pair.log.length);
  carry.push(see({ lines: [got(end, "violet"), null], holds: end }));
  carry.push(
    see({
      servers: [primary(), standby({ text: ko ? "기다리는 중" : "waiting", tone: "focus" })],
      lines: [null, say(`${end}?`, "focus")],
      holds: end,
    }),
  );

  pair.receive().replay();
  direct.push(see({ saw: { value: old, ok: false }, shipping: true }));
  const now = pair.standby().reads.A;
  direct.push(see({ lines: [null, got(now, "done")], saw: { value: now, ok: true } }));
  carry.push(
    see({
      servers: [primary(), standby({ text: ko ? "닿았음" : "reached", tone: "done" })],
      lines: [null, say(ko ? "됐음" : "ready", "done", true)],
      holds: end,
      shipping: true,
    }),
  );
  carry.push(see({ lines: [null, got(now, "done")], holds: end, saw: { value: now, ok: true } }));

  const one = standby(null, names.one);
  const two: ServerBox = { ...behind, name: names.two };
  const both = (part: Partial<ReadState> = {}): ReadState => see({ servers: [one, two], ...part });
  const swing = [
    both(),
    both({ lines: [got(now, "done"), null], saw: { value: now, ok: true } }),
    both({ lines: [null, got(old, "danger")], saw: { value: old, ok: false } }),
    both({ lines: [got(now, "done"), null], saw: { value: now, ok: true } }),
    both({ servers: [one, standby(null, names.two)], saw: { value: now, ok: true } }),
  ];

  return [
    make(ko ? "바로 읽으면" : "Reading right away", direct, [
      ko
        ? "앱이 두 서버에 붙어 있습니다. 쓰기는 주 서버로, 읽기는 대기 서버로 보냅니다."
        : "An app is connected to both servers. It writes to the primary and reads from the standby.",
      ko
        ? "주 서버에서 A 를 70으로 고치고, 확정했다는 답을 받았습니다."
        : "It changes A to 70 on the primary and is told that the change is committed.",
      ko
        ? "곧바로 대기 서버에서 읽습니다. 아직 다시 하지 않아 100이 나옵니다."
        : "It reads from the standby right away. That has not been replayed there yet, so it gets 100.",
      ko
        ? "조금 뒤 로그가 건너와 대기 서버의 A 도 70이 됩니다."
        : "A moment later the log crosses over, and A becomes 70 on the standby too.",
      ko
        ? "이제 읽으면 70입니다. 틀린 값을 준 것이 아니라 조금 전의 값을 준 것이었습니다."
        : "Now a read gets 70. The value before was not a wrong one, only one from a moment ago.",
    ]),
    make(ko ? "위치를 들고 가면" : "Carrying the position", carry, [
      ko
        ? "이번에도 A 를 70으로 고쳐 확정한 바로 뒤입니다. 대기 서버는 아직 1000까지입니다."
        : "Again, A has just been changed to 70 and committed. The standby is still at 1000.",
      ko
        ? "앱이 주 서버에 로그가 어디까지 왔는지 묻고, 1112를 들고 있습니다."
        : "The app asks the primary where its log ends, and holds on to the answer, 1112.",
      ko
        ? "대기 서버에는 먼저 1112까지 다시 하기를 기다려 달라고 합니다."
        : "At the standby, it first asks to wait until the replay has reached 1112.",
      ko
        ? "로그가 건너와 1112까지 다시 했습니다. 기다림이 끝납니다."
        : "The log crosses over and is replayed up to 1112. The wait is over.",
      ko
        ? "그다음에 읽으니 70입니다. 들고 간 위치까지 온 서버라면 어디서 읽어도 됩니다."
        : "The read that follows gets 70. Any server that has reached this position would do.",
    ]),
    make(ko ? "두 대기 서버" : "Two standbys", swing, [
      ko
        ? "대기 서버가 둘입니다. 1은 새 값까지 다시 했고, 2는 아직입니다."
        : "There are two standbys. Number 1 has replayed the new value, and number 2 has not.",
      ko ? "1에서 읽으니 70입니다." : "A read from number 1 gets 70.",
      ko
        ? "새로 고치니 이번에는 2로 갑니다. 100이 나와, 값이 거꾸로 돌아간 것처럼 보입니다."
        : "The page is reloaded, and this time number 2 answers: 100. Time seems to run backward.",
      ko
        ? "한 사람의 읽기를 한 대기 서버로만 보내면, 그 서버가 도는 동안은 거꾸로 가지 않습니다."
        : "If one person's reads always go to one standby, they do not go backward while it keeps running.",
      ko
        ? "조금 뒤 2도 따라와 같아집니다. 어느 쪽이 뒤처지는지는 그때그때 다릅니다."
        : "A moment later number 2 catches up. Which one is behind changes from time to time.",
    ]),
  ];
}

export function describe(s: ReadState): string {
  const box = (b: ServerBox) =>
    `${b.name} A=${b.value} ${b.role === "end" ? "로그의 끝" : "다시 한 곳"} ${b.at}${b.note ? ` (${b.note.text})` : ""}`;
  const lines = s.lines
    .map((l, i) => l && `${s.servers[i].name} ${l.back ? "에서 온 답" : "에 보냄"} ${l.text}`)
    .filter(Boolean)
    .join(", ");
  return [
    ...s.servers.map(box),
    lines,
    s.holds === null ? null : `들고 있는 위치 ${s.holds}`,
    s.saw ? `읽은 값 ${s.saw.value}${s.saw.ok ? "" : " (옛 값)"}` : null,
    s.shipping ? "로그가 건너감" : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
