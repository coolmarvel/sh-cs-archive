"use client";

// WSL 의 두 파일 나무 (OS-003). 넓은 화면은 왼쪽이 윈도우, 오른쪽이 리눅스, 좁은 화면은 위가 리눅스, 아래가 윈도우다.
// 첫 시나리오에서만 가운데에 문(파일 서버)이 선다.
import {
  Block,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  crosses,
  describe,
  scenarios,
  sideOf,
  sshAccepts,
  triads,
  trips,
  type File,
  type GateState,
  type NamesState,
  type RightsState,
  type Side,
} from "./frames";

const SIDES: readonly Side[] = ["windows", "linux"];
const tone = (side: Side): "active" | "focus" => (side === "windows" ? "active" : "focus");

/** 한쪽 구역의 가운데 */
const zoneAt = (v: StageView, side: Side) =>
  v.pick(
    { x: side === "windows" ? 218 : 742, y: 316 },
    { x: 200, y: side === "linux" ? 154 : 352 },
  );

function Sides({
  v,
  ko,
  on,
  h,
  names,
}: {
  v: StageView;
  ko: boolean;
  on: (side: Side) => boolean;
  h: number;
  names?: Record<Side, string>;
}) {
  const title: Record<Side, string> = names ?? {
    windows: ko ? "윈도우 (NTFS)" : "Windows (NTFS)",
    linux: ko ? "리눅스 (ext4)" : "Linux (ext4)",
  };
  return (
    <>
      {SIDES.map((side) => {
        const at = zoneAt(v, side);
        return (
          <Zone
            key={`zone${side}`}
            x={at.x}
            y={at.y}
            w={v.pick(364, 368)}
            h={h}
            label={title[side]}
            size={v.pick(19, 13.5)}
            tone={tone(side)}
            on={on(side)}
          />
        );
      })}
    </>
  );
}

