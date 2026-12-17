"use client";

// MAC 주소 읽기 (NET-005). 첫 장면: 바이트 상자 여섯, 첫 상자에서 비트 여덟 개가 아래로 펼쳐지고, 끝에 48비트 띠로 모인다.
// 둘째 장면: 주소 하나, 두 비트, PC 네 대. 비트가 바뀌면 불이 켜지는 PC 가 달라진다.
import {
  Block,
  Device,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  PART_OF,
  PCS,
  STRIP,
  describe,
  scenarios,
  type PartsState,
  type ReachState,
} from "./frames";

const PART_TONE = { prefix: "violet", pool: "teal", number: "done" } as const;
const STRIP_TONE = { company: "violet", flags: "focus", own: "teal" } as const;

function drawParts(s: PartsState, v: StageView, ko: boolean) {
  const gap = v.pick(130, 62);
  const byteX = (i: number) => spread(v.cx, 6, gap, i);
  const sum = s.look === "sum";
  // 비트나 띠를 놓을 때 위로 올라가 아래에 자리를 낸다
  const byteY = s.bits || sum ? v.pick(150, 120) : v.pick(240, 200);
  const bitX = (i: number) => spread(v.cx, 8, v.pick(82, 46), i);
  const bitY = v.pick(366, 288);
  const labels = [
    {
      id: "prefix" as const,
      x: byteX(1),
      text: ko ? "IANA 의 회사 번호" : "IANA's number",
    },
    { id: "pool" as const, x: byteX(3.5), text: ko ? "문서용 묶음" : "for documents" },
    { id: "number" as const, x: byteX(5), text: ko ? "번호" : "number" },
  ];
  const tone = (i: number): Tone => {
    if (i === 0 && s.bits && s.look !== "others") return "focus";
    const part = PART_OF[i];
    return s.seen.includes(part) ? PART_TONE[part] : "idle";
  };
  const lifted = (i: number) =>
    s.look === PART_OF[i] || (s.look === "rest" && i >= 3) || (s.look === "bits" && i === 0);
  // 비트를 볼 때는 첫 바이트만, 나머지 여섯 비트를 볼 때는 회사 번호 셋을 밝힌다
  const dimmed = (i: number) => s.bits !== null && i > (s.look === "others" ? 2 : 0);
  // 띠는 바이트 상자와 폭을 맞춘다: 한 비트가 상자 간격의 8분의 1
  const unit = gap / 8;
  const stripX = (n: number) => v.cx - 3 * gap + n * unit;
  const stripY = v.pick(292, 236);
  const strip = STRIP.map((seg, i) => {
    const start = STRIP.slice(0, i).reduce((a, b) => a + b.bits, 0);
    return { ...seg, x: stripX(start + seg.bits / 2) };
  });
  return (
    <>
      {s.bits ? (
        <Wire
          key="unfold"
          from={{ x: byteX(0), y: byteY + v.pick(50, 28) }}
          bend={[
            { x: byteX(0), y: (byteY + bitY) / 2 + v.pick(18, 16) },
            { x: v.cx, y: (byteY + bitY) / 2 + v.pick(18, 16) },
          ]}
          to={{ x: v.cx, y: bitY - v.pick(42, 26) }}
          tone="focus"
          active={s.look === "bits"}
        />
      ) : null}
      {s.bytes.map((b, i) => (
        <Block
          key={`byte-${i}`}
          x={byteX(i)}
          y={byteY}
          w={v.pick(112, 53)}
          h={v.pick(100, 56)}
          depth={v.pick(14, 8)}
          tone={tone(i)}
          label={b}
          size={v.pick(40, 23)}
          lift={lifted(i)}
          dim={dimmed(i)}
        />
      ))}
      {labels.map((l) =>
        s.seen.includes(l.id) && !s.bits && !sum ? (
          <Say
            key={`part-${l.id}`}
            x={l.x}
            y={byteY + v.pick(88, 52)}
            text={l.text}
            size={v.pick(21, ko ? 14.5 : 14)}
            tone={PART_TONE[l.id]}
          />
        ) : null,
      )}
      {s.look === "rest" ? (
        <Say
          key="part-rest"
          x={byteX(4)}
          y={byteY + v.pick(88, 52)}
          text={ko ? "회사가 매긴 번호" : "set by the company"}
          size={v.pick(21, ko ? 14.5 : 14)}
        />
      ) : null}
      {s.bits
        ? [...s.bits].map((bit, i) => {
            const other = s.look === "others" && i < 6;
            const lit = (s.look === "group" && i === 7) || (s.look === "local" && i === 6) || other;
            return (
              <Block
                key={`bit-${i}`}
                x={bitX(i)}
                y={bitY}
                w={v.pick(70, 39)}
                h={v.pick(74, 46)}
                depth={v.pick(11, 6)}
                tone={other ? "violet" : lit ? "focus" : "active"}
                label={bit}
                size={v.pick(34, 21)}
                lift={lit}
                dim={!lit && s.look !== "bits"}
                from={{ x: byteX(0), y: byteY }}
                after={s.look === "bits" ? i * 0.12 : 0}
              />
            );
          })
        : null}
      {s.look === "group" || s.look === "local" ? (
        <Pointer
          key="which"
          x={bitX(s.look === "group" ? 7 : 6)}
          y={bitY + v.pick(44, 28)}
          label={s.look === "group" ? (ko ? "한 곳" : "one") : ko ? "회사" : "company"}
          size={v.pick(22, 15)}
          mono={false}
        />
      ) : null}
      {s.look === "others" ? (
        <Say
          key="others"
          x={bitX(2.5)}
          y={bitY + v.pick(68, 46)}
          text={ko ? "회사 번호의 앞 6비트" : "first 6 bits of the number"}
          size={v.pick(21, ko ? 14.5 : 14)}
          tone="violet"
        />
      ) : null}
      {sum ? (
        <>
          {strip.map((seg, i) => (
            <Block
              key={`strip-${seg.id}`}
              x={seg.x}
              y={stripY}
              w={seg.bits * unit - v.pick(4, 2)}
              h={v.pick(58, 40)}
              depth={v.pick(8, 5)}
              tone={STRIP_TONE[seg.kind]}
              label={String(seg.bits)}
              size={v.pick(26, seg.bits === 2 ? 13 : 17)}
              from={{ x: seg.x, y: byteY }}
              after={0.3 + i * 0.15}
            />
          ))}
          <Pointer
            key="flags"
            x={strip[1].x}
            y={stripY + v.pick(34, 24)}
            label={ko ? "표시 2비트" : "2 flags"}
            size={v.pick(20, 14)}
            mono={false}
          />
          <Say
            key="company-sum"
            x={strip[2].x + v.pick(38, 14)}
            y={stripY + v.pick(58, 80)}
            text={ko ? "회사 번호 22비트" : "company: 22 bits"}
            size={v.pick(21, 14)}
            tone="violet"
          />
          <Say
            key="own-sum"
            x={strip[3].x}
            y={stripY + v.pick(58, 42)}
            text={ko ? "매긴 번호 24비트" : "set by it: 24 bits"}
            size={v.pick(21, 14)}
            tone="teal"
          />
        </>
      ) : null}
    </>
  );
}

