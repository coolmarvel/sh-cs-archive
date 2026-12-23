"use client";

// maps, smaps, 그리고 RSS 대 PSS 읽기 (레슨 maps-smaps-and-pss).
import {
  Block,
  Card,
  Pill,
  ScenePlayer,
  Zone,
  cardHeight,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MapsSmapsState } from "./frames";

function actors(s: MapsSmapsState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "smaps-flip") {
    const cardSize = v.pick(16, 12);
    const cardW = v.pick(370, 356);
    const hLeft = cardHeight(4, cardSize, true);
    const hRight = cardHeight(4, cardSize, true);
    const g1 = v.pick(28, 14);
    const g2 = v.pick(28, 16);

    const rowsLeft = [
      { name: "maps", value: `${s.perms} /tmp/data.bin` },
      {
        name: ko ? "매핑 수" : "PTEs",
        value: `${s.procsSharing} ${ko ? "프로세스" : "proc(s)"}`,
        mono: false,
      },
      { name: "Rss", value: `${s.rssKb} kB` },
      {
        name: "Pss",
        value: `${s.pssKb} kB`,
        tone: s.step === 1 ? ("active" as const) : undefined,
      },
    ];
    const rowsRight = [
      {
        name: "Shared_Clean",
        value: `${s.sharedCleanKb} kB`,
        tone: s.step === 1 ? ("active" as const) : undefined,
      },
      {
        name: "Private_Clean",
        value: `${s.privateCleanKb} kB`,
        tone: s.step === 0 ? ("focus" as const) : undefined,
      },
      {
        name: "Private_Dirty",
        value: `${s.privateDirtyKb} kB`,
        tone: s.step === 3 ? ("violet" as const) : undefined,
      },
      {
        name: "Anonymous",
        value: `${s.anonKb} kB`,
        tone: s.step === 3 ? ("violet" as const) : undefined,
      },
    ];

    let c1: { x: number; y: number };
    let c2: { x: number; y: number };
    let pillY: number;

    if (v.narrow) {
      const total = hLeft + g1 + hRight + g2 + pillH;
      const top = (v.h - total) / 2;
      c1 = { x: v.cx, y: top + hLeft / 2 };
      c2 = { x: v.cx, y: top + hLeft + g1 + hRight / 2 };
      pillY = top + hLeft + g1 + hRight + g2 + pillH / 2;
    } else {
      const total = hLeft + g2 + pillH;
      const top = (v.h - total) / 2;
      c1 = { x: v.cx - 210, y: top + hLeft / 2 };
      c2 = { x: v.cx + 210, y: top + hRight / 2 };
      pillY = top + hLeft + g2 + pillH / 2;
    }

    return (
      <>
        <Card
          key="c-maps"
          x={c1.x}
          y={c1.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={s.step === 1 ? "active" : s.step === 0 ? "focus" : "dark"}
          title={ko ? "maps 권한과 Rss / Pss" : "maps perms & Rss / Pss"}
          rows={rowsLeft}
        />
        <Card
          key="c-smaps"
          x={c2.x}
          y={c2.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={s.step === 3 ? "violet" : s.step === 1 ? "active" : "dark"}
          title={ko ? "smaps 상세 (8 kB 파일)" : "smaps breakdown (8 kB file)"}
          rows={rowsRight}
        />
        <Pill
          key="verdict"
          x={v.cx}
          y={pillY}
          size={pillSize}
          tone={s.verdictTone}
          text={s.verdict}
        />
      </>
    );
  }

  // rss-vs-pss
  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(146, 134);
  const g1 = v.pick(36, 24);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const pw = v.pick(170, 82);
  const ph = v.pick(74, 58);
  const pGap = v.pick(200, 90);
  const topBoxY = topY + v.pick(14, 14);

  const sw = v.pick(224, 108);
  const sh = v.pick(72, 58);
  const sGap = v.pick(266, 120);
  const botBoxY = botY + v.pick(14, 14);

  return (
    <>
      <Zone
        key="z-procs"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          ko ? "4개 프로세스 (공유 12 kB + 개인 4 kB)" : "4 processes (12 kB shared + 4 kB priv)"
        }
        tone={s.step === 1 ? "danger" : s.step >= 2 ? "active" : "idle"}
        on
      />
      {[1, 2, 3, 4].map((idx, i) => (
        <Block
          key={`p-${idx}`}
          x={spread(v.cx, 4, pGap, i)}
          y={topBoxY}
          w={pw}
          h={ph}
          depth={v.pick(8, 4)}
          tone={s.step === 1 ? "danger" : s.step >= 2 ? "active" : "dark"}
          lift={s.step === 1 || s.step === 2}
          label={`P${idx}`}
          sub={s.step === 1 ? `RSS ${s.rssEach}k` : s.step >= 2 ? `PSS ${s.pssEach}k` : "12+4k"}
          size={v.pick(16, 12)}
        />
      ))}
      <Zone
        key="z-sum"
        x={v.cx}
        y={botY}
        w={zW}
        h={botH}
        label={ko ? "전체 메모리 합계 비교" : "Total memory sum comparison"}
        tone={s.step === 3 ? "done" : s.step === 1 ? "danger" : "idle"}
        on={s.step > 0}
      />
      <Block
        key="s-rss"
        x={spread(v.cx, 3, sGap, 0)}
        y={botBoxY}
        w={sw}
        h={sh}
        depth={v.pick(8, 4)}
        tone={s.step === 1 ? "danger" : "dark"}
        lift={s.step === 1}
        label={ko ? "RSS 합" : "Sum RSS"}
        sub={`${s.sumRss} kB`}
        size={v.pick(16, 12)}
      />
      <Block
        key="s-ram"
        x={spread(v.cx, 3, sGap, 1)}
        y={botBoxY}
        w={sw}
        h={sh}
        depth={v.pick(8, 4)}
        tone={s.step === 0 || s.step === 3 ? "done" : "active"}
        lift={s.step === 0 || s.step === 3}
        label={ko ? "실제 RAM" : "Real RAM"}
        sub={`${s.actualRam} kB`}
        size={v.pick(16, 12)}
      />
      <Block
        key="s-pss"
        x={spread(v.cx, 3, sGap, 2)}
        y={botBoxY}
        w={sw}
        h={sh}
        depth={v.pick(8, 4)}
        tone={s.step === 3 ? "done" : s.step === 2 ? "active" : "dark"}
        lift={s.step >= 2}
        label={ko ? "PSS 합" : "Sum PSS"}
        sub={`${s.sumPss} kB`}
        size={v.pick(16, 12)}
      />
      <Pill
        key="verdict"
        x={v.cx}
        y={pillY}
        size={pillSize}
        tone={s.verdictTone}
        text={s.verdict}
      />
    </>
  );
}

export function MapsSmapsAndPssScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "smaps 분류 전환과 RSS 대 PSS" : "smaps classification & RSS vs PSS"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
