// LSN 은 로그 안의 바이트 위치다. 넣은 위치와 내린 위치의 차이가 아직 메모리에만 있는 양이고,
// 페이지에 찍힌 LSN 까지 로그가 내려가야 그 페이지를 쓴다 (DB-007).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 장면의 로그가 시작하는 자리. 진짜 로그의 위치는 훨씬 큰 수다 */
export const START = 1000;
/** 기록이 차지하는 바이트. 실제 서버에서 숫자 하나를 고친 기록과 확정 기록을 잰 값이다 */
export const BYTES = { change: 72, commit: 40 } as const;

export interface Piece {
  kind: keyof typeof BYTES;
  text: string;
  from: number;
  to: number;
  onDisk: boolean;
}

export interface LsnState {
  pieces: readonly Piece[];
  insert: number;
  flush: number;
  tx: "none" | "works" | "waits" | "committed";
  pages: readonly { name: string; value: string; lsn: number; written: boolean }[];
  /** 지금 디스크에 쓰려는 페이지. ok 는 규칙에 맞는지 */
  trying: { page: string; ok: boolean } | null;
  act: "append" | "flush" | "write" | null;
}

class Tape {
  private pieces: Omit<Piece, "onDisk">[] = [];
  private flushed = START;
  private pages = new Map<string, { value: string; lsn: number; written: boolean }>();
  constructor(private tx: LsnState["tx"] = "none") {}
  get end() {
    return this.pieces.at(-1)?.to ?? START;
  }
  add(kind: Piece["kind"], text: string) {
    this.pieces.push({ kind, text, from: this.end, to: this.end + BYTES[kind] });
    return this;
  }
  /** 페이지를 고치고, 그 기록이 끝나는 위치를 페이지에 찍는다 */
  change(page: string, value: string) {
    this.add("change", `${page}=${value}`);
    this.pages.set(page, { value, lsn: this.end, written: false });
    return this;
  }
  to(tx: LsnState["tx"]) {
    this.tx = tx;
    return this;
  }
  flushTo(lsn: number) {
    this.flushed = lsn;
    return this;
  }
  mayWrite(page: string) {
    return this.pages.get(page)!.lsn <= this.flushed;
  }
  write(page: string) {
    if (this.mayWrite(page)) this.pages.get(page)!.written = true;
    return this;
  }
  view(showPages: boolean, part: Partial<LsnState> = {}): LsnState {
    return {
      pieces: this.pieces.map((p) => ({ ...p, onDisk: p.to <= this.flushed })),
      insert: this.end,
      flush: this.flushed,
      tx: this.tx,
      pages: showPages ? [...this.pages].map(([name, p]) => ({ name, ...p })) : [],
      trying: null,
      act: null,
      ...part,
    };
  }
}

export function scenarios(locale: Locale): Scenario<LsnState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: LsnState[], captions: string[]): Scenario<LsnState> => ({
    label,
    frames: captions.map((caption, i): Frame<LsnState> => ({ state: states[i], caption })),
  });

  const a = new Tape();
  const append = [
    a.view(false),
    a.to("works").change("A", "70").view(false, { act: "append" }),
    a.change("B", "130").view(false, { act: "append" }),
    a
      .to("waits")
      .add("commit", ko ? "확정" : "commit")
      .view(false, { act: "append" }),
    a.flushTo(a.end).to("committed").view(false, { act: "flush" }),
  ];

  const p = new Tape()
    .change("A", "70")
    .change("B", "130")
    .flushTo(START + BYTES.change);
  const asks = (page: string) => ({ page, ok: p.mayWrite(page) });
  const pages = [
    p.view(true),
    p.view(true, { trying: asks("A") }),
    p.write("A").view(true, { act: "write" }),
    p.view(true, { trying: asks("B") }),
    p.flushTo(p.end).view(true, { act: "flush" }),
    p.write("B").view(true, { act: "write" }),
  ];

  return [
    make(ko ? "기록이 붙을 때" : "Adding records", append, [
      ko
        ? "로그의 끝은 1000이고, 거기까지 디스크에 있습니다. 넣은 위치와 내린 위치가 같습니다."
        : "The log ends at 1000 and is on disk up to there. The insert and flush positions agree.",
      ko
        ? "T1 이 A 를 고칩니다. 72바이트짜리 기록이 붙어 넣은 위치가 1072로 갑니다."
        : "T1 changes A. A 72-byte record is added, and the insert position moves to 1072.",
      ko
        ? "B 도 고칩니다. 넣은 위치는 1144, 내린 위치는 그대로 1000입니다."
        : "T1 changes B. The insert position is now 1144. The flush position is still 1000.",
      ko
        ? "확정 기록 40바이트를 붙입니다. T1 은 로그가 1184까지 내려가기를 기다립니다."
        : "The 40-byte commit record goes on. T1 now waits until the log is on disk up to 1184.",
      ko
        ? "내린 위치가 1184에 닿았습니다. 그제야 T1 이 '확정했다' 는 답을 받습니다."
        : "The flush position reaches 1184. Only now is T1 told that it has committed.",
    ]),
    make(ko ? "페이지를 쓸 때" : "Writing a page", pages, [
      ko
        ? "페이지에는 마지막으로 바꾼 기록이 끝난 위치가 찍힙니다. A 는 1072, B 는 1144입니다."
        : "Each page is stamped with where its latest record ends: 1072 for A and 1144 for B.",
      ko
        ? "A 를 디스크에 쓰려 합니다. 로그가 1072까지 내려가 있으니 써도 됩니다."
        : "Page A is about to be written. The log is on disk up to 1072, so that is allowed.",
      ko
        ? "A 를 썼습니다. 메모리의 A 는 이제 디스크에도 똑같이 있어 회색입니다."
        : "Page A has been written. Its copy in memory is now the same as on disk, so it turns gray.",
      ko
        ? "이번에는 B 입니다. 1144까지는 아직 내려가지 않았으니 지금 쓰면 안 됩니다."
        : "Now page B. The log is not on disk up to 1144 yet, so B must not be written.",
      ko ? "먼저 로그를 1144까지 내립니다." : "So the log is flushed up to 1144 first.",
      ko
        ? "이제 B 를 씁니다. 디스크의 페이지가 디스크의 로그보다 앞서는 일은 없습니다."
        : "Now B is written. A page on disk is never ahead of the log on disk.",
    ]),
  ];
}

export function describe(s: LsnState): string {
  const log = s.pieces
    .map((p) => `${p.text} ${p.from}~${p.to}${p.onDisk ? "" : "(메모리)"}`)
    .join(", ");
  const tx = { none: null, works: "T1 고치는 중", waits: "T1 기다림", committed: "T1 확정" }[s.tx];
  const pages = s.pages
    .map((p) => `${p.name} LSN ${p.lsn}${p.written ? " 디스크에 씀" : ""}`)
    .join(", ");
  const trying = s.trying ? `${s.trying.page} ${s.trying.ok ? "써도 됨" : "아직 안 됨"}` : null;
  return [log || "로그 비었음", `넣은 ${s.insert} 내린 ${s.flush}`, tx, pages, trying]
    .filter(Boolean)
    .join(" / ");
}
