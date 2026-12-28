// 제3정규형이 봐주는 되풀이, 더 나누면 지킬 표가 없어지는 규칙, 둘 다 지키는 방법 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { UNA } from "@/animations/functional-dependency/frames";
import { JON, MIA, type Word } from "@/animations/update-anomalies/ledger";

const MATH: Word = { ko: "수학", en: "math" };
const ENGLISH: Word = { ko: "영어", en: "English" };
export const SCIENCE: Word = { ko: "과학", en: "science" };
export const KANG: Word = { ko: "강", en: "Kang" };
const SEO: Word = { ko: "서", en: "Seo" };
export const YOON: Word = { ko: "윤", en: "Yoon" };

/** 수강 표의 한 줄. id 는 줄이 옮겨 가도 바뀌지 않는 이름이다 */
export interface Lesson {
  id: number;
  student: Word;
  subject: Word;
  teacher: Word;
}
export type Col = "student" | "subject" | "teacher";
export type PartName = "classes" | "pairs" | "teachers" | "joined";
export interface Part {
  name: PartName;
  cols: readonly Col[];
  keys: readonly Col[];
  rows: readonly Lesson[];
}

export const LESSONS: readonly Lesson[] = [
  { id: 1, student: MIA, subject: MATH, teacher: KANG },
  { id: 2, student: MIA, subject: ENGLISH, teacher: SEO },
  { id: 3, student: JON, subject: MATH, teacher: YOON },
  { id: 4, student: UNA, subject: MATH, teacher: KANG },
];
const EVERY: readonly Col[] = ["student", "subject", "teacher"];

/** 고른 열의 값이 모두 같은 줄은 먼저 나온 하나만 남긴다 (SELECT DISTINCT) */
export const project = (rows: readonly Lesson[], cols: readonly Col[]): Lesson[] =>
  rows.filter((r, i) => rows.findIndex((x) => cols.every((c) => x[c] === r[c])) === i);

/** 그 열들의 값이 같은데 다른 열의 값이 다른 줄의 번호. 비어 있으면 규칙이 지켜진 것이다 */
export const broken = (rows: readonly Lesson[], left: readonly Col[], right: Col): number[] =>
  rows
    .filter((r) => rows.some((x) => left.every((c) => x[c] === r[c]) && x[right] !== r[right]))
    .map((r) => r.id);

export interface BcnfState {
  /** 수강 표 하나, 나눈 두 표, 다시 이은 결과, 수강 표와 선생님 표를 함께 둔 것 */
  view: "one" | "split" | "joined" | "kept";
  rows: readonly Lesson[];
  /** 거절된 줄. 표에는 들어가지 않는다 */
  refused: Lesson | null;
  /** 칸 이름과 색. 적지 않은 칸은 회색 */
  tones: Record<string, Tone>;
  /** (학생, 과목) -> 선생님, 선생님 -> 과목 규칙의 색 */
  rules: { pair: Tone; teacher: Tone };
  /** 외래 키를 보여 줄 수강 표의 줄 */
  link: number | null;
  /** 세 열을 모두 키에 드는 열로 칠하나 */
  allKeys: boolean;
  verdict: "3nf" | "bcnf" | "not" | null;
}

export function partsOf(s: Pick<BcnfState, "view" | "rows" | "refused" | "allKeys">): Part[] {
  const rows = s.refused ? [...s.rows, s.refused] : s.rows;
  const one: Part = {
    name: "classes",
    cols: EVERY,
    keys: s.allKeys ? EVERY : ["student", "subject"],
    rows,
  };
  const teachers: Part = {
    name: "teachers",
    cols: ["teacher", "subject"],
    keys: ["teacher"],
    rows: project(s.rows, ["teacher", "subject"]),
  };
  switch (s.view) {
    case "one":
      return [one];
    case "kept":
      return [one, teachers];
    case "split":
      return [
        { name: "pairs", cols: ["student", "teacher"], keys: ["student", "teacher"], rows: s.rows },
        teachers,
      ];
    case "joined":
      return [{ name: "joined", cols: EVERY, keys: [], rows: s.rows }];
  }
}

