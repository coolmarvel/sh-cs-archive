// URL 의 글자 (NET-018, CASE-717). 바이트와 % 표기, 자르고 되돌리기, 퓨니코드는 모두 여기서 셈한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { FIRST, PREFIX, dnsName, punycode } from "./punycode";

/** 장면이 바꾸는 글자. 한국어는 세 바이트, 영어 장면의 글자는 두 바이트다 */
export const LETTER: Record<Locale, string> = { ko: "메", en: "é" };
export const WORD = "R&D";
export const HOST = "bücher.example";

export const codeOf = (letter: string) =>
  `U+${letter.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`;
export const bytesOf = (text: string) =>
  Array.from(new TextEncoder().encode(text), (b) => b.toString(16).toUpperCase().padStart(2, "0"));
export const percentOf = (text: string) => bytesOf(text).map((b) => `%${b}`);

/** 쿼리를 읽는 차례: 먼저 & 와 = 에서 자르고, 그다음에 %XX 를 되돌린다 */
export const cutQuery = (query: string) =>
  query.split("&").map((pair) => {
    const [name, value = ""] = pair.split("=");
    return { name, value };
  });
export const readQuery = (query: string) =>
  cutQuery(query).map(({ name, value }) => ({
    name: decodeURIComponent(name),
    value: decodeURIComponent(value),
  }));

const LETTER_STEPS = ["letter", "code", "bytes", "percent", "sent", "bytes-back", "back"] as const;
export interface LetterState {
  kind: "letter";
  letter: string;
  at: (typeof LETTER_STEPS)[number];
}
export const reached = (s: LetterState, step: LetterState["at"]) =>
  LETTER_STEPS.indexOf(s.at) >= LETTER_STEPS.indexOf(step);

export interface QueryState {
  kind: "query";
  /** 쿼리를 이루는 토막 */
  tokens: readonly string[];
  /** 서버가 & 에서 잘랐나 */
  split: boolean;
  /** 이번에 바뀐 토막 */
  lit: number | null;
  /** 서버가 읽은 이름과 값. 아직 안 읽었으면 null */
  read: readonly { name: string; value: string }[] | null;
  mood: "plain" | "bad" | "good";
}

const HOST_STEPS = ["name", "basic", "place", "number", "signs", "prefix", "dns"] as const;
export interface HostState {
  kind: "host";
  at: (typeof HOST_STEPS)[number];
}
export const past = (s: HostState, step: HostState["at"]) =>
  HOST_STEPS.indexOf(s.at) >= HOST_STEPS.indexOf(step);

/** 장면이 쓰는 이름: ü 하나를 빼낸 셈 */
export const [LABEL, REST] = [HOST.split(".")[0], HOST.slice(HOST.indexOf("."))];
export const { basic: BASIC, inserts: INSERTS } = punycode(LABEL);
export const INSERT = INSERTS[0];

export type CharState = LetterState | QueryState | HostState;

