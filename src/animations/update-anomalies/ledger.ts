// 주문을 한 표에 적은 장부와 그것을 나눈 두 표 (DB-009). 정규화 묶음의 장면들이 이름과 셈을 함께 쓴다.

/** 두 언어로 적은 값 하나 */
export interface Word {
  ko: string;
  en: string;
}
export const say = (w: Word, ko: boolean) => (ko ? w.ko : w.en);

export const MIA: Word = { ko: "민지", en: "Mia" };
export const JON: Word = { ko: "준호", en: "Jon" };
export const SUE: Word = { ko: "서연", en: "Sue" };
export const SEOUL: Word = { ko: "서울", en: "Seoul" };
export const BUSAN: Word = { ko: "부산", en: "Busan" };
export const JEJU: Word = { ko: "제주", en: "Jeju" };
export const DAEGU: Word = { ko: "대구", en: "Daegu" };
export const PEN: Word = { ko: "펜", en: "pen" };
export const CUP: Word = { ko: "컵", en: "cup" };
export const BAG: Word = { ko: "가방", en: "bag" };

/** 장부의 한 줄. id 는 줄이 옮겨 가도 바뀌지 않는 이름이다. 값이 null 이면 빈칸 */
export interface Row {
  id: number;
  no: number | null;
  item: Word | null;
  who: Word;
  city: Word;
}
export interface Person {
  who: Word;
  city: Word;
}

export const SHEET: readonly Row[] = [
  { id: 1, no: 1, item: PEN, who: MIA, city: SEOUL },
  { id: 2, no: 2, item: CUP, who: JON, city: BUSAN },
  { id: 3, no: 3, item: BAG, who: MIA, city: SEOUL },
  { id: 4, no: 4, item: PEN, who: MIA, city: SEOUL },
];

/** 그 손님의 도시로 적힌 값들. 같은 값은 한 번만 (SELECT DISTINCT) */
export function citiesOf(rows: readonly { who: Word; city: Word }[], who: Word): Word[] {
  return [...new Set(rows.filter((r) => r.who === who).map((r) => r.city))];
}

/** 고른 줄의 도시만 고친다 */
export const move = <R extends { city: Word }>(
  rows: readonly R[],
  city: Word,
  hit: (r: R) => boolean,
) => rows.map((r) => (hit(r) ? { ...r, city } : r));

/** 손님 이야기만 떼어 낸 표. 같은 줄은 하나로 합친다 */
export function peopleOf(rows: readonly Row[]): Person[] {
  const out: Person[] = [];
  for (const { who, city } of rows)
    if (!out.some((p) => p.who === who && p.city === city)) out.push({ who, city });
  return out;
}
