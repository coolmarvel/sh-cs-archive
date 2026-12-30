"use client";

// sudoers 읽기 (OS-022): 위가 친 명령, 가운데가 규칙이고 위에서 아래로 읽는다. 오른쪽 알약이 줄마다의 결과다.
// 맨 아래는 지금까지의 답이다. 주황은 묻는다, 초록은 묻지 않는다, 빨강은 거절. 흰 테가 답을 낸 줄이다.
import { Block, Pill, Say, Zone, scene, spread, type Tone } from "@/components/stage";
import { describe, scenarios, textOf, type Answer } from "./frames";

const TONE: Record<Answer, Tone> = { refuse: "danger", ask: "focus", free: "done" };

export default scene(
  { ko: "마지막에 맞은 줄이 답이 되는 길", en: "How the last match becomes the answer" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const answers: Record<Answer, string> = {
      refuse: say("거절", "refuse"),
      ask: say("비밀번호를 묻는다", "ask for it"),
      free: say("묻지 않는다", "do not ask"),
    };
    const file = { y: v.pick(250, 206), h: v.pick(222, 214) };
    const h = v.pick(60, 52);
    const step = v.pick(78, 80);
    const rowY = (i: number) => spread(file.y + v.pick(16, 11), s.rules.length, step, i);
    const rule = v.pick({ x: 370, w: 624 }, { x: 200, w: 352 });
    const mark = v.pick({ x: 798, dy: 0 }, { x: 330, dy: 38 });
    const low = v.pick(452, 384);
    const { read, winner, answer } = s;
    const now = read.length - 1;
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(74, 44)}
          w={v.pick(440, 290)}
          h={v.pick(54, 40)}
          size={v.pick(23, 14.5)}
          label={`lee$ ${s.command}`}
          tone="dark"
        />
        <Zone
          key="file"
          x={v.cx}
          y={file.y}
          w={v.pick(880, 376)}
          h={file.h}
          size={v.pick(18, 12.5)}
          label={
            s.items
              ? say("lee ALL=(ALL) 뒤의 두 항목", "two items after lee ALL=(ALL)")
              : "/etc/sudoers"
          }
        />
        {s.rules.map((one, i) => (
          <Block
            key={`rule-${one.what}`}
            x={rule.x}
            y={rowY(i)}
            w={rule.w}
            h={h}
            size={v.pick(20, 13)}
            label={v.narrow ? (one.who ?? one.what) : textOf(one)}
            sub={v.narrow && one.who ? one.what : undefined}
            align="left"
            tone={i === winner ? TONE[one.answer] : i < read.length ? "idle" : "dark"}
            lift={i === winner}
          />
        ))}
        {s.rules.map(({ what }, i) =>
          i < read.length ? (
            <Pill
              key={`mark-${what}-${read[i]}`}
              x={mark.x}
              y={rowY(i) + mark.dy}
              size={v.pick(18, 12)}
              text={read[i] ? say("맞음", "matches") : say("안 맞음", "no match")}
              tone={read[i] ? "active" : "idle"}
            />
          ) : null,
        )}
        <Say
          key="so-far"
          x={v.pick(205, 72)}
          y={low}
          size={v.pick(18, 12.5)}
          text={s.end ? say("답", "answer") : say("지금까지의 답", "so far")}
          dim
        />
        <Block
          key={`now-${answer}`}
          from={winner === null ? undefined : { x: rule.x, y: rowY(winner) }}
          x={v.cx}
          y={low}
          w={v.pick(210, 116)}
          h={v.pick(54, 42)}
          size={v.pick(20, 13.5)}
          mono={false}
          label={answers[answer]}
          tone={now < 0 ? "idle" : TONE[answer]}
        />
        {s.end ? (
          <Pill
            key={`end-${s.end}`}
            x={v.pick(752, 200)}
            y={v.pick(low, 430)}
            size={v.pick(20, 13.5)}
            text={s.end}
            tone={TONE[answer]}
          />
        ) : null}
      </>
    );
  },
);