export function describe(s: CharState): string {
  if (s.kind === "letter")
    return [
      s.letter,
      ...(reached(s, "code") ? [codeOf(s.letter)] : []),
      ...(reached(s, "bytes") ? [bytesOf(s.letter).join(" ")] : []),
      ...(reached(s, "percent") ? [percentOf(s.letter).join("")] : []),
      ...(reached(s, "sent") ? ["sent"] : []),
      ...(reached(s, "bytes-back") ? ["read as bytes"] : []),
      ...(reached(s, "back") ? [`read as ${s.letter}`] : []),
    ].join(" | ");
  if (s.kind === "query")
    return [
      `?${s.tokens.join("")}`,
      ...(s.split ? ["cut at &"] : []),
      ...(s.read ?? []).map(({ name, value }) => `${name} = ${value || "(empty)"}`),
    ].join(" | ");
  return [
    HOST,
    ...(past(s, "basic") ? [`${BASIC} + ${INSERT.letter}`] : []),
    ...(past(s, "place") ? [`${INSERT.code} at ${INSERT.slot} of ${INSERT.slots}`] : []),
    ...(past(s, "number") ? [`${INSERT.steps}`] : []),
    ...(past(s, "signs") ? [INSERT.signs.map(({ sign }) => sign).join("")] : []),
    ...(past(s, "prefix") ? [PREFIX] : []),
    ...(past(s, "dns") ? [`DNS ${dnsName(HOST)}`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<CharState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const letter = LETTER[locale];
  const bytes = bytesOf(letter);

  const LETTER_WORDS: Record<LetterState["at"], string> = {
    letter: say(
      `요청에 싣는 URL 에는 영문자와 숫자, 몇 가지 기호만 씁니다. ${letter} 는 바꿔 적어야 합니다.`,
      `In a request, a URL holds only plain letters, digits and a few signs. ${letter} has to be converted.`,
    ),
    code: say(
      `글자마다 번호가 있습니다. ${letter} 는 ${codeOf(letter)} 입니다.`,
      `Every character has a number. ${letter} is ${codeOf(letter)}.`,
    ),
    bytes: say(
      `번호를 UTF-8 로 적으면 바이트 셋입니다. ${bytes.join(", ")} 입니다.`,
      `Written in UTF-8, that number becomes two bytes: ${bytes.join(" and ")}.`,
    ),
    percent: say(
      `바이트마다 앞에 % 를 붙여 적습니다. 한 글자가 아홉 글자가 되었습니다.`,
      `Each byte is written with a % in front. One character has turned into six.`,
    ),
    sent: say(
      `요청에 실리는 것은 이것입니다. 주소창은 보기 좋게 ${letter} 로 보여 줍니다.`,
      `This is what the request carries. The address bar still shows a friendly ${letter}.`,
    ),
    "bytes-back": say(
      "서버는 %XX 하나를 바이트 하나로 되돌립니다.",
      "The server turns each %XX back into one byte.",
    ),
    back: say(
      `그 바이트들을 UTF-8 로 읽으면 다시 ${letter} 입니다. 양쪽이 같은 표를 써야 합니다.`,
      `Read those bytes as UTF-8 and ${letter} is back. Both ends have to use the same table.`,
    ),
  };

  const query: Frame<CharState>[] = [];
  let now: QueryState = {
    kind: "query",
    tokens: ["q", "=", ...Array.from(WORD)],
    split: false,
    lit: null,
    read: null,
    mood: "plain",
  };
  const show = (next: Partial<QueryState>, ko: string, en: string) => {
    now = { ...now, lit: null, mood: "plain", ...next };
    query.push({ state: now, caption: say(ko, en) });
  };
  const text = () => now.tokens.join("");
  /** & 자리의 토막을 한 번 바꾼다. 이미 바꾼 것이면 % 가 다시 바뀐다 */
  const again = () => now.tokens.map((t, i) => (i === 3 ? encodeURIComponent(t) : t));
  show(
    {},
    "검색 칸에 R&D 를 적었습니다. 그대로 이어 붙이면 쿼리는 q=R&D 입니다.",
    "Someone searches for R&D. Pasted in as it is, the query becomes q=R&D.",
  );
  show(
    { split: true, read: readQuery(text()), mood: "bad" },
    "서버는 먼저 & 에서 자릅니다. q 의 값은 R 뿐이고, D 는 값이 없는 이름이 됩니다.",
    "The server first cuts at every &. That leaves q with just R, and D becomes a name with no value.",
  );
  show(
    { tokens: again(), split: false, read: null, lit: 3 },
    "그래서 값 안의 & 는 %26 으로 적습니다. 26 은 & 의 바이트입니다.",
    "So an & inside a value is written as %26. 26 is the byte for &.",
  );
  show(
    { read: cutQuery(now.tokens.join("")) },
    "이번에는 자를 & 가 없습니다. 이름 q 에 값 하나가 온전히 남습니다.",
    "Now there is no & to cut at. The name q keeps its value in one piece.",
  );
  show(
    { read: readQuery(text()), mood: "good" },
    "자른 다음에 %26 을 & 로 되돌립니다. 찾을 말은 R&D 입니다.",
    "Only after cutting is %26 turned back into &. The server searches for R&D.",
  );
  show(
    { tokens: again(), read: null, lit: 3 },
    "바꾼 것을 또 바꾸면 사고가 납니다. % 도 %25 로 바뀌어 %2526 이 됩니다.",
    "Encoding twice goes wrong. The % itself becomes %25, which makes %2526.",
  );
  show(
    { read: readQuery(text()), mood: "bad" },
    "서버는 한 번만 되돌려 R%26D 를 찾습니다. 바꾸는 일은 한 번만 합니다.",
    "The server decodes once and searches for R%26D. So encode exactly once.",
  );

  const { code, slots, slot, steps, signs } = INSERT;
  const [first, second, last] = signs;
  const HOST_WORDS: Record<HostState["at"], string> = {
    name: say(
      "호스트 이름은 영문자, 숫자, - 로만 적습니다. ü 는 그대로 보낼 수 없습니다.",
      "Host names use only letters, digits and hyphens. ü cannot be sent as it is.",
    ),
    basic: say(
      `쓸 수 있는 글자만 차례대로 내려 적습니다. ${BASIC} 입니다.`,
      `First copy down the letters that are allowed, in order: ${BASIC}.`,
    ),
    place: say(
      `ü 는 ${code}번 글자이고, 들어갈 자리는 여섯 곳 가운데 ${slot}번입니다. 0번부터 셉니다.`,
      `ü is character ${code}. Of the six places it could go, counted from 0, it belongs in place ${slot}.`,
    ),
    number: say(
      `둘을 수 하나로 합칩니다. ${FIRST}번 글자부터 번호마다 자리 ${slots}개씩 세고 ${slot} 을 더합니다.`,
      `Both go into one number: ${slots} places for each character from ${FIRST} on, then ${slot} more.`,
    ),
    signs: say(
      `${steps} 를 글자로 적습니다. ${first.sign} 는 ${first.value}, ${second.sign} 는 ${second.value}, ${last.sign} 는 ${last.value} 이고 둘째 자리는 ${second.weight}배입니다.`,
      `Now ${steps} in letters: ${first.sign} is ${first.value}, ${second.sign} is ${second.value} times ${second.weight}, and ${last.sign} is ${last.value}.`,
    ),
    prefix: say(
      "- 뒤에 이어 붙이고 맨 앞에 xn-- 를 답니다. 바꾼 이름이라는 표시입니다.",
      "They go after a hyphen, and xn-- in front marks a name that was converted.",
    ),
    dns: say(
      "DNS 에는 이 이름으로 묻습니다. 점마다 따로 바꾸므로 example 은 그대로입니다.",
      "This is the name DNS is asked for. Each part is converted alone, so example stays.",
    ),
  };

  return [
    {
      label: say("글자를 % 로", "A letter to %"),
      frames: LETTER_STEPS.map((at) => ({
        state: { kind: "letter", letter, at },
        caption: LETTER_WORDS[at],
      })),
    },
    { label: say("값 안의 &", "An & in a value"), frames: query },
    {
      label: say("이름은 xn--", "Names use xn--"),
      frames: HOST_STEPS.map((at) => ({ state: { kind: "host", at }, caption: HOST_WORDS[at] })),
    },
  ];
}
