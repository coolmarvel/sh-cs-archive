"use client";

// 누가 누구에게 묻나 (NET-007): 스텁 -> 재귀 리졸버 -> 루트 / com / 권한 서버 3단 반복 질의.
import { Block, Device, Pill, ScenePlayer, Wire, type Point, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type LookupState, type LookupStep } from "./frames";

function packetInfo(
  step: LookupStep,
  ko: boolean,
): {
  label: string;
  sub: string;
  tone: Tone;
} | null {
  switch (step) {
    case "idle":
      return null;
    case "stub-q":
      return {
        label: "www.example.com A",
        sub: ko ? "질의 · RD=1" : "Query · RD=1",
        tone: "active",
      };
    case "root-q":
    case "com-q":
    case "auth-q":
      return {
        label: "www.example.com A",
        sub: ko ? "질의 · RD=0" : "Query · RD=0",
        tone: "active",
      };
    case "root-r":
      return {
        label: ko ? "안내: com (192.5.6.30)" : "Refer: com (192.5.6.30)",
        sub: "AA=0 · NS + glue",
        tone: "focus",
      };
    case "com-r":
      return {
        label: ko ? "안내: ns1 (198.51.100.53)" : "Refer: ns1 (198.51.100.53)",
        sub: "AA=0 · NS + glue",
        tone: "focus",
      };
    case "auth-r":
      return {
        label: "A 203.0.113.80",
        sub: ko ? "원본 답 · AA=1" : "Answer · AA=1",
        tone: "done",
      };
    case "stub-r":
      return {
        label: "A 203.0.113.80",
        sub: "RD=1 RA=1 AA=0",
        tone: "done",
      };
  }
}

