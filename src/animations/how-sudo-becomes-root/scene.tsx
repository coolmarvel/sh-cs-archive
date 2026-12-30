"use client";

// sudo 가 root 가 되는 길 (OS-022). 첫 장면: 위가 프로세스 셋과 저마다의 두 번호, 아래가 차례로 보는 세 가지다.
// 파랑은 1001, 빨강은 0 이다. 둘째 장면은 비밀번호를 누가 아는가, 셋째 장면은 창마다의 기억이다.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Pill,
  Wire,
  Zone,
  lay,
  scene,
  type StageView,
} from "@/components/stage";
import {
  CHECKS,
  PEOPLE,
  REMEMBER,
  describe,
  scenarios,
  type Check,
  type Ids,
  type MemoryState,
  type PathState,
  type PeopleState,
} from "./frames";

type Words = (ko: string, en: string) => string;

const line = (v: StageView, text: string, y = v.pick(66, 44)) => (
  <Block
    key="command"
    x={v.cx}
    y={y}
    w={v.pick(360, 230)}
    h={v.pick(54, 40)}
    size={v.pick(23, 14.5)}
    label={text}
    tone="dark"
  />
);

function path(s: PathState, v: StageView, say: Words) {
  const cols = v.pick(lay(v.cx, [236, 236, 236], 76), lay(v.cx, [106, 106, 106], 27));
  const top = v.pick(222, 146);
  const room = { h: v.pick(196, 122), size: v.pick(19, 12.5) };
  const chip = { w: v.pick(196, 90), h: v.pick(60, 40), size: v.pick(21, 13.5) };
  const chipY = (i: number) => top + v.pick(-20 + i * 70, -12 + i * 46);
  const procs: { id: string; label: string; ids: Ids | null }[] = [
    { id: "shell", label: say("셸 bash", "shell bash"), ids: s.shell },
    { id: "sudo", label: "sudo", ids: s.sudo },
    { id: "child", label: "id", ids: s.child },
  ];
  const kinds = [say("진짜", "real"), say("유효", "effective")];
  const checks: Record<Check, [string, string]> = {
    mark: ["-rwsr-xr-x root", say("파일의 s 표시", "the s mark on the file")],
    rule: ["%sudo ALL=(ALL:ALL) ALL", say("규칙 /etc/sudoers", "rules in /etc/sudoers")],
    password: ["********", say("kim 의 비밀번호", "kim's password")],
  };
  const low = v.pick(
    lay(v.cx, [270, 280, 270], 20).map(({ x, w }) => ({ x, y: 396, w })),
    [0, 1, 2].map((i) => ({ x: 200, y: 244 + i * 54, w: 376 })),
  );
  const edge = v.pick(4, 2);
  return (
    <>
      {line(v, `$ ${s.command}`)}
      {procs.map(({ id, label, ids }, i) => (
        <Zone
          key={`proc-${id}`}
          x={cols[i].x}
          y={top}
          w={cols[i].w}
          h={room.h}
          size={room.size}
          label={label}
          tone={ids?.effective === 0 ? "danger" : "active"}
          on={!!ids}
        />
      ))}
      {procs
        .slice(1)
        .map(({ id, ids }, i) =>
          ids ? (
            <Wire
              key={`start-${id}`}
              from={{ x: cols[i].x + cols[i].w / 2 + edge, y: top }}
              to={{ x: cols[i + 1].x - cols[i + 1].w / 2 - edge, y: top }}
              free
              arrow
              active
              tone="active"
            />
          ) : null,
        )}
      {procs.flatMap(({ id, ids }, i) =>
        ([ids?.real, ids?.effective] as const).map((number, k) => (
          <Block
            key={`${id}-${k}-${number ?? "none"}`}
            x={cols[i].x}
            y={chipY(k)}
            {...chip}
            mono={false}
            label={number === undefined ? undefined : String(number)}
            sub={number === undefined ? undefined : kinds[k]}
            tone={number === undefined ? "ghost" : number === 0 ? "danger" : "active"}
          />
        )),
      )}
      {CHECKS.map((check, i) => {
        const done = s.passed.includes(check);
        const now = s.now === check;
        const [label, sub] = checks[check];
        return (
          <Block
            key={`check-${check}`}
            {...low[i]}
            h={v.pick(74, 46)}
            size={v.pick(19, 13)}
            label={label}
            sub={sub}
            tone={now ? "focus" : done ? "done" : "idle"}
            lift={now}
            dim={!now && !done}
          />
        );
      })}
      {s.output ? (
        <Pill
          key="output"
          x={v.cx}
          y={v.pick(482, 406)}
          size={v.pick(19, 12.5)}
          text={s.output}
          mono
          tone="done"
        />
      ) : null}
    </>
  );
}

