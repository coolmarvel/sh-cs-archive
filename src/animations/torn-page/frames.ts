// 페이지가 반만 써진 채 꺼졌을 때. 페이지의 앞 조각에는 LSN 이, 뒤 조각에는 값이 있다 (DB-007).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 페이지 하나. 두 조각을 따로 쓰므로 LSN 과 값이 서로 다른 때의 것일 수 있다 */
export interface Page {
  lsn: number;
  value: number;
}
export interface LogRecord {
  value: number;
  end: number;
  /** 페이지를 통째로 적은 기록인가 */
  copy: boolean;
}

export interface TornState {
  kind: "plain" | "copy" | "double";
  /** 메모리의 페이지. 꺼졌거나 아직 읽어 오지 않았으면 null */
  memory: Page | null;
  alive: boolean;
  /** 디스크의 제자리에 있는 페이지 */
  home: Page;
  /** 앞 조각과 뒤 조각이 서로 다른 때의 것인가 */
  torn: "home" | "spare" | null;
  log: LogRecord[];
  /** 지금 다시 하는 기록 */
  redoing: number | null;
  /** 먼저 써 두는 따로 둔 자리 (두 번 쓰기) */
  spare: Page | null;
  /** 이번 단계에 페이지가 옮겨 간 길 */
  moved: "memory-home" | "memory-spare" | "spare-home" | null;
  lost: boolean;
}

export const OLD: Page = { lsn: 900, value: 100 };

/** 앞 조각만 새것이고 뒤 조각은 옛것인 페이지 */
export function tear(fresh: Page, old: Page): Page {
  return { lsn: fresh.lsn, value: old.value };
}
/** 기록 하나를 다시 한다. 통째로 적은 사본은 LSN 을 보지 않고 덮고, 나머지는 LSN 이 작을 때만 한다 */
export function redo(page: Page, r: LogRecord): Page {
  return r.copy || page.lsn < r.end ? { lsn: r.end, value: r.value } : page;
}

