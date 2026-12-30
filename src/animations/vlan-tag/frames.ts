// 태그와 트렁크 (NET-016, CASE-707): 선 하나로 여러 VLAN 을 나르려고 프레임에 번호를 끼워 보낸다.
// 첫째와 셋째 장면은 trunk.ts 의 규칙을 그대로 돌린다. 둘째 장면은 태그 4바이트를 비트로 편다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { describeTrunk, trunkStory, type Ends, type TrunkState } from "./trunk";

/** 태그의 앞 2바이트: 여기 태그가 있다는 표시 (TPID) */
export const MARK = "8100";
/** 태그의 뒤 2바이트: 급한 정도 3비트, 먼저 버려도 되나 1비트, VLAN 번호 12비트 */
export const packTag = (vlan: number, priority = 0, drop = 0) =>
  (priority << 13) | (drop << 12) | vlan;
export const vlanOf = (tci: number) => tci & 0x0fff;
export const hex = (n: number) => n.toString(16).padStart(4, "0");
/** 0 은 번호가 없다는 뜻이고 4095 는 예약이라 뺀다 */
export const USABLE = { first: 1, last: 0x0fff - 1 } as const;

export interface BytesState {
  kind: "bytes";
  /** 태그가 끼어 있나 */
  tagged: boolean;
  /** 지금 보는 곳 */
  look: "type" | "tag" | "mark" | "bits" | "flags" | "number" | "range";
}

export type TagState = TrunkState | BytesState;

export const describe = (s: TagState): string =>
  s.kind === "trunk"
    ? describeTrunk(s)
    : `${s.tagged ? `tag ${MARK} ${hex(packTag(10))}` : "no tag"} | look at ${s.look}`;