function people(s: PeopleState, v: StageView, say: Words) {
  const y = v.pick([186, 304, 422], [130, 236, 342]);
  const x = v.pick({ who: 116, key: 460, root: 830 }, { who: 46, key: 190, root: 344 });
  const size = v.pick(19, 13);
  const root = { x: x.root, y: y[1], w: v.pick(180, 88), h: v.pick(92, 64) };
  const shared = { x: x.key, y: y[1], w: v.pick(270, 142), h: v.pick(92, 64) };
  const own = { x: x.key, w: v.pick(270, 142), h: v.pick(62, 48) };
  const sudo = s.way === "sudo";
  /** 새 비밀번호를 받을 때까지 옛것만 아는 사람 */
  const knows = (who: string) => !(s.changed && who === s.left);
  return (
    <>
      {line(v, sudo ? "$ sudo id" : "$ su")}
      {sudo ? (
        <Zone
          key="group"
          x={x.key}
          y={y[1] + v.pick(-11, -8)}
          w={own.w + v.pick(44, 20)}
          h={v.pick(352, 294)}
          size={v.pick(18, 12.5)}
          label={say("그룹 sudo", "group sudo")}
          tone="violet"
          on
        />
      ) : null}
      {PEOPLE.map((who, i) => {
        const gone = who === s.left;
        const target = sudo ? { x: own.x, y: y[i] } : shared;
        const cut = sudo ? gone : !knows(who);
        return (
          <Wire
            key={`knows-${s.way}-${who}-${s.changed}`}
            from={{ x: x.who, y: y[i] }}
            to={target}
            arrow={!cut}
            active={!cut}
            broken={cut}
            tone={cut ? "danger" : gone ? "danger" : s.changed ? "focus" : "active"}
          />
        );
      })}
      {sudo ? (
        PEOPLE.map((who, i) =>
          who === s.left ? null : (
            <Wire
              key={`pass-${who}`}
              from={{ x: own.x, y: y[i] }}
              to={root}
              arrow
              active
              tone="done"
            />
          ),
        )
      ) : (
        <Wire key="pass-shared" from={shared} to={root} arrow active tone="done" />
      )}
      {PEOPLE.map((who, i) => (
        <Device
          key={`who-${who}`}
          kind="person"
          x={x.who}
          y={y[i]}
          size={v.pick(76, 44)}
          label={who}
          labelSize={size}
          mono
          tone={who === s.left ? "danger" : "active"}
        />
      ))}
      {s.left ? (
        <Cross
          key="gone"
          x={x.who + v.pick(38, 20)}
          y={y[PEOPLE.indexOf(s.left)] - v.pick(36, 20)}
          r={v.pick(12, 8)}
        />
      ) : null}
      {sudo ? (
        PEOPLE.map((who, i) =>
          who === s.left ? (
            <Block key={`own-${who}-gone`} {...own} y={y[i]} tone="ghost" />
          ) : (
            <Block
              key={`own-${who}`}
              {...own}
              y={y[i]}
              size={size}
              mono={false}
              label={say(`${who} 의 비밀번호`, `${who}'s password`)}
              tone="active"
            />
          ),
        )
      ) : (
        <Block
          key={`shared-${s.changed}`}
          {...shared}
          size={size}
          mono={false}
          label={say("root 의 비밀번호", "root's password")}
          sub={s.changed ? say("새로 바꿈", "just changed") : say("셋이 함께 안다", "known to all")}
          tone={s.changed ? "focus" : s.left ? "danger" : "active"}
          lift={s.changed}
        />
      )}
      <Block key="root" {...root} size={v.pick(24, 15)} label="root" sub="0" tone="done" />
    </>
  );
}

