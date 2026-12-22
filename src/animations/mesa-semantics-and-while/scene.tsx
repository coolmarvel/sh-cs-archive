"use client";

// 조건 변수는 왜 if 가 아니라 while 인가 (레슨 mesa-semantics-and-while).
// 위에 상태 알약 둘(m 주인, 조건문 if/while), 가운데 구역 셋(밖/m 대기, 방: 잠금 m, 조건 대기열 cv), 아래 판정 알약.
import {
  Block,
  Cross,
  Pill,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, WHOS, type MesaState, type Who } from "./frames";

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function toneOf(s: MesaState, w: Who): Tone {
  if (w === "C1" && s.underflow) return "danger";
  const sp = s.spot[w];
  if (sp === "room") return "active";
  if (sp === "cv") return "danger";
  if (sp === "lockWait") return "focus";
  return s.done[w] ? "done" : "idle";
}

function actors(s: MesaState, v: StageView, ko: boolean) {
  const isIf = s.mode === "use-if";
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const size = v.pick(19, 14);
  const bw = v.pick(68, 56);
  const bh = v.pick(58, 44);
  const gap = v.pick(22, 10);
  const widths = v.pick([260, 286, 232], [376, 376, 376]);
  const zh = v.pick(214, 96);
  const zgap = v.pick(24, 9);
  const zonesH = v.narrow ? zh * 3 + zgap * 2 : zh;
  const total = chipH + gap + zonesH + gap + chipH;
  const top = (v.h - total) / 2;
  const topChipY = top + chipH / 2;
  const zonesTop = top + chipH + gap;
  const botChipY = zonesTop + zonesH + gap + chipH / 2;
  const span = widths.reduce((a, b) => a + b, 0) + zgap * 2;
  const zone = (k: number) =>
    v.narrow
      ? { x: v.cx, y: zonesTop + zh / 2 + k * (zh + zgap) }
      : {
          x:
            v.cx -
            span / 2 +
            widths.slice(0, k).reduce((a, b) => a + b, 0) +
            k * zgap +
            widths[k] / 2,
          y: zonesTop + zh / 2,
        };
  const [zOut, zRoom, zCv] = [zone(0), zone(1), zone(2)];
  const rowY = (z: { y: number }) => z.y + v.pick(14, 15);

  const place = new Map<Who, { x: number; y: number }>();
  const outList = WHOS.filter((w) => s.spot[w] === "out" || s.spot[w] === "lockWait");
  outList.forEach((w, i) => {
    place.set(w, {
      x: spread(zOut.x, outList.length, bw + v.pick(14, 18), i),
      y: rowY(zOut),
    });
  });
  WHOS.forEach((w) => {
    if (s.spot[w] === "room") {
      place.set(w, { x: zRoom.x - v.pick(56, 62), y: rowY(zRoom) });
    } else if (s.spot[w] === "cv") {
      place.set(w, { x: zCv.x, y: rowY(zCv) });
    }
  });

  const topChips: { key: string; text: string; tone: Tone; mono?: boolean }[] = [
    {
      key: "cond",
      text: isIf ? "if (count == 0)" : "while (count == 0)",
      tone: isIf ? "danger" : "done",
      mono: true,
    },
    {
      key: "owner",
      text: s.owner
        ? ko
          ? `m 주인: ${s.owner}`
          : `m owner: ${s.owner}`
        : ko
          ? "m 비어 있음"
          : "m is free",
      tone: s.owner ? "violet" : "idle",
    },
  ];
  const chipGap = v.pick(18, 10);
  const chipW = topChips.map((c) => pillWidth(c.text, chipSize));
  let cx = v.cx - (chipW.reduce((a, b) => a + b, 0) + chipGap * (topChips.length - 1)) / 2;
  const chipX = chipW.map((w) => {
    const x = cx + w / 2;
    cx += w + chipGap;
    return x;
  });

  const bot: { text: string; tone: Tone } = s.underflow
    ? {
        text: ko ? "언더플로: 빈 버퍼에서 꺼냄" : "Underflow: took from empty buffer",
        tone: "danger",
      }
    : s.rechecked
      ? {
          text: ko
            ? "while 재확인 -> 빈 버퍼 보고 도로 잠듦"
            : "while re-checked -> empty, sleeps again",
          tone: "done",
        }
      : s.spot.C1 === "lockWait" && s.owner === "C2"
        ? {
            text: ko ? "C2 가 먼저 m 을 얻어 A 를 가져감" : "C2 gets m ahead of C1 and takes A",
            tone: "focus",
          }
        : {
            text: s.item
              ? ko
                ? "버퍼: [A] (count = 1)"
                : "Buffer: [A] (count = 1)"
              : ko
                ? "버퍼: 비어 있음 (count = 0)"
                : "Buffer: empty (count = 0)",
            tone: s.item ? "teal" : "idle",
          };

  return (
    <>
      {topChips.map((c, k) => (
        <Pill
          key={`top-${c.key}`}
          x={chipX[k]}
          y={topChipY}
          text={c.text}
          tone={c.tone}
          size={chipSize}
          mono={c.mono}
        />
      ))}
      <Zone
        key="z-out"
        x={zOut.x}
        y={zOut.y}
        w={widths[0]}
        h={zh}
        label={ko ? "밖 / m 대기" : "Outside / wait m"}
        tone={WHOS.some((w) => s.spot[w] === "lockWait") ? "focus" : "idle"}
        on={WHOS.some((w) => s.spot[w] === "lockWait")}
      />
      <Zone
        key="z-room"
        x={zRoom.x}
        y={zRoom.y}
        w={widths[1]}
        h={zh}
        label={ko ? "방: 잠금 m" : "Room: mutex m"}
        tone={s.underflow ? "danger" : s.owner ? "active" : "idle"}
        on={s.owner !== null}
      />
      <Zone
        key="z-cv"
        x={zCv.x}
        y={zCv.y}
        w={widths[2]}
        h={zh}
        label={ko ? "조건 대기열 cv" : "Condition queue cv"}
        tone={s.spot.C1 === "cv" ? "danger" : "idle"}
        on={s.spot.C1 === "cv"}
      />
      <Block
        key="buf"
        x={zRoom.x + v.pick(56, 62)}
        y={rowY(zRoom)}
        w={v.pick(84, 70)}
        h={bh}
        depth={v.pick(10, 7)}
        tone={
          s.underflow ? "danger" : s.itemTouch === "write" ? "focus" : s.item ? "teal" : "ghost"
        }
        lift={s.itemTouch !== null}
        label={s.underflow ? undefined : (s.item ?? "-")}
        sub={s.underflow ? undefined : "buf"}
        size={size}
      />
      {s.underflow ? (
        <Cross key="err-x" x={zRoom.x + v.pick(56, 62)} y={rowY(zRoom)} r={v.pick(22, 16)} />
      ) : null}
      {WHOS.map((w) => {
        const at = place.get(w)!;
        const sub =
          s.spot[w] === "lockWait"
            ? ko
              ? "m 대기"
              : "wait m"
            : s.spot[w] === "cv"
              ? ko
                ? "잠듦"
                : "asleep"
              : undefined;
        return (
          <Block
            key={`th-${w}`}
            x={at.x}
            y={at.y}
            w={bw}
            h={bh}
            depth={v.pick(10, 7)}
            tone={toneOf(s, w)}
            lift={s.active.includes(w)}
            label={w}
            sub={sub}
            size={size}
          />
        );
      })}
      <Pill key="bot" x={v.cx} y={botChipY} text={bot.text} tone={bot.tone} size={chipSize} />
    </>
  );
}

export function MesaSemanticsAndWhileScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "Mesa 의미론: if 와 while 의 차이" : "Mesa semantics: if versus while"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MesaState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
