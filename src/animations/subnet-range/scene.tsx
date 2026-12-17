"use client";

// 서브넷의 양 끝 (NET-006). 첫 장면: 주소의 비트가 마스크 칸을 지나 아래로 내려온다(AND).
// 둘째 장면: 주소를 받침 위에 늘어놓고 양 끝을 뺀 나머지에 기계를 세운다.
import {
  Block,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  PREFIX,
  describe,
  scenarios,
  type RangeState,
  type Role,
  type RowState,
  type SieveState,
} from "./frames";

function Sieve({ s, v, ko }: { s: SieveState; v: StageView; ko: boolean }) {
  const x = (j: number) => spread(v.cx, 8, v.pick(66, 42), j);
  // 줄이 늘어나면 위로 올라가 그림이 늘 가운데에 있게 한다
  const drop = !s.mask ? v.pick(164, 150) : s.first ? 0 : v.pick(58, 56);
  const y = {
    address: v.pick(106, 74) + drop,
    mask: v.pick(212, 168) + drop,
    out: v.pick(318, 262) + drop,
  };
  const tile = { w: v.pick(54, 34), h: v.pick(68, 46), depth: v.pick(9, 5), size: v.pick(32, 22) };
  const isNet = (j: number) => 24 + j < PREFIX;
  const value = (bits: readonly (number | null)[]) =>
    bits.some((b) => b === null) ? null : parseInt(bits.join(""), 2);
  const rows = [
    { id: "address", name: ko ? "주소" : "Address", y: y.address, value: value(s.address) },
    { id: "mask", name: ko ? "마스크" : "Mask", y: y.mask, value: s.mask ? value(s.mask) : null },
    { id: "out", name: ko ? "결과" : "Result", y: y.out, value: s.read },
  ] as const;
  const chip = { y: v.pick(448, 360), w: v.pick(282, 158), h: v.pick(74, 58) };
  const chipX = { first: v.pick(230, 98), last: v.pick(730, 294) };
  const readAt = { x: v.pick(826, 340), y: y.out };
  return (
    <>
      {rows.map((r) =>
        !s.mask && r.id !== "address" ? null : v.narrow ? (
          <Say
            key={`name-${r.id}`}
            x={200}
            y={r.y - 46}
            text={r.value === null ? r.name : `${r.name} ${r.value}`}
            size={15}
            tone={r.id === "out" && r.value !== null ? "focus" : undefined}
          />
        ) : (
          <Block
            key={`name-${r.id}`}
            x={134}
            y={r.y}
            w={122}
            h={56}
            depth={8}
            tone="dark"
            label={r.name}
            mono={false}
            size={23}
            dim={s.closed}
          />
        ),
      )}
      {v.narrow
        ? null
        : rows.map((r) =>
            r.value === null ? null : (
              <Block
                key={`value-${r.id}-${r.value}`}
                x={826}
                y={r.y}
                w={122}
                h={68}
                depth={9}
                tone={r.id === "out" ? "focus" : "dark"}
                label={String(r.value)}
                size={38}
                lift={r.id === "out" && !s.closed}
                dim={s.closed}
              />
            ),
          )}
      {s.address.map((bit, j) => (
        <Block
          key={`address-${j}`}
          x={x(j)}
          y={y.address}
          {...tile}
          tone={s.mask ? (isNet(j) ? "teal" : "violet") : "active"}
          label={String(bit)}
          dim={s.closed || (s.now !== null && (s.now === "net") !== isNet(j))}
        />
      ))}
      {s.mask?.map((bit, j) => (
        <Block
          key={`mask-${j}`}
          x={x(j)}
          y={y.mask}
          {...tile}
          tone={bit ? "done" : "dark"}
          label={String(bit)}
          after={j * 0.12}
          dim={s.closed || (s.now !== null && (s.now === "net") !== isNet(j))}
        />
      ))}
      {s.out.map((bit, j) => {
        if (bit === null)
          return s.mask ? (
            <Block key={`slot-${j}`} x={x(j)} y={y.out} w={tile.w} h={tile.h} tone="ghost" />
          ) : null;
        const from = { x: x(j), y: isNet(j) ? y.address : y.mask };
        return (
          <Block
            key={`out-${j}`}
            x={x(j)}
            y={y.out}
            {...tile}
            tone={isNet(j) ? "teal" : s.now === "host" ? "focus" : "violet"}
            label={String(bit)}
            lift={(s.now === "net" && isNet(j)) || (s.now === "host" && !isNet(j))}
            dim={s.closed}
            from={from}
            after={s.now ? (isNet(j) ? j : j - 2) * 0.18 : 0}
          />
        );
      })}
      {s.first && s.last ? (
        <Wire
          key="between"
          from={{ x: chipX.first + chip.w / 2, y: chip.y }}
          to={{ x: chipX.last - chip.w / 2, y: chip.y }}
          tone="done"
          active
          after={1}
        />
      ) : null}
      {(["first", "last"] as const).map((end) =>
        s[end] ? (
          <Block
            key={end}
            x={chipX[end]}
            y={chip.y}
            w={chip.w}
            h={chip.h}
            tone={end === "first" ? "done" : "active"}
            label={s[end]}
            sub={
              end === "first"
                ? ko
                  ? "네트워크 주소"
                  : "network address"
                : ko
                  ? "브로드캐스트 주소"
                  : "broadcast address"
            }
            size={v.pick(31, 19)}
            from={readAt}
            lift={s.closed || (s.read !== null && (end === "last") === (s.last !== null))}
            after={0.6}
          />
        ) : null,
      )}
    </>
  );
}

