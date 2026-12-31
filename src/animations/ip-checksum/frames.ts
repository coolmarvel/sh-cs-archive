// IP 헤더 체크섬 (NET-004, CASE-029). 합과 체크섬을 비트 열여섯 개의 등으로 보인다: 둘을 더하면 등이 모두 켜진다.
// 값은 모두 RFC 1071 의 1의 보수 합을 실제로 계산한 것이다.
import type { Scenario } from "@/components/stage/scenario";
import { bitsOf, hexOf } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { HELLO, headerBytes, headerChecksum, onesSum, words } from "../ipv4-header/model";

/** 헤더의 16비트 단어 열 개 가운데 TTL 과 체크섬이 든 자리 */
export const TTL_WORD = 4;
export const SUM_WORD = 5;

export interface SumState {
  /** 헤더를 16비트씩 자른 단어 열 개 */
  words: readonly number[];
  /** 이번 단계에 바뀐 단어. damaged 는 길에서 망가진 것 */
  changed: readonly number[];
  damaged: boolean;
  /** 단어를 모두 더한 1의 보수 합. 아직 더하지 않았으면 null */
  sum: number | null;
  /** 합을 뒤집은 값(체크섬)을 아래 줄에 보이나 */
  flipped: boolean;
  verdict: "pass" | "fail" | null;
  /** 헤더가 지금 있는 곳 */
  place: "make" | "R1" | "R2" | "B";
}

export const bits = (n: number) => bitsOf(n, 16);

export function describe(s: SumState): string {
  const ttl = s.words[TTL_WORD] >> 8;
  const sum = s.sum === null ? "not added" : hexOf(s.sum, 4);
  return `${s.place}: TTL ${ttl}, checksum ${hexOf(s.words[SUM_WORD], 4)} | sum ${sum} = ${s.sum === null ? "" : bits(s.sum)}${s.flipped ? ` | flipped ${hexOf(~s.sum! & 0xffff, 4)}` : ""}${s.verdict ? ` | ${s.verdict}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<SumState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const recorder = (first: SumState) => {
    const frames: Frame<SumState>[] = [];
    let s = first;
    const push = (change: Partial<SumState>, ko: string, en: string) => {
      s = { ...s, changed: [], damaged: false, ...change };
      frames.push({ state: s, caption: say(ko, en) });
    };
    const swap = (i: number, value: number) => s.words.map((w, j) => (j === i ? value : w));
    return { frames, push, swap, words: () => s.words };
  };

  const blank = words(headerBytes(HELLO));
  const made = recorder({
    words: blank,
    changed: [],
    damaged: false,
    sum: null,
    flipped: false,
    verdict: null,
    place: "make",
  });
  made.push(
    {},
    "HELLO 패킷의 헤더 20바이트를 둘씩 묶은 열 조각입니다. 체크섬 칸은 0 입니다.",
    "The 20 header bytes of the HELLO packet, in pairs: ten pieces. The checksum field is 0.",
  );
  const sum = onesSum(blank);
  made.push(
    { sum },
    "모두 더하면 C354 입니다. 넘친 자리는 맨 아래에 다시 더했습니다. 켜진 등이 1 입니다.",
    "They add up to C354, with the overflow added back in at the low end. A lit lamp is a 1.",
  );
  made.push(
    { flipped: true },
    "등을 모두 뒤집은 3CAB 가 체크섬입니다. 합이 꺼진 자리만 켜져 있습니다.",
    "Flip every lamp and you get 3CAB, the checksum: lit exactly where the sum is dark.",
  );
  const checksum = headerChecksum(HELLO);
  made.push(
    { words: made.swap(SUM_WORD, checksum), changed: [SUM_WORD], flipped: false },
    "3CAB 를 비워 둔 칸에 적어 보냅니다.",
    "3CAB goes into the field left at 0, and the packet leaves.",
  );
  made.push(
    { sum: onesSum(made.words()), verdict: "pass", place: "B" },
    "받는 쪽은 체크섬까지 더합니다. 등이 모두 켜지면 통과입니다.",
    "The receiver adds everything, checksum included. All lamps lit means it passes.",
  );
  // 길에서 비트 하나가 꺼졌다: 7114 -> 7104
  const broken = made.swap(9, made.words()[9] & ~0x0010);
  made.push(
    { words: broken, changed: [9], damaged: true, sum: onesSum(broken), verdict: "fail" },
    "길에서 7114 의 비트 하나가 꺼져 7104 가 되면, 등도 꺼집니다. 버립니다.",
    "If one bit of 7114 is lost on the way and it becomes 7104, a lamp goes dark: discard it.",
  );
  const sound = made.swap(9, blank[9]);
  made.push(
    { words: sound, sum: onesSum(sound), verdict: "pass" },
    "정리하면, 등 열여섯 개가 모두 켜진 헤더만 받습니다. 데이터는 검사하지 않았습니다.",
    "So only a header that lights all sixteen lamps is accepted. The data was not checked.",
  );

  const header = (ttl: number, kept?: number) =>
    words(headerBytes({ ...HELLO, ttl }, kept ?? headerChecksum({ ...HELLO, ttl })));
  const arrive = header(64);
  const hop = recorder({
    words: arrive,
    changed: [],
    damaged: false,
    sum: onesSum(arrive),
    flipped: false,
    verdict: "pass",
    place: "R1",
  });
  hop.push(
    {},
    "같은 헤더가 첫째 라우터에 왔습니다. 등이 모두 켜져 있으니 통과입니다.",
    "The same header has reached the first router. Every lamp is lit, so it passes.",
  );
  const stale = header(63, checksum);
  hop.push(
    { words: stale, changed: [TTL_WORD], sum: onesSum(stale), verdict: null },
    "TTL 이 64 에서 63, 곧 40 에서 3F 가 되어 4006 이 3F06 이 되자 등 하나가 꺼집니다.",
    "The TTL goes from 64 to 63, or 40 to 3F, so 4006 becomes 3F06. One lamp goes dark.",
  );
  hop.push(
    { verdict: "fail" },
    "이대로 넘기면 다음 라우터가 망가진 패킷으로 보고 버립니다.",
    "Pass it on like this and the next router discards it as damaged.",
  );
  const fixed = header(63);
  hop.push(
    { words: fixed, changed: [SUM_WORD], sum: onesSum(fixed), verdict: "pass" },
    "그래서 체크섬도 3CAB 에서 3DAB 로 고칩니다. 조각이 준 만큼 늘었습니다.",
    "So the checksum is changed as well, from 3CAB to 3DAB: up by what the other piece lost.",
  );
  const next = header(62);
  hop.push(
    {
      words: next,
      changed: [TTL_WORD, SUM_WORD],
      sum: onesSum(next),
      verdict: "pass",
      place: "R2",
    },
    "둘째 라우터도 똑같이 합니다. TTL 은 62(3E), 체크섬은 3EAB 입니다.",
    "The second router does the same. The TTL is now 62, or 3E, and the checksum 3EAB.",
  );
  const last = header(61);
  hop.push(
    {
      words: last,
      changed: [TTL_WORD, SUM_WORD],
      sum: onesSum(last),
      verdict: "pass",
      place: "B",
    },
    "셋째 라우터도 둘을 고쳐 B 에 왔습니다. 홉마다 고친 덕에 등이 모두 켜집니다.",
    "The third router fixed both too, and here is B. Fixed at every hop, it lights every lamp.",
  );
  return [
    { label: say("만들고 검사하기", "Make and check"), frames: made.frames },
    { label: say("라우터에서", "At a router"), frames: hop.frames },
  ];
}
