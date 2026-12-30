"use client";

// 열리지 않을 때의 말 (NET-019): 첫 장면은 관문 넷과 화면의 말, 둘째 장면은 그 말을 적은 이다.
// 초록은 지난 관문, 빨강은 멈춘 곳, 점선은 가 보지 못한 곳이다.
import { Lineup, scene, type CardRow, type Member } from "@/components/stage";
import {
  FAILURES,
  GATES,
  describe,
  passed,
  scenarios,
  type Author,
  type FailureId,
  type Gate,
} from "./frames";

type Pair = readonly [ko: string, en: string];
const GATE: Record<Gate, Pair> = {
  name: ["이름", "name"],
  connect: ["연결", "connect"],
  keys: ["열쇠", "keys"],
  app: ["앱", "app"],
};
const WHEN: Record<FailureId, Pair> = {
  noName: ["곧바로 (85 ms)", "at once (85 ms)"],
  refused: ["곧바로 (181 ms)", "at once (181 ms)"],
  silent: ["한참 뒤 (2분 넘게)", "much later (over 2 min)"],
  expired: ["곧바로 (285 ms)", "at once (285 ms)"],
  noApp: ["곧바로 (385 ms)", "at once (385 ms)"],
  lateApp: ["한참 뒤 (기본 60초)", "much later (60 s by default)"],
};
const LOOK: Record<FailureId, Pair> = {
  noName: ["이름의 철자, DNS", "spelling, DNS"],
  refused: ["서버 프로그램이 떠 있나", "is the server program up"],
  silent: ["방화벽, 서버의 전원", "firewall, server power"],
  expired: ["인증서의 기한", "certificate dates"],
  noApp: ["앱이 떠 있나", "is the app up"],
  lateApp: ["앱이 느린 까닭", "why the app is slow"],
};
const AUTHOR: Record<Author, Pair> = {
  browser: ["브라우저", "browser"],
  front: ["앞의 서버", "front server"],
  app: ["앱", "app"],
};
const WORDS: Record<Gate, string> = {
  name: "ERR_NAME_NOT_RESOLVED",
  connect: "ERR_CONNECTION_REFUSED, ..._TIMED_OUT",
  keys: "ERR_CERT_..., ERR_SSL_...",
  app: "502, 504",
};
const KIND = { browser: "pc", front: "server", app: "gear" } as const;
const SAYS: Record<Author, string> = { browser: "ERR_...", front: "502, 504", app: "500" };
const AUTHORS = ["browser", "front", "app"] as const;

export default scene(
  { ko: "페이지가 열리지 않을 때", en: "When a page does not open" },
  { scenarios, describe },
  (s, v, ko) => {
    const pick = (pair: Pair) => pair[ko ? 0 : 1];
    if (s.view === "authors") {
      const at = s.author === null ? -1 : AUTHORS.indexOf(s.author);
      /** 말을 적은 이까지는 길이 멀쩡하다 */
      const fine = (i: number) => s.sum || i <= at;
      const behind: Record<Author, Pair> = {
        browser: ["이름, 연결, 열쇠", "name, connection, keys"],
        front: ["앱이 떠 있나, 느린가", "is the app up, is it slow"],
        app: ["앱의 기록", "the app's log"],
      };
      return (
        <Lineup
          items={AUTHORS.map((id, i): Member => ({
            id,
            kind: KIND[id],
            label: pick(AUTHOR[id]),
            tone: fine(i) ? "done" : at >= 0 ? "idle" : undefined,
          }))}
          roads={AUTHORS.slice(1).map((id, i) => ({
            from: AUTHORS[i],
            to: id,
            tone: fine(i + 1) ? ("done" as const) : ("idle" as const),
            broken: at === i,
          }))}
          parcel={
            s.author
              ? {
                  at: s.author,
                  by: s.author,
                  label: SAYS[s.author],
                  tone: "focus",
                }
              : null
          }
          cards={[
            {
              id: "look",
              title: ko ? "적은 이와 볼 곳" : "Who wrote it, where to look",
              rows: AUTHORS.map((id, i): CardRow => ({
                name: pick(AUTHOR[id]),
                value: s.sum || (at >= 0 && i <= at) ? pick(behind[id]) : "-",
                tone: s.author === id ? "focus" : s.sum ? "done" : undefined,
                mono: false,
              })),
            },
          ]}
        />
      );
    }

    const failure = s.failure && FAILURES[s.failure];
    const through = s.failure ? passed(s.failure) : [...GATES];
    return (
      <Lineup
        items={GATES.map((id): Member => {
          const stopped = failure?.gate === id;
          return {
            id,
            label: pick(GATE[id]),
            mono: false,
            tone: stopped ? "danger" : through.includes(id) ? "done" : "ghost",
            lift: stopped,
          };
        })}
        roads={GATES.slice(1).map((id, i) => ({
          from: GATES[i],
          to: id,
          arrow: true,
          tone: through.includes(GATES[i]) ? ("done" as const) : ("idle" as const),
          broken: !through.includes(GATES[i]),
        }))}
        cards={[
          s.sum
            ? {
                id: "screen",
                title: ko ? "멈춘 관문과 화면의 말" : "Where it stopped, what it says",
                rows: GATES.map((id): CardRow => ({
                  name: pick(GATE[id]),
                  value: WORDS[id],
                  tone: "done",
                })),
              }
            : {
                id: "screen",
                title: ko ? "화면" : "On screen",
                rows: [
                  {
                    name: ko ? "뜬 것" : "What shows",
                    value: failure ? failure.words : ko ? "페이지" : "the page",
                    tone: failure ? "danger" : "done",
                    mono: Boolean(failure),
                  },
                  {
                    name: ko ? "뜨는 때" : "When",
                    value: s.failure ? pick(WHEN[s.failure]) : "555 ms",
                    mono: false,
                  },
                  {
                    name: ko ? "적은 이" : "Written by",
                    value: pick(AUTHOR[failure ? failure.author : "app"]),
                    mono: false,
                  },
                  {
                    name: ko ? "볼 곳" : "Look at",
                    value: s.failure ? pick(LOOK[s.failure]) : "-",
                    mono: false,
                  },
                ],
              },
        ]}
      />
    );
  },
);
