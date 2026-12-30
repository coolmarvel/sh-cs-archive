"use client";

// 인자가 너무 길 때 (OS-021): 테두리 상자가 새 프로그램에 건네는 자리이고, 폭이 곧 바이트다.
// 보라는 환경, 파랑은 인자(파일 이름)다. 넘치면 빨간 막대가 상자 밖으로 나가고, 다 건넨 마지막 단계는 초록이다.
import { Block, Gauge, Pill, Say, Zone, scene } from "@/components/stage";
import { FILES, LIMIT, describe, fits, scenarios, size } from "./frames";

export default scene(
  { ko: "인자와 환경이 나눠 쓰는 자리", en: "One space for arguments and environment" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const num = (n: number) => n.toLocaleString("en-US");
    const px = (bytes: number) => (bytes / s.widest) * v.pick(840, 368);
    const room = { x: v.pick(60, 16), w: px(LIMIT) };
    const y = v.pick(262, 204);
    const h = v.pick(88, 64);
    const args = size(s.names, s.per);
    const over = !fits(s.names, s.env);
    const envW = px(s.env);
    const argW = Math.max(px(args), s.names ? v.pick(14, 8) : 0);
    const total = args + s.env;
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(66, 44)}
          w={v.pick(690, 376)}
          h={v.pick(56, 42)}
          size={v.pick(22, 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Zone
          key="room"
          x={room.x + room.w / 2}
          y={y}
          w={room.w + v.pick(12, 8)}
          h={h + v.pick(12, 8)}
          tone={over ? "danger" : "idle"}
          on={over}
        />
        <Say
          key="limit"
          x={room.x}
          y={y - h / 2 - v.pick(26, 20)}
          anchor="start"
          text={say(
            `건넬 수 있는 자리 ${num(LIMIT)}바이트`,
            `space to hand over: ${num(LIMIT)} bytes`,
          )}
          size={v.pick(18, 12.5)}
          dim
        />
        {s.noProgram ? (
          <Say
            key="unused"
            x={room.x + room.w / 2}
            y={y}
            text={say("쓰지 않음", "not used")}
            size={v.pick(20, 13.5)}
            dim
          />
        ) : null}
        {s.env ? (
          <Block
            key="env"
            x={room.x + envW / 2}
            y={y}
            w={envW}
            h={h}
            size={v.pick(20, 13)}
            mono={false}
            label={say("환경", "env")}
            tone="violet"
          />
        ) : null}
        {s.names ? (
          <Block
            key="args"
            x={room.x + envW + argW / 2 + (s.env ? v.pick(3, 2) : 0)}
            y={y}
            w={argW}
            h={h}
            size={v.pick(20, 13)}
            mono={false}
            label={
              argW > v.pick(120, 70)
                ? say(`이름 ${num(s.names)}개`, `${num(s.names)} names`)
                : undefined
            }
            tone={over ? "danger" : s.end ? "done" : "active"}
          />
        ) : null}
        <Say
          key="used"
          x={room.x}
          y={y + h / 2 + v.pick(28, 21)}
          anchor="start"
          text={
            s.noProgram
              ? say("건넬 것이 없음", "nothing to hand over")
              : say(`이름과 환경 ${num(total)}바이트`, `names and environment: ${num(total)} bytes`)
          }
          size={v.pick(19, 13)}
          tone={over ? "danger" : undefined}
        />
        {s.batches ? (
          <Gauge
            key="removed"
            x={v.cx}
            y={v.pick(404, 330)}
            w={v.pick(840, 368)}
            h={v.pick(26, 18)}
            value={s.batches.removed / FILES}
            tone="done"
            size={v.pick(18, 12.5)}
            label={say(
              `지운 파일 ${num(s.batches.removed)} / ${num(FILES)}`,
              `removed ${num(s.batches.removed)} / ${num(FILES)}`,
            )}
          />
        ) : null}
        {s.end ? (
          <Pill
            key={`end-${s.command}-${s.end.text}`}
            x={v.cx}
            y={v.pick(480, 400)}
            size={v.pick(20, 13.5)}
            text={s.end.text}
            mono={!s.end.ok}
            tone={s.end.ok ? "done" : "danger"}
          />
        ) : null}
      </>
    );
  },
);
