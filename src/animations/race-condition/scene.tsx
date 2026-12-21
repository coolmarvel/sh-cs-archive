"use client";

// 경쟁 상태와 임계 구역 (OS-011). 첫 시나리오는 주소 공간 하나를 네 구역(함께 쓰는 코드와 전역 데이터, 스레드마다 스택)으로
// 그리고, 지역 변수 r 은 제 스택에, count 는 전역 데이터에 둔다. 둘째와 셋째는 위에 count, 양옆에 두 스레드와 읽어 둔 r,
// 아래에 지금까지 나온 결과 표. 색: 청록은 함께 쓰는 count, 파랑은 이번 단계에 움직인 스레드, 주황은 이번에 읽거나 바뀐 값과
// 그 읽기나 쓰기의 화살표(한 줄 통째는 쓰기 쪽). 끝 단계의 주황은 첫 시나리오에서 임계 구역, 나머지에서 새 결과 줄이다.
import {
  Block,
  Board,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { WHO, describe, scenarios, type Order, type RcState, type Who } from "./frames";

const CODE: Record<Who, string> = { T1: "count = count * 2", T2: "count = count + 1" };

const ORDER_LABEL: Record<Order, [string, string]> = {
  T1T2: ["T1 다음 T2", "T1 then T2"],
  T2T1: ["T2 다음 T1", "T2 then T1"],
  overlap: ["읽기가 겹침", "Reads overlap"],
};

const moved = (s: RcState, w: Who) => s.touch?.who === w;
const countTone = (s: RcState): Tone => (s.touch && s.touch.kind !== "local" ? "focus" : "teal");
const rTone = (s: RcState, w: Who): Tone =>
  s.r[w] === null ? "ghost" : moved(s, w) && s.touch!.kind !== "write" ? "focus" : "idle";

function spaceActors(s: RcState, v: StageView, ko: boolean) {
  const outer = { w: v.pick(820, 372), h: v.pick(440, 430) };
  const cellW = v.pick(380, 176);
  const cellH = v.pick(175, 186);
  const colX = [v.cx - v.pick(200, 92), v.cx + v.pick(200, 92)];
  const rowY = [v.cy - v.pick(90, 90), v.cy + v.pick(108, 110)];
  const codeW = v.pick(300, 164);
  const codeH = v.pick(54, 40);
  const codeY = [rowY[0] - v.pick(22, 30), rowY[0] + v.pick(40, 22)];
  const countY = rowY[0] + v.pick(8, 0);
  const rY = rowY[1] + v.pick(12, 12);
  const boxW = v.pick(170, 140);
  const rH = v.pick(60, 48);
  const stack = (w: Who) => (w === "T1" ? 0 : 1);
  const t = s.touch;
  const wire =
    t && (t.kind === "read" || t.kind === "write")
      ? (() => {
          const k = stack(t.who);
          const r = { x: colX[k] + (k === 0 ? v.pick(30, 20) : 0), y: rY - rH / 2 - 4 };
          const c = {
            x: colX[1] + (k === 0 ? -boxW / 2 + v.pick(20, 14) : 0),
            y: countY + v.pick(38, 32) + 4,
          };
          return t.kind === "write" ? { from: r, to: c } : { from: c, to: r };
        })()
      : null;
  return (
    <>
      <Zone
        key="space"
        x={v.cx}
        y={v.cy}
        w={outer.w}
        h={outer.h}
        label={ko ? "프로세스 하나의 주소 공간" : "One process's address space"}
        tone="ghost"
      />
      <Zone
        key="z-code"
        x={colX[0]}
        y={rowY[0]}
        w={cellW}
        h={cellH}
        label={ko ? "코드 (함께)" : "Code (shared)"}
        on={s.summary}
        tone={s.summary ? "focus" : "idle"}
      />
      <Zone
        key="z-data"
        x={colX[1]}
        y={rowY[0]}
        w={cellW}
        h={cellH}
        label={ko ? "전역 데이터 (함께)" : "Global data (shared)"}
        tone="teal"
      />
      {WHO.map((w, k) => (
        <Zone
          key={`z-stack-${w}`}
          x={colX[k]}
          y={rowY[1]}
          w={cellW}
          h={cellH}
          label={ko ? `${w} 의 스택 (따로)` : `${w}'s stack (own)`}
          tone={moved(s, w) ? "active" : "idle"}
          on={moved(s, w)}
        />
      ))}
      {WHO.map((w, k) => (
        <Block
          key={`code-${w}`}
          x={colX[0]}
          y={codeY[k]}
          w={codeW}
          h={codeH}
          tone={s.summary ? "focus" : moved(s, w) ? "active" : "idle"}
          lift={moved(s, w) && !s.summary}
          label={CODE[w]}
          sub={w}
          size={v.pick(17, 12.5)}
        />
      ))}
      <Block
        key="count"
        x={colX[1]}
        y={countY}
        w={boxW}
        h={v.pick(76, 64)}
        tone={countTone(s)}
        lift={Boolean(t && t.kind !== "local")}
        label={String(s.count)}
        sub="count"
        size={v.pick(30, 24)}
      />
      {WHO.map((w, k) => (
        <Block
          key={`r-${w}`}
          x={colX[k]}
          y={rY}
          w={boxW}
          h={rH}
          tone={rTone(s, w)}
          lift={rTone(s, w) === "focus"}
          label={s.r[w] === null ? "r" : `r = ${s.r[w]}`}
          size={v.pick(22, 18)}
        />
      ))}
      {wire ? <Wire key={`wire-${t!.who}-${t!.kind}`} {...wire} tone="focus" active arrow /> : null}
    </>
  );
}

function orderActors(s: RcState, v: StageView, ko: boolean) {
  const size = v.pick(22, 18);
  const boardSize = v.pick(15, 12);
  const countY = v.pick(105, 62);
  const countH = v.pick(84, 70);
  const countW = v.pick(170, 140);
  const thY = v.pick(245, 172);
  const thW = v.pick(270, 180);
  const thH = v.pick(80, 66);
  const rY = v.pick(325, 238);
  const rH = v.pick(44, 36);
  const xs = [v.cx - v.pick(220, 96), v.cx + v.pick(220, 96)];
  const boardY = v.pick(440, 360);
  const t = s.touch;
  const wire =
    t && t.kind !== "local"
      ? (() => {
          const k = t.who === "T1" ? 0 : 1;
          const th = { x: xs[k] + (k === 0 ? 1 : -1) * thW * 0.22, y: thY - thH / 2 - 4 };
          const c = { x: v.cx + (k === 0 ? -1 : 1) * countW * 0.3, y: countY + countH / 2 + 4 };
          return t.kind === "read" ? { from: c, to: th } : { from: th, to: c };
        })()
      : null;
  const rows = s.results.map((r, i) => ({
    key: r.order,
    cells: [ko ? ORDER_LABEL[r.order][0] : ORDER_LABEL[r.order][1], String(r.value)],
    tone: (s.summary && i === s.results.length - 1 ? "focus" : "idle") as Tone,
  }));
  return (
    <>
      <Block
        key="count"
        x={v.cx}
        y={countY}
        w={countW}
        h={countH}
        tone={countTone(s)}
        lift={Boolean(t && t.kind !== "local")}
        label={String(s.count)}
        sub="count"
        size={v.pick(32, 26)}
      />
      {WHO.map((w, k) => (
        <Block
          key={`th-${w}`}
          x={xs[k]}
          y={thY}
          w={thW}
          h={thH}
          tone={moved(s, w) ? "active" : "idle"}
          lift={moved(s, w)}
          label={w}
          sub={CODE[w]}
          size={size}
        />
      ))}
      {WHO.map((w, k) =>
        s.r[w] === null ? null : (
          <Block
            key={`r-${w}`}
            x={xs[k]}
            y={rY}
            w={v.pick(150, 120)}
            h={rH}
            depth={v.pick(6, 4)}
            tone={rTone(s, w)}
            label={`r = ${s.r[w]}`}
            size={v.pick(18, 15)}
          />
        ),
      )}
      {wire ? <Wire key={`wire-${t!.who}-${t!.kind}`} {...wire} tone="focus" active arrow /> : null}
      <Board
        key="results"
        x={v.cx}
        y={boardY}
        cols={[
          { label: ko ? "차례" : "Order", w: v.pick(230, 150) },
          { label: ko ? "결과" : "Result", w: v.pick(110, 80) },
        ]}
        rows={rows}
        slots={3}
        size={boardSize}
        mono={false}
      />
    </>
  );
}

/** 상태 하나와 캔버스 하나에 놓을 물건들 (장면과 배치 검사가 함께 쓴다) */
export function actors(s: RcState, v: StageView, ko: boolean) {
  return s.mode === "space" ? spaceActors(s, v, ko) : orderActors(s, v, ko);
}

export function RaceConditionScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "경쟁 상태: 결과가 차례에 달릴 때"
          : "Race conditions: when the result depends on the order"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: RcState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
