"use client";

// UDP 헤더 (NET-003): 데이터 다섯 바이트 앞에 칸 넷이 위에서 내려와 끼워진다. 칸의 폭은 바이트 수 그대로다.
// 넓은 쪽은 한 줄, 좁은 쪽은 RFC 의 그림처럼 두 칸씩 두 줄로 놓는다.
import { Block, Pill, ScenePlayer, Wire, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { DATA, DST_IP, FIELDS, PROTOCOL, SRC_IP, describe, scenarios, type Field } from "./frames";

/** 체크섬을 셈할 때만 앞에 붙이는 가짜 헤더. 넓은 쪽은 한 줄, 좁은 쪽은 두 줄로 놓는다 */
const BORROWED = [
  { id: "from", text: SRC_IP, ko: "출발 주소", en: "from", wide: -234, nw: { x: 112, y: 40 } },
  { id: "to", text: DST_IP, ko: "도착 주소", en: "to", wide: -10, nw: { x: 288, y: 40 } },
  {
    id: "protocol",
    text: String(PROTOCOL),
    ko: "UDP 번호",
    en: "UDP no.",
    wide: 162,
    nw: { x: 112, y: 98 },
  },
  { id: "size", text: "13", ko: "길이", en: "length", wide: 280, nw: { x: 288, y: 98 } },
] as const;

export function UdpHeaderScene() {
  const ko = useLocale() === "ko";
  const NAME: Record<Field, string> = {
    src: ko ? "출발 포트" : "Source port",
    dst: ko ? "도착 포트" : "Dest. port",
    length: ko ? "길이" : "Length",
    checksum: ko ? "체크섬" : "Checksum",
  };
  return (
    <ScenePlayer
      title={ko ? "UDP 헤더: 두 바이트씩 네 칸" : "The UDP header: four fields of two bytes"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const unit = v.pick(62, 54);
        const gap = v.pick(14, 0);
        const n = s.fields.length;
        const row = v.pick(276, 350);
        const h = v.pick(116, 70);
        // 넓은 쪽은 칸이 붙을 때마다 전체가 가운데로 다시 모인다
        // 길이를 잴 때는 아직 빈 체크섬 자리까지 헤더로 센다
        const slots = s.ruler ? 4 : n;
        const total = slots * 2 * unit + (n ? gap : 0) + DATA.length * unit;
        const left = v.pick(v.cx - total / 2, s.ruler ? 22 : 61);
        const field = (i: number): Point =>
          v.narrow
            ? { x: left + 67.5 + (i % 2) * 135, y: 182 + Math.floor(i / 2) * 78 }
            : { x: left + (i * 2 + 1) * unit, y: row };
        const dataLeft = v.pick(left + slots * 2 * unit + (n ? gap : 0), left);
        const letter = (i: number): Point => ({ x: dataLeft + (i + 0.5) * unit, y: row });
        const dataW = DATA.length * unit;
        const above = v.pick(112, 84);
        const ruleY = row + v.pick(104, 0);
        return (
          <>
            {s.ruler && !v.narrow ? (
              <>
                <Wire
                  key="rule-head"
                  from={{ x: left + 4, y: ruleY }}
                  to={{ x: left + slots * 2 * unit - 4, y: ruleY }}
                  tone="focus"
                  active
                />
                <Wire
                  key="rule-data"
                  from={{ x: dataLeft + 4, y: ruleY }}
                  to={{ x: dataLeft + dataW - 4, y: ruleY }}
                  tone="active"
                  active={s.hero === "length"}
                />
              </>
            ) : null}
            {s.ruler ? (
              <>
                <Pill
                  key="pill-head"
                  x={v.pick(left + slots * unit, 347)}
                  y={v.pick(ruleY, 221)}
                  text={
                    ko ? v.pick("헤더 8바이트", "8바이트") : v.pick("header: 8 bytes", "8 bytes")
                  }
                  tone="focus"
                  size={v.pick(20, 13)}
                />
                <Pill
                  key="pill-data"
                  x={v.pick(dataLeft + dataW / 2, 347)}
                  y={v.pick(ruleY, 350)}
                  text={
                    ko ? v.pick("데이터 5바이트", "5바이트") : v.pick("data: 5 bytes", "5 bytes")
                  }
                  tone="active"
                  size={v.pick(20, 13)}
                />
              </>
            ) : null}
            {s.borrowed
              ? BORROWED.map((b, i) => (
                  <Block
                    key={b.id}
                    x={v.pick(v.cx + b.wide, b.nw.x)}
                    y={v.pick(above, b.nw.y)}
                    w={v.pick(i < 2 ? 200 : i === 2 ? 104 : 96, 158)}
                    h={v.pick(78, 46)}
                    depth={v.pick(9, 6)}
                    tone="teal"
                    label={b.text}
                    sub={ko ? b.ko : b.en}
                    size={v.pick(21, 15)}
                    lift
                    after={i * 0.25}
                  />
                ))
              : null}
            {s.missing
              ? [ko ? "순서 번호" : "Sequence no.", ko ? "확인 번호" : "Acknowledgment"].map(
                  (name, i) => (
                    <Block
                      key={`missing-${i}`}
                      x={v.cx + (i ? 1 : -1) * v.pick(120, 78)}
                      y={above}
                      w={v.pick(216, 144)}
                      h={v.pick(78, 60)}
                      tone="ghost"
                      label={name}
                      sub={ko ? "없음" : "none"}
                      mono={false}
                      size={v.pick(21, 15)}
                    />
                  ),
                )
              : null}
            {s.ruler && n === 3 ? (
              <Block
                key="slot"
                x={field(3).x}
                y={field(3).y}
                w={v.pick(unit * 2, 135)}
                h={h}
                tone="ghost"
                sub={ko ? "아직 빈칸" : "still empty"}
                mono={false}
              />
            ) : null}
            {[...DATA].map((c, i) => (
              <Block
                key={`data-${i}`}
                x={letter(i).x}
                y={letter(i).y}
                w={unit}
                h={h}
                depth={v.pick(13, 8)}
                tone={s.covered ? "teal" : "active"}
                label={c}
                size={v.pick(34, 24)}
                lift={s.covered || s.done}
              />
            ))}
            {s.fields.map((f) => {
              const i = FIELDS.indexOf(f.id);
              const at = field(i);
              return (
                <Block
                  key={f.id}
                  x={at.x}
                  y={at.y}
                  w={v.pick(unit * 2, 135)}
                  h={h}
                  depth={v.pick(13, 8)}
                  tone={s.hero === f.id ? "focus" : s.covered ? "teal" : "violet"}
                  label={f.text}
                  sub={NAME[f.id]}
                  size={v.pick(32, 25)}
                  lift={s.hero === f.id || s.covered || s.done}
                  from={{ x: at.x, y: at.y - v.pick(190, 110) }}
                />
              );
            })}
          </>
        );
      }}
    </ScenePlayer>
  );
}
