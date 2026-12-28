"use client";

// 이체와 트랜잭션 (DB-004). 왼쪽(좁은 화면은 위)이 보내는 줄, 가운데가 옮기는 쪽이 보는 값, 오른쪽이 다른 접속이 보는 값이다.
// 파랑이 이번에 보낸 줄, 보라가 확정 전 변경, 초록이 확정된 값, 주황이 방금 확정되어 바뀐 값과 그 화살표, 빨강이 끊긴 접속과 모자란 합이다.
import { Block, Cross, Pill, ScenePlayer, Wire, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  AMOUNT,
  LINES,
  START,
  describe,
  scenarios,
  total,
  type Line,
  type TransferState,
} from "./frames";
import type { Rows } from "./store";

const KEYS = ["X", "Y"] as const;

const lineText = (line: Line, ko: boolean): string =>
  ({
    begin: "BEGIN",
    take: ko ? `X 에서 ${AMOUNT} 빼기` : `take ${AMOUNT} from X`,
    give: ko ? `Y 에 ${AMOUNT} 더하기` : `add ${AMOUNT} to Y`,
    commit: "COMMIT",
  })[line];

function list(s: TransferState, v: StageView, ko: boolean) {
  const w = v.pick(236, 300);
  const h = v.pick(54, 27);
  const gap = v.pick(78, 36);
  const x = v.pick(v.cx - 300, v.cx);
  const mid = v.pick(v.cy, 94);
  return LINES.map((line, i) => {
    const none = !s.grouped && (line === "begin" || line === "commit");
    const now = s.now === line;
    const past = !none && i <= s.done && !now;
    const lost = s.phase !== "run" && !none && i > s.done;
    return (
      <Block
        key={line}
        x={x}
        y={spread(mid, LINES.length, gap, i)}
        w={w}
        h={h}
        depth={v.pick(8, 5)}
        size={v.pick(20, 13.5)}
        mono={false}
        tone={none ? "ghost" : now ? "active" : past ? "dark" : "idle"}
        lift={now}
        dim={lost}
        label={
          none
            ? ko
              ? `${lineText(line, ko)} 없음`
              : `no ${lineText(line, ko)}`
            : lineText(line, ko)
        }
      />
    );
  });
}

function draw(s: TransferState, v: StageView, ko: boolean) {
  const x = { mine: v.pick(v.cx - 6, v.cx - 94), others: v.pick(v.cx + 298, v.cx + 94) };
  const zone = { w: v.pick(238, 176), h: v.pick(330, 252), y: v.pick(v.cy, 312) };
  const block = { w: v.pick(150, 112), h: v.pick(66, 50) };
  const rowY = (i: number) => zone.y - v.pick(58, 38) + i * v.pick(86, 64);
  const pillY = zone.y + zone.h / 2 - v.pick(34, 26);
  const prev: Rows = START;
  const committed = s.now === "commit" || (!s.grouped && s.now !== null);
  const changed = KEYS.filter((k) =>
    s.now === "commit"
      ? s.others[k] !== prev[k]
      : committed && k === (s.now === "take" ? "X" : "Y"),
  );
  const side = (name: "mine" | "others", rows: Rows | null) =>
    KEYS.map((k, i) => {
      const fresh = name === "others" && changed.includes(k);
      const drafted = name === "mine" && s.grouped && rows !== null && rows[k] !== s.others[k];
      const tone: Tone = rows === null ? "ghost" : fresh ? "focus" : drafted ? "violet" : "done";
      return (
        <Block
          key={`${name}-${k}`}
          x={x[name]}
          y={rowY(i)}
          w={block.w}
          h={block.h}
          size={v.pick(26, 18)}
          tone={tone}
          lift={fresh || (drafted && s.now === (k === "X" ? "take" : "give"))}
          label={rows === null ? k : `${k} ${rows[k]}`}
        />
      );
    });
  const sum = (name: "mine" | "others", rows: Rows | null) => {
    if (rows === null) return null;
    const n = total(rows);
    return (
      <Pill
        key={`sum-${name}`}
        x={x[name]}
        y={pillY}
        size={v.pick(18, 13)}
        tone={n === total(START) ? "idle" : name === "mine" && s.grouped ? "violet" : "danger"}
        text={ko ? `합 ${n}` : `total ${n}`}
      />
    );
  };
  return (
    <>
      {list(s, v, ko)}
      <Zone
        key="zone-mine"
        x={x.mine}
        y={zone.y}
        w={zone.w}
        h={zone.h}
        label={ko ? "옮기는 쪽이 보는 값" : "What the mover sees"}
        on={s.phase === "run" && !committed && s.now !== null}
        tone={s.grouped ? "violet" : "idle"}
        size={v.pick(17, 12.5)}
      />
      <Zone
        key="zone-others"
        x={x.others}
        y={zone.y}
        w={zone.w}
        h={zone.h}
        label={ko ? "다른 접속이 보는 값" : "What others see"}
        on={committed || s.phase === "after"}
        tone={s.phase === "after" && total(s.others) !== total(START) ? "danger" : "done"}
        size={v.pick(17, 12.5)}
      />
      {side("mine", s.mine)}
      {side("others", s.others)}
      {sum("mine", s.mine)}
      {sum("others", s.others)}
      {changed.map((k) => (
        <Wire
          key={`commit-${k}`}
          from={{ x: x.mine + block.w / 2 + v.pick(16, 10), y: rowY(KEYS.indexOf(k)) }}
          to={{ x: x.others - block.w / 2 - v.pick(6, 4), y: rowY(KEYS.indexOf(k)) }}
          tone="focus"
          active
          arrow
        />
      ))}
      {s.phase === "cut" ? (
        <Cross key="cut" x={x.mine} y={(rowY(0) + rowY(1)) / 2} r={v.pick(26, 18)} />
      ) : null}
    </>
  );
}

export function TransactionAllOrNothingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "이체를 묶기와 묶지 않기" : "A transfer, grouped and not grouped"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
