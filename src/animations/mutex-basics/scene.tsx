"use client";

// 뮤텍스 장면 (레슨 mutex-basics). 밖(시작 전과 끝난 스레드), 줄(lock(m) 에서 잠든 스레드), 방(임계 구역, 주인 하나).
// 방 오른쪽에는 더하기 시나리오에서 함께 쓰는 count 를, 줄 서기 시나리오에서 주인이 안에서 한 일의 눈금을 둔다.
// 스레드 상자의 작은 글자는 더하기 시나리오에서 그 스레드의 r, 줄 서기 시나리오에서 그때까지 기다린 시간이다.
import { Places, scene, type Thing, type Tone } from "@/components/stage";
import { describe, scenarios, totalWait, type MutexState, type Name } from "./frames";

function toneOf(s: MutexState, n: Name): Tone {
  if (s.place[n] === "room") return "active";
  if (s.place[n] === "wait") return "danger";
  return s.done[n] ? "done" : "idle";
}

export default scene(
  { ko: "뮤텍스: 주인 하나, 나머지는 줄에서", en: "A mutex: one owner, the rest in line" },
  { scenarios, describe },
  (s, _view, ko) => {
    const guard = s.mode === "guard";
    const wait = ko ? "대기" : "wait";
    const total = `${s.names.map((n) => s.waited[n]).join(" + ")} = ${totalWait(s)}`;
    const thread = (n: Name): Thing => ({
      id: n,
      label: n,
      sub: !guard ? `${wait} ${s.waited[n]}` : s.r[n] === null ? undefined : `r = ${s.r[n]}`,
      tone: toneOf(s, n),
      lift: s.owner === n,
    });
    return (
      <Places
        chips={[
          !guard && { id: "time", text: ko ? `시각 ${s.t}` : `Time ${s.t}` },
          s.owner
            ? {
                id: "owner",
                tone: "violet",
                text: ko ? `m 의 주인 ${s.owner}` : `m owner: ${s.owner}`,
              }
            : { id: "owner", text: ko ? "m 비어 있음" : "m is free" },
          !guard && {
            id: "wait",
            tone: s.summary ? "focus" : s.waiting.length ? "danger" : "idle",
            text: ko ? `기다림 합 ${total}` : `Total wait ${total}`,
          },
        ]}
        rows={[
          [
            {
              label: ko ? "밖" : "Outside",
              share: 1.2,
              things: s.names.filter((n) => s.place[n] === "out").map(thread),
            },
            {
              label: ko ? "줄: 잠들어 기다림" : "Line: asleep",
              tone: s.waiting.length ? "danger" : undefined,
              things: s.waiting.map(thread),
            },
            {
              label: ko ? "방: 임계 구역" : "Room: critical section",
              share: 1.2,
              tone: s.owner ? "active" : undefined,
              seats: 1,
              things: s.owner ? [thread(s.owner)] : [],
              fixed: guard
                ? {
                    id: "count",
                    wide: 1.3,
                    label: String(s.count),
                    sub: "count",
                    tone: s.summary ? "done" : s.touch === "write" ? "focus" : "teal",
                    lift: s.summary || s.touch !== null,
                  }
                : {
                    id: "work",
                    wide: 1.4,
                    label: `${ko ? "일" : "Work"} ${s.inside}/${s.hold}`,
                    tone: "active",
                    done: s.owner ? s.inside / s.hold : 0,
                  },
            },
          ],
        ]}
      />
    );
  },
);
