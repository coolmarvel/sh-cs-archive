"use client";

// HKEY_CLASSES_ROOT (OS-008). 두 시나리오 모두 위가 HKCR 이라는 이름, 아래 왼쪽이 모두의 것(HKLM), 오른쪽이 내 것(HKCU)이다.
// 첫 시나리오의 위쪽 표는 두 곳을 겹쳐 본 모습이고 줄의 색이 온 곳을 뜻한다. 둘째는 적은 것이 떨어지는 쪽을 선으로 잇는다.
import {
  Block,
  Board,
  Cross,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  EXTS,
  HALF,
  MACHINE_HAS,
  describe,
  merge,
  scenarios,
  type ReadState,
  type Side,
  type WriteState,
} from "./frames";

const TONE: Record<Side, Tone> = { machine: "active", user: "violet" };
const SIDES: readonly Side[] = ["machine", "user"];

function Read({ s, v, ko }: { s: ReadState; v: StageView; ko: boolean }) {
  const view = merge(s.machine, s.user);
  const nameOf = (name: string) => name || (ko ? "(기본값)" : "(Default)");
  const names = ko ? { name: "이름", data: "데이터" } : { name: "name", data: "data" };
  const size = { top: v.pick(20, 14), low: v.pick(18, 13) };
  const x: Record<Side, number> = { machine: v.pick(252, 100), user: v.pick(708, 293) };
  const low = { y: v.pick(410, 352), w: v.pick([236, 194], [101, 83]) };
  const title: Record<Side, string> = v.narrow
    ? { machine: "HKLM\\...\\.abc", user: "HKCU\\...\\.abc" }
    : { machine: `${HALF.machine}\\.abc`, user: `${HALF.user}\\.abc` };
  const from = (side: Side) => (side === "machine" ? (ko ? "모두" : "all") : ko ? "나" : "me");
  return (
    <>
      <Board
        key="view"
        x={v.cx}
        y={v.pick(134, 102)}
        size={size.top}
        slots={3}
        title="HKCR\.abc"
        cols={[
          { label: names.name, w: v.pick(250, 146) },
          { label: names.data, w: v.pick(220, 128) },
          { label: ko ? "온 곳" : "from", w: v.pick(150, 92) },
        ]}
        rows={view.map((m) => ({
          key: `${m.name}${m.from}`,
          cells: [nameOf(m.name), m.data, from(m.from)],
          tone: TONE[m.from],
          lift: s.now === m.name,
        }))}
      />
      {SIDES.map((side) => {
        const values = side === "machine" ? s.machine : s.user;
        const seen = (name: string) => view.some((m) => m.name === name && m.from === side);
        const some = view.some((m) => m.from === side);
        return [
          values ? (
            <Board
              key={side}
              x={x[side]}
              y={low.y}
              size={size.low}
              slots={2}
              title={title[side]}
              cols={[
                { label: names.name, w: low.w[0] },
                { label: names.data, w: low.w[1] },
              ]}
              rows={values.map((value) => ({
                key: `${value.name}${value.data}`,
                cells: [nameOf(value.name), value.data],
                tone: TONE[side],
                dim: !seen(value.name),
              }))}
            />
          ) : (
            <Block
              key={`${side}none`}
              x={x[side]}
              y={low.y + v.pick(16, 11)}
              w={low.w[0] + low.w[1]}
              h={v.pick(106, 78)}
              tone="ghost"
              size={v.pick(18, 13)}
              mono={false}
              label={ko ? "내 쪽에는 키가 없다" : "no key on my side"}
            />
          ),
          <Wire
            key={`wire${side}`}
            from={{ x: x[side], y: v.pick(324, 288) }}
            to={{ x: v.cx + (x[side] - v.cx) * v.pick(0.55, 0.62), y: v.pick(262, 192) }}
            tone={some ? TONE[side] : "idle"}
            active={some}
            dim={!some}
            arrow
          />,
        ];
      })}
    </>
  );
}

function Write({ s, v, ko }: { s: WriteState; v: StageView; ko: boolean }) {
  const top = { y: v.pick(86, 56), w: v.pick(560, 316), h: v.pick(80, 60) };
  const zone = { y: v.pick(362, 292), w: v.pick(424, 186), h: v.pick(252, 276) };
  const zx: Record<Side, number> = { machine: v.pick(256, 101), user: v.pick(704, 299) };
  const box = { w: v.pick(178, 152), h: v.pick(92, 72) };
  const at = (side: Side, i: number) => ({
    x: zx[side] + v.pick([-102, 102], [0, 0])[i],
    y: v.pick([380, 380], [256, 362])[i],
  });
  const label: Record<Side, string> = v.narrow
    ? { machine: ko ? "모두 (HKLM)" : "all (HKLM)", user: ko ? "나 (HKCU)" : "me (HKCU)" }
    : {
        machine: `${ko ? "모두" : "everybody"}: ${HALF.machine}`,
        user: `${ko ? "나" : "me"}: ${HALF.user}`,
      };
  const act = ko
    ? { key: "키를 만든다", value: "값을 적는다" }
    : { key: "make the key", value: "write a value" };
  const index = EXTS.indexOf(s.key);
  const hit = at(s.side, index);
  const tone: Tone = s.ok ? "done" : "danger";
  return (
    <>
      <Block
        key="asked"
        x={v.cx}
        y={top.y}
        w={top.w}
        h={top.h}
        size={v.pick(24, 16)}
        label={s.asked}
        sub={act[s.what]}
        tone="focus"
        lift
      />
      {SIDES.map((side) => (
        <Zone
          key={side}
          x={zx[side]}
          y={zone.y}
          w={zone.w}
          h={zone.h}
          label={label[side]}
          size={v.pick(18, 13.5)}
          tone={s.side === side ? tone : "idle"}
          on={s.side === side}
        />
      ))}
      {SIDES.flatMap((side) =>
        EXTS.map((ext, i) => {
          const target = side === s.side && ext === s.key;
          const made = target && s.ok;
          const here = (side === "machine" ? MACHINE_HAS : s.mine).includes(ext) || made;
          const p = at(side, i);
          const note = !target
            ? undefined
            : s.ok
              ? ko
                ? "적혔다"
                : "written"
              : ko
                ? "거부"
                : "refused";
          return (
            <Block
              key={`${side}${ext}`}
              x={p.x}
              y={p.y}
              w={box.w}
              h={box.h}
              size={v.pick(24, 17)}
              tone={target ? (here ? tone : "ghost") : here ? TONE[side] : "ghost"}
              label={here || target ? ext : undefined}
              sub={note}
              lift={target && here}
              dim={here && !target}
            />
          );
        }),
      )}
      <Wire
        key="land"
        from={{
          x: v.cx + (hit.x - v.cx) * v.pick(0.42, 0.72),
          y: top.y + top.h / 2 + v.pick(14, 11),
        }}
        to={{ x: v.narrow ? zx[s.side] : hit.x, y: zone.y - zone.h / 2 - v.pick(8, 9) }}
        tone={tone}
        active
        arrow
      />
      {s.ok ? null : (
        <Cross
          key="refused"
          x={hit.x + box.w / 2 - v.pick(4, 2)}
          y={hit.y - box.h / 2 + v.pick(2, 0)}
          r={v.pick(16, 11)}
        />
      )}
    </>
  );
}

export function RegistryClassesRootScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "두 곳을 겹쳐 본 HKCR" : "HKCR, two keys laid over each other"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "read" ? Read({ s, v, ko }) : Write({ s, v, ko }))}
    </ScenePlayer>
  );
}
