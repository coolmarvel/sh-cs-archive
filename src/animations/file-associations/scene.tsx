"use client";

// 확장자와 연결 프로그램 (OS-008). 첫 시나리오: 위에서 아래로 파일, 확장자 키, 종류의 키, 실행할 한 줄이 이어진다.
// 둘째 시나리오: 확장자를 정하는 곳 셋을 이기는 차례로 쌓고, 맨 아래가 그 결과로 열리는 프로그램이다.
import {
  Block,
  Cross,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  COMMANDS,
  EXTENSIONS,
  FILE,
  PLACES,
  TYPE,
  WHERE,
  commandFor,
  describe,
  scenarios,
  winner,
  type ChainState,
  type Place,
  type Stop,
  type WinState,
} from "./frames";

function Chain({ s, v, ko }: { s: ChainState; v: StageView; ko: boolean }) {
  const last = s.passed[s.passed.length - 1];
  const tone = (stop: Stop): Tone =>
    !s.passed.includes(stop)
      ? "ghost"
      : stop === "run"
        ? "done"
        : stop === last
          ? "focus"
          : stop === "file"
            ? "dark"
            : "active";
  const y = v.pick([72, 188, 316, 450], [52, 162, 282, 398]);
  const h = v.pick([60, 76, 76, 68], [48, 62, 62, 58]);
  const mid = v.pick(v.cx, 196);
  const wide = v.pick(760, 364);
  const ext = { w: v.pick(364, 174), x: v.pick([282, 678], [101, 291]) };
  const unnamed = ko ? "(기본값)" : "(Default)";
  const has = (stop: Stop) => s.passed.includes(stop);
  const down = (i: number, x: number, x2 = x) => ({
    from: { x, y: y[i] + h[i] / 2 + v.pick(12, 10) },
    to: { x: x2, y: y[i + 1] - h[i + 1] / 2 - v.pick(14, 11) },
  });
  return (
    <>
      <Device
        key="doc"
        kind="doc"
        x={v.pick(150, 40)}
        y={y[0]}
        size={v.pick(58, 42)}
        tone={last === "file" ? "focus" : "idle"}
      />
      <Block
        key="file"
        x={v.pick(480, 218)}
        y={y[0]}
        w={v.pick(520, 300)}
        h={h[0]}
        size={v.pick(24, 17)}
        label={FILE}
        tone={tone("file")}
        lift={last === "file"}
      />
      {Object.keys(EXTENSIONS).map((e, i) => {
        const stop: Stop = i ? "second" : "extension";
        return (
          <Block
            key={e}
            x={ext.x[i]}
            y={y[1]}
            w={ext.w}
            h={h[1]}
            size={v.pick(22, 15)}
            label={has(stop) ? `HKCR\\${e}` : undefined}
            sub={has(stop) ? `${unnamed} = ${EXTENSIONS[e]}` : undefined}
            tone={tone(stop)}
            lift={last === stop}
          />
        );
      })}
      <Block
        key="type"
        x={mid}
        y={y[2]}
        w={wide}
        h={h[2]}
        size={v.pick(22, 15)}
        label={has("type") ? `HKCR\\${TYPE}\\shell\\open\\command` : undefined}
        sub={has("type") ? `${unnamed} = ${COMMANDS[TYPE]}` : undefined}
        tone={tone("type")}
        lift={last === "type"}
      />
      <Block
        key="run"
        x={mid}
        y={y[3]}
        w={wide}
        h={h[3]}
        size={v.pick(22, 15)}
        label={has("run") ? commandFor(FILE) : undefined}
        sub={has("run") ? (ko ? "실행하는 한 줄" : "the line that is run") : undefined}
        tone={tone("run")}
        lift={last === "run"}
      />
      {has("extension") ? (
        <Wire
          key="w1"
          {...down(0, ext.x[0] + v.pick(60, 30), ext.x[0])}
          tone="active"
          active={last === "extension"}
          dim={last !== "extension"}
          arrow
        />
      ) : null}
      {has("type") ? (
        <Wire
          key="w2"
          {...down(1, ext.x[0])}
          tone="active"
          active={last === "type"}
          dim={last !== "type"}
          arrow
        />
      ) : null}
      {has("run") ? (
        <Wire
          key="w3"
          {...down(2, mid)}
          tone="done"
          active={last === "run"}
          dim={last !== "run"}
          arrow
        />
      ) : null}
      {has("second") ? <Wire key="w4" {...down(1, ext.x[1])} tone="focus" active arrow /> : null}
    </>
  );
}

