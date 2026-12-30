"use client";

// sudo 와 ssh 를 건너는 환경 (OS-021): 왼쪽이 내 셸의 변수, 가운데 검은 기둥이 건너는 문, 오른쪽이 명령이 받은 것이다.
// 초록은 그대로 간 것, 주황은 새 값으로 바뀐 것, 보라는 새로 생긴 것, 가위표는 건너지 못한 것이다.
// 셋째 장면은 줄 하나를 위에서 아래로: 친 줄, sudo 가 받은 것, 나온 것.
import { Block, Cross, Pill, Say, Wire, Zone, lay, scene, type Tone } from "@/components/stage";
import { textUnits } from "@/components/stage/view";
import { describe, scenarios, type How } from "./frames";

const TONE: Record<How, Tone> = {
  kept: "done",
  replaced: "focus",
  added: "violet",
  dropped: "danger",
};

export default scene(
  { ko: "문을 건너는 환경 변수", en: "Environment variables crossing a gate" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    if (s.view === "line") {
      const rowY = v.pick([140, 280, 420], [104, 220, 336]);
      const size = v.pick(23, 14);
      const h = v.pick(58, 44);
      const words = (texts: readonly string[], y: number, id: string, tone: (i: number) => Tone) =>
        lay(
          v.cx,
          texts.map((text) => textUnits(text, true) * size + v.pick(30, 14)),
          v.pick(12, 5),
        ).map(({ x, w }, i) => (
          <Block
            key={`${id}-${i}-${texts[i]}`}
            x={x}
            y={y}
            w={w}
            h={h}
            size={size}
            label={texts[i]}
            tone={tone(i)}
            lift={id === "typed" && s.mine.includes(i)}
          />
        ));
      const head = (key: string, y: number, text: string) => (
        <Say key={key} x={v.cx} y={y - v.pick(50, 38)} text={text} size={v.pick(18, 13)} dim />
      );
      const down = (key: string, from: number, to: number) => (
        <Wire
          key={key}
          from={{ x: v.cx, y: from + h / 2 + v.pick(6, 4) }}
          to={{ x: v.cx, y: to - v.pick(66, 50) }}
          free
          arrow
          active
          tone="active"
        />
      );
      const gone = !!s.end && !s.sent.length;
      return (
        <>
          {head(
            "head-typed",
            rowY[0],
            say("친 줄 (내 셸이 먼저 읽는다)", "the line (my shell reads it first)"),
          )}
          {words(s.typed, rowY[0], "typed", (i) => (s.mine.includes(i) ? "focus" : "dark"))}
          {s.sent.length ? down("to-sudo", rowY[0], rowY[1]) : null}
          {head("head-sent", rowY[1], say("sudo 가 받은 것", "what sudo is given"))}
          {s.sent.length ? (
            words(s.sent, rowY[1], "sent", () => "active")
          ) : (
            <Block
              key="nothing"
              x={v.cx}
              y={rowY[1]}
              w={v.pick(300, 200)}
              h={h}
              size={v.pick(20, 13.5)}
              mono={false}
              label={gone ? say("뜨지 않았다", "never started") : undefined}
              tone="ghost"
            />
          )}
          {s.sent.length && s.end ? down("to-end", rowY[1], rowY[2]) : null}
          {head("head-end", rowY[2], say("나온 것", "what comes out"))}
          {s.end ? (
            <Pill
              key={`end-${s.end.text}`}
              x={v.cx}
              y={rowY[2]}
              size={v.pick(21, 14)}
              text={s.end.text}
              mono={/^[\x20-\x7e]+$/.test(s.end.text) && !s.end.text.includes(" file")}
              tone={s.end.ok ? "done" : "danger"}
            />
          ) : (
            <Block key="no-end" x={v.cx} y={rowY[2]} w={v.pick(300, 200)} h={h} tone="ghost" />
          )}
        </>
      );
    }

    const n = s.rows.length;
    const step = v.pick(64, 58);
    const top = v.pick(186, 130);
    const rowY = (i: number) => top + i * step;
    const side = v.pick({ left: 228, right: 732, w: 330 }, { left: 99, right: 301, w: 158 });
    const h = v.pick(48, 44);
    /** 구역의 위쪽에는 이름표가 들어갈 만큼을 더 둔다 */
    const head = v.pick(46, 34);
    const foot = v.pick(18, 12);
    const zone = {
      y: rowY((n - 1) / 2) - (head - foot) / 2,
      w: side.w + v.pick(34, 14),
      h: (n - 1) * step + h + head + foot,
      size: v.pick(18, 12.5),
    };
    const post = { w: v.pick(92, 22), h: n * step };
    const box = { w: side.w, h, size: v.pick(20, 13) };
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(68, 36)}
          w={v.pick(560, 330)}
          h={v.pick(52, 42)}
          size={v.pick(22, 14.5)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Zone key="mine" x={side.left} {...zone} label={say("내 셸", "my shell")} />
        <Zone
          key="there"
          x={side.right}
          {...zone}
          label={
            s.gate === "sudo"
              ? say("root 로 도는 명령", "the command as root")
              : say("건너편의 명령", "the command over there")
          }
        />
        {s.rows.flatMap(({ name, mine, there, how }, i) => {
          const through = i < s.passed;
          const now = through && (i === s.passed - 1 || s.done);
          const y = rowY(i);
          return [
            mine !== null ? (
              <Wire
                key={`in-${name}`}
                from={{ x: side.left + side.w / 2, y }}
                to={{ x: v.cx - post.w / 2, y }}
                free
                active={through}
                tone={TONE[how]}
                dim={!through}
              />
            ) : null,
            through && there !== null ? (
              <Wire
                key={`out-${name}`}
                from={{ x: v.cx + post.w / 2, y }}
                to={{ x: side.right - side.w / 2 - v.pick(3, 1), y }}
                free
                arrow={!v.narrow}
                active
                tone={TONE[how]}
              />
            ) : null,
            mine !== null ? (
              <Block
                key={`mine-${name}`}
                x={side.left}
                y={y}
                {...box}
                label={`${name}=${mine}`}
                tone="active"
                dim={through && how === "dropped"}
              />
            ) : (
              <Block key={`mine-${name}`} x={side.left} y={y} {...box} tone="ghost" />
            ),
            through && there !== null ? (
              <Block
                key={`there-${name}-${there}`}
                x={side.right}
                y={y}
                {...box}
                from={{ x: v.cx, y }}
                label={`${name}=${there}`}
                tone={TONE[how]}
                lift={now}
              />
            ) : (
              <Block key={`none-${name}`} x={side.right} y={y} {...box} tone="ghost" />
            ),
          ];
        })}
        <Block
          key="gate"
          x={v.cx}
          y={rowY((n - 1) / 2)}
          w={post.w}
          h={post.h}
          size={v.pick(22, 13)}
          label={v.narrow ? undefined : s.gate}
          tone="dark"
        />
        {s.rows.map(({ name, how }, i) =>
          i < s.passed && how === "dropped" ? (
            <Cross
              key={`stop-${name}`}
              x={v.cx - post.w / 2 - v.pick(16, 11)}
              y={rowY(i)}
              r={v.pick(13, 9)}
            />
          ) : null,
        )}
      </>
    );
  },
);
