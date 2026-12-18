// CLOSE-WAIT 가 쌓일 때 (NET-001): 한쪽은 60초 뒤 운영체제가 치우고, 다른 쪽은 앱이 close 를 부를 때까지 남는다.
// 60초는 리눅스 커널의 TIME-WAIT 길이(TCP_TIMEWAIT_LEN)다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 리눅스의 TIME-WAIT 길이(초) */
export const TIME_WAIT = 60;

export interface CloseWaitState {
  /** 지난 시간(초). 아직 아무도 닫지 않았으면 null */
  clock: number | null;
  /** 내가 먼저 닫은 연결 */
  mine: string[];
  /** 상대가 먼저 닫고 내 앱은 아직 안 닫은 연결 */
  theirs: string[];
  closed: boolean;
  /** 오른쪽은 왜 치우지 못하나를 보는 단계 */
  why: boolean;
}

export function describe(s: CloseWaitState): string {
  const name = (list: string[], state: string) =>
    list.length ? `${list.length} ${s.clock === null ? "ESTABLISHED" : state}` : "none";
  return `${s.clock === null ? "before closing" : `${s.clock} s`} | closed by me ${name(s.mine, "TIME-WAIT")} | closed by peer ${name(s.theirs, "CLOSE-WAIT")}${s.why ? " | only the app may close these" : ""}${s.closed ? " | app called close()" : ""}`;
}

/** 내 서버의 연결들. 운영체제는 TIME-WAIT 만 치운다 */
export class Table {
  now = 0;
  mine: { id: string; since: number }[] = [];
  theirs: string[] = [];
  pass(seconds: number) {
    this.now += seconds;
    this.mine = this.mine.filter((c) => this.now - c.since < TIME_WAIT);
  }
  closeMine(...ids: string[]) {
    this.mine.push(...ids.map((id) => ({ id, since: this.now })));
  }
  peerCloses(...ids: string[]) {
    this.theirs.push(...ids);
  }
  /** 앱이 남은 소켓을 모두 닫는다 */
  closeAll() {
    this.theirs = [];
  }
}

export function scenarios(locale: Locale): Scenario<CloseWaitState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<CloseWaitState>[] = [];
  const t = new Table();
  const push = (ko: string, en: string, more: Partial<CloseWaitState> = {}) =>
    frames.push({
      state: {
        clock: t.now,
        mine: t.mine.map((c) => c.id),
        theirs: [...t.theirs],
        closed: false,
        why: false,
        ...more,
      },
      caption: say(ko, en),
    });

  push(
    "서버에 연결이 여섯 개 있습니다. 모두 통하는 상태, ESTABLISHED 입니다.",
    "A server holds six connections, all of them working: ESTABLISHED.",
    { clock: null, mine: ["m1", "m2", "m3"], theirs: ["t1", "t2", "t3"] },
  );
  t.closeMine("m1", "m2", "m3");
  t.peerCloses("t1", "t2", "t3");
  push(
    "왼쪽은 내가 먼저 닫아 TIME-WAIT, 오른쪽은 상대가 먼저 닫아 CLOSE-WAIT 입니다.",
    "I closed the left ones first: TIME-WAIT. The peer closed the right: CLOSE-WAIT.",
  );
  t.pass(30);
  push(
    "30초가 지났습니다. 아직은 양쪽 다 그대로입니다.",
    "Thirty seconds pass. So far both sides stay as they were.",
  );
  t.pass(30);
  push(
    "60초, 리눅스가 TIME-WAIT 을 두는 시간입니다. 운영체제가 왼쪽을 치웠습니다.",
    "At 60 seconds, the time Linux keeps TIME-WAIT, the OS clears the left.",
  );
  push(
    "오른쪽은 치우지 못합니다. 앱이 아직 쓰는 소켓인지 운영체제는 알 수 없습니다.",
    "It cannot clear the right. The OS cannot tell whether the app still uses those sockets.",
    { why: true },
  );
  t.closeMine("m4", "m5");
  t.peerCloses("t4", "t5");
  push(
    "양쪽에서 연결이 둘씩 더 닫힙니다. 오른쪽은 먼저 것 위에 쌓입니다.",
    "Two more connections close on each side. On the right they pile onto the old ones.",
  );
  t.pass(60);
  push(
    "또 60초 뒤 왼쪽은 비었고, 오른쪽에는 다섯 개가 그대로 있습니다.",
    "Another 60 seconds later the left is empty, and all five on the right remain.",
  );
  t.closeAll();
  push(
    "앱이 close 를 불러야 오른쪽이 비워집니다. 쌓였다면 앱이 닫지 않은 것입니다.",
    "Only close() in the app empties the right. If it piles up, the app is not closing.",
    { closed: true },
  );
  return [{ label: say("시간이 지나면", "As time passes"), frames }];
}