export function scenarios(locale: Locale): Scenario<TagState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const both: Ends = {
    1: { allowed: [10, 20], native: null },
    2: { allowed: [10, 20], native: null },
  };
  const tag = trunkStory(both, say);
  tag.rest(
    {},
    "층마다 스위치가 한 대씩 있고, 그 사이를 잇는 선은 하나뿐입니다.",
    "Each floor has its own switch, and only one cable joins them.",
  );
  tag.ask(
    "a",
    "c",
    "급여 A 가 2층의 급여 C 를 찾습니다. 10 이 적힌 포트로 들어왔습니다.",
    "Payroll A looks for payroll C upstairs. The question comes in on a port marked 10.",
  );
  tag.cross(
    "1층 스위치가 선으로 내보내며 태그를 끼웁니다. VLAN 10 의 말이라는 이름표입니다.",
    "The first switch slips a tag in as it sends the frame out: this one belongs to VLAN 10.",
  );
  tag.read(
    "2층 스위치는 태그를 읽고 VLAN 10 의 말인 줄 압니다.",
    "The switch upstairs reads the tag and knows the frame belongs to VLAN 10.",
  );
  tag.deliver(
    "10 이 적힌 포트로 내보내며 태그를 뗍니다. C 는 보통의 프레임을 받습니다.",
    "It sends the frame out of the port marked 10 and takes the tag off. C gets a plain frame.",
  );
  tag.ask(
    "b",
    "d",
    "이번에는 손님 B 가 2층의 손님 D 를 찾습니다.",
    "Now guest B looks for guest D upstairs.",
  );
  tag.cross(
    "같은 선을 지나지만 이번에 끼운 태그는 20 입니다.",
    "It crosses the same cable, but the tag slipped in this time says 20.",
  );
  tag.read("2층 스위치가 20 을 읽습니다.", "The switch upstairs reads 20.");
  tag.deliver(
    "20 이 적힌 포트로만 내보냅니다. 급여 C 는 듣지 못합니다.",
    "It sends the frame only out of the port marked 20. Payroll's C never hears it.",
  );
  tag.rest(
    {
      linked: "groups",
      note: { text: say("선은 하나, 번호는 여럿", "One cable, many numbers"), tone: "done" },
    },
    "선은 하나지만 이름표 덕분에 섞이지 않습니다. 이런 선을 트렁크라고 합니다.",
    "One cable, yet nothing gets mixed up, thanks to the tags. Such a link is called a trunk.",
  );

  const bytes: Frame<TagState>[] = [];
  const show = (tagged: boolean, look: BytesState["look"], ko: string, en: string) =>
    bytes.push({ state: { kind: "bytes", tagged, look }, caption: say(ko, en) });
  show(
    false,
    "type",
    "태그가 없는 프레임의 앞부분입니다. 출발지 MAC 다음이 바로 타입입니다.",
    "The front of a frame with no tag. The type comes right after the source MAC.",
  );
  show(
    true,
    "tag",
    "태그는 출발지와 타입 사이에 끼어듭니다. 모두 4바이트입니다.",
    "The tag slips in between the source and the type. It is 4 bytes in all.",
  );
  show(
    true,
    "mark",
    "앞의 2바이트 8100 은 표시입니다. 타입이 있을 자리에 있어 태그가 있는 줄 압니다.",
    "Its first 2 bytes, 8100, are a mark. Sitting where the type would be, they announce a tag.",
  );
  show(
    true,
    "bits",
    "뒤의 2바이트를 비트로 펴면 16개입니다. 셋으로 나누어 읽습니다.",
    "Unfold the other 2 bytes and you get 16 bits, read in three parts.",
  );
  show(
    true,
    "flags",
    "앞의 3비트는 급한 정도이고, 다음 1비트는 붐비면 먼저 버려도 된다는 표시입니다.",
    "The first 3 bits say how urgent it is. The next one says it may be dropped first when busy.",
  );
  show(
    true,
    "number",
    "나머지 12비트가 VLAN 번호입니다. 1010 이니 10 입니다.",
    "The other 12 bits are the VLAN number. They read 1010, which is 10.",
  );
  show(
    true,
    "range",
    "12비트에는 0 부터 4095 까지 적힙니다. 두 끝을 빼고 1 부터 4094 까지 씁니다.",
    "12 bits hold 0 to 4095. Both ends are set aside, which leaves 1 to 4094.",
  );

  const missing = trunkStory({ ...both, 1: { allowed: [10], native: null } }, say);
  missing.rest(
    {},
    "1층 스위치의 트렁크 포트에 10 만 적혀 있습니다. 20 을 빠뜨렸습니다.",
    "The trunk port downstairs lists only 10. Someone forgot 20.",
  );
  missing.ask("a", "c", "급여 A 가 C 를 찾습니다.", "Payroll A looks for C.");
  missing.cross(
    "10 은 적혀 있으니 태그를 달고 건너갑니다.",
    "10 is on the list, so the frame gets its tag and crosses.",
  );
  missing.read("2층 스위치가 10 을 읽습니다.", "The switch upstairs reads 10.");
  missing.deliver("C 가 받습니다. 급여 쪽은 멀쩡합니다.", "C gets it. Payroll works fine.");
  missing.ask("b", "d", "손님 B 도 D 를 찾습니다.", "Guest B looks for D.");
  missing.cross(
    "트렁크 포트에 20 이 없습니다. 1층 스위치가 그 자리에서 버립니다.",
    "20 is not on the trunk port's list. The first switch drops the frame right there.",
  );
  missing.rest(
    {
      failed: "b",
      note: { text: say("10 은 되고 20 만 안 된다", "10 works, only 20 fails"), tone: "danger" },
    },
    "B 는 답을 받지 못합니다. 선도 멀쩡하고 A 는 잘 되는데 B 만 안 됩니다.",
    "B gets no answer. The cable is fine and A works, yet B does not.",
  );
  missing.set(both, "트렁크 포트에 20 을 더합니다.", "Add 20 to the trunk port.");
  missing.ask("b", "d", "B 가 다시 D 를 찾습니다.", "B looks for D again.");
  missing.cross("이번에는 태그 20 을 달고 건너갑니다.", "This time it crosses, tagged 20.");
  missing.read("2층 스위치가 20 을 읽습니다.", "The switch upstairs reads 20.");
  missing.deliver("D 가 받습니다.", "D gets it.");
  missing.rest(
    {
      linked: "groups",
      note: {
        text: say("두 끝의 번호 목록부터 본다", "Check the list at both ends"),
        tone: "done",
      },
    },
    "한 VLAN 만 안 되면 트렁크의 두 끝에 그 번호가 다 있는지부터 봅니다.",
    "If just one VLAN fails, first check that both ends of the trunk list its number.",
  );

  return [
    { label: say("태그를 붙이고 뗀다", "Tag on, tag off"), frames: tag.frames },
    { label: say("태그 4바이트", "The 4-byte tag"), frames: bytes },
    { label: say("20 을 빠뜨리면", "20 left out"), frames: missing.frames },
  ];
}
