"use client";

// 원형 버퍼: 앞에서 빼도 밀지 않는 큐 (DSA-010). 위 이름표는 다음에 꺼낼 칸(앞), 아래 이름표는 다음에 넣을 칸(뒤)이다.
// 칸 아래를 도는 선은 마지막 칸의 다음이 0번이라는 뜻이다. 번호가 돌아온 단계에서 빛난다.
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { SLOTS, describe, scenarios, type RingState } from "./frames";

function draw(s: RingState, v: StageView, ko: boolean) {
  const gap = v.pick(122, 61);
  const cell = { w: gap - v.pick(8, 5), h: v.pick(100, 62) };
  const y = v.pick(238, 196);
  const x = (i: number) => spread(v.cx, SLOTS, gap, i);
  const loop = y + cell.h / 2 + v.pick(150, 112);
  const under = y + cell.h / 2 + v.pick(20, 15);
  const same = s.puzzle;
  return (
    <>
      <Wire
        key="loop"
        from={{ x: x(SLOTS - 1) + cell.w / 2 - v.pick(10, 6), y: under }}
        bend={[
          { x: x(SLOTS - 1) + cell.w / 2 - v.pick(10, 6), y: loop },
          { x: x(0) - cell.w / 2 + v.pick(10, 6), y: loop },
        ]}
        to={{ x: x(0) - cell.w / 2 + v.pick(10, 6), y: under }}
        tone={s.wrapped ? "active" : "idle"}
        active={s.wrapped}
        arrow
      />
      <Say
        key="after"
        x={v.cx}
        y={loop + v.pick(30, 22)}
        size={v.pick(20, 14)}
        text={ko ? `${SLOTS - 1}번 다음은 0번` : `after ${SLOTS - 1} comes 0`}
        dim={!s.wrapped}
      />
      {s.cells.map((_, i) => (
        <Block
          key={`slot${i}`}
          x={x(i)}
          y={y}
          {...cell}
          depth={0}
          tone="ghost"
          label={s.cells[i] === null ? String(i) : undefined}
          size={v.pick(20, 14)}
        />
      ))}
      {s.cells.map((c, i) =>
        c ? (
          <Block
            key={c}
            x={x(i)}
            y={y}
            {...cell}
            depth={v.pick(10, 6)}
            size={v.pick(34, 22)}
            label={c}
            sub={String(i)}
            from={{ x: x(i), y: y + v.pick(60, 44) }}
            after={s.touched.indexOf(i) > 0 ? 1 : 0}
            tone={s.touched.includes(i) ? "active" : "idle"}
            lift={s.touched.includes(i)}
          />
        ) : null,
      )}
      <Pointer
        key="front"
        x={x(s.front)}
        y={y - cell.h / 2 - v.pick(18, 14)}
        side="above"
        label={ko ? `앞 ${s.front}` : `front ${s.front}`}
        mono={!ko}
        size={v.pick(20, 13)}
        tone={same ? "danger" : "violet"}
      />
      <Pointer
        key="back"
        x={x(s.back)}
        y={under}
        label={ko ? `뒤 ${s.back}` : `back ${s.back}`}
        mono={!ko}
        size={v.pick(20, 13)}
        tone={same ? "danger" : "focus"}
      />
      {s.out ? (
        <Block
          key={`out${s.out}`}
          x={x(SLOTS - 1)}
          y={v.pick(94, 82)}
          w={cell.w * 0.8}
          h={cell.h * 0.72}
          depth={v.pick(8, 5)}
          size={v.pick(26, 18)}
          label={s.out}
          from={{ x: x(s.touched[0]), y }}
          tone="done"
        />
      ) : null}
      {s.showCount || s.spare !== null ? (
        <Pill
          key={s.showCount ? "count" : "spare"}
          x={v.cx}
          y={under + v.pick(82, 62)}
          text={
            s.showCount
              ? ko
                ? `개수 ${s.count} = 칸 ${SLOTS}, 가득`
                : `count ${s.count} = ${SLOTS} cells, full`
              : ko
                ? `${s.spare}번은 비워 둔다, 가득`
                : `cell ${s.spare} stays free, full`
          }
          size={v.pick(22, 15)}
          tone="done"
        />
      ) : null}
    </>
  );
}

export function CircularBufferScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "배열을 돌려 쓰는 큐" : "A queue that goes round an array"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
