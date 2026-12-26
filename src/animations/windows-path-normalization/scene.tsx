"use client";

// 경로를 다듬는 다섯 단계 (OS-003). 첫째는 조각이 놓인 줄, 둘째는 뿌리 위에 쌓은 더미, 셋째는 검사와 다듬기의 차례다.
import {
  Block,
  Cross,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  ALLOWED,
  ASKED,
  CLEAN,
  RAW,
  describe,
  joined,
  pileText,
  scenarios,
  type CheckState,
  type Part,
  type StackState,
  type StepsState,
} from "./frames";

const STEP_NAME = {
  ko: ["시작 전", "종류 보기", "기준 붙이기", "구분자 맞추기", ". 과 .. 지우기", "끝 글자 자르기"],
  en: [
    "not started",
    "look at the kind",
    "attach the base",
    "tidy separators",
    "remove . and ..",
    "trim the end",
  ],
} as const;

const PART_TONE: Record<NonNullable<Part["mark"]>, Tone> = {
  new: "active",
  look: "focus",
  gone: "danger",
  end: "done",
};

function Steps({ s, v, ko }: { s: StepsState; v: StageView; ko: boolean }) {
  const size = v.pick(25, 13);
  const gap = v.pick(8, 4);
  const widths = s.parts.map((p) => p.text.length * size * 0.6 + v.pick(26, 12));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  const left = (i: number) =>
    v.cx - total / 2 + widths.slice(0, i).reduce((a, b) => a + b + gap, 0) + widths[i] / 2;
  const y = v.pick(276, 226);
  return (
    <>
      {[1, 2, 3, 4, 5].map((n) => (
        <Block
          key={`step${n}`}
          x={spread(v.cx, 5, v.pick(116, 66), n - 1)}
          y={v.pick(82, 54)}
          w={v.pick(84, 48)}
          h={v.pick(56, 38)}
          depth={v.pick(9, 6)}
          size={v.pick(26, 18)}
          label={String(n)}
          tone={n === s.now ? "focus" : n < s.now ? "done" : "dark"}
          lift={n === s.now}
        />
      ))}
      <Say
        key={`name${s.now}`}
        x={v.cx}
        y={v.pick(150, 104)}
        text={STEP_NAME[ko ? "ko" : "en"][s.now]}
        size={v.pick(24, 16)}
        tone={s.now === 0 ? undefined : "focus"}
      />
      {s.parts.map((p, i) => (
        <Block
          key={p.id}
          x={left(i)}
          y={y}
          w={widths[i]}
          h={v.pick(66, 44)}
          depth={v.pick(10, 6)}
          size={size}
          label={p.text}
          tone={p.mark ? PART_TONE[p.mark] : "dark"}
          lift={p.mark !== undefined && p.mark !== "gone"}
        />
      ))}
      {s.parts.map((p, i) =>
        p.mark === "gone" ? (
          <Cross key={`x${p.id}`} x={left(i)} y={y + v.pick(58, 40)} r={v.pick(15, 11)} />
        ) : null,
      )}
      <Say
        key="sofar"
        x={v.cx}
        y={v.pick(394, 330)}
        text={ko ? "지금까지의 경로" : "The path so far"}
        size={v.pick(20, 14)}
      />
      <Block
        key="whole"
        x={v.cx}
        y={v.pick(446, 374)}
        w={v.pick(640, 350)}
        h={v.pick(60, 46)}
        size={v.pick(24, 15)}
        label={joined(s.parts)}
        tone={s.now === 5 ? "done" : "idle"}
      />
    </>
  );
}

function Stack({ s, v, ko }: { s: StackState; v: StageView; ko: boolean }) {
  const share = s.root.startsWith("\\\\");
  const size = v.pick(24, 14);
  const gap = v.pick(14, 6);
  const words = [s.root, ...s.parts];
  const widths = words.map((p) => p.length * size * 0.6 + v.pick(34, 18));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  const left = (i: number) =>
    v.cx - total / 2 + widths.slice(0, i).reduce((a, b) => a + b + gap, 0) + widths[i] / 2;
  const floor = { x: v.pick(290, 200), y: v.pick(436, 306), w: v.pick(340, 260) };
  const h = v.pick(60, 44);
  const up = v.pick(76, 54);
  return (
    <>
      {words.map((word, i) => {
        // 0 은 뿌리, 그다음부터 조각
        const now = i === s.read && i > 0;
        const tone: Tone =
          i === 0 ? "teal" : now ? (s.blocked ? "danger" : "focus") : i < s.read ? "done" : "dark";
        return (
          <Block
            key={`${share ? "s" : "d"}word${i}`}
            x={left(i)}
            y={v.pick(84, 48)}
            w={widths[i]}
            h={v.pick(56, 38)}
            depth={v.pick(9, 6)}
            size={size}
            label={word}
            tone={tone}
            dim={i > 0 && i < s.read}
            lift={now}
          />
        );
      })}
      <Say
        key="reading"
        x={v.cx}
        y={v.pick(142, 90)}
        text={
          ko
            ? `조각 ${s.parts.length}개 가운데 ${s.read}개를 읽음`
            : `${s.read} of ${s.parts.length} parts read`
        }
        size={v.pick(19, 14)}
      />
      <Block
        key="floor"
        x={floor.x}
        y={floor.y}
        w={floor.w}
        h={h}
        size={v.pick(24, 16)}
        label={s.root}
        sub={ko ? "바닥: 뿌리" : "the floor: the root"}
        tone={s.blocked ? "danger" : "teal"}
        lift={s.blocked}
      />
      {s.stack.map((name, i) => (
        <Block
          key={`pile${share ? "s" : "d"}${name}`}
          x={floor.x}
          y={floor.y - up * (i + 1)}
          w={floor.w - v.pick(60, 40)}
          h={h}
          size={v.pick(24, 16)}
          label={name}
          tone="active"
          from={{ x: 0, y: -v.pick(120, 80) }}
        />
      ))}
      {s.blocked ? (
        <Pill
          key="blocked"
          x={floor.x}
          y={floor.y - v.pick(76, 54)}
          text={ko ? "더 올라갈 곳이 없다" : "nowhere further up"}
          tone="danger"
          size={v.pick(20, 14)}
        />
      ) : null}
      <Say
        key="readname"
        x={v.pick(704, 200)}
        y={v.pick(300, 366)}
        text={ko ? "아래부터 읽으면" : "Read from below"}
        size={v.pick(20, 14)}
      />
      <Block
        key="readout"
        x={v.pick(704, 200)}
        y={v.pick(356, 408)}
        w={v.pick(350, 300)}
        h={v.pick(64, 44)}
        size={v.pick(24, 16)}
        label={pileText(s)}
        tone={s.read === s.parts.length ? "done" : "idle"}
      />
    </>
  );
}

