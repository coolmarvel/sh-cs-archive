// 로그 파일은 두 표지보다 앞에 있는 것만 지운다: 되살릴 때 시작할 곳(체크포인트)과 대기 서버가 받을 곳(슬롯) (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 로그 파일 하나의 크기(MB) */
export const FILE_MB = 16;
export const SLOTS = 8;

export interface SlotState {
  /** 남아 있는 첫 파일과 지금 쓰는 파일의 번호 */
  first: number;
  last: number;
  /** 되살릴 때 시작할 파일 */
  redo: number;
  /** 슬롯이 가리키는 파일. null 이면 슬롯이 없다. lost 는 못 쓰게 된 슬롯 */
  slot: number | "lost" | null;
  /** 대기 서버가 다음에 받을 파일 */
  next: number;
  standby: "on" | "off" | "asks" | "refused";
  /** 슬롯이 붙잡을 수 있는 한도(파일 수) */
  limit: number | null;
  /** 이번 단계에 지운 파일들 */
  removed: readonly number[];
}

export class LogFiles {
  private removed: number[] = [];
  constructor(private s: Omit<SlotState, "removed">) {}
  write(n: number) {
    this.s.last += n;
    this.removed = [];
    return this;
  }
  /** 체크포인트: 되살릴 때 시작할 곳을 끝으로 옮기고, 두 표지보다 앞의 파일을 지운다 */
  checkpoint() {
    const s = this.s;
    s.redo = s.last;
    if (typeof s.slot === "number" && s.limit !== null && s.last - s.slot + 1 > s.limit)
      s.slot = "lost";
    const keep = typeof s.slot === "number" ? Math.min(s.redo, s.slot) : s.redo;
    this.removed = [];
    while (s.first < keep) this.removed.push(s.first++);
    return this;
  }
  standby(state: SlotState["standby"]) {
    this.s.standby = state;
    this.removed = [];
    return this;
  }
  /** 돌아온 대기 서버가 다음 파일을 달라고 한다. 있으면 끝까지 받고, 없으면 거절당한다 */
  ask() {
    return this.standby(this.s.next >= this.s.first ? "asks" : "refused");
  }
  catchUp() {
    this.s.next = this.s.last;
    if (typeof this.s.slot === "number") this.s.slot = this.s.last;
    return this.standby("on");
  }
  view(): SlotState {
    return { ...this.s, removed: [...this.removed] };
  }
}

