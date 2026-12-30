"use client";

// 명단을 읽는 차례 (OS-024): 위가 여는 사람과 청한 것, 가운데가 파일의 명단, 아래가 답이다. 위에서부터 한 줄씩 읽는다.
// 초록은 청한 것을 얻은 줄, 빨강은 거부한 줄, 회색은 지나간 줄, 어두운 줄은 아직 읽지 않은 줄이다. 보라는 방금 넣은 줄.
import { Block, Board, Pill, Say, lay, scene, type Tone } from "@/components/stage";
import { boardHeight } from "@/components/stage/boards";
import { describe, scenarios, walked, type Step, type Want, type What } from "./frames";

const TONES: Record<Step["mark"], Tone> = {
  other: "idle",
  aside: "idle",
  gain: "done",
  deny: "danger",
};

export default scene(
  {
    ko: "명단을 위에서부터 읽어 답이 나는 길",
    en: "Reading the list from the top until it answers",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const { steps, left, ok } = walked(s);
    const wants: Record<Want, string> = { read: say("읽기", "read"), write: say("쓰기", "write") };
    const whats: Record<What, string> = {
      ...wants,
      run: say("읽기와 실행", "read, run"),
      modify: say("수정", "modify"),
      full: say("모든 권한", "full control"),
    };
    const result = (i: number): string => {
      if (s.order) return String(i + 1);
      const step = steps[i];
      if (!step) return ok === null ? "" : say("읽지 않음", "not reached");
      const names = step.rights.map((want) => wants[want]).join(say(", ", ", "));
      if (step.mark === "gain") return say(`${names} 얻음`, `gives ${names}`);
      if (step.mark === "deny") return say(`${names} 거부`, `denies ${names}`);
      return step.mark === "other" ? say("남의 줄", "someone else") : say("상관없음", "unrelated");
    };

    const size = v.pick(22, 13.5);
    const table = boardHeight(size, s.slots, true);
    const head = v.pick(62, 48);
    const foot = v.pick(42, 30);
    const gap = v.pick(30, 26);
    const cap = v.pick(28, 20);
    const top = v.cy - (cap + head + table + foot + gap * 2) / 2 + cap;
    const listTop = top + head + gap;
    const rowY = (i: number) => listTop + boardHeight(size, i + 1, true) - size * 0.95;
    const person = v.pick(300, 170);
    const chip = v.pick(136, 84);
    const [who, ...seats] = lay(
      v.cx,
      [person, ...s.wants.map(() => chip)],
      [v.pick(44, 16), ...s.wants.slice(1).map(() => v.pick(16, 8))],
    );
    const widths = s.origins
      ? v.pick([150, 140, 130, 190, 230], [72, 56, 54, 92, 102])
      : v.pick([200, 170, 220, 250], [84, 80, 96, 116]);
    const heads = [
      { x: who.x, text: say("여는 사람", "who opens it") },
      { x: (seats[0].x + seats[seats.length - 1].x) / 2, text: say("청한 것", "asked for") },
    ];
    const names = [
      ...(s.origins ? [say("어디서", "from")] : []),
      say("누구", "who"),
      say("허락과 거부", "allow or deny"),
      say("무엇", "what"),
      s.order ? say("차례", "order") : say("읽은 결과", "result"),
    ];
    return (
      <>
        {heads.map(({ x, text }) => (
          <Say key={`head-${text}`} x={x} y={top - cap / 2} text={text} size={v.pick(17, 12)} dim />
        ))}
        <Block
          key="visitor"
          x={who.x}
          y={top + head / 2}
          w={who.w}
          h={head}
          size={v.pick(23, 15)}
          label={s.visitor.name}
          sub={s.visitor.groups.join(", ")}
          tone="dark"
        />
        {s.wants.map((want, k) => {
          const at = steps.findIndex(({ rights }) => rights.includes(want));
          const missing = at < 0 && ok === false && left.includes(want) && !steps.some(denies);
          const tone: Tone = at >= 0 ? TONES[steps[at].mark] : missing ? "danger" : "idle";
          return (
            <Block
              key={`want-${want}-${tone}`}
              from={at >= 0 ? { x: v.cx, y: rowY(at) } : undefined}
              x={seats[k].x}
              y={top + head / 2}
              w={seats[k].w}
              h={v.pick(54, 40)}
              size={v.pick(20, 14)}
              mono={false}
              label={wants[want]}
              tone={tone}
            />
          );
        })}
        <Board
          key="list"
          x={v.cx}
          y={listTop + boardHeight(size, s.lines.length, true) / 2}
          title={say(`${s.file} 의 명단`, `the list of ${s.file}`)}
          cols={widths.map((w, i) => ({ label: names[i], w }))}
          rows={s.lines.map((line, i) => {
            const step = steps[i];
            const hit = step?.mark === "gain" || step?.mark === "deny";
            const tone: Tone = s.order
              ? line.deny
                ? "danger"
                : "done"
              : step
                ? TONES[step.mark]
                : s.fresh === i
                  ? "violet"
                  : "dark";
            return {
              key: `${line.inherited ? "inherited" : "own"}-${line.who}-${line.deny ? "deny" : "allow"}`,
              cells: [
                ...(s.origins
                  ? [line.inherited ? say("물려받음", "folder") : say("직접", "this file")]
                  : []),
                line.who,
                line.deny ? say("거부", "deny") : say("허락", "allow"),
                whats[line.what],
                result(i),
              ],
              tone,
              lift: hit || s.fresh === i,
              dim: ok !== null && !step && !s.order,
            };
          })}
          size={size}
          mono={false}
        />
        {ok === null || s.order ? null : (
          <Pill
            key={`answer-${ok}`}
            x={v.cx}
            y={top + head + gap * 2 + table + foot / 2}
            size={v.pick(21, 14)}
            mono={false}
            text={ok ? say("열린다", "opens") : say("거절", "refused")}
            tone={ok ? "done" : "danger"}
          />
        )}
      </>
    );
  },
);

const denies = ({ mark }: Step) => mark === "deny";
