"use client";

// 접두사 길이와 넷마스크 (NET-006): 주황색 경계가 미끄러지면 왼쪽은 네트워크(청록, 1), 오른쪽은 호스트(보라, 0)가 된다.
// 첫 장면은 주소 네 바이트와 그 아래 마스크, 둘째 장면은 마지막 바이트의 여덟 칸.
import {
  Block,
  Gauge,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  ADDRESS,
  count,
  describe,
  maskText,
  scenarios,
  share,
  tail,
  type PrefixState,
} from "./frames";

/** 경계: 이름표와 아래로 내려오는 선 */
function Boundary({
  x,
  y,
  to,
  label,
  v,
}: {
  x: number;
  y: number;
  to: number;
  label: string;
  v: StageView;
}) {
  return (
    <>
      <Wire key="divider" from={{ x, y }} to={{ x, y: to }} tone="focus" active />
      <Pointer key="prefix" x={x} y={y} side="above" label={label} size={v.pick(26, 17)} />
    </>
  );
}

function Bytes({ s, v, ko }: { s: PrefixState; v: StageView; ko: boolean }) {
  const pitch = v.pick(200, 84);
  const w = v.pick(172, 74);
  const x = (i: number) => spread(v.cx, 4, pitch, i);
  const tone = (i: number) => (i * 8 < s.prefix ? "teal" : "violet");
  const moved = (i: number) =>
    s.before !== s.prefix &&
    i * 8 >= Math.min(s.before, s.prefix) &&
    i * 8 < Math.max(s.before, s.prefix);
  // 줄이 늘어나면 위로 올라가 그림이 늘 가운데에 있게 한다
  const drop = s.mask === "none" ? v.pick(124, 96) : s.counted ? 0 : v.pick(62, 54);
  const rows = {
    address: v.pick(164, 150) + drop,
    mask: v.pick(292, 244) + drop,
    size: v.pick(440, 366),
  };
  const edge = v.cx - pitch * 2 + (s.prefix / 8) * pitch;
  return (
    <>
      {ADDRESS.split(".").map((value, i) => (
        <Block
          key={`address-${i}`}
          x={x(i)}
          y={rows.address}
          w={w}
          h={v.pick(96, 64)}
          depth={v.pick(10, 6)}
          tone={tone(i)}
          label={value}
          size={v.pick(44, 24)}
        />
      ))}
      {s.mask === "none"
        ? null
        : maskText(s)
            .split(".")
            .map((value, i) => (
              <Block
                key={`mask-${i}`}
                x={x(i)}
                y={rows.mask}
                w={w}
                h={v.pick(96, 64)}
                depth={v.pick(10, 6)}
                tone={tone(i)}
                label={s.mask === "bits" ? (value === "255" ? "11111111" : "00000000") : value}
                size={v.pick(44, 24)}
                lift={s.counted ? moved(i) : true}
                from={{ x: x(i), y: rows.address }}
                after={i * 0.2}
              />
            ))}
      <Boundary
        x={edge}
        y={rows.address - v.pick(60, 40)}
        to={(s.mask === "none" ? rows.address : rows.mask) + v.pick(58, 40)}
        label={`/${s.prefix}`}
        v={v}
      />
      {s.counted ? (
        <Block
          key="count"
          x={v.cx}
          y={rows.size}
          w={v.pick(440, 244)}
          h={v.pick(96, 68)}
          tone="active"
          label={count(s)}
          sub={
            ko ? "이 네트워크의 주소 수" : `address${s.prefix === 32 ? "" : "es"} in this network`
          }
          size={v.pick(46, 28)}
          after={s.before === s.prefix ? 0 : 1}
          from={{ x: x(3), y: rows.mask }}
        />
      ) : null}
    </>
  );
}

function Bits({ s, v, ko }: { s: PrefixState; v: StageView; ko: boolean }) {
  const pitch = v.pick(86, 42);
  const x = (j: number) => spread(v.cx, 8, pitch, j);
  const y = v.pick(186, 152);
  const edge = v.cx - pitch * 4 + (s.prefix - 24) * pitch;
  const n = count(s);
  return (
    <>
      {tail(s).map((bit, j) => {
        const moved =
          24 + j >= Math.min(s.before, s.prefix) && 24 + j < Math.max(s.before, s.prefix);
        return (
          <Block
            key={`bit-${j}`}
            x={x(j)}
            y={y}
            w={v.pick(68, 34)}
            h={v.pick(98, 54)}
            depth={v.pick(10, 5)}
            tone={bit ? "teal" : "violet"}
            label={String(bit)}
            size={v.pick(46, 24)}
            lift={moved}
            after={moved ? 0.5 : 0}
          />
        );
      })}
      {tail(s).map((bit, j) =>
        bit ? (
          <Say
            key={`weight-${j}`}
            x={x(j)}
            y={y + v.pick(76, 45)}
            text={String(1 << (7 - j))}
            size={v.pick(22, 14)}
            tone="teal"
            mono
            after={0.7}
          />
        ) : null,
      )}
      <Boundary x={edge} y={v.pick(126, 114)} to={v.pick(246, 186)} label={`/${s.prefix}`} v={v} />
      <Block
        key="mask"
        x={v.cx}
        y={v.pick(336, 252)}
        w={v.pick(440, 270)}
        h={v.pick(84, 60)}
        tone="teal"
        label={maskText(s)}
        sub={ko ? "넷마스크" : "netmask"}
        size={v.pick(38, 23)}
        after={s.before === s.prefix ? 0 : 1}
      />
      <Gauge
        key="size"
        x={v.cx}
        y={v.pick(464, 364)}
        w={v.pick(664, 330)}
        h={v.pick(40, 30)}
        value={share(s)}
        tone="active"
        label={ko ? `주소 ${n}개` : `${n} addresses`}
        size={v.pick(24, 16)}
        after={s.before === s.prefix ? 0 : 1}
      />
    </>
  );
}

export function PrefixAndMaskScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "경계를 옮기면 넷마스크와 주소 수가 바뀐다"
          : "Slide the boundary: mask and size follow"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "bytes" ? Bytes({ s, v, ko }) : Bits({ s, v, ko }))}
    </ScenePlayer>
  );
}
