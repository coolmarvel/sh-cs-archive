// UDP 53, EDNS, TCP (NET-007): 512바이트 한도와 TC -> TCP 재질의, 그리고 OPT 1232B EDNS 확장.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type TruncStep = "udp-query" | "overflow" | "truncated" | "tcp-retry" | "tcp-full";
export type EdnsStep = "edns-query" | "widen" | "udp-fits" | "no-cache-opt";

export type TransportState =
  | {
      mode: "tcp";
      step: TruncStep;
    }
  | {
      mode: "edns";
      step: EdnsStep;
    };

export function scenarios(locale: Locale): Scenario<TransportState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return [
    {
      label: say("TCP 재질의", "TCP retry"),
      frames: [
        {
          state: { mode: "tcp", step: "udp-query" },
          caption: say(
            "EDNS 없이 UDP 포트 53 으로 물으면 응답 한도가 512바이트다.",
            "The resolver sends a plain UDP query to port 53 with a 512-byte limit.",
          ),
        },
        {
          state: { mode: "tcp", step: "overflow" },
          caption: say(
            "루트의 전체 응답 840바이트(NS 13 + 주소 26)는 512바이트를 넘긴다.",
            "The root's full 840-byte referral (13 NS + 26 IPs) overflows 512 bytes.",
          ),
        },
        {
          state: { mode: "tcp", step: "truncated" },
          caption: say(
            "루트가 덧붙임 구역을 11줄로 줄여 493바이트로 자르고 TC 를 켠다.",
            "The root trims Additional to 11 IPs (493 bytes) and sets the TC bit.",
          ),
        },
        {
          state: { mode: "tcp", step: "tcp-retry" },
          caption: say(
            "TC=1 을 받은 리졸버가 같은 질의를 TCP 포트 53 으로 다시 묻는다.",
            "Seeing TC=1, the resolver retries the same query over TCP port 53.",
          ),
        },
        {
          state: { mode: "tcp", step: "tcp-full" },
          caption: say(
            "TCP 로 2바이트 길이와 함께 840바이트 전체 응답이 온전히 돌아온다.",
            "TCP delivers the 2-byte length prefix plus the full 840-byte answer.",
          ),
        },
      ],
    },
    {
      label: say("EDNS 확장", "EDNS(0)"),
      frames: [
        {
          state: { mode: "edns", step: "edns-query" },
          caption: say(
            "질의의 덧붙임 구역에 OPT(종류 41, 1232바이트) 를 실어 보낸다.",
            "The query adds an OPT record (type 41) in Additional advertising 1232 bytes.",
          ),
        },
        {
          state: { mode: "edns", step: "widen" },
          caption: say(
            "루트가 OPT 를 보고 이번 UDP 응답 한도를 1232바이트로 넓힌다.",
            "The root raises the UDP reply limit from 512 bytes to 1232 bytes.",
          ),
        },
        {
          state: { mode: "edns", step: "udp-fits" },
          caption: say(
            "840바이트 전체(NS 13 + 주소 26 + OPT)가 TC=0 으로 UDP 한 통에 담긴다.",
            "All 840 bytes (13 NS, 26 IPs, and OPT) fit in one UDP reply with TC=0.",
          ),
        },
        {
          state: { mode: "edns", step: "no-cache-opt" },
          caption: say(
            "TCP 로 다시 묻지 않고 끝난다. OPT 는 전송용이라 캐시하지 않는다.",
            "No TCP retry is needed; OPT is a transport pseudo-record and is not cached.",
          ),
        },
      ],
    },
  ];
}

export function describe(s: TransportState): string {
  if (s.mode === "tcp") {
    return `DNS UDP truncation and TCP retry: ${s.step}`;
  }
  return `DNS EDNS(0) OPT extension: ${s.step}`;
}