function Win({ s, v, ko }: { s: WinState; v: StageView; ko: boolean }) {
  const used = winner(s);
  const title: Record<Place, string> = ko
    ? { choice: "내가 고른 것", mine: "내 쪽의 등록", everyone: "모두의 등록" }
    : { choice: "my choice", mine: "entry for me", everyone: "entry for everybody" };
  const y = v.pick([110, 216, 322], [92, 188, 284]);
  const rank = v.pick(66, 0);
  const place = { x: v.pick(334, 118), w: v.pick(440, 216), h: v.pick(76, 66) };
  const type = { x: v.pick(784, 322), w: v.pick(240, 108) };
  const result = { y: v.pick(456, 400), w: v.pick(560, 360), h: v.pick(68, 56) };
  const opened = used ? s.set[used]! : null;
  return (
    <>
      <Pill
        key="first"
        x={v.cx}
        y={v.pick(42, 30)}
        text={ko ? "위에 있는 것이 먼저" : "the upper one comes first"}
        size={v.pick(17, 13)}
        tone="idle"
      />
      {PLACES.map((p, i) => {
        const value = s.set[p];
        const bad = p === "choice" && s.thrown;
        const on = used === p;
        const tone: Tone = !value ? "ghost" : bad ? "danger" : on ? "done" : "dark";
        return [
          v.narrow ? null : (
            <Pill
              key={`rank${p}`}
              x={rank}
              y={y[i]}
              text={String(i + 1)}
              size={20}
              tone={on ? "done" : "idle"}
            />
          ),
          <Block
            key={`place${p}`}
            x={place.x}
            y={y[i]}
            w={place.w}
            h={place.h}
            size={v.pick(20, 15)}
            mono={false}
            label={title[p]}
            sub={WHERE[p]}
            tone={on ? "active" : "idle"}
            dim={!value}
          />,
          <Block
            key={`type${p}${value ?? ""}`}
            x={type.x}
            y={y[i]}
            w={type.w}
            h={place.h}
            size={v.pick(24, 16)}
            label={value}
            sub={p === "choice" && value ? "+ Hash" : undefined}
            tone={tone}
            lift={s.now === p}
            dim={Boolean(value) && !on && s.now !== p}
          />,
          value ? (
            <Wire
              key={`wire${p}`}
              from={{ x: place.x + place.w / 2 + v.pick(20, 12), y: y[i] }}
              to={{ x: type.x - type.w / 2 - v.pick(12, 7), y: y[i] }}
              tone={bad ? "danger" : on ? "done" : "idle"}
              active={on || bad}
              dim={!on && !bad}
            />
          ) : null,
          bad ? (
            <Cross
              key="bad"
              x={type.x + type.w / 2 - v.pick(4, 2)}
              y={y[i] - place.h / 2 + v.pick(2, 0)}
              r={v.pick(16, 11)}
            />
          ) : null,
        ];
      })}
      <Block
        key="result"
        x={v.pick(v.cx, 194)}
        y={result.y}
        w={result.w}
        h={result.h}
        size={v.pick(22, 15)}
        mono={false}
        label={
          opened
            ? ko
              ? `${opened} 의 프로그램으로 열린다`
              : `opened by the program of ${opened}`
            : ko
              ? "고른 것을 버리고 윈도우가 다시 정한다"
              : "the choice is dropped, Windows decides anew"
        }
        tone={opened ? "done" : "danger"}
      />
    </>
  );
}

export function FileAssociationsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "더블클릭에서 프로그램까지" : "From a double-click to a program"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "chain" ? Chain({ s, v, ko }) : Win({ s, v, ko }))}
    </ScenePlayer>
  );
}
