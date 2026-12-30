// 답이 다른 문으로 돌아오면 (NET-021): 연결을 기억하는 방화벽 둘. 저마다 제가 본 연결만 안다.
// 규칙은 둘이 같다: 안에서 시작한 연결은 적고 내보내고, 적혀 있는 연결의 답만 들여보낸다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Door = "F1" | "F2";
export type Kind = "syn" | "answer" | "more";
export const FLOW = { inside: "10.1.0.1:50000", outside: "203.0.113.1:443" };

export interface DoorState {
  /** 나가는 길과 돌아오는 길에 서 있는 방화벽. 안쪽과 바깥 라우터가 저마다 고른다 */
  out: Door;
  back: Door;
  /** 이 연결이 적혀 있는 방화벽 */
  knows: readonly Door[];
  /** 지금 지나가는 조각. stopped 면 방화벽이 버린다 */
  packet: { kind: Kind; at: Door; stopped: boolean } | null;
  /** 이번 단계에 새로 적은 방화벽 */
  wrote: Door | null;
  down: Door | null;
  /** 둘이 표를 서로 베껴 두나 */
  copied: boolean;
  done: boolean;
}

/** 방화벽이 조각 하나를 두고 하는 판정 */
export function judge(knows: readonly Door[], at: Door, kind: Kind): "write" | "pass" | "drop" {
  if (knows.includes(at)) return "pass";
  return kind === "syn" ? "write" : "drop";
}

export function describe(s: DoorState): string {
  return [
    `out ${s.out} back ${s.back}`,
    `known by ${s.knows.join(",") || "none"}`,
    s.packet ? `${s.packet.kind} at ${s.packet.at}${s.packet.stopped ? " dropped" : ""}` : "",
    s.wrote ? `${s.wrote} writes` : "",
    s.down ? `${s.down} down` : "",
    s.copied ? "copied" : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<DoorState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (start: Partial<DoorState>) => {
    const frames: Frame<DoorState>[] = [];
    let s: DoorState = {
      out: "F1",
      back: "F1",
      knows: [],
      packet: null,
      wrote: null,
      down: null,
      copied: false,
      done: false,
      ...start,
    };
    const show = (change: Partial<DoorState>, ko: string, en: string) => {
      s = { ...s, packet: null, wrote: null, ...change };
      frames.push({ state: s, caption: say(ko, en) });
    };
    return {
      frames,
      show,
      /** 조각 하나를 보낸다. 서 있는 방화벽이 제 표를 보고 정한다 */
      send: (kind: Kind, ko: string, en: string, change: Partial<DoorState> = {}) => {
        const at = kind === "answer" ? s.back : s.out;
        const verdict = judge(s.knows, at, kind);
        show(
          {
            packet: { kind, at, stopped: verdict === "drop" },
            wrote: verdict === "write" ? at : null,
            knows: verdict === "write" ? [...s.knows, at] : s.knows,
            ...change,
          },
          ko,
          en,
        );
      },
    };
  };

  const same = run({});
  same.show(
    {},
    "방화벽 둘의 규칙은 같습니다. 안에서 시작한 연결만 내보내고, 그 답만 들여보냅니다.",
    "Both firewalls follow one rule: let connections out from inside, and let only their answers in.",
  );
  same.send(
    "syn",
    "PC 가 연결을 여는 첫 조각(SYN)을 보냅니다. F1 이 제 표에 적고 내보냅니다.",
    "The PC sends the first segment of a connection (SYN). F1 writes it in its table and lets it out.",
  );
  same.send(
    "answer",
    "답이 F1 로 돌아옵니다. 표에 적힌 연결이라 들여보냅니다.",
    "The answer comes back to F1. The connection is in the table, so it may enter.",
  );
  same.show(
    { done: true },
    "F2 의 표는 비어 있습니다. 저를 지나간 것이 없으니 아는 것도 없습니다.",
    "F2's table is empty. Nothing passed through it, so it knows nothing.",
  );

  const other = run({ back: "F2" });
  other.show(
    {},
    "이번에는 바깥 라우터가 돌아오는 길로 F2 를 고릅니다. 오가는 길은 저마다 정합니다.",
    "Now the outside router picks F2 for the way back. Each direction is chosen on its own.",
  );
  other.send(
    "syn",
    "첫 조각은 F1 로 나갑니다. 연결은 F1 의 표에만 적힙니다.",
    "The first segment leaves through F1. Only F1's table gets the connection.",
  );
  other.send(
    "answer",
    "서버의 답은 F2 로 옵니다. 표에 없는 연결의 답이라 버립니다.",
    "The server's answer arrives at F2. It answers a connection F2 has never seen, so it is dropped.",
  );
  other.send(
    "syn",
    "PC 는 답이 없으니 첫 조각을 다시 보냅니다. F1 에는 이미 적힌 연결입니다.",
    "Hearing nothing, the PC sends the first segment again. F1 already has the connection.",
  );
  other.send(
    "answer",
    "답은 또 F2 에서 버려집니다. 규칙은 둘 다 지켰는데 연결은 열리지 않습니다.",
    "The answer dies at F2 again. Both kept the rule, and still the connection never opens.",
    { done: true },
  );

  const moved = run({ knows: ["F1"] });
  moved.send(
    "more",
    "열린 연결이 F1 을 지나 잘 오가고 있습니다.",
    "An open connection is running through F1 without trouble.",
  );
  moved.show(
    { down: "F1", out: "F2", back: "F2" },
    "F1 이 꺼져 두 길이 모두 F2 로 바뀝니다. F2 는 이 연결의 시작을 보지 못했습니다.",
    "F1 goes down and both directions move to F2, which never saw this connection start.",
  );
  moved.send(
    "more",
    "이어서 보낸 조각을 F2 가 버립니다. 시작(SYN)도 아니고 표에도 없기 때문입니다.",
    "F2 drops the next segment. It is not a start (SYN), and it is not in the table.",
  );
  moved.show(
    { copied: true, knows: ["F1", "F2"] },
    "둘이 표를 미리 베껴 두었다면 다릅니다. F1 이 꺼져도 F2 의 표에 이 연결이 있습니다.",
    "It is different if they had copied the table in advance. F2 has the connection even without F1.",
  );
  moved.send(
    "more",
    "같은 조각이 이번에는 지나갑니다. PC 와 서버는 바뀐 줄도 모릅니다.",
    "This time the same segment passes. The PC and the server never notice the change.",
    { done: true },
  );

  return [
    { label: say("같은 문으로", "Same door"), frames: same.frames },
    { label: say("다른 문으로", "Another door"), frames: other.frames },
    { label: say("문이 바뀌면", "Door changes"), frames: moved.frames },
  ];
}
