// MAC 주소 읽기 (NET-005). 첫 장면은 여섯 바이트를 덩이마다 읽고, 첫 바이트를 비트로 펼쳐 여덟 비트를 모두 설명한 뒤 48비트로 모은다.
// 둘째 장면은 첫 바이트의 맨 아래 두 비트로 "누가 받나"와 "누가 정했나"를 읽는다. 값은 read 가 주소에서 셈한다.
import { bits } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** RFC 9542 2.1.4절의 문서용 주소. 앞 세 바이트 00-00-5E 는 IANA 가 받은 OUI */
export const DOC_MAC = "00:00:5e:00:53:02";

export interface MacBits {
  bytes: readonly string[];
  /** 첫 바이트의 비트 여덟 개, 왼쪽이 맨 위 비트 */
  first: string;
  /** 그룹 비트: 1 이면 여러 인터페이스에게 */
  group: 0 | 1;
  /** 로컬 비트: 1 이면 관리자가 정한 주소 */
  local: 0 | 1;
  reach: "one" | "some" | "all";
}

export function read(mac: string): MacBits {
  const bytes = mac.split(":");
  const first = parseInt(bytes[0], 16);
  const group = (first & 0x01) as 0 | 1;
  const local = ((first & 0x02) >> 1) as 0 | 1;
  const all = bytes.every((b) => b === "ff");
  return {
    bytes,
    first: bits(first),
    group,
    local,
    reach: all ? "all" : group ? "some" : "one",
  };
}

/** 바이트를 읽는 덩이: 회사 번호(0 ~ 2), 문서용 묶음(3, 4), 묶음 안의 번호(5) */
export type Part = "prefix" | "pool" | "number";
export const PART_OF: readonly Part[] = ["prefix", "prefix", "prefix", "pool", "pool", "number"];

/** 48비트를 뜻으로 나눈 띠. 표시 두 비트는 첫 바이트의 맨 아래에 있어 회사 번호 사이에 낀다 */
export const STRIP = [
  { id: "company-a", bits: 6, kind: "company" },
  { id: "flags", bits: 2, kind: "flags" },
  { id: "company-b", bits: 16, kind: "company" },
  { id: "own", bits: 24, kind: "own" },
] as const;

export interface PartsState {
  view: "parts";
  bytes: readonly string[];
  /** 지금 보는 곳 */
  look:
    "prefix" | "rest" | "pool" | "number" | "bits" | "group" | "local" | "others" | "sum" | null;
  /** 여기까지 본 덩이 (색이 남는다) */
  seen: readonly Part[];
  bits: string | null;
}

export interface ReachState {
  view: "reach";
  mac: string;
  group: 0 | 1;
  local: 0 | 1;
  /** 받는 PC 의 번호 (0 ~ 3) */
  lit: readonly number[];
}

export type MacState = PartsState | ReachState;

export const PCS = 4;
/** 이 주소의 주인, 멀티캐스트 모임에 든 기계 (장면의 설정) */
const OWNER = [1];
const MEMBERS = [1, 2];

export function describe(s: MacState): string {
  if (s.view === "parts")
    return `${s.bytes.join(":")} | look ${s.look ?? "whole"}${s.bits ? ` | first byte ${s.bits}` : ""}`;
  return `${s.mac} | group bit ${s.group} | local bit ${s.local} | received by ${s.lit.length} of ${PCS}`;
}

