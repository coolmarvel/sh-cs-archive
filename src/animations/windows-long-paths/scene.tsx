"use client";

// 긴 경로 (OS-003). 첫 시나리오: 막대가 경로의 길이이고 붉은 선이 260이다. 둘째 시나리오: 두 스위치가 관문의 한도를 없앤다.
import {
  Block,
  Card,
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
  INSIDE,
  LIMIT,
  LONG,
  counted,
  describe,
  opens,
  scenarios,
  type LengthState,
  type SwitchState,
} from "./frames";

function Length({ s, v, ko }: { s: LengthState; v: StageView; ko: boolean }) {
  const total = counted(s.place);
  const ok = opens(s);
  const px = v.pick(2.75, 1.27);
  const x = (n: number) => v.pick(116, 32) + n * px;
  const bar = { y: v.pick(236, 176), h: v.pick(54, 38) };
  const low = v.pick(408, 330);
  const place = v.pick(s.place.length * 13 + 36, s.place.length * 7.4 + 22);
  const inside = v.pick(240, 176);
  const top = v.pick(88, 40);
  return (
    <>
      <Block
        key="place"
        x={v.pick(116 + place / 2, 28 + place / 2)}
        y={top}
        w={place}
        h={v.pick(52, 34)}
        depth={v.pick(8, 5)}
        size={v.pick(21, 12.5)}
        label={s.place}
        tone="active"
      />
      <Block
        key="inside"
        x={v.pick(116 + place + 14 + inside / 2, 28 + inside / 2)}
        y={v.pick(top, 86)}
        w={inside}
        h={v.pick(52, 34)}
        depth={v.pick(8, 5)}
        size={v.pick(19, 13)}
        mono={false}
        label={ko ? `폴더와 파일 이름 ${INSIDE}자` : `folders and a name: ${INSIDE}`}
        tone="teal"
      />
      <Block
        key="barPlace"
        x={x(s.place.length / 2)}
        y={bar.y}
        w={s.place.length * px}
        h={bar.h}
        depth={v.pick(7, 4)}
        tone="active"
      />
      <Block
        key="barInside"
        x={x(s.place.length + INSIDE / 2)}
        y={bar.y}
        w={INSIDE * px}
        h={bar.h}
        depth={v.pick(7, 4)}
        size={v.pick(20, 14)}
        label={`${total}`}
        tone={ok ? "teal" : "danger"}
      />
      <Block
        key="barEnd"
        x={x(total - 0.5)}
        y={bar.y}
        w={v.pick(6, 4)}
        h={bar.h}
        depth={v.pick(7, 4)}
        tone="violet"
      />
      <Wire
        key="limit"
        from={{ x: x(LIMIT), y: bar.y - v.pick(46, 32) }}
        to={{ x: x(LIMIT), y: bar.y + v.pick(46, 32) }}
        tone={ok ? "focus" : "danger"}
        active
      />
      <Say
        key="limitName"
        x={x(LIMIT) - v.pick(14, 8)}
        y={bar.y - v.pick(58, 40)}
        text={ko ? `한도 ${LIMIT}` : `limit ${LIMIT}`}
        size={v.pick(18, 13)}
        anchor="end"
      />
      <Card
        key="sum"
        x={v.pick(276, 104)}
        y={low}
        w={v.pick(320, 164)}
        size={v.pick(19, 13)}
        rows={[
          { name: ko ? "놓은 곳" : "the place", value: `${s.place.length}`, tone: "active" },
          { name: ko ? "안쪽" : "inside", value: `${INSIDE}`, tone: "teal" },
          { name: ko ? "끝 표시" : "end mark", value: "1", tone: "violet" },
          {
            name: ko ? "모두" : "in all",
            value: ok ? `${total}` : `${total} (+${total - LIMIT})`,
            tone: ok ? "done" : "danger",
          },
        ]}
      />
      <Device
        key="disk"
        kind="db"
        x={v.pick(610, 238)}
        y={low - v.pick(10, 6)}
        size={v.pick(96, 58)}
        tone={s.disk ? "done" : "idle"}
        label={ko ? "디스크" : "disk"}
        labelSize={v.pick(18, 13)}
      />
      <Device
        key="file"
        kind="doc"
        x={v.pick(790, 336)}
        y={low - v.pick(10, 6)}
        size={v.pick(80, 48)}
        tone={ok || s.disk ? "done" : "danger"}
        label={ko ? "파일" : "file"}
        labelSize={v.pick(18, 13)}
      />
      {ok || s.disk ? null : (
        <Cross key="blocked" x={v.pick(828, 360)} y={low - v.pick(48, 30)} r={v.pick(17, 11)} />
      )}
    </>
  );
}