function memory(s: MemoryState, v: StageView, say: Words) {
  const y = v.pick([216, 404], [166, 340]);
  const cols = v.pick(lay(v.cx, [76, 206, 206, 258], 28), null);
  return (
    <>
      <Block
        key="clock"
        x={v.cx}
        y={v.pick(66, 48)}
        w={v.pick(260, 180)}
        h={v.pick(54, 40)}
        size={v.pick(23, 14.5)}
        mono={false}
        label={
          s.minute === 0
            ? say("처음", "at first")
            : say(`${s.minute}분 뒤`, `${s.minute} min later`)
        }
        tone="dark"
      />
      {s.terminals.map((terminal, i) => {
        const at = cols
          ? cols.map(({ x, w }) => ({ x, y: y[i], w }))
          : [
              { x: 58, y: y[i], w: 60 },
              { x: 168, y: y[i] - 26, w: 118 },
              { x: 304, y: y[i] - 26, w: 130 },
              { x: 236, y: y[i] + 42, w: 262 },
            ];
        const { command, asked, left } = terminal;
        const wiped = command !== null && asked === null;
        return [
          <Zone
            key={`window-${i}`}
            x={v.cx}
            y={y[i]}
            w={v.pick(880, 376)}
            h={v.pick(156, 148)}
            tone="active"
            on={command !== null}
          />,
          <Device
            key={`terminal-${i}`}
            kind="terminal"
            x={at[0].x}
            y={at[0].y - v.pick(10, 8)}
            size={v.pick(76, 46)}
            label={say(`창 ${i + 1}`, `window ${i + 1}`)}
            labelSize={v.pick(18, 12.5)}
            tone={command !== null ? "active" : "idle"}
          />,
          <Block
            key={`typed-${i}`}
            x={at[1].x}
            y={at[1].y}
            w={at[1].w}
            h={v.pick(60, 44)}
            size={v.pick(20, 13.5)}
            label={command ?? undefined}
            tone={command ? "dark" : "ghost"}
          />,
          <Block
            key={`asked-${i}-${command}-${asked}`}
            x={at[2].x}
            y={at[2].y}
            w={at[2].w}
            h={v.pick(60, 44)}
            size={v.pick(20, 13.5)}
            mono={false}
            label={
              wiped
                ? say("기억을 지움", "wiped")
                : asked === null
                  ? undefined
                  : asked
                    ? say("비밀번호를 묻는다", "asks")
                    : say("묻지 않는다", "does not ask")
            }
            tone={wiped ? "danger" : asked === null ? "ghost" : asked ? "focus" : "done"}
          />,
          <Gauge
            key={`left-${i}`}
            x={at[3].x}
            y={at[3].y + v.pick(14, 6)}
            w={at[3].w}
            h={v.pick(24, 16)}
            size={v.pick(17, 12.5)}
            value={left / REMEMBER}
            tone={left > 0 ? "done" : "idle"}
            label={
              left > 0
                ? say(`${left}분 더 기억`, `remembers ${left} min more`)
                : say("기억 없음", "nothing remembered")
            }
          />,
        ];
      })}
    </>
  );
}

export default scene(
  { ko: "sudo 가 번호를 바꾸는 길", en: "How sudo changes the numbers" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    if (s.view === "path") return path(s, v, say);
    return s.view === "people" ? people(s, v, say) : memory(s, v, say);
  },
);