export function scenarios(locale: Locale): Scenario<TornState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: TornState[], captions: string[]): Scenario<TornState> => ({
    label,
    frames: captions.map((caption, i): Frame<TornState> => ({ state: states[i], caption })),
  });
  const base: TornState = {
    kind: "plain",
    memory: null,
    alive: true,
    home: OLD,
    torn: null,
    log: [],
    redoing: null,
    spare: null,
    moved: null,
    lost: false,
  };

  const change: LogRecord = { value: 130, end: 1144, copy: false };
  const fresh = redo(OLD, change);
  const half = tear(fresh, OLD);
  const plain = { ...base, log: [change] };
  const plains: TornState[] = [
    { ...plain, memory: fresh },
    { ...plain, memory: fresh, home: half, moved: "memory-home" },
    { ...plain, alive: false, home: half, torn: "home" },
    { ...plain, memory: redo(half, change), home: half, torn: "home", redoing: 0, lost: true },
  ];

  const copy: LogRecord = { ...change, copy: true };
  const next: LogRecord = { value: 90, end: 1216, copy: false };
  const newer = redo(redo(OLD, copy), next);
  const cut = tear(newer, OLD);
  const copied = { ...base, kind: "copy" as const };
  const copies: TornState[] = [
    { ...copied, memory: redo(OLD, copy), log: [copy] },
    { ...copied, memory: newer, log: [copy, next] },
    { ...copied, alive: false, home: cut, torn: "home", log: [copy, next] },
    { ...copied, memory: redo(cut, copy), home: cut, torn: "home", log: [copy, next], redoing: 0 },
    {
      ...copied,
      memory: redo(redo(cut, copy), next),
      home: cut,
      torn: "home",
      log: [copy, next],
      redoing: 1,
    },
  ];

  const twice = { ...base, kind: "double" as const, log: [change] };
  const doubles: TornState[] = [
    { ...twice, memory: fresh, spare: fresh, moved: "memory-spare" },
    { ...twice, alive: false, spare: fresh, home: half, torn: "home" },
    { ...twice, spare: fresh, home: fresh, moved: "spare-home" },
    { ...twice, alive: false, spare: half, torn: "spare" },
    { ...twice, memory: redo(OLD, change), spare: half, torn: "spare", redoing: 0 },
  ];

  return [
    make(ko ? "반만 써지면" : "Half written", plains, [
      ko
        ? "B 를 130으로 고쳤습니다. 페이지의 앞 조각에는 LSN 이, 뒤 조각에는 값이 있습니다."
        : "B has been changed to 130. The front half of the page holds the LSN, the back half the value.",
      ko
        ? "페이지를 디스크에 씁니다. 앞 조각이 먼저 써졌습니다."
        : "The page is being written to disk. The front half has been written first.",
      ko
        ? "그때 전원이 나갔습니다. 디스크에는 앞만 새것인 페이지가 남았습니다."
        : "Then the power goes out. The disk is left with a page whose front half alone is new.",
      ko
        ? "앞 조각의 LSN 이 1144라 이미 들어 있는 줄 알고 건너뜁니다. B 의 130을 잃었습니다."
        : "The front half says LSN 1144, so the record looks done and is skipped. The 130 is lost.",
    ]),
    make(ko ? "통째로 적어 두면" : "Log the whole page", copies, [
      ko
        ? "체크포인트 뒤로 이 페이지를 처음 고쳐 B 가 130이 됩니다. 로그에 통째로 적습니다."
        : "The first change to the page since the checkpoint: B is now 130. The whole page goes into the log.",
      ko
        ? "B 를 또 90으로 고칩니다. 두 번째부터는 바뀐 것만 적습니다."
        : "B changes again, to 90. From the second time on, only the change is logged.",
      ko
        ? "페이지를 쓰다가 전원이 나갔습니다. 이번에도 앞 조각만 새것입니다."
        : "The power goes out while the page is being written. Again only the front half is new.",
      ko
        ? "다시 켜면 로그의 사본을 통째로 가져옵니다. 찢어진 페이지는 보지 않습니다."
        : "After the restart, the copy in the log is taken as a whole. The torn page is not even looked at.",
      ko
        ? "그 뒤의 기록을 이어서 합니다. 1216은 1144보다 뒤이니 건너뛰지 않고 90이 됩니다."
        : "Then the next record is redone. 1216 is past 1144, so it is not skipped, and B becomes 90.",
    ]),
    make(ko ? "두 번 쓰기" : "Write it twice", doubles, [
      ko
        ? "InnoDB 는 페이지를 제자리에 쓰기 전에, 따로 둔 자리에 먼저 씁니다."
        : "Before InnoDB writes a page to its own place, it writes it to a spare place first.",
      ko
        ? "그다음 제자리에 쓰다가 전원이 나갔습니다. 제자리의 페이지는 앞만 새것입니다."
        : "Then the power goes out while the page is written to its place. Only its front half is new.",
      ko
        ? "다시 켜면 검사값이 맞지 않는 페이지를 찾아, 따로 둔 사본으로 덮습니다."
        : "After the restart, a page whose checksum does not match is replaced with the spare copy.",
      ko
        ? "따로 둔 자리에 쓰다가 꺼졌다면 어떨까요? 제자리의 옛 페이지는 온전합니다."
        : "And if the power had gone out during the first write? The old page in its place is whole.",
      ko
        ? "그때는 옛 페이지에 로그를 다시 하면 됩니다. 찢어진 사본은 쓰지 않습니다."
        : "Then the log is redone on that old page. The torn copy is not used.",
    ]),
  ];
}

export function describe(s: TornState): string {
  const page = (p: Page) => `LSN ${p.lsn} B=${p.value}`;
  return [
    s.alive ? null : "꺼짐",
    `메모리 ${s.memory ? page(s.memory) : "비었음"}`,
    `제자리 ${page(s.home)}${s.torn === "home" ? " (찢어짐)" : ""}`,
    s.spare ? `따로 둔 자리 ${page(s.spare)}${s.torn === "spare" ? " (찢어짐)" : ""}` : null,
    `로그 ${s.log.map((r) => `${r.copy ? "사본 " : ""}B=${r.value} 끝 ${r.end}`).join(", ")}`,
    s.redoing === null ? null : `다시 하는 기록 끝 ${s.log[s.redoing].end}`,
    s.lost ? "130을 잃음" : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
