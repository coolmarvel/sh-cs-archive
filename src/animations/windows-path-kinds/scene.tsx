"use client";

// 경로의 앞부분이 기준을 정한다 (OS-003). 위가 적은 경로, 가운데가 기준이 되는 자리의 목록, 아래가 붙인 결과다.
import {
  Block,
  Board,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  ASKED,
  PLACES,
  describe,
  prefixLength,
  scenarios,
  type ShapeState,
  type ShellState,
} from "./frames";
import type { PathKind, Places } from "./model";

const KIND_NAME: Record<PathKind, { ko: string; en: string }> = {
  absolute: { ko: "뿌리부터 다 적은 경로", en: "written from the root" },
  relative: { ko: "지금 폴더 기준", en: "from the current folder" },
  rooted: { ko: "지금 드라이브의 뿌리 기준", en: "from the root of this drive" },
  drive: { ko: "그 드라이브의 자리 기준", en: "from the place on that drive" },
  unc: { ko: "다른 컴퓨터의 공유 폴더", en: "a share on another computer" },
  device: { ko: "장치 경로", en: "a device path" },
};

/** 고정폭 글자 n 개가 든 상자의 폭 */
const boxW = (text: string, size: number, pad: number) =>
  Math.max(text.length * size * 0.6 + pad, pad * 1.6);

/** 이어 붙인 두 상자: 앞은 종류를 정한 글자나 붙은 기준, 뒤는 나머지 */
function Joined({
  v,
  y,
  id,
  head,
  tail,
  headTone,
  tailTone,
  size,
  h,
  lift = false,
}: {
  v: StageView;
  y: number;
  id: string;
  head: string;
  tail: string;
  headTone: "focus" | "active";
  tailTone: "dark" | "done";
  size: number;
  h: number;
  lift?: boolean;
}) {
  const pad = v.pick(26, 14);
  const gap = v.pick(6, 3);
  const a = head ? boxW(head, size, pad) : 0;
  const b = boxW(tail, size, pad);
  const total = a + b + (head ? gap : 0);
  const left = v.cx - total / 2;
  return (
    <>
      {head ? (
        <Block
          key={`${id}head`}
          x={left + a / 2}
          y={y}
          w={a}
          h={h}
          size={size}
          depth={v.pick(10, 7)}
          label={head}
          tone={headTone}
          lift={lift}
        />
      ) : null}
      <Block
        key={`${id}tail`}
        x={left + total - b / 2}
        y={y}
        w={b}
        h={h}
        size={size}
        depth={v.pick(10, 7)}
        label={tail}
        tone={tailTone}
      />
    </>
  );
}

function placeRows(places: Places, used: string | null, ko: boolean) {
  const none = ko ? "기억 없음" : "nothing kept";
  const cwdLetter = places.cwd.slice(0, 2);
  return [cwdLetter, "D:"].map((letter) => ({
    key: letter,
    cells: [
      letter === cwdLetter ? `${letter} ${ko ? "(지금)" : "(now)"}` : letter,
      letter === cwdLetter ? places.cwd : (places.drives[letter] ?? none),
    ],
    tone: used === letter ? ("active" as const) : ("dark" as const),
    lift: used === letter,
  }));
}

function PlacesBoard({
  v,
  y,
  places,
  used,
  ko,
}: {
  v: StageView;
  y: number;
  places: Places;
  used: string | null;
  ko: boolean;
}) {
  return (
    <Board
      x={v.cx}
      y={y}
      size={v.pick(20, 14)}
      title={ko ? "기준이 되는 자리" : "The places paths start from"}
      cols={[
        { label: ko ? "드라이브" : "Drive", w: v.pick(150, 96) },
        { label: ko ? "마지막으로 있던 폴더" : "Last folder there", w: v.pick(310, 208) },
      ]}
      rows={placeRows(places, used, ko)}
    />
  );
}

