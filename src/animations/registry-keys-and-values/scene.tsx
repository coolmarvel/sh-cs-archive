"use client";

// 레지스트리의 키와 값 (OS-008). 첫 시나리오는 위에서 아래로 키를 열고, 맨 아래 표가 연 키 안의 값이다.
// 둘째 시나리오는 키 하나를 왼쪽(하위 키)과 오른쪽(값)으로 갈라 본다.
import { Block, Board, ScenePlayer, Wire, Zone, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  ASK,
  PATH,
  describe,
  open,
  scenarios,
  type UnlikeState,
  type Value,
  type WalkState,
} from "./frames";

/** 이름 없는 값을 편집기와 reg 가 보여 주는 글자 */
const cells = (v: Value, ko: boolean) => [
  v.name || (ko ? "(기본값)" : "(Default)"),
  v.type,
  v.data,
];

const columns = (v: StageView, ko: boolean, widths: [number, number, number]) => [
  { label: ko ? "이름" : "name", w: widths[0] },
  { label: ko ? "종류" : "type", w: widths[1] },
  { label: ko ? "데이터" : "data", w: widths[2] },
];

function Walk({ s, v, ko }: { s: WalkState; v: StageView; ko: boolean }) {
  const rowY = (level: number) => v.pick(146 + level * 86, 114 + level * 76);
  const box = { w: v.pick(236, 118), h: v.pick(50, 38) };
  const gap = v.pick(276, 126);
  // 열린 키들과 그 안의 하위 키. 셋째 키까지 열면 표가 값을 보여 준다
  const levels = [
    [PATH[0]],
    Object.keys(open(PATH[0])!.keys),
    s.opened >= 2 ? Object.keys(open(PATH.slice(0, 2).join("\\"))!.keys) : [],
  ];
  const at = (level: number, name: string) => ({
    x: spread(v.cx, levels[level].length, gap, levels[level].indexOf(name)),
    y: rowY(level),
  });
  const mouse = open(PATH.join("\\"))!;
  return (
    <>
      <Block
        key="path"
        x={v.cx}
        y={v.pick(66, 48)}
        w={v.pick(700, 372)}
        h={v.pick(50, 38)}
        size={v.pick(21, 13.5)}
        align="left"
        label={PATH.slice(0, s.opened).join("\\")}
        tone={s.asking ? "focus" : "dark"}
        lift={s.asking && !s.answered}
      />
      {levels.map((names, level) =>
        names.map((name) => {
          const p = at(level, name);
          const onPath = level < s.opened && name === PATH[level];
          return [
            level > 0 && onPath ? (
              <Wire
                key={`wire${level}`}
                from={{ x: at(level - 1, PATH[level - 1]).x, y: rowY(level - 1) + box.h / 2 + 4 }}
                to={{ x: p.x, y: p.y - box.h / 2 - v.pick(12, 8) }}
                tone="active"
                active={level === s.opened - 1 && !s.asking}
                arrow
              />
            ) : null,
            <Block
              key={`${level}${name}`}
              x={p.x}
              y={p.y}
              w={level ? box.w : v.pick(300, 190)}
              h={box.h}
              size={v.pick(20, 13)}
              label={name}
              tone={onPath ? "active" : "idle"}
              lift={onPath && level === s.opened - 1 && !s.asking}
              dim={level < s.opened && !onPath}
              from={level > 1 ? at(level - 1, PATH[level - 1]) : undefined}
            />,
          ];
        }),
      )}
      {s.opened === 3 ? (
        <Board
          key="values"
          x={v.cx}
          y={v.pick(430, 378)}
          size={v.pick(20, 13.5)}
          cols={columns(v, ko, v.pick([290, 180, 170], [160, 94, 100]))}
          rows={mouse.values.map((value) => {
            const asked = s.asking && value.name === ASK;
            return {
              key: value.name,
              cells: cells(value, ko),
              tone: asked ? (s.answered ? "done" : "focus") : "dark",
              lift: asked,
              dim: s.asking && !asked,
            };
          })}
        />
      ) : (
        <Block
          key="notyet"
          x={v.cx}
          y={v.pick(430, 378)}
          w={v.pick(640, 354)}
          h={v.pick(120, 92)}
          tone="ghost"
        />
      )}
    </>
  );
}

function Unlike({ s, v, ko }: { s: UnlikeState; v: StageView; ko: boolean }) {
  const left = v.pick({ x: 204, y: 288 }, { x: 200, y: 112 });
  const right = v.pick({ x: 628, y: 288 }, { x: 200, y: 310 });
  return (
    <>
      <Zone
        key="app"
        x={v.cx}
        y={v.pick(278, 232)}
        w={v.pick(864, 372)}
        h={v.pick(424, 420)}
        label={ko ? "키 App" : "the key App"}
        size={v.pick(21, 14)}
        tone="active"
        on
      />
      <Zone
        key="subkeys"
        x={left.x}
        y={left.y}
        w={v.pick(264, 340)}
        h={v.pick(340, 108)}
        label={ko ? "하위 키" : "subkeys"}
        size={v.pick(18, 13)}
      />
      <Zone
        key="values"
        x={right.x}
        y={right.y}
        w={v.pick(536, 340)}
        h={v.pick(340, 240)}
        label={ko ? "값" : "values"}
        size={v.pick(18, 13)}
      />
      <Block
        key="Window"
        x={left.x}
        y={left.y + v.pick(8, 12)}
        w={v.pick(196, 170)}
        h={v.pick(60, 42)}
        size={v.pick(21, 14)}
        label="Window"
        tone={s.twin ? "focus" : "violet"}
        lift={s.twin}
      />
      <Board
        key="list"
        x={right.x}
        y={right.y + v.pick(16, 13)}
        size={v.pick(20, 13.5)}
        slots={4}
        cols={columns(v, ko, v.pick([200, 170, 130], [122, 100, 96]))}
        rows={s.values.map((value, i) => ({
          key: value.name || "(Default)",
          cells: cells(value, ko),
          tone: s.now === i ? "focus" : "dark",
          lift: s.now === i,
        }))}
      />
    </>
  );
}

export function RegistryKeysAndValuesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "키를 따라가 값을 읽기" : "Following keys to read a value"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "walk" ? Walk({ s, v, ko }) : Unlike({ s, v, ko }))}
    </ScenePlayer>
  );
}