function Gate({ s, v, ko }: { s: GateState; v: StageView; ko: boolean }) {
  const far = s.tool && s.path ? crosses(s.tool, s.path) : false;
  const home = s.path ? sideOf(s.path) : null;
  const toolAt = (side: Side) => {
    const z = zoneAt(v, side);
    return v.pick({ x: z.x, y: 258 }, { x: 104, y: z.y + 10 });
  };
  const fileAt = (side: Side) => {
    const z = zoneAt(v, side);
    return v.pick({ x: z.x, y: 398 }, { x: 292, y: z.y + 4 });
  };
  const gate = v.pick({ x: 480, y: 330 }, { x: 200, y: 253 });
  const count = trips(s);
  const root: Record<Side, string> = { windows: "C:\\", linux: "/" };
  const from = s.tool ? toolAt(s.tool) : null;
  const to = home ? fileAt(home) : null;
  const down = s.tool === "linux";
  return (
    <>
      <Sides v={v} ko={ko} on={(side) => s.tool === side || home === side} h={v.pick(330, 142)} />
      <Block
        key="path"
        x={v.cx}
        y={v.pick(78, 40)}
        w={v.pick(600, 340)}
        h={v.pick(54, 36)}
        size={v.pick(22, 14)}
        label={s.path ?? (ko ? "두 개의 파일 나무" : "two file trees")}
        mono={s.path !== null}
        tone={home ? tone(home) : "dark"}
      />
      {SIDES.map((side) => {
        const at = toolAt(side);
        const on = s.tool === side;
        return (
          <Block
            key={`tool${side}`}
            x={at.x}
            y={at.y}
            w={v.pick(230, 138)}
            h={v.pick(66, 50)}
            size={v.pick(20, 13.5)}
            mono={false}
            label={
              side === "windows"
                ? ko
                  ? "윈도우 프로그램"
                  : "Windows program"
                : ko
                  ? "리눅스 도구"
                  : "Linux tool"
            }
            tone={on ? tone(side) : "dark"}
            lift={on}
            dim={s.tool !== null && !on}
          />
        );
      })}
      {SIDES.map((side) => {
        const at = fileAt(side);
        const on = home === side;
        return (
          <Device
            key={`tree${side}`}
            kind="folder"
            x={at.x}
            y={at.y}
            size={v.pick(84, 56)}
            tone={on ? tone(side) : "idle"}
            label={
              on && s.files > 1
                ? ko
                  ? `${root[side]} 파일 ${s.files.toLocaleString("en-US")}개`
                  : `${root[side]} ${s.files.toLocaleString("en-US")} files`
                : root[side]
            }
            labelSize={v.pick(19, 13.5)}
          />
        );
      })}
      <Block
        key="gate"
        x={gate.x}
        y={gate.y}
        w={v.pick(112, 150)}
        h={v.pick(116, 34)}
        size={v.pick(19, 13.5)}
        mono={false}
        label={ko ? "파일 서버" : "file server"}
        tone={far ? "violet" : "dark"}
        lift={far}
        dim={s.tool !== null && !far}
      />
      {from && to && !far ? (
        <Wire
          key="direct"
          from={v.pick({ x: from.x, y: from.y + 46 }, { x: from.x + 82, y: from.y })}
          to={v.pick({ x: to.x, y: to.y - 48 }, { x: to.x - 40, y: from.y })}
          tone="done"
          active
          arrow
        />
      ) : null}
      {from && to && far ? (
        <>
          <Wire
            key="ask"
            from={v.pick(
              { x: from.x + (down ? -128 : 132), y: from.y + 8 },
              { x: from.x + (down ? 14 : 0), y: from.y + (down ? 32 : -36) },
            )}
            to={v.pick(
              { x: gate.x + (down ? 74 : -64), y: gate.y - 18 },
              { x: gate.x - (down ? 38 : 58), y: gate.y + (down ? -26 : 24) },
            )}
            tone="violet"
            active
            arrow
          />
          <Wire
            key="open"
            from={v.pick(
              { x: gate.x + (down ? -64 : 74), y: gate.y + 26 },
              { x: gate.x + (down ? 58 : 20), y: gate.y + (down ? 24 : -26) },
            )}
            to={v.pick(
              { x: to.x + (down ? 60 : -56), y: to.y - 4 },
              { x: to.x - (down ? 2 : 38), y: to.y + (down ? -36 : 10) },
            )}
            tone="violet"
            active
            arrow
          />
        </>
      ) : null}
      {s.tool ? (
        <Pill
          key={`count${count}`}
          x={v.pick(480, 200)}
          y={v.pick(430, 440)}
          size={v.pick(18, 13)}
          text={
            count > 1
              ? ko
                ? `${count.toLocaleString("en-US")}번 넘게`
                : `${count.toLocaleString("en-US")}+ trips`
              : ko
                ? `문 통과 ${count}번`
                : `${count} ${count === 1 ? "trip" : "trips"}`
          }
          tone={count === 0 ? "done" : count > 1 ? "danger" : "violet"}
        />
      ) : null}
    </>
  );
}

const FOLDER: Record<Side, string> = { windows: "/mnt/c/app", linux: "/home/sh/app" };

