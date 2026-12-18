// 시작 번호를 매번 다르게 고르는 까닭 (NET-001). 번호 줄 위에 새 연결이 받는 범위를 놓고 조각 하나를 떨어뜨린다.
// 시계는 RFC 9293 의 4마이크로초(1초에 25만), 받는 범위는 65,535, 비밀 값은 예로 든 수다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const TICKS_PER_SECOND = 250_000;
export const WINDOW = 65_535;
export const FIRST_ISN = 1000;
/** 지난 연결에서 늦어진 조각의 번호 */
export const LATE_SEQ = 1400;

/** 시계만 쓴 시작 번호 */
export const clockIsn = (seconds: number) => FIRST_ISN + Math.round(seconds * TICKS_PER_SECOND);

/** 네 값과 비밀 키로 만든 값의 예. 실제로는 연결마다 다르고, 32비트 의사 난수 함수가 낸다 */
export const SECRET = 9_474_000;

/** 받는 쪽의 검사: 기다리는 번호부터 창 안에 드는가 */
export const fits = (seq: number, isn: number) => seq > isn && seq <= isn + WINDOW;

export interface IsnState {
  /** 지금 열린 연결의 시작 번호. 닫혀 있으면 null */
  isn: number | null;
  kind: "old" | "new";
  /** 떨어질 조각: 지난 연결의 늦은 것이거나 공격자가 꾸민 것 */
  piece: { seq: number; landed: boolean; accepted: boolean } | null;
  /** 공격자의 이야기인가, 공격자가 먼저 접속해 본 번호 */
  attack: boolean;
  seen: number | null;
  /** 번호 시계가 가리키는 번호와 지난 시간(초). 시계를 보이지 않는 시나리오는 null */
  clock: { number: number; seconds: number } | null;
}

export function describe(s: IsnState): string {
  const p = s.piece;
  const parts = [
    s.isn === null ? "no connection" : `${s.kind} connection starts at ${s.isn}`,
    s.clock && `clock ${s.clock.number} after ${s.clock.seconds} s`,
    s.seen !== null && `attacker saw ${s.seen}`,
    p &&
      `${s.attack ? "forged" : "late"} piece ${p.seq} ${p.landed ? (p.accepted ? "accepted" : "dropped") : "waiting"}`,
  ];
  return parts.filter(Boolean).join(" | ");
}