function drawReach(s: ReachState, v: StageView, ko: boolean) {
  const macY = v.pick(94, 66);
  const bitY = v.pick(222, 168);
  const bitX = (i: number) => spread(v.cx, 2, v.pick(250, 178), i);
  const hub = { x: v.cx, y: bitY };
  const fork = { x: v.cx, y: bitY + v.pick(86, 66) };
  const pcX = (i: number) => spread(v.cx, PCS, v.pick(200, 92), i);
  const pcY = v.pick(420, 358);
  // 브로드캐스트는 모든 비트가 1 이라 "누가 정했나"를 묻지 않는다
  const everyone = s.lit.length === PCS;
  const who = ko ? (s.local ? "관리자" : "회사") : s.local ? "admin" : "company";
  const many = ko
    ? everyone
      ? "모두"
      : s.group
        ? "여럿"
        : "한 곳"
    : everyone
      ? "all"
      : s.group
        ? "many"
        : "one";
  const local = ko ? "로컬 비트" : "Local bit";
  const bits = [
    { id: "local", bit: s.local, name: everyone ? local : `${local}: ${who}` },
    { id: "group", bit: s.group, name: `${ko ? "그룹 비트" : "Group bit"}: ${many}` },
  ];
  return (
    <>
      <Wire key="trunk" from={hub} to={fork} tone="done" active />
      {/* 불이 켜진 갈래를 나중에 그려야 꺼진 갈래가 덮지 않는다 */}
      {[false, true].map((lit) =>
        Array.from({ length: PCS }, (_, i) =>
          s.lit.includes(i) === lit ? (
            <Wire
              key={`wire-${i}`}
              from={fork}
              bend={[{ x: pcX(i), y: fork.y }]}
              to={{ x: pcX(i), y: pcY }}
              tone="done"
              active={lit}
              dim={!lit}
            />
          ) : null,
        ),
      )}
      <Block
        key="mac"
        x={v.cx}
        y={macY}
        w={v.pick(520, 330)}
        h={v.pick(84, 58)}
        tone="active"
        label={s.mac}
        size={v.pick(42, 27)}
      />
      <Block
        key="plate"
        x={v.cx}
        y={bitY}
        w={v.pick(520, 364)}
        h={v.pick(84, 64)}
        depth={v.pick(12, 8)}
        tone="dark"
      />
      {bits.map((b, i) => (
        <Block
          key={b.id}
          x={bitX(i)}
          y={bitY - 2}
          w={v.pick(224, 164)}
          h={v.pick(64, 48)}
          depth={v.pick(8, 6)}
          tone={b.bit ? "focus" : "idle"}
          label={String(b.bit)}
          sub={b.name}
          size={v.pick(28, 19)}
          lift={b.bit === 1}
        />
      ))}
      {Array.from({ length: PCS }, (_, i) => {
        const lit = s.lit.includes(i);
        return (
          <Device
            key={`pc-${i}`}
            kind="pc"
            x={pcX(i)}
            y={pcY}
            size={v.pick(116, 70)}
            tone={lit ? "done" : "idle"}
            lift={lit}
            dim={!lit}
            after={1}
          />
        );
      })}
    </>
  );
}

export function MacAddressScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "MAC 주소 읽기: 48비트의 뜻" : "Reading a MAC address: what the 48 bits mean"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => (s.view === "parts" ? drawParts(s, v, ko) : drawReach(s, v, ko))}
    </ScenePlayer>
  );
}