function Shape({ s, v, ko }: { s: ShapeState; v: StageView; ko: boolean }) {
  const n = prefixLength(s.path);
  const size = v.pick(25, 15);
  const rest = s.type === "drive" ? s.path.slice(2) : s.path;
  const letter = s.base.slice(0, 2);
  return (
    <>
      <Joined
        key="given"
        v={v}
        y={v.pick(80, 48)}
        id="given"
        head={s.path.slice(0, n)}
        tail={s.path.slice(n)}
        headTone="focus"
        tailTone="dark"
        size={size}
        h={v.pick(58, 40)}
        lift
      />
      <Say
        key={`type${s.type}`}
        x={v.cx}
        y={v.pick(136, 86)}
        text={KIND_NAME[s.type][ko ? "ko" : "en"]}
        size={v.pick(20, 14)}
        tone="focus"
      />
      <PlacesBoard
        key="places"
        v={v}
        y={v.pick(252, 194)}
        places={PLACES}
        used={s.base ? letter : null}
        ko={ko}
      />
      {s.base ? (
        <Wire
          key="attach"
          from={{ x: v.cx, y: v.pick(348, 274) }}
          to={{ x: v.cx, y: v.pick(396, 322) }}
          active
          arrow
        />
      ) : (
        <Pill
          key="nothing"
          x={v.cx}
          y={v.pick(368, 298)}
          text={ko ? "붙는 것이 없다" : "nothing is attached"}
          tone="idle"
          size={v.pick(19, 14)}
        />
      )}
      <Joined
        key="result"
        v={v}
        y={v.pick(440, 362)}
        id="result"
        head={s.base}
        tail={rest}
        headTone="active"
        tailTone="done"
        size={size}
        h={v.pick(62, 42)}
      />
      <Say
        key="resultname"
        x={v.cx}
        y={v.pick(492, 408)}
        text={ko ? "윈도우가 찾는 파일" : "the file Windows looks for"}
        size={v.pick(18, 13)}
      />
    </>
  );
}

function Shell({ s, v, ko }: { s: ShellState; v: StageView; ko: boolean }) {
  const kept = s.places.drives["D:"] ?? null;
  const desktop = s.who === "desktop";
  return (
    <>
      <Device
        key="who"
        kind={desktop ? "pc" : "terminal"}
        x={v.pick(176, 54)}
        y={v.pick(104, 58)}
        size={v.pick(96, 62)}
        tone={desktop ? "violet" : "active"}
      />
      <Block
        key="line"
        x={v.pick(536, 238)}
        y={v.pick(100, 58)}
        w={v.pick(560, 286)}
        h={v.pick(60, 44)}
        size={v.pick(24, 15)}
        align="left"
        label={s.line}
        sub={
          v.narrow
            ? undefined
            : desktop
              ? ko
                ? "바탕 화면에서 두 번 눌러 띄움"
                : "started by a double-click"
              : undefined
        }
        tone="dark"
      />
      <PlacesBoard key="places" v={v} y={v.pick(256, 182)} places={s.places} used="D:" ko={ko} />
      <Block
        key="asked"
        x={v.pick(250, 88)}
        y={v.pick(432, 336)}
        w={v.pick(260, 136)}
        h={v.pick(70, 48)}
        size={v.pick(24, 15)}
        label={ASKED}
        tone="focus"
      />
      <Wire
        key="means"
        from={{ x: v.pick(396, 170), y: v.pick(432, 336) }}
        to={{ x: v.pick(494, 196), y: v.pick(432, 336) }}
        tone="focus"
        active
        arrow
      />
      <Block
        key="result"
        x={v.pick(680, 291)}
        y={v.pick(432, 336)}
        w={v.pick(356, 176)}
        h={v.pick(70, 48)}
        size={v.pick(24, 15)}
        label={s.result}
        tone={kept === null ? "violet" : "done"}
        lift
      />
      <Say
        key={`why${s.who}${kept}`}
        x={v.cx}
        y={v.pick(494, 398)}
        text={
          kept === null
            ? ko
              ? "D: 의 자리가 없어 뿌리에 붙는다"
              : "no place on D:, so the root is used"
            : ko
              ? `D: 의 자리 ${kept} 에 붙는다`
              : `joined to ${kept}, the place on D:`
        }
        size={v.pick(20, 14)}
      />
    </>
  );
}

export function WindowsPathKindsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "경로 앞에 무엇이 붙나" : "What is put in front of a path"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "shape" ? Shape({ s, v, ko }) : Shell({ s, v, ko }))}
    </ScenePlayer>
  );
}