function Names({ s, v, ko }: { s: NamesState; v: StageView; ko: boolean }) {
  const files: Record<Side, File[]> = { windows: s.windows, linux: s.linux };
  return (
    <>
      <Sides
        v={v}
        ko={ko}
        on={(side) => s.look === side || s.look === "both"}
        h={v.pick(300, 150)}
        names={FOLDER}
      />
      <Block
        key="command"
        x={v.cx}
        y={v.pick(84, 40)}
        w={v.pick(420, 250)}
        h={v.pick(54, 36)}
        size={v.pick(22, 14.5)}
        label={
          s.writing ? `echo ${s.writing.text} > ${s.writing.name}` : ko ? "결과" : "the result"
        }
        mono={s.writing !== null}
        tone="dark"
      />
      {SIDES.flatMap((side) => {
        const z = zoneAt(v, side);
        return files[side].map((f, i) => {
          const fresh =
            s.writing !== null &&
            s.look !== (side === "windows" ? "linux" : "windows") &&
            f.text === s.writing.text;
          return (
            <Block
              key={`${side}${f.name}`}
              x={v.pick(z.x, z.x - 88 + i * 176)}
              y={v.pick(z.y - 28 + i * 92, z.y + 14)}
              w={v.pick(260, 156)}
              h={v.pick(68, 58)}
              size={v.pick(22, 15)}
              label={f.name}
              sub={ko ? `내용 ${f.text}` : `text ${f.text}`}
              tone={fresh ? (f.name === s.writing!.name ? "done" : "danger") : "dark"}
              lift={fresh}
              dim={s.writing !== null && s.look !== "both" && s.look !== side}
            />
          );
        });
      })}
      {s.writing === null ? (
        <>
          {SIDES.map((side) => {
            const z = zoneAt(v, side);
            const n = files[side].length;
            return (
              <Pill
                key={`n${side}`}
                x={v.pick(z.x, z.x + (side === "windows" ? 88 : 0))}
                y={v.pick(444, side === "windows" ? z.y + 14 : 246)}
                size={v.pick(18, 13)}
                text={ko ? `파일 ${n}개` : `${n} ${n === 1 ? "file" : "files"}`}
                tone={n === 2 ? "done" : "danger"}
              />
            );
          })}
        </>
      ) : null}
    </>
  );
}

function Rights({ s, v, ko }: { s: RightsState; v: StageView; ko: boolean }) {
  const mode: Record<Side, number> = { windows: s.windows, linux: s.linux };
  const who = ko ? ["나", "그룹", "다른 사람"] : ["me", "group", "others"];
  return (
    <>
      <Sides
        v={v}
        ko={ko}
        on={(side) => s.look === side || s.look === "both"}
        h={v.pick(290, 150)}
        names={{ windows: `${FOLDER.windows}/key`, linux: `${FOLDER.linux}/key` }}
      />
      <Block
        key="command"
        x={v.cx}
        y={v.pick(84, 40)}
        w={v.pick(420, 250)}
        h={v.pick(54, 36)}
        size={v.pick(22, 14.5)}
        label={s.command ?? (ko ? "두 열쇠의 권한" : "permissions of two keys")}
        mono={s.command !== null}
        tone={s.ssh ? "violet" : "dark"}
      />
      {SIDES.flatMap((side) => {
        const z = zoneAt(v, side);
        const away = s.look !== "both" && s.look !== side;
        const good = sshAccepts(mode[side]);
        return [
          ...triads(mode[side]).map((text, i) => (
            <Block
              key={`${side}${i}`}
              x={z.x + (i - 1) * v.pick(108, 112)}
              y={v.pick(z.y - 6, z.y - 6)}
              w={v.pick(92, 94)}
              h={v.pick(60, 42)}
              size={v.pick(24, 17)}
              label={text}
              tone={i === 0 ? tone(side) : text === "---" ? "dark" : "danger"}
              dim={away}
            />
          )),
          ...who.map((text, i) => (
            <Say
              key={`${side}who${i}`}
              x={z.x + (i - 1) * v.pick(108, 112)}
              y={v.pick(z.y + 52, z.y + 34)}
              text={text}
              size={v.pick(17, 13)}
              dim={away}
            />
          )),
          s.ssh ? (
            good ? (
              <Pill
                key={`${side}ok`}
                x={v.pick(z.x, 200)}
                y={v.pick(z.y + 104, z.y + 59)}
                size={v.pick(18, 12.5)}
                text={ko ? "쓴다" : "accepted"}
                tone="done"
              />
            ) : (
              <Pill
                key={`${side}no`}
                x={v.pick(z.x, 200)}
                y={v.pick(z.y + 104, z.y + 59)}
                size={v.pick(18, 12.5)}
                text={ko ? "쓰지 않는다" : "refused"}
                tone="danger"
              />
            )
          ) : null,
        ];
      })}
    </>
  );
}

export function WslFileSystemsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "WSL 의 두 파일 나무" : "The two file trees of WSL"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.kind === "gate"
          ? Gate({ s, v, ko })
          : s.kind === "names"
            ? Names({ s, v, ko })
            : Rights({ s, v, ko })
      }
    </ScenePlayer>
  );
}
