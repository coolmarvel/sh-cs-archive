"use client";

// 함께 쓰는 폴더 (OS-022): 가운데 표의 첫 줄이 폴더 자신, 그 아래가 안의 파일이다. 왼쪽 lee 가 만들고 오른쪽 park 이 고친다.
// 새 파일의 그룹 칸: 파랑은 만든 사람에게서, 보라는 폴더에게서 온 것. 흰 테를 두른 칸이 park 이 따르는 칸이다(초록 됨, 빨강 거절).
import {
  Block,
  Cross,
  Device,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  type Point,
  type Tone,
} from "@/components/stage";
import { describe, scenarios, type Row } from "./frames";

const CELLS = [0, 1, 2] as const;

export default scene(
  {
    ko: "폴더와 파일의 그룹과 권한 칸",
    en: "Group and permission cells of a folder and its files",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const h = v.pick(54, 42);
    const step = h + v.pick(10, 6);
    const n = s.slots + 1;
    const pad = { top: v.pick(74, 52), under: v.pick(18, 11) };
    const mid = v.pick(284, 192);
    const zoneH = pad.top + (n - 1) * step + h + pad.under;
    const rowY = (row: number) => mid - zoneH / 2 + pad.top + h / 2 + (row + 1) * step;
    const cols = v.pick(lay(v.cx, [128, 106, 106, 106], 10), lay(v.cx, [96, 82, 82, 82], 6));
    const table = cols[3].x + cols[3].w / 2 - cols[0].x + cols[0].w / 2;
    const zone = { x: v.cx, y: mid, w: table + v.pick(36, 20), h: zoneH };
    const people = v.pick(
      { lee: { x: 104, y: mid }, park: { x: 856, y: mid } },
      { lee: { x: 62, y: 388 }, park: { x: 338, y: 388 } },
    );
    const { act, fresh } = s;
    /** 다 만들고 둘러보는 단계: 폴더의 그룹이 된 것을 초록으로 */
    const settled = !act && !fresh && s.files.length > 0;
    const actTone: Tone = !act
      ? "idle"
      : act.does === "make"
        ? "active"
        : act.ok
          ? "done"
          : "danger";
    const target = act ? rowY(act.row) : mid;
    /** 넓은 화면은 옆에서 그 줄로, 좁은 화면은 아래에서 표로 */
    const reach: { from: Point; to: Point } | null = !act
      ? null
      : v.narrow
        ? {
            from: { x: people[act.by].x, y: people[act.by].y - 32 },
            to: { x: people[act.by].x, y: mid + zoneH / 2 + 4 },
          }
        : {
            from: people[act.by],
            to: { x: act.by === "lee" ? cols[0].x : cols[3].x, y: target },
          };
    const heads = [
      say("이름", "name"),
      say("임자", "owner"),
      say("그룹", "group"),
      say("나머지", "others"),
    ];
    const line = (row: Row, at: number) => {
      const dir = at < 0;
      const y = rowY(at);
      return [
        <Block
          key={`name-${row.name}`}
          x={cols[0].x}
          y={y}
          w={cols[0].w}
          h={h}
          size={v.pick(19, 13)}
          mono={!dir}
          label={dir ? say("폴더 자신", "the folder") : row.name}
          tone={dir ? "dark" : "idle"}
          align="left"
        />,
        ...CELLS.map((cell) => {
          const mine = act?.by === "park" && act.row === at && act.cell === cell;
          const now = fresh?.row === at && fresh.cell === cell;
          const owned = act?.does === "make" && act.row === at && cell === 0;
          const gives = dir && cell === 1 && fresh?.from === "folder";
          const tone: Tone = mine
            ? actTone
            : now
              ? fresh.from === "maker"
                ? "active"
                : "violet"
              : owned
                ? "active"
                : gives || (settled && dir && cell === 1)
                  ? "violet"
                  : settled && cell === 1 && row.group === s.folder.group
                    ? "done"
                    : dir
                      ? "dark"
                      : "idle";
          const who = [row.owner, row.group, undefined][cell];
          return (
            <Block
              key={`cell-${row.name}-${cell}-${who ?? ""}`}
              x={cols[cell + 1].x}
              y={y}
              w={cols[cell + 1].w}
              h={h}
              size={v.pick(20, 13.5)}
              from={
                now && cell === 1 && fresh.from !== "hand"
                  ? fresh.from === "folder"
                    ? { x: cols[2].x, y: rowY(-1) }
                    : people.lee
                  : undefined
              }
              label={row.mode[cell]}
              sub={who}
              tone={tone}
              lift={mine || now}
            />
          );
        }),
      ];
    };
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(66, 36)}
          w={v.pick(620, 350)}
          h={v.pick(54, 40)}
          size={v.pick(22, 14)}
          label={`${s.who}$ ${s.command}`}
          tone="dark"
        />
        <Zone
          key="folder"
          {...zone}
          label={s.acl ? say("/srv/team (기본 ACL)", "/srv/team (default ACL)") : "/srv/team"}
          size={v.pick(18, 12.5)}
        />
        {reach && act ? (
          <Wire
            key={`reach-${act.by}-${act.row}`}
            {...reach}
            free={v.narrow}
            arrow
            active
            broken={!act.ok}
            tone={actTone}
          />
        ) : null}
        {heads.map((text, i) => (
          <Say
            key={`head-${i}`}
            x={cols[i].x}
            y={rowY(-1) - h / 2 - v.pick(15, 11)}
            text={text}
            size={v.pick(15.5, 12)}
            dim
          />
        ))}
        {line(s.folder, -1)}
        {s.files.flatMap(line)}
        {(["lee", "park"] as const).map((name) => (
          <Device
            key={name}
            kind="person"
            {...people[name]}
            size={v.pick(88, 48)}
            label={name}
            labelSize={v.pick(19, 13)}
            mono
            tone={act?.by === name ? actTone : "idle"}
          />
        ))}
        {reach && act && !act.ok ? (
          <Cross
            key={`stop-${act.row}`}
            x={v.pick((people.park.x - 44 + zone.x + zone.w / 2) / 2, reach.from.x)}
            y={v.pick((people.park.y + target) / 2, (reach.from.y + reach.to.y) / 2)}
            r={v.pick(13, 9)}
          />
        ) : null}
        {act && act.does !== "make" ? (
          <Pill
            key={`end-${act.does}-${act.ok}`}
            x={v.cx}
            y={v.pick(488, 392)}
            size={v.pick(20, 13.5)}
            text={
              act.does === "read"
                ? say("읽힌다", "readable")
                : act.ok
                  ? say("고칠 수 있다", "can write")
                  : say("거절", "refused")
            }
            mono={false}
            tone={actTone}
          />
        ) : null}
      </>
    );
  },
);
