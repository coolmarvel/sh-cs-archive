// 순서 번호와 확인 응답 (NET-003): 받는 쪽 하나만 본다. 바이트마다 자리가 있고, next 는 다음에 기다리는 번호다.
// 자바로 치면 TreeMap<Integer, Character> held 와 int next 를 가진 객체다. ACK 는 next 값을 그대로 보낸다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const WORD = "HELLO";

export class Receiver {
  next = 1;
  private readonly held = new Map<number, string>();
  app = "";
  /** 바이트 하나를 받고 보낼 ACK 번호를 돌려준다 */
  receive(seq: number): number {
    if (seq >= this.next) this.held.set(seq, WORD[seq - 1]);
    while (this.held.has(this.next)) {
      this.app += this.held.get(this.next)!;
      this.held.delete(this.next);
      this.next++;
    }
    return this.next;
  }
  get waiting(): number[] {
    return [...this.held.keys()].sort((a, b) => a - b);
  }
}

export interface SequenceState {
  next: number;
  /** 앞 번호를 기다리며 보관 중인 바이트 */
  held: readonly number[];
  /** 앱이 읽은 글자 */
  app: string;
  /** 여섯째 자리를 짚어 보이는 중 */
  spare: boolean;
  /** 이번에 도착한 바이트 */
  arrived: number | null;
  /** 이번에 돌려보낸 ACK. n 은 몇 번째 ACK 인지 */
  ack: { n: number; value: number; again: boolean } | null;
}

export function describe(s: SequenceState): string {
  return [
    s.arrived ? `byte ${s.arrived} arrived` : "nothing arrived yet",
    `expecting ${s.next}`,
    `held ${s.held.join(", ") || "none"}`,
    s.ack ? `ACK ${s.ack.value}${s.ack.again ? " again" : ""}` : "no ACK yet",
    `app read ${s.app || "nothing"}`,
    ...(s.spare ? ["place 6 is for the byte after HELLO"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<SequenceState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const receiver = new Receiver();
  const frames: Frame<SequenceState>[] = [];
  let acks = 0;
  let last = 1;
  const take = (seq: number | null, ko: string, en: string, spare = false) => {
    let ack: SequenceState["ack"] = null;
    if (seq !== null) {
      const value = receiver.receive(seq);
      ack = { n: ++acks, value, again: value === last };
      last = value;
    }
    frames.push({
      state: {
        next: receiver.next,
        held: receiver.waiting,
        app: receiver.app,
        spare,
        arrived: seq,
        ack,
      },
      caption: say(ko, en),
    });
  };
  take(
    null,
    "HELLO 를 한 바이트씩 보냅니다. 번호는 쉽게 1부터 셌고, 화살표가 기다리는 번호입니다.",
    "HELLO goes out byte by byte. To keep it simple we number from 1; the arrow marks the one awaited.",
  );
  take(
    null,
    "받는 쪽은 번호마다 자리가 있습니다. 6번은 HELLO 다음에 올 바이트의 자리입니다.",
    "The receiver has a place for each number. Place 6 is for the byte that follows HELLO.",
    true,
  );
  take(
    1,
    "1번 H 가 와서 아래 상자의 앱이 바로 읽습니다. 다음은 2번을 달라고 ACK 2 를 보냅니다.",
    "Byte 1, H, arrives and the app (box below) reads it. ACK 2 goes back: byte 2 next, please.",
  );
  take(
    2,
    "2번 E 도 왔습니다. ACK 3 은 2번까지 다 받았다는 뜻입니다.",
    "Byte 2, E, arrives too. ACK 3 means everything up to 2 is here.",
  );
  take(
    5,
    "5번이 앞질러 왔습니다. 버리지 않고 보라색으로 맡아 두고, ACK 는 또 3입니다.",
    "Byte 5 jumps ahead. It is not dropped but held, in violet, and the ACK is 3 again.",
  );
  take(
    4,
    "4번도 왔지만 3번이 비어 있어 앱은 더 읽지 못합니다. ACK 도 여전히 3입니다.",
    "Byte 4 is here too, but place 3 is empty: the app cannot read on, and the ACK is still 3.",
  );
  take(
    3,
    "3번이 오자 ACK 가 6으로 뛰고, 앱은 LLO 를 한꺼번에 읽습니다.",
    "Byte 3 fills the gap: the ACK jumps to 6, and the app reads LLO at once.",
  );
  return [{ label: say("빈자리 채우기", "Fill the gap"), frames }];
}
