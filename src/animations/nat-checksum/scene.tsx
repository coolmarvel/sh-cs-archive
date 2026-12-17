"use client";

// NAT 와 체크섬 (NET-008). 첫 장면: 패킷을 칸 넷을 쌓은 상자로 두고 양옆에 체크섬 둘. 선은 "이 체크섬이 덮는 칸"이다.
// 둘째 장면: 가운데 합에서 옛 주소 조각이 나가고 새 주소 조각이 들어간다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  COVERS,
  NEW_IP,
  OLD_IP,
  describe,
  hex,
  scenarios,
  words,
  type Field,
  type FieldsState,
  type MathState,
  type Sum,
} from "./frames";

const FIELDS: readonly Field[] = ["ttl", "src", "dst", "port"];
const NAMES: Record<"ko" | "en", Record<Field, string>> = {
  ko: { ttl: "TTL", src: "출발지 주소", dst: "도착지 주소", port: "출발 포트" },
  en: { ttl: "TTL", src: "Source address", dst: "Destination", port: "Source port" },
};

function Covered({ s, v, ko }: { s: FieldsState; v: StageView; ko: boolean }) {
  const name = NAMES[ko ? "ko" : "en"];
  const y = (f: Field) => spread(v.cy, 4, v.pick(98, 88), FIELDS.indexOf(f));
  const w = v.pick(286, 140);
  const cx = v.pick(v.cx, 196);
  const depth = v.pick(12, 8);
  const box = {
    ip: { x: v.pick(152, 58), y: y("src") },
    tcp: { x: v.pick(802, 334), y: y("dst") },
  } as const;
  const boxW = v.pick(190, 88);
  return (
    <>
      {(["ip", "tcp"] as const).flatMap((sum: Sum) =>
        COVERS[sum].map((f) => {
          const side = sum === "ip" ? -1 : 1;
          const wrong = s.sums[sum].state === "wrong" && f === "src" && s.changed !== "ttl";
          return (
            <Wire
              key={`${sum}-${f}`}
              from={{ x: cx + (side * w) / 2, y: y(f) }}
              to={{ x: box[sum].x - (side * boxW) / 2, y: box[sum].y }}
              tone={wrong ? "danger" : sum === "ip" ? "teal" : "violet"}
              active={s.show === sum || wrong}
              dim={s.show !== null && s.show !== sum}
            />
          );
        }),
      )}
      {FIELDS.map((f) => {
        const lit = s.show !== null && COVERS[s.show].includes(f);
        return (
          <Block
            key={f}
            x={cx}
            y={y(f)}
            w={w}
            depth={depth}
            h={v.pick(78, 66)}
            tone={s.changed === f ? "focus" : lit ? (s.show === "ip" ? "teal" : "violet") : "idle"}
            label={s.values[f]}
            sub={name[f]}
            size={v.pick(27, 15)}
            lift={s.changed === f}
          />
        );
      })}
      {(["ip", "tcp"] as const).map((sum) => {
        const { value, state } = s.sums[sum];
        return (
          <Block
            key={`sum-${sum}`}
            x={box[sum].x}
            y={box[sum].y}
            w={boxW}
            depth={depth}
            h={v.pick(112, 84)}
            tone={
              state === "wrong"
                ? "danger"
                : state === "fixed"
                  ? "done"
                  : sum === "ip"
                    ? "teal"
                    : "violet"
            }
            label={value}
            sub={ko ? `${sum.toUpperCase()} 체크섬` : `${sum.toUpperCase()} sum`}
            size={v.pick(36, 22)}
            lift={state === "wrong" || s.show === sum}
            after={state === "ok" ? 0 : 1}
          />
        );
      })}
    </>
  );
}

function Difference({ s, v, ko }: { s: MathState; v: StageView; ko: boolean }) {
  const mid = { x: v.cx, y: v.cy };
  const groups = [
    {
      id: "old",
      ip: OLD_IP,
      label: ko ? "옛 주소" : "Old address",
      at: v.pick({ x: 178, y: 270 }, { x: 200, y: 84 }),
      tone: "focus" as const,
      on: s.taken,
      live: s.taken && !s.added,
    },
    {
      id: "new",
      ip: NEW_IP,
      label: ko ? "새 주소" : "New address",
      at: v.pick({ x: 782, y: 270 }, { x: 200, y: 376 }),
      tone: "active" as const,
      on: true,
      live: s.added && s.kind === "sum",
    },
  ];
  return (
    <>
      {groups.map((g) => (
        <Zone
          key={`zone-${g.id}`}
          x={g.at.x}
          y={g.at.y}
          w={v.pick(236, 300)}
          h={v.pick(304, 132)}
          label={g.label}
          size={v.pick(18, 14)}
          tone={g.tone}
          on={g.live}
        />
      ))}
      {groups.map((g) => {
        // 가운데 상자를 향한 구역의 가장자리
        const side = g.id === "old" ? 1 : -1;
        const edge = v.pick(
          { x: g.at.x + side * 118, y: g.at.y },
          { x: g.at.x, y: g.at.y + side * 66 },
        );
        return (
          <Wire
            key={`wire-${g.id}`}
            from={g.id === "old" ? mid : edge}
            to={g.id === "old" ? edge : mid}
            tone={g.tone}
            active={g.live}
          />
        );
      })}
      {groups.map((g) => (
        <Say
          key={`ip-${g.id}`}
          x={g.at.x}
          y={g.at.y - v.pick(88, 24)}
          text={g.ip}
          mono
          size={v.pick(20, 14)}
        />
      ))}
      {groups.flatMap((g) =>
        words(g.ip).map((w, i) => {
          const at = {
            x: v.pick(g.at.x, spread(g.at.x, 2, 112, i)),
            y: v.pick(g.at.y - 6 + i * 90, g.at.y + 24),
          };
          return (
            <Block
              key={`${g.id}-${i}`}
              x={at.x}
              y={at.y}
              w={v.pick(150, 96)}
              h={v.pick(68, 46)}
              tone={g.on ? g.tone : "ghost"}
              label={g.on ? hex(w) : undefined}
              size={v.pick(28, 20)}
              lift={g.live}
              from={g.id === "old" ? mid : undefined}
            />
          );
        }),
      )}
      <Block
        key="mid"
        x={mid.x}
        y={mid.y}
        w={v.pick(236, 180)}
        h={v.pick(132, 88)}
        tone={s.kind === "sum" ? "violet" : s.taken ? "done" : "idle"}
        label={s.value}
        sub={s.kind === "sum" ? (ko ? "합" : "sum") : ko ? "TCP 체크섬" : "TCP checksum"}
        size={v.pick(46, 30)}
        lift
        after={s.taken && s.kind === "sum" ? 1 : 0}
      />
      {s.checked ? (
        <Pill
          key="same"
          x={mid.x}
          y={mid.y + v.pick(112, 62)}
          text={ko ? "잡은 값과 같음" : "same as captured"}
          tone="done"
          size={v.pick(18, 12.5)}
        />
      ) : null}
    </>
  );
}

export function NatChecksumScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "주소를 바꾸면 체크섬 둘도 바뀐다" : "Change the address and two checksums must follow"
      }
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => (s.view === "fields" ? Covered({ s, v, ko }) : Difference({ s, v, ko }))}
    </ScenePlayer>
  );
}
