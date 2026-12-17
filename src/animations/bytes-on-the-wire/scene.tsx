"use client";

// 글자에서 바이트, 비트로: 같은 칸이 글자에서 바이트로 바뀌고, 한 칸이 비트 여덟 개로 펼쳐져 신호가 된다.
import {
  Block,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { arrived, describe, scenarios, type BytesState } from "./frames";

const TONE: Record<BytesState["look"], Tone> = {
  text: "idle",
  bytes: "active",
  back: "done",
  broken: "danger",
};

const END = {
  left: { ko: "보내는 쪽", en: "Sender" },
  right: { ko: "받는 쪽", en: "Receiver" },
} as const;

/** 칸 줄 위 이름표: 지금 칸에 든 것이 무엇인가 */
function title(s: BytesState, locale: Locale): string {
  const ko = locale === "ko";
  if (s.reader && s.look !== "bytes") return ko ? `${s.reader} 로 읽기` : `Read as ${s.reader}`;
  const n = s.cells.length;
  if (s.look === "text") return ko ? `글자 ${n}개` : n === 1 ? "1 character" : `${n} characters`;
  return ko ? `바이트 ${n}개` : `${n} bytes`;
}

function draw(s: BytesState, v: StageView, locale: Locale) {
  const hello = s.place === "center";
  const n = s.cells.length;
  const w = hello ? v.pick(112, 64) : n === 1 ? v.pick(150, 100) : v.pick(124, 78);
  const pitch = hello ? v.pick(130, 73) : v.pick(144, 91);
  const h = hello ? v.pick(104, 74) : v.pick(124, 86);
  const x = { center: v.cx, left: v.pick(318, 146), right: v.pick(642, 246) }[s.place];
  // 비트 줄과 선이 나올 때만 위로 비켜 주고, 아니면 가운데 선다
  const y = hello ? (s.open ? v.pick(204, 176) : v.pick(290, 252)) : v.pick(198, 168);
  // 둘째 시나리오: 선의 양 끝에 두 컴퓨터가 있고 칸은 그 위로 건너간다
  const pcY = v.pick(374, 318);
  const pc = { left: v.pick(120, 56), right: v.pick(840, 344) };
  const got = arrived(s);
  const tone = got ? "teal" : TONE[s.look];
  // 줄이 통째로 움직일 때는 함께 가고, 선을 건널 때는 앞선 칸부터 떠나 서로 지나치지 않는다
  const wait = (i: number) => {
    if (hello) return s.open || s.look === "back" ? 0 : i * 0.15;
    return (got ? n - 1 - i : i) * 0.25;
  };
  const cellX = (i: number) => x + (i - (n - 1) / 2) * pitch;
  const bitsY = v.pick(396, 326);
  return (
    <>
      {hello ? (
        s.open ? (
          <Wire
            key="line"
            from={{ x: v.pick(170, 20), y: v.pick(452, 372) }}
            to={{ x: v.pick(790, 380), y: v.pick(452, 372) }}
            active={s.signal}
          />
        ) : null
      ) : (
        <Wire
          key="line"
          from={{ x: pc.left + v.pick(66, 46), y: pcY }}
          to={{ x: pc.right - v.pick(66, 46), y: pcY }}
          active={got}
        />
      )}
      <Pill
        key="title"
        x={x}
        y={y - h / 2 - v.pick(46, 34)}
        text={title(s, locale)}
        size={v.pick(21, 15)}
        tone={tone}
      />
      {hello
        ? null
        : (["left", "right"] as const).map((side) => (
            <Device
              key={side}
              kind="pc"
              x={pc[side]}
              y={pcY}
              size={v.pick(118, 80)}
              labelSize={v.pick(20, 15)}
              label={END[side][locale]}
              tone={s.place === side ? (side === "left" ? "active" : tone) : "idle"}
              lift={s.place === side}
            />
          ))}
      {s.cells.map((c, i) => {
        const opened = s.open?.index === i;
        return (
          <Block
            key={c.id}
            x={cellX(i)}
            y={y}
            w={w}
            h={h}
            label={c.label}
            sub={c.sub}
            size={hello ? v.pick(40, 26) : v.pick(46, 32)}
            tone={opened && !got ? "focus" : tone}
            lift={opened || s.look === "back" || s.look === "broken"}
            dim={s.open !== null && !opened && !got}
            from={hello ? undefined : { x, y }}
            after={wait(i)}
          />
        );
      })}
      {s.open && got ? (
        <Zone
          key="eight"
          x={v.cx + v.pick(5, 3)}
          y={bitsY - v.pick(3, 2)}
          w={v.pick(604, 372)}
          h={v.pick(88, 62)}
          tone="teal"
          on
          after={1}
        />
      ) : null}
      {s.open
        ? [...s.open.bits].map((bit, i) => (
            <Block
              key={`bit${i}`}
              x={v.cx + (i - 3.5) * v.pick(72, 44)}
              y={bitsY - (s.signal && bit === "1" ? v.pick(34, 20) : 0)}
              w={v.pick(58, 37)}
              h={v.pick(54, 37)}
              label={bit}
              size={v.pick(28, 18)}
              tone={bit === "0" ? "idle" : got ? "teal" : "active"}
              from={{ x: cellX(s.open!.index), y }}
              after={i * 0.15}
            />
          ))
        : null}
    </>
  );
}

export function BytesOnTheWireScene() {
  const locale = useLocale();
  return (
    <ScenePlayer
      title={
        locale === "ko"
          ? "글자가 바이트와 비트가 되었다가 돌아온다"
          : "Text becomes bytes and bits, then comes back"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, locale)}
    </ScenePlayer>
  );
}