/** 같은 칸은 어느 표에 있든 이름이 같다. 곁에 새로 적는 칸만 이름이 다르다 */
export const cellKey = (view: BcnfState["view"], name: PartName, col: Col, id: number) =>
  name !== "teachers"
    ? `${col}-${id}`
    : col === "teacher"
      ? `who-${id}`
      : view === "split"
        ? `subject-${id}`
        : `field-${id}`;

const paint = (ids: readonly number[], cols: readonly string[], tone: Tone) =>
  Object.fromEntries(ids.flatMap((id) => cols.map((c) => [`${c}-${id}`, tone]))) as Record<
    string,
    Tone
  >;

export function scenarios(locale: Locale): Scenario<BcnfState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: BcnfState[], captions: string[]): Scenario<BcnfState> => ({
    label,
    frames: captions.map((caption, i): Frame<BcnfState> => ({ state: states[i], caption })),
  });
  const ids = LESSONS.map((r) => r.id);
  const base: BcnfState = {
    view: "one",
    rows: LESSONS,
    refused: null,
    tones: {},
    rules: { pair: "dark", teacher: "dark" },
    link: null,
    allKeys: false,
    verdict: null,
  };

  const again = paint([4], ["subject"], "danger");
  const pass: BcnfState[] = [
    { ...base, rules: { pair: "active", teacher: "dark" }, tones: paint([1], EVERY, "active") },
    {
      ...base,
      rules: { pair: "dark", teacher: "active" },
      tones: paint([1], ["teacher", "subject"], "active"),
    },
    { ...base, rules: { pair: "dark", teacher: "danger" }, tones: again },
    { ...base, tones: paint(ids, ["student", "teacher"], "violet") },
    {
      ...base,
      allKeys: true,
      rules: { pair: "dark", teacher: "danger" },
      tones: again,
      verdict: "3nf",
    },
    {
      ...base,
      allKeys: true,
      rules: { pair: "done", teacher: "danger" },
      tones: again,
      verdict: "not",
    },
  ];

  const moved = { ...paint([1, 2, 3], ["who", "subject"], "teal") };
  const extra: Lesson = { id: 5, student: MIA, subject: MATH, teacher: YOON };
  const more = [...LESSONS, extra];
  const two: BcnfState[] = [
    { ...base, rules: { pair: "dark", teacher: "active" }, tones: paint(ids, ["subject"], "teal") },
    { ...base, view: "split", rules: { pair: "dark", teacher: "active" }, tones: moved },
    {
      ...base,
      view: "split",
      rules: { pair: "dark", teacher: "done" },
      tones: {},
      verdict: "bcnf",
    },
    {
      ...base,
      view: "split",
      rows: more,
      rules: { pair: "dark", teacher: "done" },
      tones: paint([5], ["student", "teacher"], "focus"),
    },
    {
      ...base,
      view: "joined",
      rows: more,
      rules: { pair: "danger", teacher: "done" },
      tones: paint(broken(more, ["student", "subject"], "teacher"), EVERY, "danger"),
    },
  ];

  const kept: BcnfState = { ...base, view: "kept" };
  const late = LESSONS.map((r) => (r.teacher === KANG ? { ...r, subject: SCIENCE } : r));
  const wrong: Lesson = { id: 6, student: JON, subject: SCIENCE, teacher: KANG };
  const both: BcnfState[] = [
    { ...kept, tones: paint([1, 2, 3], ["who", "field"], "teal") },
    {
      ...kept,
      link: 1,
      rules: { pair: "dark", teacher: "active" },
      tones: {
        ...paint([1], ["subject", "teacher"], "active"),
        ...paint([1], ["who", "field"], "active"),
      },
    },
    {
      ...kept,
      refused: wrong,
      rules: { pair: "dark", teacher: "done" },
      tones: paint([6], EVERY, "danger"),
    },
    {
      ...kept,
      refused: extra,
      rules: { pair: "done", teacher: "dark" },
      tones: paint([5], EVERY, "danger"),
    },
    {
      ...kept,
      rows: late,
      rules: { pair: "done", teacher: "done" },
      tones: { "field-1": "focus", ...paint([1, 4], ["subject"], "focus") },
    },
  ];

  return [
    make(ko ? "봐주는 되풀이" : "The repeat that passes", pass, [
      ko
        ? "학원의 수강 표입니다. 학생과 과목을 알면 선생님이 한 명으로 정해집니다."
        : "Classes at a tutoring school. Student and subject together determine one teacher.",
      ko
        ? "선생님은 저마다 한 과목만 맡습니다. 선생님을 알면 과목도 정해집니다."
        : "Each teacher takes one subject only. So the teacher determines the subject.",
      ko
        ? "강 선생님이 수학을 맡는다는 것을 두 번 적었습니다. 되풀이입니다."
        : "That Kang teaches math is written twice. This is a repeat.",
      ko
        ? "학생과 선생님을 알아도 줄 하나가 정해집니다. 후보 키가 하나 더 있습니다."
        : "Student and teacher also identify one row. There is a second candidate key.",
      ko
        ? "세 열이 모두 어느 후보 키에 듭니다. 제3정규형은 이런 열을 봐줍니다."
        : "Every column is part of some candidate key. Third normal form lets such columns pass.",
      ko
        ? "BCNF 는 봐주지 않습니다. 둘째 규칙의 왼쪽인 선생님이 슈퍼키가 아닙니다."
        : "BCNF does not. The left side of the second rule, teacher, is not a superkey.",
    ]),
    make(ko ? "나누면" : "Splitting it", two, [
      ko
        ? "선생님이 정하는 과목을 떼어 내겠습니다."
        : "The teacher determines the subject. We move it out.",
      ko
        ? "선생님과 함께 새 표로 옮깁니다. 강 선생님의 똑같은 두 줄은 하나가 됩니다."
        : "It goes into a new table with the teacher. The two equal rows of Kang become one.",
      ko
        ? "되풀이가 없어졌습니다. 이제 두 표 모두 BCNF 입니다."
        : "The repeat is gone. Both tables are now in BCNF.",
      ko
        ? "민지에게 윤 선생님을 더 붙입니다. 어느 표도 막지 않습니다."
        : "Now Mia gets Yoon as well. Neither table objects.",
      ko
        ? "다시 이으면 민지의 수학 선생님이 둘입니다. 첫째 규칙이 깨졌습니다."
        : "Join them, and Mia has two math teachers. The first rule is broken.",
    ]),
    make(ko ? "둘 다 지키려면" : "Keeping both rules", both, [
      ko
        ? "이번에는 수강 표를 그대로 두고, 선생님의 과목을 적은 표를 곁에 둡니다."
        : "This time the class table stays whole. Next to it, a table holds the subject of each teacher.",
      ko
        ? "수강 표의 과목과 선생님은 선생님 표에 있는 짝만 받습니다. 외래 키입니다."
        : "The class table only takes pairs that are in the teacher table. That is a foreign key.",
      ko
        ? "준호의 과학을 강 선생님으로 적어 봅니다. 그런 짝이 없어 거절됩니다."
        : "We try Kang as the science teacher of Jon. There is no such pair, so it is refused.",
      ko
        ? "민지의 수학에 윤 선생님을 더 적어 봅니다. 이미 있는 키라 거절됩니다."
        : "We try Yoon as another math teacher of Mia. That key is taken, so it is refused.",
      ko
        ? "강 선생님이 과학으로 옮기면 한 칸만 고칩니다. 사본 둘은 따라 바뀝니다."
        : "Kang moves to science. We change one cell, and the two copies follow.",
    ]),
  ];
}

const NAME: Record<PartName, string> = {
  classes: "수강 표",
  pairs: "학생과 선생님",
  teachers: "선생님 표",
  joined: "다시 이은 결과",
};
export function describe(s: BcnfState): string {
  const marks = Object.entries(s.tones).map(([k, t]) => `${k} ${t}`);
  return [
    ...partsOf(s).map(
      (p) =>
        `${NAME[p.name]} ${p.rows.map((r) => p.cols.map((c) => r[c].ko).join(" ")).join(", ")}`,
    ),
    s.refused ? "마지막 줄은 거절됨" : null,
    marks.length ? marks.join(", ") : null,
    s.allKeys ? "세 열이 모두 키에 듦" : null,
    s.verdict && { "3nf": "제3정규형", bcnf: "BCNF", not: "BCNF 가 아님" }[s.verdict],
  ]
    .filter(Boolean)
    .join(" / ");
}
