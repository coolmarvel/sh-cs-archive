// 스위치 고리 (NET-017, CASE-710): 모두에게 한 말이 끝없이 돈다. 사본은 ring.ts 의 규칙대로 실제로 돌린다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  LINKS,
  SWITCHES,
  newNet,
  send,
  tick,
  type Copy,
  type HostId,
  type Link,
  type Side,
  type SwitchId,
  type Turn,
} from "./ring";

/** 실험에서 잰 값: 선마다 0.01초를 늦춘 고리에서 1초 동안 (리눅스 브리지 셋, 2026-12-30) */
export const MEASURED = { sent: 199, heard: 67 } as const;

export interface LoopState {
  links: readonly Link[];
  /** 방금 끊긴 선 */
  cut: Link | null;
  /** 있었으면 하는 선 */
  wish: Link | null;
  /** 지금 선을 건너는 사본 */
  copies: readonly Copy[];
  /** 아직 보내지 않은 말을 든 PC */
  ready: HostId | null;
  /** 이번에 들은 PC (한 단계에 두 번 듣기도 한다) */
  hearing: readonly HostId[];
  /** C 가 지금까지 들은 횟수 */
  heard: number;
  /** 스위치마다 A 가 있다고 적은 쪽. 표를 보이지 않는 장면이면 null */
  place: Readonly<Record<SwitchId, Side | null>> | null;
  /** 방금 고쳐 적은 스위치 */
  wrote: readonly SwitchId[];
  /** 받은 스위치가 버린 것 */
  dropped: Copy | null;
  /** 닿을 길이 없는 PC */
  alone: HostId | null;
}