export function scenarios(locale: Locale): Scenario<MacState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const parts: Frame<MacState>[] = [];
  const doc = read(DOC_MAC);
  let s: PartsState = { view: "parts", bytes: doc.bytes, look: null, seen: [], bits: null };
  const look = (next: Partial<PartsState>, ko: string, en: string) => {
    s = { ...s, ...next };
    parts.push({ state: s, caption: say(ko, en) });
  };
  look(
    {},
    "MAC 주소는 6바이트입니다. 앞에서부터 한 덩이씩 읽어 봅니다.",
    "A MAC address is 6 bytes. Let us read it piece by piece from the front.",
  );
  look(
    { look: "prefix", seen: ["prefix"] },
    "앞 셋은 회사 번호입니다. 이 번호를 쓰는 카드는 모두 여기까지 같습니다.",
    "The first three are a company's number. Every card under this number starts the same.",
  );
  look(
    { look: "rest" },
    "뒤 셋은 번호를 받은 회사가 겹치지 않게 매깁니다.",
    "The last three are filled in by that company, without repeating any.",
  );
  look(
    { look: "pool", seen: ["prefix", "pool"] },
    "IANA 는 그중 00 53 을 문서의 예시용 묶음으로 떼어 두었습니다.",
    "IANA set the block 00 53 aside for examples in documents.",
  );
  look(
    { look: "number", seen: ["prefix", "pool", "number"] },
    "마지막 02 는 그 묶음 안의 번호입니다. 00 부터 ff 까지 256개가 있습니다.",
    "The last one, 02, is a number in that block. There are 256 of them, 00 to ff.",
  );
  look(
    { look: "bits", bits: doc.first },
    "첫 바이트를 비트 여덟 개로 펼칩니다. 여기에 표시 둘이 들어 있습니다.",
    "Now unfold the first byte into its eight bits. Two of them are flags.",
  );
  look(
    { look: "group" },
    "맨 아래 비트는 받을 곳의 수입니다. 0 이면 한 곳, 1 이면 여럿입니다.",
    "The lowest bit says how many receive it: 0 means one interface, 1 means many.",
  );
  look(
    { look: "local" },
    "그 위 비트는 정한 사람입니다. 0 이면 번호를 받은 회사, 1 이면 관리자입니다.",
    "The bit above says who chose it: 0 the company that owns the number, 1 an administrator.",
  );
  look(
    { look: "others" },
    "로컬 비트가 0 이면 나머지 여섯은 따로 뜻 없이, 옆의 00 5e 와 함께 회사 번호입니다.",
    "When the local bit is 0, the other six mean nothing alone. With 00 5e they are the company's number.",
  );
  look(
    { look: "sum", bits: null },
    "모두 48비트입니다. 표시 2, 회사 번호 6 + 16 = 22, 회사가 매긴 번호 24 입니다.",
    "That makes 48 bits: 2 flags, 6 + 16 = 22 for the company, and 24 set by the company.",
  );

  const reach: Frame<MacState>[] = [];
  const to = (mac: string, ko: string, en: string) => {
    const b = read(mac);
    const lit =
      b.reach === "all"
        ? Array.from({ length: PCS }, (_, i) => i)
        : b.reach === "some"
          ? MEMBERS
          : OWNER;
    reach.push({
      state: { view: "reach", mac, group: b.group, local: b.local, lit },
      caption: say(ko, en),
    });
  };
  to(
    DOC_MAC,
    "두 비트가 모두 0 입니다. 회사가 매긴 주소이고, 한 곳만 받습니다.",
    "Both bits are 0: an address set by a company, received by one interface.",
  );
  to(
    "02:00:00:00:00:0a",
    "02 로 시작하면 로컬 비트가 1 입니다. 관리자가 정한, 한 곳의 주소입니다.",
    "Starting with 02, the local bit is 1: one interface, with an address an administrator chose.",
  );
  to(
    "01:00:5e:00:00:fb",
    "01 로 시작하면 그룹 비트가 1 입니다. 그 모임에 든 곳이 모두 받습니다.",
    "Starting with 01, the group bit is 1: every interface in that group receives it.",
  );
  to(
    "ff:ff:ff:ff:ff:ff",
    "모든 비트가 1 이면 브로드캐스트입니다. 같은 네트워크의 모두가 받습니다.",
    "All bits are 1: this is broadcast, received by everyone on the same network.",
  );

  return [
    { label: say("주소의 짜임", "The parts"), frames: parts },
    { label: say("누가 받나", "Who receives"), frames: reach },
  ];
}