export function scenarios(locale: Locale): Scenario<SlotState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: SlotState[], captions: string[]): Scenario<SlotState> => ({
    label,
    frames: captions.map((caption, i): Frame<SlotState> => ({ state: states[i], caption })),
  });
  const start = {
    first: 1,
    last: 3,
    redo: 1,
    slot: null,
    next: 3,
    standby: "on",
    limit: null,
  } as const;

  const none = new LogFiles({ ...start });
  const without = [
    none.view(),
    none.standby("off").view(),
    none.write(2).view(),
    none.checkpoint().view(),
    none.ask().view(),
  ];

  const kept = new LogFiles({ ...start, slot: 3 });
  const held = [
    kept.view(),
    kept.standby("off").write(2).view(),
    kept.checkpoint().view(),
    kept.ask().view(),
    kept.catchUp().view(),
    kept.checkpoint().view(),
  ];

  const limited = new LogFiles({
    ...start,
    first: 3,
    redo: 3,
    slot: 3,
    standby: "off",
    limit: 4,
  });
  const left = [
    limited.view(),
    limited.write(2).checkpoint().view(),
    limited.write(3).view(),
    limited.checkpoint().view(),
    limited.ask().view(),
  ];

  return [
    make(ko ? "슬롯이 없으면" : "Without a slot", without, [
      ko
        ? "로그 파일이 셋 있습니다. 대기 서버는 3번을 받는 중입니다."
        : "There are three log files. The standby is receiving number 3.",
      ko
        ? "대기 서버가 꺼집니다. 3번 파일의 어디까지 받았는지는 기억하고 있습니다."
        : "The standby goes down. It remembers how far into file 3 it had got.",
      ko
        ? "주 서버는 계속 일합니다. 4번이 차고 5번을 쓰는 중입니다."
        : "The primary keeps working. File 4 has filled up, and it is writing file 5.",
      ko
        ? "체크포인트가 끝났습니다. 되살릴 때는 5번부터 있으면 되니, 앞의 파일을 지웁니다."
        : "A checkpoint finishes. A recovery would need only file 5 onward, so the rest are removed.",
      ko
        ? "대기 서버가 돌아와 3번을 달라고 하지만 없습니다. 사본부터 다시 만들어야 합니다."
        : "The standby comes back and asks for file 3, but it is gone. It has to be copied afresh.",
    ]),
    make(ko ? "슬롯이 있으면" : "With a slot", held, [
      ko
        ? "이번에는 슬롯이 있습니다. 대기 서버가 받을 자리인 3번을 주 서버가 적어 둡니다."
        : "This time there is a slot. In it the primary notes file 3, where the standby is.",
      ko
        ? "대기 서버가 꺼지고, 그사이 로그는 5번까지 늘었습니다. 슬롯은 3번에 남습니다."
        : "The standby goes down, and the log grows to file 5. The slot stays at 3.",
      ko
        ? "체크포인트가 끝나도 1번과 2번만 지웁니다. 3번부터는 슬롯이 붙잡습니다."
        : "Even after a checkpoint, only files 1 and 2 are removed. The slot holds the rest.",
      ko
        ? "대기 서버가 돌아와 3번부터 달라고 합니다. 모두 남아 있습니다."
        : "The standby comes back and asks for file 3 onward. Everything is still there.",
      ko
        ? "끝까지 받자 슬롯도 5번으로 옮겨 갑니다. 3번과 4번은 이제 쓸 데가 없습니다."
        : "It catches up, and the slot moves to file 5. Files 3 and 4 have no more use.",
      ko
        ? "다음 체크포인트가 그 둘을 지웁니다. 새로 베낄 일이 없었습니다."
        : "The next checkpoint removes those two. No new copy was needed.",
    ]),
    make(ko ? "돌아오지 않으면" : "It never comes back", left, [
      ko
        ? "대기 서버가 꺼진 채 슬롯만 3번에 남았습니다. 슬롯이 붙잡을 한도는 파일 넷입니다."
        : "The standby is off, and only its slot is left at 3. A slot may hold up to four files.",
      ko
        ? "5번까지 늘고 체크포인트가 지났습니다. 셋을 붙잡고 있으니 아직 한도 안입니다."
        : "The log grows to 5, and a checkpoint passes. Three files are held, within the limit.",
      ko
        ? "8번까지 늘어 여섯이 되었습니다. 한도가 없다면 디스크가 찰 때까지 이대로 쌓입니다."
        : "Now it is at 8: six files. With no limit, they would pile up until the disk is full.",
      ko
        ? "한도가 있으니 다음 체크포인트가 슬롯을 못 쓰게 하고 앞의 파일을 지웁니다."
        : "Because there is a limit, the next checkpoint invalidates the slot and removes the old files.",
      ko
        ? "주 서버는 무사합니다. 대신 대기 서버는 돌아와도 이어 받지 못합니다."
        : "The primary is safe. The price is that the standby can no longer pick up where it was.",
    ]),
  ];
}

export function describe(s: SlotState): string {
  const files = Array.from({ length: s.last - s.first + 1 }, (_, i) => s.first + i).join(" ");
  const slot =
    s.slot === null ? "슬롯 없음" : s.slot === "lost" ? "못 쓰는 슬롯" : `슬롯 ${s.slot}`;
  const standby = {
    on: `대기 서버 ${s.next}번을 받는 중`,
    off: `대기 서버 꺼짐, ${s.next}번을 받을 차례`,
    asks: `대기 서버가 ${s.next}번을 달라고 함`,
    refused: `${s.next}번이 없어 거절당함`,
  }[s.standby];
  return [
    `파일 ${files} (${(s.last - s.first + 1) * FILE_MB}MB)`,
    `되살리기는 ${s.redo}번부터`,
    slot,
    standby,
    s.removed.length ? `지운 파일 ${s.removed.join(" ")}` : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
