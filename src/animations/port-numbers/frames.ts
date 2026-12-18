// 포트 번호와 세 범위 (NET-013). 컴퓨터는 건물, 포트는 번호 붙은 문, IANA 의 세 범위는 층이다.
// 층의 문 수는 범위의 두 끝에서 셈한다. 자바로 치면 RANGES 는 static final 상수 표다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type FloorId = "system" | "user" | "dynamic";

/** RFC 6335 6절의 세 범위. 1층부터 */
export const RANGES: Record<FloorId, { from: number; to: number }> = {
  system: { from: 0, to: 1023 },
  user: { from: 1024, to: 49151 },
  dynamic: { from: 49152, to: 65535 },
};
export const FLOORS: readonly FloorId[] = ["system", "user", "dynamic"];

export const sizeOf = (id: FloorId) => RANGES[id].to - RANGES[id].from + 1;
export const floorOf = (port: number): FloorId => FLOORS.find((id) => port <= RANGES[id].to)!;

/** 장면에 보이는 문. 이름은 IANA 등록부의 서비스다. 동적 포트에는 이름이 없다 */
export const DOORS: readonly { port: number; service: string | null }[] = [
  { port: 22, service: "SSH" },
  { port: 80, service: "HTTP" },
  { port: 443, service: "HTTPS" },
  { port: 3306, service: "MySQL" },
  { port: 5432, service: "PostgreSQL" },
  { port: 8080, service: "HTTP-ALT" },
  { port: 50000, service: null },
  { port: 55000, service: null },
  { port: 60000, service: null },
];

export interface PortNumbersState {
  /** 지붕에 번호의 범위를 적었나 */
  counted: boolean;
  /** 층 이름이 보이나 */
  floors: boolean;
  /** 지금 보는 층 */
  look: FloorId | null;
  /** 번호가 보이는 문의 층 */
  open: readonly FloorId[];
  locked: boolean;
  borrowed: number | null;
  /** 층마다 문 수를 더하는 마지막 장면 */
  sum: boolean;
}

export function describe(s: PortNumbersState): string {
  const doors = DOORS.filter((d) => s.open.includes(floorOf(d.port)));
  return [
    s.counted ? "ports 0-65535" : "a computer as a building",
    s.floors
      ? FLOORS.map((id) => `${id} ${RANGES[id].from}-${RANGES[id].to}`).join(", ")
      : "unnamed floors",
    ...(s.look ? [`looking at ${s.look}`] : []),
    ...(doors.length ? [doors.map((d) => `${d.port} ${d.service ?? "no name"}`).join(", ")] : []),
    ...(s.locked ? ["system floor needs privilege"] : []),
    ...(s.borrowed ? [`${s.borrowed} borrowed`] : []),
    ...(s.sum
      ? [`${FLOORS.map(sizeOf).join(" + ")} = ${FLOORS.reduce((a, id) => a + sizeOf(id), 0)}`]
      : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<PortNumbersState>[] {
  const frames: Frame<PortNumbersState>[] = [];
  let s: PortNumbersState = {
    counted: false,
    floors: false,
    look: null,
    open: [],
    locked: false,
    borrowed: null,
    sum: false,
  };
  const push = (next: Partial<PortNumbersState>, ko: string, en: string) => {
    s = { ...s, ...next };
    frames.push({ state: s, caption: locale === "ko" ? ko : en });
  };
  push(
    {},
    "컴퓨터를 건물로, 포트를 번호 붙은 문으로 봅니다. 문은 층마다 셋만 그렸습니다.",
    "Picture a computer as a building and ports as numbered doors. Only three doors per floor are drawn.",
  );
  push(
    { counted: true },
    "번호는 16비트입니다. 그래서 0 부터 65535 까지 모두 65,536개입니다.",
    "A port number has 16 bits, so it runs from 0 to 65535: 65,536 numbers in all.",
  );
  push(
    { floors: true },
    "번호 명부를 맡은 IANA 는 이 번호를 세 층으로 나눕니다.",
    "IANA, which keeps the register of numbers, splits them into three floors.",
  );
  push(
    { look: "system", open: ["system"] },
    "1층은 시스템 포트입니다. 22 는 SSH, 80 은 HTTP, 443 은 HTTPS 입니다.",
    "The ground floor is the system ports. 22 is SSH, 80 is HTTP, 443 is HTTPS.",
  );
  push(
    { locked: true },
    "리눅스에서 1층의 문을 여는 데는 따로 권한이 필요합니다.",
    "On Linux, opening a door on the ground floor takes a special privilege.",
  );
  push(
    { look: "user" },
    "2층은 사용자 포트입니다. 신청하면 IANA 가 명부에 이름을 적습니다.",
    "Floor two is the user ports. Apply, and IANA enters a name in the register.",
  );
  push(
    { open: ["system", "user"] },
    "3306 은 MySQL, 5432 는 PostgreSQL, 8080 은 HTTP 의 예비 번호입니다.",
    "3306 is MySQL, 5432 is PostgreSQL, and 8080 is the alternate number for HTTP.",
  );
  push(
    { look: "dynamic", open: FLOORS },
    "3층은 동적 포트입니다. 누구에게도 배정하지 않아 문에 이름이 없습니다.",
    "The top floor is the dynamic ports. They are never assigned, so no door has a name.",
  );
  push(
    { borrowed: DOORS[6].port },
    "프로그램이 빈 번호를 잠깐 빌렸다가 돌려줍니다. 지금은 50000번입니다.",
    "Programs borrow a free number here for a while. Right now it is 50000.",
  );
  push(
    { look: null, borrowed: null, sum: true },
    "세 층의 번호를 더하면 처음의 65,536개가 됩니다.",
    "Add up the three floors and you are back at 65,536 numbers.",
  );
  return [{ label: locale === "ko" ? "포트 번호" : "Port numbers", frames }];
}