export function describe(s: LoopState): string {
  return [
    `links ${s.links.join(" ")}`,
    s.copies.length
      ? `crossing ${s.copies.map((c) => `${c.src}>${c.dst} ${c.from}-${c.to}`).join(", ")}`
      : s.ready
        ? `${s.ready} is about to speak`
        : "quiet",
    ...(s.hearing.length ? [`heard by ${s.hearing.join(" ")}`] : []),
    `c heard ${s.heard}`,
    ...(s.place ? [`a is at ${SWITCHES.map((n) => `${n}:${s.place![n] ?? "?"}`).join(" ")}`] : []),
    ...(s.dropped ? [`dropped at ${s.dropped.to}`] : []),
    ...(s.cut ? [`cut ${s.cut}`] : []),
    ...(s.wish ? [`wish ${s.wish}`] : []),
    ...(s.alone ? [`${s.alone} is alone`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<LoopState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(links: readonly Link[], withTable = false) {
    const net = newNet(links);
    const frames: Frame<LoopState>[] = [];
    let heard = 0;
    let copies: Copy[] = [];
    const places = () => ({
      1: net.tables[1].a ?? null,
      2: net.tables[2].a ?? null,
      3: net.tables[3].a ?? null,
    });
    let before = places();
    const show = (next: Partial<LoopState>, ko: string, en: string) => {
      const now = places();
      frames.push({
        state: {
          links: net.links,
          cut: null,
          wish: null,
          copies,
          ready: null,
          hearing: [],
          heard,
          place: withTable ? now : null,
          wrote: withTable ? SWITCHES.filter((n) => now[n] !== before[n]) : [],
          dropped: null,
          alone: null,
          ...next,
        },
        caption: say(ko, en),
      });
      before = now;
    };
    const took = (turn: Turn) => {
      copies = turn.copies;
      heard += turn.heard.filter((h) => h === "c").length;
      return turn.heard;
    };
    return {
      net,
      show,
      frames,
      /** PC 가 말을 꺼낸다. 이미 선을 건너던 사본은 그대로 있다 */
      speak: (src: HostId, dst: HostId | "all", id: string) => {
        const fresh = send(net, { src, dst }, id);
        return took({ ...fresh, copies: [...copies, ...fresh.copies] });
      },
      crossing: () => copies,
      /** 선 위의 것이 모두 건너편에 닿는다 */
      go: () => took(tick(net, copies)),
    };
  }

  const line = story(["12", "13"]);
  line.show(
    { ready: "a" },
    "스위치 셋을 선 둘로 이었습니다. A 가 모두에게 질문을 하나 보냅니다.",
    "Three switches, two cables. A sends one question meant for everyone.",
  );
  line.speak("a", "all", "q");
  line.show(
    {},
    "S1 은 들어온 포트만 빼고 모두 내보냅니다. 사본이 둘이 됩니다.",
    "S1 sends it out of every port but the one it came in on. Now there are two copies.",
  );
  line.show(
    { hearing: line.go() },
    "S2 와 S3 도 똑같이 합니다. B 와 C 가 한 번씩 듣고 끝납니다.",
    "S2 and S3 do the same. B and C each hear it once, and that is the end of it.",
  );
  line.net.links = ["12"];
  line.show(
    { cut: "13", wish: "23", alone: "c" },
    "그런데 선 하나가 끊기면 C 는 혼자 남습니다. 예비 선이 아쉽습니다.",
    "But if one cable breaks, C is left on its own. A spare cable would be nice.",
  );

  const ring = story(LINKS);
  ring.show(
    { ready: "a" },
    "S2 와 S3 사이에 예비 선을 이었습니다. 셋이 고리가 되었습니다. A 가 같은 질문을 합니다.",
    "A spare cable now joins S2 and S3, making a ring. A asks the same question.",
  );
  ring.speak("a", "all", "q");
  ring.show(
    {},
    "S1 이 사본 둘을 내보냅니다. 여기까지는 앞과 같습니다.",
    "S1 sends out two copies. So far, nothing is different.",
  );
  ring.show(
    { hearing: ring.go() },
    "S2 와 S3 은 제 PC 에게만이 아니라 서로에게도 내보냅니다.",
    "S2 and S3 send it to their own PCs, and to each other as well.",
  );
  ring.show(
    { hearing: ring.go() },
    "두 사본이 엇갈려 지나갑니다. B 와 C 는 같은 말을 두 번째 듣습니다.",
    "The two copies pass each other. B and C hear the same words a second time.",
  );
  ring.show(
    { hearing: ring.go() },
    "S1 은 새 질문인 줄 알고 또 내보냅니다. 한 바퀴 돌아 처음 모습 그대로입니다.",
    "S1 takes them for new questions and sends them on. One lap later, nothing has changed.",
  );
  ring.show(
    { hearing: ring.go(), heard: MEASURED.heard },
    "그래서 끝나지 않습니다. 선 하나를 0.01초에 건너게 하고 재 보니 1초에 67번 들렸습니다.",
    "So it never ends. At 0.01 seconds per cable, C heard it 67 times in one second.",
  );
  ring.speak("a", "all", "r");
  ring.show(
    { heard: MEASURED.heard },
    "질문이 하나 더 나오면 도는 사본은 넷입니다. 이것이 브로드캐스트 폭풍입니다.",
    "One more question, and four copies are going around. This is a broadcast storm.",
  );

  const table = story(LINKS, true);
  table.show(
    { ready: "a" },
    "이번에는 MAC 표를 봅니다. 스위치는 A 의 말이 온 쪽을 A 의 자리로 적습니다.",
    "Now watch the MAC tables. A switch notes the side A's words came from as A's place.",
  );
  table.speak("a", "all", "q");
  table.show(
    {},
    "S1 은 제 포트에 꽂힌 A 를 제대로 적었습니다. 사본 둘이 S2 와 S3 으로 갑니다.",
    "S1 has A down on its own port, which is right. Two copies head for S2 and S3.",
  );
  table.show(
    { hearing: table.go() },
    "S2 와 S3 은 A 가 S1 쪽에 있다고 적습니다. 여기까지는 모두 맞습니다.",
    "S2 and S3 note that A is on S1's side. So far, all of it is right.",
  );
  table.show(
    { hearing: table.go() },
    "그런데 서로에게서 온 사본도 A 의 말입니다. 둘 다 A 의 자리를 틀리게 고쳐 적습니다.",
    "But the copies from each other also carry A's words. Both rewrite A's place, wrongly.",
  );
  table.speak("b", "a", "reply");
  table.show(
    {},
    "이때 B 가 A 에게 말을 보냅니다. S2 는 표를 믿고 S3 쪽으로 내보냅니다.",
    "Now B sends something to A. S2 trusts its table and sends it toward S3.",
  );
  const lost = table.crossing().find((c) => c.id === "reply")!;
  table.go();
  table.show(
    { dropped: lost, wrote: [] },
    "S3 의 표에는 A 가 S2 쪽입니다. 온 곳으로는 되돌려 보내지 않으므로 버립니다.",
    "S3 has A on S2's side. A switch never sends a frame back where it came from, so S3 drops it.",
  );
  table.show(
    { wrote: [1] },
    "S1 마저 제 포트에 꽂힌 A 를 S2 쪽이라고 적었습니다. 아무도 A 를 찾지 못합니다.",
    "Even S1 now has A on S2's side, though A is plugged right into it. Nobody can find A.",
  );
  table.net.links = ["12", "13"];
  table.show(
    { cut: "23", hearing: table.go() },
    "예비 선을 뽑습니다. 돌던 사본은 B 와 C 에게 한 번씩 더 들리고 사라집니다.",
    "Pull the spare cable. The copies reach B and C one last time and are gone.",
  );
  table.speak("a", "all", "n");
  table.show(
    { wish: "23" },
    "A 가 다시 말을 꺼내자 S1 의 표도 바로잡힙니다. 망이 저절로 나았습니다.",
    "A speaks again, and S1's table is put right too. The network heals by itself.",
  );
  table.show(
    { wish: "23", hearing: table.go() },
    "예비 선은 두되 고리는 없어야 합니다. 평소에 한 곳을 쉬게 하는 것이 스패닝 트리입니다.",
    "We want the spare but not the ring. Resting one spot until needed is a spanning tree.",
  );
  return [
    { label: say("선이 둘이면", "Two cables"), frames: line.frames },
    { label: say("예비 선을 이으면", "Add a spare"), frames: ring.frames },
    { label: say("표도 흔들린다", "The table flips"), frames: table.frames },
  ];
}