export function RecursiveAndIterativeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "스텁, 재귀 리졸버, 권한 서버" : "Stub, recursive resolver, and authoritative servers"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: LookupState, v) => {
        const pc: Point = v.pick({ x: 112, y: 270 }, { x: 86, y: 74 });
        const res: Point = v.pick({ x: 382, y: 270 }, { x: 306, y: 74 });
        const root: Point = v.pick({ x: 822, y: 112 }, { x: 74, y: 368 });
        const com: Point = v.pick({ x: 822, y: 270 }, { x: 200, y: 368 });
        const auth: Point = v.pick({ x: 822, y: 428 }, { x: 326, y: 368 });
        const dsz = v.pick(84, 52);

        const pkt = packetInfo(s.step, ko);
        const stubActive = s.step === "stub-q" || s.step === "stub-r";
        const rootActive = s.step === "root-q" || s.step === "root-r";
        const comActive = s.step === "com-q" || s.step === "com-r";
        const authActive = s.step === "auth-q" || s.step === "auth-r";

        const pktPos: Point = v.pick(
          stubActive
            ? { x: 247, y: 164 }
            : rootActive
              ? { x: 602, y: 122 }
              : comActive
                ? { x: 602, y: 216 }
                : { x: 602, y: 374 },
          { x: 200, y: 222 },
        );

        const pktFrom: Point =
          s.step === "stub-q"
            ? pc
            : s.step === "root-r"
              ? root
              : s.step === "com-r"
                ? com
                : s.step === "auth-r"
                  ? auth
                  : res;

        const wireFrom = (a: Point, b: Point, off = v.pick(52, 34)) => {
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          return { x: a.x + (dx / len) * off, y: a.y + (dy / len) * off };
        };
        const resOut = (target: Point): Point =>
          v.narrow ? { x: res.x, y: res.y + 48 } : wireFrom(res, target);

        return (
          <>
            <Wire
              key="w-stub"
              from={s.step === "stub-r" ? wireFrom(res, pc) : wireFrom(pc, res)}
              to={s.step === "stub-r" ? wireFrom(pc, res) : wireFrom(res, pc)}
              tone={s.step === "stub-r" ? "done" : stubActive ? "active" : "idle"}
              active={stubActive}
              arrow={stubActive}
            />
            <Wire
              key="w-root"
              from={s.step === "root-r" ? wireFrom(root, res) : resOut(root)}
              to={s.step === "root-r" ? resOut(root) : wireFrom(root, res)}
              tone={s.step === "root-r" ? "focus" : rootActive ? "active" : "idle"}
              active={rootActive}
              arrow={rootActive}
              dim={!rootActive && s.step !== "idle"}
            />
            <Wire
              key="w-com"
              from={s.step === "com-r" ? wireFrom(com, res) : resOut(com)}
              to={s.step === "com-r" ? resOut(com) : wireFrom(com, res)}
              tone={s.step === "com-r" ? "focus" : comActive ? "active" : "idle"}
              active={comActive}
              arrow={comActive}
              dim={!comActive && s.step !== "idle"}
            />
            <Wire
              key="w-auth"
              from={s.step === "auth-r" ? wireFrom(auth, res) : resOut(auth)}
              to={s.step === "auth-r" ? resOut(auth) : wireFrom(auth, res)}
              tone={s.step === "auth-r" ? "done" : authActive ? "active" : "idle"}
              active={authActive}
              arrow={authActive}
              dim={!authActive && s.step !== "idle"}
            />

            <Device
              key="dev-pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={dsz}
              label={ko ? "내 PC (스텁)" : "PC (stub)"}
              labelSize={v.pick(18, 13.5)}
              tone={s.step === "stub-r" ? "done" : s.step === "stub-q" ? "active" : "idle"}
              lift={stubActive}
            />
            <Device
              key="dev-res"
              kind="router"
              x={res.x}
              y={res.y}
              size={dsz}
              label={ko ? "재귀 리졸버" : "Recursive resolver"}
              labelSize={v.pick(18, 13.5)}
              tone={s.step === "stub-r" ? "done" : s.step === "idle" ? "teal" : "focus"}
              lift={s.step !== "idle" && !stubActive}
            />
            <Device
              key="dev-root"
              kind="server"
              x={root.x}
              y={root.y}
              size={dsz}
              label={
                v.narrow ? (ko ? "루트" : "Root") : ko ? "루트 · 198.41.0.4" : "Root · 198.41.0.4"
              }
              labelSize={v.pick(16, 13)}
              tone={rootActive ? "focus" : "violet"}
              lift={rootActive}
            />
            <Device
              key="dev-com"
              kind="server"
              x={com.x}
              y={com.y}
              size={dsz}
              label={v.narrow ? "com" : "com · 192.5.6.30"}
              labelSize={v.pick(16, 13)}
              tone={comActive ? "focus" : "teal"}
              lift={comActive}
            />
            <Device
              key="dev-auth"
              kind="server"
              x={auth.x}
              y={auth.y}
              size={dsz}
              label={v.narrow ? "ns1" : "ns1 · 198.51.100.53"}
              labelSize={v.pick(16, 13)}
              tone={s.step === "auth-r" ? "done" : authActive ? "focus" : "active"}
              lift={authActive}
            />

            {pkt ? (
              <Block
                key="pkt"
                x={pktPos.x}
                y={pktPos.y}
                w={v.pick(262, 268)}
                h={v.pick(66, 56)}
                depth={v.pick(10, 7)}
                tone={pkt.tone}
                lift
                label={pkt.label}
                sub={pkt.sub}
                mono
                size={v.pick(19, 15)}
                from={pktFrom}
              />
            ) : null}

            {s.outerQueries > 0 ? (
              <Pill
                key="count"
                x={v.pick(382, 200)}
                y={v.pick(422, 150)}
                text={
                  s.step === "stub-r"
                    ? ko
                      ? "스텁 1번 · 바깥 3번"
                      : "1 stub · 3 outside"
                    : ko
                      ? `바깥 질의 ${s.outerQueries}번`
                      : `Outside queries: ${s.outerQueries}`
                }
                tone={s.step === "stub-r" ? "done" : "idle"}
                size={v.pick(18, 13)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
