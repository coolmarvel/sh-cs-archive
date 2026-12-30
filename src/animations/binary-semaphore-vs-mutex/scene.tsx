"use client";

// 이진 세마포어와 뮤텍스의 차이 (레슨 binary-semaphore-vs-mutex).
// 위 알약은 도구의 값과 주인 기록, 가운데는 밖, 줄, 방, 아래 알약은 이번 단계의 판정이다.
import { Places, scene, type Thing, type Tone } from "@/components/stage";
import { describe, insideThreads, scenarios, TNAMES, type BinSemState, type TName } from "./frames";

function toneOf(s: BinSemState, t: TName, broken: boolean): Tone {
  if (s.place[t] === "room") return broken ? "danger" : "active";
  if (s.place[t] === "wait") return "danger";
  if (t === "T2" && s.t2Result === "eperm") return "danger";
  if (t === "T2" && s.t2Result === "ok") return "focus";
  return s.done[t] ? "done" : "idle";
}

/** 이번 단계의 판정. 사고가 있으면 사고를, 없으면 방 안의 수를 적는다 */
function verdict(s: BinSemState, inside: number, ko: boolean): { text: string; tone: Tone } {
  if (inside > 1)
    return {
      text: ko ? "방 안 2개: 상호 배제 깨짐" : "2 inside: mutual exclusion broken",
      tone: "danger",
    };
  if ((s.sem ?? 0) > 1)
    return {
      text: ko ? "s = 2: 초깃값 1 을 넘김" : "s = 2: exceeded initial value 1",
      tone: "danger",
    };
  if (s.t2Result === "ok")
    return {
      text: ko ? "T2 의 sem_post(s) -> 성공 (0)" : "T2 sem_post(s) -> ok (0)",
      tone: "focus",
    };
  if (s.t2Result === "eperm")
    return {
      text: ko ? "T2 의 unlock(m) -> EPERM (거절)" : "T2 unlock(m) -> EPERM (rejected)",
      tone: "danger",
    };
  if (s.summary)
    return {
      text: ko ? "방 안 최대 1개 유지" : "At most 1 thread inside at once",
      tone: "done",
    };
  return {
    text: ko ? `방 안 스레드 ${inside}` : `Threads inside: ${inside}`,
    tone: inside ? "active" : "idle",
  };
}

export default scene(
  { ko: "이진 세마포어와 오류 검사 뮤텍스", en: "Binary semaphore versus error-checking mutex" },
  { scenarios, describe },
  (s, _view, ko) => {
    const inside = insideThreads(s);
    const broken = inside.length > 1;
    const thread = (t: TName): Thing => ({
      id: t,
      label: t,
      sub: t !== "T2" || !s.t2Result ? undefined : s.t2Result === "ok" ? "post!" : "EPERM",
      tone: toneOf(s, t, broken),
      lift: s.active.includes(t),
    });
    return (
      <Places
        note={verdict(s, inside.length, ko)}
        chips={
          s.mode === "sem"
            ? [
                {
                  id: "value",
                  text: `sem s = ${s.sem}`,
                  tone: (s.sem ?? 0) > 1 ? "danger" : s.sem === 0 ? "focus" : "violet",
                },
                { id: "owner", text: ko ? "주인: 기록 안 함" : "Owner: not tracked" },
              ]
            : [
                s.owner
                  ? {
                      id: "value",
                      tone: "violet",
                      text: ko ? "mutex m: 잠김" : "mutex m: locked",
                    }
                  : { id: "value", text: ko ? "mutex m: 비어 있음" : "mutex m: free" },
                {
                  id: "owner",
                  tone: s.owner ? "active" : "idle",
                  text: ko ? `주인: ${s.owner ?? "없음"}` : `Owner: ${s.owner ?? "none"}`,
                },
              ]
        }
        rows={[
          [
            {
              label: ko ? "밖" : "Outside",
              share: 1.25,
              things: TNAMES.filter((t) => s.place[t] === "out").map(thread),
            },
            {
              label: ko ? "줄: 잠들어 기다림" : "Line: asleep",
              tone: s.waiting.length ? "danger" : undefined,
              things: s.waiting.map(thread),
            },
            {
              label: ko ? "방: 임계 구역" : "Room: critical section",
              share: 1.25,
              tone: broken ? "danger" : inside.length ? "active" : undefined,
              seats: 1,
              things: inside.map(thread),
            },
          ],
        ]}
      />
    );
  },
);
