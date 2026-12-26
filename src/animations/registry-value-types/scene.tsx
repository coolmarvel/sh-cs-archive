"use client";

// 레지스트리 값의 종류 (OS-008). 첫 시나리오: 왼쪽이 저장된 두 값, 오른쪽이 읽은 쪽이 받은 글자.
// 둘째 시나리오: 한 줄이 방법 하나이고, 왼쪽이 친 글자, 오른쪽이 들어간 수다.
import {
  Block,
  Board,
  Device,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  TEXT,
  WANTED,
  WAYS,
  describe,
  hex,
  read,
  scenarios,
  stored,
  usable,
  type NumberState,
  type Reader,
  type TextState,
  type Way,
} from "./frames";

function Text({ s, v, ko }: { s: TextState; v: StageView; ko: boolean }) {
  const readers: Record<Reader, string> = ko
    ? { query: "reg query", sh: "sh 의 프로그램", kim: "kim 의 프로그램" }
    : { query: "reg query", sh: "sh's program", kim: "kim's program" };
  const box = { w: v.pick(330, 296), h: v.pick(78, 54) };
  // 넓은 화면은 왼쪽 저장소에서 오른쪽 읽는 쪽으로, 좁은 화면은 위에서 아래로
  const value = (i: number) => v.pick({ x: 236, y: 206 + i * 148 }, { x: 200, y: 84 + i * 74 });
  const got = (i: number) => v.pick({ x: 722, y: 206 + i * 148 }, { x: 200, y: 320 + i * 74 });
  return (
    <>
      <Zone
        key="registry"
        x={v.pick(236, 200)}
        y={v.pick(272, 114)}
        w={v.pick(392, 368)}
        h={v.pick(360, 176)}
        label={ko ? "레지스트리 (HKLM)" : "registry (HKLM)"}
        size={v.pick(19, 13.5)}
        tone="active"
        on
      />
      <Zone
        key="reader"
        x={v.pick(722, 200)}
        y={v.pick(272, 344)}
        w={v.pick(392, 368)}
        h={v.pick(360, 192)}
        size={v.pick(19, 13.5)}
        label={s.reader ? readers[s.reader] : ko ? "읽는 쪽" : "the reader"}
        tone={s.reader === "query" ? "idle" : "violet"}
        on={s.reader !== null}
      />
      {s.types.map((type, i) => {
        const text = s.reader ? read(type, s.reader) : null;
        const expands = s.reader !== null && s.reader !== "query";
        const tone: Tone = !expands ? "dark" : usable(text!) ? "done" : "danger";
        const retyped = i === 1 && type === "REG_SZ";
        return [
          <Block
            key={`value${i}`}
            {...value(i)}
            w={box.w}
            h={box.h}
            size={v.pick(21, 14)}
            label={TEXT}
            sub={type}
            tone={retyped ? "focus" : type === "REG_SZ" ? "idle" : "active"}
            lift={retyped}
          />,
          v.narrow ? null : (
            <Wire
              key={`wire${i}`}
              from={{ x: value(i).x + box.w / 2 + 18, y: value(i).y }}
              to={{ x: got(i).x - box.w / 2 - 10, y: got(i).y }}
              tone={tone === "dark" ? "idle" : tone}
              active={s.reader !== null}
              dim={s.reader === null}
              arrow
            />
          ),
          <Block
            key={`got${i}${text ?? ""}`}
            {...got(i)}
            w={box.w}
            h={box.h}
            size={v.pick(21, 14)}
            label={text ?? undefined}
            sub={
              !expands
                ? undefined
                : usable(text!)
                  ? ko
                    ? "펼쳤다"
                    : "expanded"
                  : ko
                    ? "이런 폴더는 없다"
                    : "no such folder"
            }
            tone={text ? tone : "ghost"}
            from={text ? value(i) : undefined}
          />,
        ];
      })}
      {v.narrow ? (
        <Wire
          key="down"
          from={{ x: 200, y: 208 }}
          to={{ x: 200, y: 240 }}
          tone={s.reader === null || s.reader === "query" ? "idle" : "violet"}
          active={s.reader !== null}
          dim={s.reader === null}
          arrow
        />
      ) : null}
    </>
  );
}

function Num({ s, v, ko }: { s: NumberState; v: StageView; ko: boolean }) {
  const names: Record<Way, string> = ko
    ? { command: "reg add", file: ".reg 파일", window: "편집기, 16진수", fixed: ".reg 파일" }
    : { command: "reg add", file: ".reg file", window: "editor, hex", fixed: ".reg file" };
  const order: readonly Way[] = ["command", "file", "window", "fixed"];
  const now = s.tried.at(-1);
  return (
    <>
      <Device
        key="clock"
        kind="clock"
        x={v.pick(140, 62)}
        y={v.pick(96, 60)}
        size={v.pick(84, 58)}
        minutes={10}
        tone="focus"
      />
      <Block
        key="wanted"
        x={v.pick(500, 236)}
        y={v.pick(96, 60)}
        w={v.pick(560, 252)}
        h={v.pick(66, 48)}
        size={v.pick(22, 15)}
        mono={false}
        label={ko ? `넣으려는 수: ${WANTED}` : `the number to store: ${WANTED}`}
        tone="focus"
      />
      <Board
        key="ways"
        x={v.cx}
        y={v.pick(332, 282)}
        size={v.pick(24, 14.5)}
        slots={4}
        cols={[
          { label: ko ? "어디에" : "where", w: v.pick(230, 112) },
          { label: ko ? "친 글자" : "what is typed", w: v.pick(300, 148) },
          { label: ko ? "들어간 수" : "stored", w: v.pick(230, 98) },
        ]}
        rows={order
          .filter((way) => s.tried.includes(way))
          .map((way) => ({
            key: way,
            cells: [names[way], WAYS[way].typed, `${stored(way)} (${hex(stored(way))})`],
            tone: stored(way) === WANTED ? ("done" as Tone) : ("danger" as Tone),
            lift: way === now,
            dim: way !== now && s.tried.length < order.length,
          }))}
      />
    </>
  );
}

export function RegistryValueTypesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "종류가 정하는 것" : "What the type decides"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "text" ? Text({ s, v, ko }) : Num({ s, v, ko }))}
    </ScenePlayer>
  );
}