function Switches({ s, v, ko }: { s: SwitchState; v: StageView; ko: boolean }) {
  const ok = opens(s);
  const free = s.computer && s.program;
  const row = v.pick(312, 280);
  const gate = { x: v.pick(560, 122), w: v.pick(156, 126), h: v.pick(150, 92) };
  const file = v.pick(800, 316);
  const sw = { w: v.pick(330, 178), h: v.pick(84, 60) };
  const path = { y: v.pick(100, 72), h: v.pick(58, 40) };
  return (
    <>
      <Block
        key="path"
        x={v.pick(480, 212)}
        y={path.y}
        w={v.pick(560, 260)}
        h={path.h}
        size={v.pick(23, 14)}
        label={v.narrow ? `C:\\...\\ (${LONG})` : `C:\\Users\\sh\\...\\deep.txt (${LONG})`}
        tone={ok ? "active" : "dark"}
      />
      {s.prefix ? (
        <Block
          key="prefix"
          x={v.pick(140, 46)}
          y={path.y}
          w={v.pick(92, 56)}
          h={path.h}
          size={v.pick(24, 15)}
          label={"\\\\?\\"}
          tone="violet"
          lift
        />
      ) : null}
      <Block
        key="computer"
        x={v.pick(240, 104)}
        y={v.pick(248, 166)}
        {...sw}
        size={v.pick(21, 13)}
        label={`LongPathsEnabled ${s.computer ? 1 : 0}`}
        sub={
          ko
            ? v.narrow
              ? "컴퓨터의 스위치"
              : "컴퓨터의 스위치 (레지스트리)"
            : v.narrow
              ? "the computer"
              : "switch of the computer (registry)"
        }
        tone={s.computer ? "done" : "dark"}
        lift={s.computer}
        dim={s.prefix}
      />
      <Block
        key="program"
        x={v.pick(240, 296)}
        y={v.pick(376, 166)}
        {...sw}
        size={v.pick(21, 13)}
        label={
          s.program
            ? "longPathAware"
            : ko
              ? "longPathAware 없음"
              : v.narrow
                ? "no longPathAware"
                : "longPathAware missing"
        }
        sub={
          ko
            ? v.narrow
              ? "프로그램의 스위치"
              : "프로그램의 스위치 (매니페스트)"
            : v.narrow
              ? "the program"
              : "switch of the program (manifest)"
        }
        tone={s.program ? "done" : "dark"}
        lift={s.program}
        dim={s.prefix}
      />
      <Block
        key="gate"
        x={gate.x}
        y={row}
        w={gate.w}
        h={gate.h}
        size={v.pick(34, 22)}
        label={free ? (ko ? "열림" : "open") : `${LIMIT}`}
        mono={!free}
        sub={
          free
            ? ko
              ? "한도 없음"
              : "no limit"
            : s.prefix
              ? ko
                ? "보지 않음"
                : "not looked at"
              : ko
                ? "한도"
                : "limit"
        }
        tone={free ? "done" : s.prefix ? "ghost" : "danger"}
      />
      <Wire
        key="go"
        from={{ x: gate.x + gate.w / 2 + v.pick(20, 12), y: row }}
        to={{ x: file - v.pick(56, 38), y: row }}
        tone={ok ? "done" : "danger"}
        active={ok}
        broken={!ok}
        arrow
      />
      <Device
        key="file"
        kind="doc"
        x={file}
        y={row}
        size={v.pick(98, 62)}
        tone={ok ? "done" : "idle"}
      />
      <Pill
        key="result"
        x={v.pick(680, 200)}
        y={v.pick(444, 378)}
        text={ok ? (ko ? "열린다" : "opens") : ko ? "길이에서 막힌다" : "stopped by its length"}
        tone={ok ? "done" : "danger"}
        size={v.pick(20, 14)}
      />
    </>
  );
}

export function WindowsLongPathsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "260자의 벽과 지나가는 길" : "The wall at 260 and ways past it"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "length" ? Length({ s, v, ko }) : Switches({ s, v, ko }))}
    </ScenePlayer>
  );
}
