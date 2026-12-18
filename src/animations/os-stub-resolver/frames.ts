// 운영체제의 이름 풀이 (NET-007): hosts vs DNS (getent 와 dig 갈림길), 그리고 resolv.conf 의 search 와 ndots.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type DivergeStep = "setup" | "getent-nss" | "getent-hit" | "dig-dns" | "dig-nx";
export type NdotsStep = "rules" | "short" | "dotted" | "trailing-dot";

export type OsStubState =
  | {
      mode: "diverge";
      step: DivergeStep;
    }
  | {
      mode: "ndots";
      step: NdotsStep;
    };

export function scenarios(locale: Locale): Scenario<OsStubState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return [
    {
      label: say("getent vs dig", "getent vs dig"),
      frames: [
        {
          state: { mode: "diverge", step: "setup" },
          caption: say(
            "/etc/hosts 에는 test.example.com 이 있고, 바깥 DNS 에는 그 이름이 없다.",
            "/etc/hosts maps test.example.com to 198.51.100.7, while outside DNS has no such name.",
          ),
        },
        {
          state: { mode: "diverge", step: "getent-nss" },
          caption: say(
            "getent 는 glibc NSS 로 nsswitch.conf 의 files dns 순서를 읽는다.",
            "getent follows glibc NSS and reads hosts: files dns from /etc/nsswitch.conf.",
          ),
        },
        {
          state: { mode: "diverge", step: "getent-hit" },
          caption: say(
            "files 가 /etc/hosts 에서 바로 찾아 DNS 없이 198.51.100.7 을 돌려준다.",
            "The files step hits /etc/hosts and returns 198.51.100.7 without querying DNS.",
          ),
        },
        {
          state: { mode: "diverge", step: "dig-dns" },
          caption: say(
            "dig 는 /etc/hosts 를 건너뛰고 resolv.conf 의 바깥 DNS 에 직접 묻는다.",
            "dig ignores /etc/hosts and queries the outside nameserver in /etc/resolv.conf.",
          ),
        },
        {
          state: { mode: "diverge", step: "dig-nx" },
          caption: say(
            "바깥 DNS 가 NXDOMAIN 을 돌려준다. 두 도구의 답이 다른 것은 경로 차이다.",
            "Outside DNS replies NXDOMAIN: the tools disagree because they take different paths.",
          ),
        },
      ],
    },
    {
      label: say("search 와 ndots", "search & ndots"),
      frames: [
        {
          state: { mode: "ndots", step: "rules" },
          caption: say(
            "resolv.conf 에 search corp.example 과 기본 ndots:1 이 있다.",
            "/etc/resolv.conf sets search corp.example and the default options ndots:1.",
          ),
        },
        {
          state: { mode: "ndots", step: "short" },
          caption: say(
            "db 는 점이 0개라 search 를 먼저 붙여 db.corp.example. 부터 묻는다.",
            "db has 0 dots (< 1), so the resolver appends search and tries db.corp.example. first.",
          ),
        },
        {
          state: { mode: "ndots", step: "dotted" },
          caption: say(
            "www.example.com 은 점이 2개라 이름 그대로 먼저 묻는다.",
            "www.example.com has 2 dots (>= 1), so the resolver tries it as is first.",
          ),
        },
        {
          state: { mode: "ndots", step: "trailing-dot" },
          caption: say(
            "끝에 점이 있는 완전한 이름 db. 는 search 를 건너뛴다.",
            "A trailing dot (db.) marks an absolute name and skips the search list altogether.",
          ),
        },
      ],
    },
  ];
}

export function describe(s: OsStubState): string {
  if (s.mode === "diverge") {
    return `OS stub lookup divergence: ${s.step}`;
  }
  return `resolv.conf search and ndots rule: ${s.step}`;
}