export function scenarios(locale: Locale): Scenario<IsnState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(attack: boolean) {
    const frames: Frame<IsnState>[] = [];
    let s: IsnState = { isn: null, kind: "old", piece: null, attack, seen: null, clock: null };
    const push = (next: Partial<IsnState>, ko: string, en: string) => {
      s = { ...s, ...next };
      frames.push({ state: s, caption: say(ko, en) });
    };
    /** 조각이 떨어져 지금 연결의 검사를 받는다 */
    const drop = (seq: number, ko: string, en: string) =>
      push({ piece: { seq, landed: true, accepted: fits(seq, s.isn!) } }, ko, en);
    return { frames, push, drop };
  }
  const waiting = (seq: number) => ({ seq, landed: false, accepted: false });

  const same = story(false);
  same.push(
    { isn: FIRST_ISN },
    "1,000번에서 시작한 연결입니다. 상자는 지금 받아 주는 번호의 범위입니다.",
    "A connection that started at 1,000. The box is the range of numbers it accepts now.",
  );
  same.push(
    { piece: waiting(LATE_SEQ) },
    "1,400번 바이트를 실은 조각 하나가 길에서 늦어지고 있습니다.",
    "A piece that carries byte 1,400 is delayed on the way.",
  );
  same.push(
    { isn: null },
    "그 사이 연결이 닫혔습니다. 늦은 조각은 아직 길에 있습니다.",
    "Meanwhile the connection closes. The late piece is still on the road.",
  );
  same.push(
    { isn: FIRST_ISN, kind: "new" },
    "같은 두 곳이 새 연결을 맺고, 이번에도 1,000번에서 시작합니다.",
    "The same two ends open a new connection, and it starts at 1,000 again.",
  );
  same.drop(
    LATE_SEQ,
    "옛 조각이 새 연결의 범위에 들어맞아, 새 데이터인 것처럼 섞입니다.",
    "The old piece fits the new connection's range and gets mixed in as new data.",
  );

  const clock = story(false);
  const at = (seconds: number) => ({ number: clockIsn(seconds), seconds });
  clock.push(
    { isn: FIRST_ISN, clock: at(0) },
    "이번에는 번호를 시계에서 고릅니다. 시계는 1,000에서 1초에 25만씩 갑니다.",
    "Now a clock picks the number. It runs from 1,000, adding 250,000 every second.",
  );
  clock.push(
    { piece: waiting(LATE_SEQ) },
    "이번에도 1,400번 조각이 길에서 늦어집니다.",
    "Again, the piece with byte 1,400 is delayed.",
  );
  clock.push(
    { isn: null, clock: at(60) },
    "연결이 닫히고 60초가 지났습니다. 시계는 25만의 60배, 1,500만을 더 갔습니다.",
    "It closes and 60 seconds pass. The clock has moved by 60 times 250,000: 15 million.",
  );
  clock.push(
    { isn: clockIsn(60), kind: "new" },
    "새 연결은 그 순간의 시계, 15,001,000에서 시작합니다.",
    "The new connection starts at the clock's number at that moment, 15,001,000.",
  );
  clock.drop(
    LATE_SEQ,
    "옛 조각은 새 범위에서 한참 떨어져 있습니다. 새 연결은 속지 않고 버립니다.",
    "The old piece is far from the new range, so the new connection drops it.",
  );

  const attack = story(true);
  // 공격자는 4초에 스스로 접속해 번호를 하나 보고, 0.1초 뒤에 열릴 남의 연결을 노린다
  const seen = clockIsn(4);
  const now = clockIsn(4.1);
  const guess = now + 1;
  attack.push(
    { seen },
    "공격자가 먼저 접속해 봤습니다. 서버의 시작 번호는 1,001,000이었습니다.",
    "An attacker connects first to take a look. The server started at 1,001,000.",
  );
  attack.push(
    { piece: waiting(guess) },
    "0.1초면 시계가 25,000을 갑니다. 그 다음 번호 1,026,001로 조각을 꾸밉니다.",
    "In 0.1 seconds the clock moves 25,000. So it forges a piece with the number after that, 1,026,001.",
  );
  attack.push(
    { isn: now, kind: "new", seen: null },
    "0.1초 뒤 남의 연결이 열립니다. 짐작대로 1,026,000에서 시작합니다.",
    "0.1 seconds later someone else connects, starting at 1,026,000, just as guessed.",
  );
  attack.drop(
    guess,
    "꾸민 조각이 범위에 들어맞아 진짜처럼 받아들여집니다.",
    "The forged piece fits the range and is accepted as genuine.",
  );
  attack.push(
    { isn: now + SECRET, piece: waiting(guess) },
    "이번에는 공격자가 모르는 값, 예로 9,474,000을 더해 10,500,000에서 시작합니다.",
    "Now a value the attacker cannot know, say 9,474,000, is added: it starts at 10,500,000.",
  );
  attack.drop(
    guess,
    "짐작은 빗나가고, 꾸민 조각은 버려집니다.",
    "The guess misses, and the forged piece is dropped.",
  );
  attack.push(
    { piece: null },
    "시계는 옛 조각을, 비밀 값은 공격자를 막습니다. 시작 번호는 둘을 더한 값입니다.",
    "The clock stops old pieces, the secret stops attackers. The number is their sum.",
  );

  return [
    { label: say("늘 같은 번호", "Always the same"), frames: same.frames },
    { label: say("시계로 고르기", "By the clock"), frames: clock.frames },
    { label: say("번호 맞히기", "Guessing"), frames: attack.frames },
  ];
}
