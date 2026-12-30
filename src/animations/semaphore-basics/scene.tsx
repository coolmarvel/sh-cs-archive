"use client";

// 세마포어: 정수와 두 동작 (레슨 semaphore-basics). 밖, 줄(sem_wait 에서 잠듦), 방.
// 첫 시나리오의 방에는 점선 자리 셋(동시 입장 한도), 둘째 시나리오의 방 오른쪽에는 함께 쓰는 data 가 있다.
import { Places, scene, type Thing, type Tone } from "@/components/stage";
import { describe, insideCount, scenarios, type SemBasicsState, type ThreadId } from "./frames";

function toneOf(s: SemBasicsState, t: ThreadId): Tone {
  if (s.place[t] === "in") return "active";
  if (s.place[t] === "wait") return "danger";
  return s.done[t] ? "done" : "idle";
}

export default scene(
  {
    ko: "세마포어: 동시 입장 제한과 순서 맞추기",
    en: "Semaphores: limiting concurrency and ordering",
  },
  { scenarios, describe },
  (s, _view, ko) => {
    const throttle = s.mode === "throttle";
    const inside = insideCount(s);
    const waiting = s.waiting.length;
    const thread = (t: ThreadId): Thing => ({
      id: t,
      label: t,
      tone: toneOf(s, t),
      lift: s.active.includes(t),
    });
    const at = (place: "out" | "in") => s.threads.filter((t) => s.place[t] === place).map(thread);
    return (
      <Places
        chips={[
          {
            id: "sem",
            text: `sem s = ${s.sem}`,
            tone: s.summary ? "focus" : s.sem === 0 ? "danger" : "violet",
          },
          throttle
            ? {
                id: "inside",
                text: ko ? `방 안 ${inside} / 3` : `Inside ${inside} / 3`,
                tone: s.summary ? "done" : inside === 3 ? "active" : "idle",
              }
            : {
                id: "wait",
                text: ko ? `기다리는 스레드 ${waiting}` : `Waiting: ${waiting}`,
                tone: waiting ? "danger" : s.summary ? "done" : "idle",
              },
        ]}
        rows={[
          [
            { label: ko ? "밖" : "Outside", share: 1.25, things: at("out") },
            {
              label: ko ? "줄: 잠들어 기다림" : "Line: asleep",
              tone: waiting ? "danger" : undefined,
              things: s.waiting.map(thread),
            },
            {
              label: throttle
                ? ko
                  ? "방: 최대 3개"
                  : "Room: limit 3"
                : ko
                  ? "방: 작업과 data"
                  : "Room: work & data",
              share: 1.25,
              tone: inside ? "active" : undefined,
              seats: throttle ? 3 : 1,
              things: at("in"),
              fixed: throttle
                ? undefined
                : {
                    id: "data",
                    wide: 1.2,
                    label: s.data === null ? "?" : String(s.data),
                    sub: "data",
                    tone: s.dataTouched === "write" ? "focus" : s.data !== null ? "teal" : "idle",
                    lift: s.dataTouched !== null,
                  },
            },
          ],
        ]}
      />
    );
  },
);