const ROLE_TONE: Record<Role, Tone> = {
  net: "violet",
  host: "done",
  bcast: "focus",
  gap: "dark",
};

function Row({ s, v, ko }: { s: RowState; v: StageView; ko: boolean }) {
  const n = s.cells.length;
  const pitch = v.pick(160, n === 5 ? 71 : 84);
  const x = (i: number) => spread(v.cx, n, pitch, i);
  const w = v.pick(132, n === 5 ? 58 : 64);
  const y = v.pick(312, 254);
  const h = v.pick(100, 64);
  const deviceY = v.pick(190, 168);
  const kind = s.prefix === 26 ? "pc" : s.prefix === 32 ? "server" : "router";
  const hosts = s.cells.flatMap((c, i) => (c.role === "host" ? [x(i)] : []));
  const lit = (role: Role) =>
    s.point === null ? false : s.counted ? role === "host" : role === s.point;
  return (
    <>
      <Say
        key="block"
        x={v.cx}
        y={v.pick(84, 88)}
        text={`${s.block}/${s.prefix}`}
        size={v.pick(36, 24)}
        mono
      />
      <Shelf
        key={`shelf-${n}`}
        x={v.cx}
        y={y + h / 2 + v.pick(12, 9)}
        w={pitch * (n - 1) + w + v.pick(44, 14)}
      />
      {s.counted && kind === "router" ? (
        <Wire
          key={`link-${s.prefix}`}
          from={{ x: hosts[0], y: deviceY + v.pick(16, 10) }}
          to={{ x: hosts[1], y: deviceY + v.pick(16, 10) }}
          tone="done"
          active
        />
      ) : null}
      {s.counted
        ? hosts.map((hx, i) => (
            <Device
              key={`${kind}-${i}`}
              kind={kind}
              x={hx}
              y={deviceY}
              size={v.pick(88, 50)}
              tone="done"
              after={0.4 + i * 0.3}
            />
          ))
        : null}
      {s.cells.map((c, i) => (
        <Block
          key={c.key}
          x={x(i)}
          y={y}
          w={w}
          h={h}
          tone={s.point === null ? (c.role === "gap" ? "dark" : "active") : ROLE_TONE[c.role]}
          label={c.label}
          size={v.pick(38, 20)}
          lift={lit(c.role)}
          dim={s.point !== null && !lit(c.role) && c.role !== "gap"}
        />
      ))}
      {s.point === "net" || s.point === "bcast" ? (
        <Pill
          key={s.point}
          x={s.point === "net" ? x(0) + v.pick(0, 8) : x(n - 1) - v.pick(0, 8)}
          y={v.pick(190, 178)}
          text={
            s.point === "net"
              ? ko
                ? "네트워크 주소"
                : "network"
              : ko
                ? "브로드캐스트"
                : "broadcast"
          }
          tone={ROLE_TONE[s.point]}
          size={v.pick(22, 13)}
        />
      ) : null}
      <Say
        key="usable"
        x={v.cx}
        y={v.pick(448, 360)}
        text={
          s.counted
            ? ko
              ? `기계에 줄 수 있는 주소 ${s.usable}개`
              : `${s.usable} for ${s.usable === 1 ? "a machine" : "machines"}`
            : ko
              ? `주소 ${s.total}개`
              : `${s.total} addresses`
        }
        size={v.pick(30, 20)}
        tone={s.counted ? "done" : undefined}
        after={s.counted ? 1 : 0}
      />
    </>
  );
}

export function SubnetRangeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer<RangeState>
      title={ko ? "서브넷의 첫 주소와 끝 주소" : "The first and last address of a subnet"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "sieve" ? Sieve({ s, v, ko }) : Row({ s, v, ko }))}
    </ScenePlayer>
  );
}
