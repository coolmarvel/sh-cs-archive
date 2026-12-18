// 누가 누구에게 묻나 장면의 상태와 시나리오 (NET-007).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type LookupStep =
  "idle" | "stub-q" | "root-q" | "root-r" | "com-q" | "com-r" | "auth-q" | "auth-r" | "stub-r";

export interface LookupState {
  step: LookupStep;
  /** 리졸버가 바깥 권한 서버로 보낸 누적 질의 수 */
  outerQueries: number;
  /** 현재 활성 패킷의 비트 요약 */
  flags: string;
}

export function scenarios(locale: Locale): Scenario<LookupState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "처음 묻기" : "First lookup",
      frames: [
        {
          state: { step: "idle", outerQueries: 0, flags: "" },
          caption: ko
            ? "내 PC(스텁), 재귀 리졸버, 그리고 권한 서버 셋이 있습니다."
            : "Your PC (stub), a recursive resolver, and three authoritative servers take part.",
        },
        {
          state: { step: "stub-q", outerQueries: 0, flags: "RD=1" },
          caption: ko
            ? "PC 가 RD=1 을 켜고 재귀 리졸버에게 끝까지 찾아 달라 묻습니다."
            : "The PC sets RD=1, asking the recursive resolver to find the final answer.",
        },
        {
          state: { step: "root-q", outerQueries: 1, flags: "RD=0" },
          caption: ko
            ? "리졸버는 루트 힌트의 루트 서버(198.41.0.4)에 RD=0 으로 묻습니다."
            : "The resolver asks the root server (198.41.0.4 from root hints) with RD=0.",
        },
        {
          state: { step: "root-r", outerQueries: 1, flags: "AA=0" },
          caption: ko
            ? "루트는 답 대신 com 서버(192.5.6.30)를 안내합니다(AA=0)."
            : "Instead of an answer, the root sends a referral (AA=0) to the com server, 192.5.6.30.",
        },
        {
          state: { step: "com-q", outerQueries: 2, flags: "RD=0" },
          caption: ko
            ? "리졸버가 안내받은 com 서버에 같은 이름으로 다시 묻습니다."
            : "The resolver follows the referral and asks the com server with RD=0.",
        },
        {
          state: { step: "com-r", outerQueries: 2, flags: "AA=0" },
          caption: ko
            ? "com 서버도 example.com 권한 서버(예시 198.51.100.53)를 안내합니다."
            : "The com server also refers (AA=0) to example.com's server (example 198.51.100.53).",
        },
        {
          state: { step: "auth-q", outerQueries: 3, flags: "RD=0" },
          caption: ko
            ? "리졸버가 마지막으로 example.com 권한 서버에 묻습니다."
            : "Finally, the resolver asks the authoritative server for example.com with RD=0.",
        },
        {
          state: { step: "auth-r", outerQueries: 3, flags: "AA=1" },
          caption: ko
            ? "권한 서버만 AA=1 을 켜고 예시 주소 203.0.113.80 을 답합니다."
            : "Only the authoritative server sets AA=1 and answers with example IP 203.0.113.80.",
        },
        {
          state: { step: "stub-r", outerQueries: 3, flags: "RD=1 RA=1 AA=0" },
          caption: ko
            ? "리졸버가 RD=1, RA=1 로 답을 돌려줍니다. PC 1번, 바깥 3번입니다."
            : "The resolver replies with RD=1, RA=1 and AA=0: 1 stub query took 3 outside queries.",
        },
      ],
    },
  ];
}

export function describe(s: LookupState): string {
  return `step=${s.step} | outer=${s.outerQueries}${s.flags ? ` | ${s.flags}` : ""}`;
}
