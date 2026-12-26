"use client";

// 드라이브 문자와 볼륨 (OS-003). 위가 경로, 왼쪽(좁은 화면은 가운데)이 문자 목록, 오른쪽(좁은 화면은 아래)이 볼륨 둘이다.
import {
  Block,
  Board,
  Cross,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  CONTENT,
  describe,
  scenarios,
  volumeName,
  type FolderState,
  type LettersState,
  type VolumeId,
} from "./frames";

/** 볼륨 그림의 가운데 */
const volumeAt = (v: StageView, id: VolumeId) =>
  v.pick({ x: 588, y: id === 3 ? 232 : 408 }, { x: id === 3 ? 104 : 296, y: 316 });

function Volume({
  v,
  id,
  on,
  file,
  ko,
}: {
  v: StageView;
  id: VolumeId;
  on: boolean;
  /** 이번에 닿은 파일이나 폴더 */
  file: string | null;
  ko: boolean;
}) {
  const at = volumeAt(v, id);
  const list = { x: v.pick(784, at.x), w: v.pick(252, 180) };
  return (
    <>
      <Device
        key={`disk${id}`}
        kind="db"
        x={at.x}
        y={at.y}
        size={v.pick(96, 60)}
        tone={on ? "active" : "idle"}
      />
      <Say
        key={`name${id}`}
        x={v.pick(list.x, at.x)}
        y={v.pick(at.y - 66, at.y - 50)}
        text={v.narrow ? (ko ? `볼륨 ${id}` : `volume ${id}`) : volumeName(id)}
        size={v.pick(18, 14)}
        mono={!v.narrow}
        tone={on ? "active" : undefined}
      />
      {CONTENT[id].map((name, i) => (
        <Block
          key={`file${id}${i}`}
          x={list.x}
          y={v.pick(at.y - 26, at.y + 58) + i * v.pick(50, 36)}
          w={list.w}
          h={v.pick(38, 28)}
          depth={v.pick(7, 5)}
          size={v.pick(18, 13)}
          label={name}
          tone={name === file ? "done" : "dark"}
          lift={name === file}
        />
      ))}
    </>
  );
}

function Letters({ s, v, ko }: { s: LettersState; v: StageView; ko: boolean }) {
  const letter = s.path.slice(0, 2);
  const row = s.labels.findIndex((l) => l.letter === letter);
  const found = s.reached === "label" || s.reached === "volume";
  const board = { x: v.pick(262, 200), y: v.pick(330, 160) };
  const size = v.pick(20, 15);
  const cols = v.pick([110, 270], [86, 270]);
  // 표의 줄 자리: 머리글 아래로 줄 높이 1.9, 사이 0.5 (Board 와 같은 셈)
  const h = size * (1.7 + 1.75 + 1.9 * 2 + 0.5);
  const rowY = (i: number) => board.y - h / 2 + size * (1.7 + 1.75 + 0.95 + i * 2.4);
  const target = volumeAt(v, 4);
  return (
    <>
      <Block
        key="letter"
        x={v.pick(290, 78)}
        y={v.pick(92, 44)}
        w={v.pick(92, 58)}
        h={v.pick(64, 44)}
        size={v.pick(30, 20)}
        label={letter}
        tone={s.reached === "missing" ? "danger" : s.reached === "path" ? "violet" : "focus"}
        lift={s.reached === "label"}
      />
      <Block
        key="rest"
        x={v.pick(506, 232)}
        y={v.pick(92, 44)}
        w={v.pick(320, 236)}
        h={v.pick(64, 44)}
        size={v.pick(26, 18)}
        label={s.path.slice(2)}
        tone={s.reached === "volume" ? "done" : "dark"}
        lift={s.reached === "volume"}
      />
      {s.reached === "missing" ? (
        <Pill
          key="fail"
          x={v.pick(792, 200)}
          y={v.pick(92, 82)}
          text={ko ? "열지 못한다" : "cannot open"}
          tone="danger"
          size={v.pick(19, 14)}
        />
      ) : null}
      <Board
        key="labels"
        x={board.x}
        y={board.y}
        size={size}
        title={ko ? "드라이브 문자 목록" : "The list of letters"}
        cols={[
          { label: ko ? "문자" : "Letter", w: cols[0] },
          { label: ko ? "가리키는 볼륨" : "Volume it points at", w: cols[1] },
        ]}
        rows={s.labels.map((l, i) => ({
          key: `volume${l.volume}`,
          cells: [l.letter, volumeName(l.volume)],
          tone: found && i === row ? "focus" : s.moved && l.volume === 4 ? "violet" : "dark",
          lift: (found && i === row) || (s.moved && l.volume === 4),
        }))}
      />
      {found ? (
        <Wire
          key="points"
          from={v.pick(
            { x: board.x + (cols[0] + cols[1]) / 2 + 14, y: rowY(row) },
            { x: target.x, y: rowY(row) + 20 },
          )}
          to={v.pick({ x: target.x - 58, y: target.y }, { x: target.x, y: target.y - 64 })}
          tone="focus"
          active
          arrow
        />
      ) : null}
      {s.reached === "missing" ? (
        <Cross key="none" x={v.pick(290, 78)} y={v.pick(142, 82)} r={v.pick(16, 12)} />
      ) : null}
      {([3, 4] as const).map((id) => (
        <Volume
          key={`volume${id}`}
          v={v}
          id={id}
          ko={ko}
          on={found && id === s.labels[row]?.volume}
          file={s.reached === "volume" && id === s.labels[row]?.volume ? s.path.slice(2) : null}
        />
      ))}
    </>
  );
}