function Check({ s, v, ko }: { s: CheckState; v: StageView; ko: boolean }) {
  // 세로로 네 칸: 요청, 이어 붙임, 그리고 검사와 다듬기가 차례를 바꾼다
  const y = (row: number) => v.pick([72, 184, 306, 436], [44, 146, 254, 370])[row];
  const checkRow = s.order === "raw" ? 2 : 3;
  const cleanRow = s.order === "raw" ? 3 : 2;
  const size = v.pick(24, 15);
  const w = v.pick(560, 330);
  const h = v.pick(66, 50);
  const checking = s.shown >= checkRow;
  const cleaned = s.shown >= cleanRow;
  const refused = s.passed === false;
  const down = (row: number) => (
    <Wire
      key={`down${row}`}
      from={{ x: v.cx, y: y(row) + h / 2 + v.pick(6, 5) }}
      to={{ x: v.cx, y: y(row + 1) - h / 2 - v.pick(14, 11) }}
      tone="active"
      active={s.shown === row + 1}
      dim={s.shown < row + 1}
      arrow
    />
  );
  return (
    <>
      <Block
        key="asked"
        x={v.cx}
        y={y(0)}
        w={v.pick(360, 230)}
        h={h}
        size={size}
        label={ASKED}
        sub={ko ? "받은 이름" : "the name it was given"}
        tone="focus"
      />
      <Block
        key="joined"
        x={v.cx}
        y={y(1)}
        w={w}
        h={h}
        size={size}
        label={s.shown >= 1 ? RAW : ALLOWED}
        sub={
          s.shown >= 1
            ? ko
              ? "이어 붙인 경로"
              : "the joined path"
            : ko
              ? "내주기로 한 폴더"
              : "the folder it may hand out"
        }
        tone={s.shown >= 1 ? "active" : "teal"}
      />
      <Block
        key="check"
        x={v.cx}
        y={y(checkRow)}
        w={w}
        h={h}
        size={v.pick(22, 14)}
        mono={false}
        label={ko ? `검사: ${ALLOWED} 로 시작하나` : `check: does it begin with ${ALLOWED}`}
        sub={
          !checking
            ? ko
              ? "아직 안 함"
              : "not done yet"
            : refused
              ? ko
                ? "아니다, 거절"
                : "no, refused"
              : ko
                ? "그렇다, 통과"
                : "yes, passed"
        }
        tone={!checking ? "dark" : refused ? "done" : "violet"}
        lift={checking && s.shown === checkRow}
      />
      <Block
        key="clean"
        x={v.cx}
        y={y(cleanRow)}
        w={v.pick(420, 270)}
        h={h}
        size={size}
        label={cleaned ? CLEAN : ko ? "다듬기" : "tidy"}
        mono={cleaned}
        sub={
          !cleaned
            ? ko
              ? "아직 안 함"
              : "not done yet"
            : s.opened
              ? ko
                ? "다듬은 경로로 열린 파일"
                : "the file opened after tidying"
              : ko
                ? "다듬은 경로"
                : "the tidied path"
        }
        tone={!cleaned ? "dark" : s.opened ? "danger" : "active"}
        lift={cleaned && s.shown === cleanRow}
      />
      {down(0)}
      {down(1)}
      {down(2)}
    </>
  );
}

export function WindowsPathNormalizationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "윈도우가 경로를 다듬는 법" : "How Windows tidies a path"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.kind === "steps"
          ? Steps({ s, v, ko })
          : s.kind === "stack"
            ? Stack({ s, v, ko })
            : Check({ s, v, ko })
      }
    </ScenePlayer>
  );
}
