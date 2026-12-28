"use client";

// 실패한 트랜잭션 다시 하기 (DB-004). 앞의 두 시나리오는 write-skew/oncall-scene.tsx 의 당직표 그림을 함께 쓴다.
// 셋째 시나리오는 위에서 아래로 네 번의 시도다. 왼쪽이 시도, 오른쪽이 그 뒤에 쉬는 길이다.
// 초록이 확정된 시도, 빨강이 40001 로 끝난 시도, 주황이 이번에 쉬는 길이, 회색이 앞서 쉰 길이, 점선이 아직 하지 않은 시도다.
import { Block, Pill, ScenePlayer } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawCall } from "../write-skew/oncall-scene";
import { LIMIT, describe, scenarios, type TriesState } from "./frames";

function drawTries(s: TriesState, v: StageView, ko: boolean) {
  const w = v.pick(330, 176);
  const h = v.pick(74, 62);
  const unit = v.pick(190, 84);
  const step = v.pick(108, 98);
  // 시도 칸과 이 장면에서 가장 긴 쉬기(2칸)를 합쳐 가운데에 놓는다
  const total = w + v.pick(30, 18) + unit * 2;
  const x = v.cx - total / 2 + w / 2;
  const restLeft = v.cx - total / 2 + w + v.pick(30, 18);
  return Array.from({ length: LIMIT }, (_, i) => {
    const y = v.cy + (i - (LIMIT - 1) / 2) * step;
    const end = s.tries[i];
    const rest = s.rests[i];
    const now = i === s.tries.length - 1;
    const name = ko ? `${i + 1}번째` : `attempt ${i + 1}`;
    return [
      <Block
        key={`try-${i}`}
        x={x}
        y={y}
        w={w}
        h={h}
        size={v.pick(21, 15)}
        mono={false}
        tone={end === undefined ? "ghost" : end === "ok" ? "done" : "danger"}
        lift={now && s.did === "try"}
        label={name}
        sub={
          end === undefined
            ? undefined
            : end === "ok"
              ? ko
                ? "확정"
                : "committed"
              : ko
                ? "오류 40001"
                : "error 40001"
        }
      />,
      rest !== undefined ? (
        <Block
          key={`rest-${i}`}
          x={restLeft + (rest * unit) / 2}
          y={y}
          w={rest * unit}
          h={v.pick(46, 38)}
          size={v.pick(18, 13)}
          mono={false}
          tone={now && s.did === "rest" ? "focus" : "idle"}
          lift={now && s.did === "rest"}
          label={ko ? `쉬기 ${rest}` : `rest ${rest}`}
        />
      ) : null,
      i === LIMIT - 1 ? (
        <Pill
          key="limit"
          x={restLeft + unit}
          y={y}
          size={v.pick(18, 13)}
          tone="idle"
          text={ko ? "여기까지만 한다" : "the last one allowed"}
        />
      ) : null,
    ];
  });
}

export function RetryTransactionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "실패한 트랜잭션은 처음부터 다시 한다"
          : "A failed transaction starts over from the top"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "call" ? drawCall(s.call, v, ko, false) : drawTries(s.tries, v, ko))}
    </ScenePlayer>
  );
}