function Folder({ s, v, ko }: { s: FolderState; v: StageView; ko: boolean }) {
  const widths = s.parts.map((p) => v.pick(p.length * 17 + 40, p.length * 9 + 22));
  const gap = v.pick(12, 5);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  const left = (i: number) =>
    v.cx - total / 2 + widths.slice(0, i).reduce((a, b) => a + b + gap, 0) + widths[i] / 2;
  const direct = s.parts[0] === "D:";
  // 조각마다 어느 볼륨에서 찾았나: 붙인 폴더까지는 볼륨 3, 그 뒤는 볼륨 4
  const onFour = (i: number) => direct || i >= 3;
  const from = v.pick({ x: 236, y: 280 }, { x: 97, y: 214 });
  const to = v.pick({ x: 724, y: 280 }, { x: 299, y: 214 });
  const size = v.pick(112, 76);
  const card = { w: v.pick(330, 162), h: v.pick(62, 46) };
  const low = v.pick(398, 318);
  return (
    <>
      {s.parts.map((part, i) => (
        <Block
          key={`${direct ? "d" : "c"}${part}`}
          x={left(i)}
          y={v.pick(90, 56)}
          w={widths[i]}
          h={v.pick(58, 40)}
          size={v.pick(24, 14)}
          label={part}
          tone={
            i >= s.walked
              ? "dark"
              : onFour(i)
                ? "done"
                : s.crossing && part === "DDrive"
                  ? "focus"
                  : "active"
          }
          lift={s.crossing && part === "DDrive"}
        />
      ))}
      <Device key="disk3" kind="db" {...from} size={size} tone={s.at === 3 ? "active" : "idle"} />
      <Device key="disk4" kind="db" {...to} size={size} tone={s.at === 4 ? "done" : "idle"} />
      <Say
        key="name3"
        x={from.x}
        y={from.y - v.pick(82, 58)}
        text={ko ? "볼륨 3 (C:)" : "volume 3 (C:)"}
        size={v.pick(20, 14)}
      />
      <Say
        key="name4"
        x={to.x}
        y={to.y - v.pick(82, 58)}
        text={ko ? "볼륨 4 (D:)" : "volume 4 (D:)"}
        size={v.pick(20, 14)}
      />
      <Block
        key="folder"
        x={from.x}
        y={low}
        {...card}
        size={v.pick(22, 14)}
        label={"\\Mnt\\DDrive"}
        sub={ko ? "볼륨 4 로 가는 표시" : v.narrow ? "to volume 4" : "marker: go to volume 4"}
        tone={s.crossing ? "focus" : s.at === 3 ? "active" : "violet"}
        lift={s.crossing}
      />
      <Block
        key="file"
        x={to.x}
        y={low}
        {...card}
        size={v.pick(22, 14)}
        label={"\\photos\\cat.jpg"}
        sub={ko ? "파일" : "file"}
        tone={s.at === 4 ? "done" : "dark"}
        lift={s.at === 4}
      />
      <Wire
        key="hang"
        from={{ x: from.x + card.w / 2 + v.pick(18, 11), y: low }}
        to={{ x: to.x - card.w / 2 - v.pick(6, 3), y: low }}
        tone="focus"
        active={s.crossing}
        broken={!s.crossing}
        dim={direct}
        arrow
      />
      <Block
        key="note"
        x={v.cx}
        y={v.pick(472, 404)}
        w={v.pick(560, 364)}
        h={v.pick(40, 38)}
        depth={v.pick(6, 5)}
        size={v.pick(18, 13)}
        mono={false}
        label={
          s.at === null
            ? ko
              ? "아직 찾기 전"
              : "not looked up yet"
            : s.crossing
              ? ko
                ? "볼륨 3 에서 볼륨 4 로 건너간다"
                : "crossing from volume 3 to volume 4"
              : ko
                ? `지금 볼륨 ${s.at} 에서 찾는다`
                : `looking on volume ${s.at}`
        }
        tone="dark"
      />
    </>
  );
}

export function DriveLettersAndVolumesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "드라이브 문자가 볼륨에 닿기까지" : "From a drive letter to a volume"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "letters" ? Letters({ s, v, ko }) : Folder({ s, v, ko }))}
    </ScenePlayer>
  );
}
