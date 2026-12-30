// 네이티브 VLAN (NET-016, CASE-708): 트렁크를 태그 없이 지나는 프레임은 어느 VLAN 인가.
// 규칙은 trunk.ts 의 onTrunk, offTrunk 그대로다. 양쪽 끝이 정한 번호만 다르게 둔다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import {
  describeTrunk as describe,
  trunkStory,
  type Ends,
  type TrunkState,
} from "@/animations/vlan-tag/trunk";

export { describe };

/** 두 끝이 태그 없이 다루는 VLAN. 지나가는 번호는 늘 10 과 20 이다 */
export const natives = (one: number | null, two: number | null): Ends => ({
  1: { allowed: [10, 20], native: one },
  2: { allowed: [10, 20], native: two },
});

export function scenarios(locale: Locale): Scenario<TrunkState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const same = trunkStory(natives(10, 10), say);
  same.rest(
    {},
    "두 스위치 모두 '태그 없는 것은 10' 이라고 정했습니다. 이 번호가 네이티브 VLAN 입니다.",
    "Both switches agree: no tag means 10. That number is the native VLAN.",
  );
  same.ask("a", "c", "급여 A 가 C 를 찾습니다.", "Payroll A looks for C.");
  same.cross(
    "10 은 네이티브라서 태그를 달지 않고 내보냅니다.",
    "10 is the native VLAN, so the frame goes out with no tag.",
  );
  same.read(
    "2층 스위치도 태그 없는 것을 10 으로 읽습니다.",
    "The switch upstairs also reads an untagged frame as 10.",
  );
  same.deliver("C 가 받습니다. 약속이 같아 잘 통합니다.", "C gets it. Same rule, no trouble.");
  same.ask("b", "d", "손님 B 가 D 를 찾습니다.", "Guest B looks for D.");
  same.cross("20 은 네이티브가 아니니 태그를 답니다.", "20 is not native, so it gets a tag.");
  same.read("2층 스위치가 태그 20 을 읽습니다.", "The switch upstairs reads tag 20.");
  same.deliver("D 가 받습니다.", "D gets it.");
  same.rest(
    {
      linked: "groups",
      note: { text: say("두 끝의 약속이 같다", "Both ends agree"), tone: "done" },
    },
    "태그가 없는 말은 하나뿐이고 두 끝이 같은 번호로 읽습니다. 그래서 섞이지 않습니다.",
    "Only one VLAN goes untagged, and both ends read it the same way. Nothing gets mixed up.",
  );

  const differ = trunkStory(natives(10, 20), say);
  differ.rest(
    {},
    "이번에는 약속이 다릅니다. 1층은 태그 없는 것이 10, 2층은 20 입니다.",
    "This time they disagree. No tag means 10 downstairs but 20 upstairs.",
  );
  differ.ask("a", "c", "급여 A 가 다시 C 를 찾습니다.", "Payroll A looks for C again.");
  differ.cross(
    "1층 스위치에게 10 은 네이티브입니다. 태그 없이 내보냅니다.",
    "To the first switch 10 is native, so the frame leaves with no tag.",
  );
  differ.read(
    "2층 스위치는 태그 없는 것을 20 으로 읽습니다. 번호가 바뀌었습니다.",
    "The switch upstairs reads no tag as 20. The number has changed on the way.",
  );
  differ.deliver(
    "급여의 말을 손님 D 가 듣습니다. 정작 C 는 듣지 못합니다.",
    "Guest D hears payroll's question. C, who should have, does not.",
  );
  differ.rest(
    {
      failed: "a",
      note: { text: say("급여끼리 안 통한다", "Payroll cannot reach payroll"), tone: "danger" },
    },
    "C 가 듣지 못했으니 답도 없습니다. 그래도 여기까지는 고장이라 눈에 띕니다.",
    "C never heard it, so no answer comes. At least this part is broken in plain sight.",
  );
  differ.ask(
    "d",
    "a",
    "이번에는 2층의 손님 D 가 급여 A 를 찾습니다.",
    "Now guest D upstairs looks for payroll A.",
  );
  differ.cross(
    "2층 스위치에게 20 은 네이티브입니다. 역시 태그 없이 나갑니다.",
    "To the switch upstairs 20 is native. This frame leaves untagged too.",
  );
  differ.read(
    "1층 스위치는 태그 없는 것을 10 으로 읽습니다.",
    "The first switch reads no tag as 10.",
  );
  differ.deliver(
    "손님의 말이 급여 A 에게 닿습니다. 막아 둔 벽에 구멍이 났습니다.",
    "The guest's question reaches payroll's A. There is a hole in the wall.",
  );
  differ.rest(
    {
      linked: "leak",
      note: {
        text: say("손님과 급여가 통한다", "Guests can reach payroll"),
        tone: "danger",
      },
    },
    "통하면 안 되는 둘이 조용히 통합니다. 두 끝의 네이티브 VLAN 은 꼭 같아야 합니다.",
    "Two sides that must stay apart can quietly talk. The native VLAN must match at both ends.",
  );

  return [
    { label: say("약속이 같을 때", "Both ends agree"), frames: same.frames },
    { label: say("약속이 다를 때", "The ends disagree"), frames: differ.frames },
  ];
}
