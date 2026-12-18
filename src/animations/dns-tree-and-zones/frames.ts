// 이름 나무와 위임 장면의 상태와 시나리오 (NET-007).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type TreeState =
  | {
      mode: "tree";
      /** 보이는 깊이: 0 루트, 1 TLD, 2 도메인+호스트 */
      depth: 0 | 1 | 2;
      /** 이름 읽기 강조 */
      readName: boolean;
      /** 영역 셋으로 자르기 */
      zones: boolean;
      /** com 의 위임(NS) 표시 */
      delegation: boolean;
      /** 마무리 전체 강조 */
      done: boolean;
    }
  | {
      mode: "glue";
      phase: "ask" | "ns-only" | "loop" | "glue" | "reach" | "done";
    };

export function scenarios(locale: Locale): Scenario<TreeState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "나무와 영역" : "Tree and zones",
      frames: [
        {
          state: {
            mode: "tree",
            depth: 0,
            readName: false,
            zones: false,
            delegation: false,
            done: false,
          },
          caption: ko
            ? "DNS 이름의 꼭대기는 빈 라벨, 점(.) 하나인 루트입니다."
            : "At the top of the DNS tree sits the root, an empty label written as a single dot (.).",
        },
        {
          state: {
            mode: "tree",
            depth: 1,
            readName: false,
            zones: false,
            delegation: false,
            done: false,
          },
          caption: ko
            ? "아래로 com 과 org 같은 최상위 도메인이 가지로 뻗습니다."
            : "Below it branch top-level domains such as com and org.",
        },
        {
          state: {
            mode: "tree",
            depth: 2,
            readName: false,
            zones: false,
            delegation: false,
            done: false,
          },
          caption: ko
            ? "com 아래 example, 그 아래 www 와 ns1 이 이어집니다."
            : "Under com comes example, and under example come hosts such as www and ns1.",
        },
        {
          state: {
            mode: "tree",
            depth: 2,
            readName: true,
            zones: false,
            delegation: false,
            done: false,
          },
          caption: ko
            ? "잎에서 루트까지 점으로 이으면 www.example.com. 이 됩니다."
            : "Reading from leaf up to root with dots gives the complete name www.example.com.",
        },
        {
          state: {
            mode: "tree",
            depth: 2,
            readName: false,
            zones: true,
            delegation: false,
            done: false,
          },
          caption: ko
            ? "나무를 셋으로 잘라 서로 다른 권한 서버가 영역마다 맡습니다."
            : "The tree is cut into three zones, each run by its own authoritative servers.",
        },
        {
          state: {
            mode: "tree",
            depth: 2,
            readName: false,
            zones: true,
            delegation: true,
            done: false,
          },
          caption: ko
            ? "부모 com 영역은 자른 자리에 자식 서버 이름(NS)을 적습니다."
            : "At the cut, the parent com zone lists the child's server name in an NS record.",
        },
        {
          state: {
            mode: "tree",
            depth: 2,
            readName: false,
            zones: true,
            delegation: true,
            done: true,
          },
          caption: ko
            ? "영역마다 자기 지도만 들고, 아래쪽은 위임으로 넘겨 나눕니다."
            : "Each zone holds only its own map and delegates everything below the cut.",
        },
      ],
    },
    {
      label: ko ? "glue 필요" : "Why glue",
      frames: [
        {
          state: { mode: "glue", phase: "ask" },
          caption: ko
            ? "리졸버가 com 서버에 www.example.com 을 묻습니다."
            : "The resolver asks the com server for www.example.com.",
        },
        {
          state: { mode: "glue", phase: "ns-only" },
          caption: ko
            ? "com 서버가 example.com 서버는 ns1.example.com 이라 답합니다."
            : "The com server answers that example.com is served by ns1.example.com, with no IP.",
        },
        {
          state: { mode: "glue", phase: "loop" },
          caption: ko
            ? "ns1.example.com 주소를 알려면 자기 자신에게 물어야 합니다."
            : "To find the IP of ns1.example.com, the resolver would have to ask ns1.example.com itself.",
        },
        {
          state: { mode: "glue", phase: "glue" },
          caption: ko
            ? "그래서 com 영역이 예시 주소 198.51.100.53(glue)을 덧붙입니다."
            : "So the parent com zone attaches a glue record with the example address 198.51.100.53.",
        },
        {
          state: { mode: "glue", phase: "reach" },
          caption: ko
            ? "주소를 바로 알게 된 리졸버가 ns1.example.com 에 곧장 묻습니다."
            : "With that address in hand, the resolver queries ns1.example.com directly.",
        },
        {
          state: { mode: "glue", phase: "done" },
          caption: ko
            ? "서버 이름이 위임한 영역 안에 있을 때 glue 가 순환을 끊습니다."
            : "When a server's name sits inside the delegated zone, glue breaks the circular lookup.",
        },
      ],
    },
  ];
}

export function describe(s: TreeState): string {
  if (s.mode === "tree") {
    const parts = [`tree depth=${s.depth}`];
    if (s.readName) parts.push("full=www.example.com.");
    if (s.zones) parts.push("zones=root,com,example.com");
    if (s.delegation) parts.push("delegation=NS ns1.example.com.");
    if (s.done) parts.push("done");
    return parts.join(" | ");
  }
  return `glue phase=${s.phase}`;
}
