// DNS 메시지와 레코드 (NET-007): 12바이트 헤더와 네 구역, 그리고 CNAME 별명 따라가기.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type MessageKind = "query" | "referral" | "answer" | "cname" | "nxdomain";
export type CnameStep = "ask" | "hit-cname" | "follow-a" | "return-both";

export type RecordMessageState =
  | {
      mode: "message";
      kind: MessageKind;
    }
  | {
      mode: "cname";
      step: CnameStep;
    };

export function scenarios(locale: Locale): Scenario<RecordMessageState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return [
    {
      label: say("메시지 구조", "Message layout"),
      frames: [
        {
          state: { mode: "message", kind: "query" },
          caption: say(
            "질의와 응답은 12바이트 헤더와 네 구역 모양이 같다.",
            "Queries and replies share one 12-byte header and four sections.",
          ),
        },
        {
          state: { mode: "message", kind: "referral" },
          caption: say(
            "위임 안내는 답 구역이 비고 권한과 덧붙임이 채워진다.",
            "A referral leaves Answer empty and fills Authority and Additional.",
          ),
        },
        {
          state: { mode: "message", kind: "answer" },
          caption: say(
            "권한 서버의 원본 답은 AA 를 켜고 답 구역에 레코드를 담는다.",
            "An authoritative answer sets AA and puts the record in Answer.",
          ),
        },
        {
          state: { mode: "message", kind: "cname" },
          caption: say(
            "별명을 물으면 답 구역에 CNAME 과 정식 이름의 A 두 줄이 온다.",
            "An alias reply returns both the CNAME and the canonical A record.",
          ),
        },
        {
          state: { mode: "message", kind: "nxdomain" },
          caption: say(
            "없는 이름은 RCODE 3 이고 권한 구역에 영역의 SOA 가 담긴다.",
            "A missing name sets RCODE 3 and puts the zone SOA in Authority.",
          ),
        },
      ],
    },
    {
      label: say("CNAME 별명", "CNAME alias"),
      frames: [
        {
          state: { mode: "cname", step: "ask" },
          caption: say(
            "리졸버가 권한 서버에 shop.example.com 의 A 를 묻는다.",
            "The resolver asks the authoritative server for the A record of shop.example.com.",
          ),
        },
        {
          state: { mode: "cname", step: "hit-cname" },
          caption: say(
            "서버가 shop 마디에서 A 대신 CNAME www.example.com. 을 만난다.",
            "At shop.example.com, the server finds a CNAME pointing to www.example.com.",
          ),
        },
        {
          state: { mode: "cname", step: "follow-a" },
          caption: say(
            "CNAME 을 답에 넣고 정식 이름 www.example.com 으로 다시 찾는다.",
            "It adds the CNAME to Answer and restarts the lookup at www.example.com.",
          ),
        },
        {
          state: { mode: "cname", step: "return-both" },
          caption: say(
            "답 구역에 CNAME 과 A 두 줄이 함께 리졸버로 돌아온다.",
            "Both the CNAME and the A record of www.example.com return together in Answer.",
          ),
        },
      ],
    },
  ];
}

export function describe(s: RecordMessageState): string {
  if (s.mode === "message") {
    return `DNS message layout: ${s.kind}`;
  }
  return `CNAME resolution step: ${s.step}`;
}
