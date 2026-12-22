"use client";

// 큰 페이지(2 MiB, 1 GiB)와 THP (레슨 huge-pages-and-thp).
// 시나리오 0: 위 구역 4 KiB 4단계(PGD->PUD->PMD->PTE->4KiB), 아래 구역 2 MiB 3단계(PGD->PUD->PMD(PS=1)->2MiB).
// 시나리오 1: 512 MiB 버퍼 비교(4 KiB 131,072칸 대 2 MiB 256칸 + 실측 ns/hop).
import {
  Block,
  Card,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  cardHeight,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type HugePageState } from "./frames";

function actors(s: HugePageState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "tlb-reach") {
    const cardSize = v.pick(16, 12);
    const cardW = v.pick(360, 356);
    const cardH = cardHeight(3, cardSize, true);
    const g1 = v.pick(30, 14);
    const g2 = v.pick(28, 16);

    const rows4k = [
      { name: ko ? "페이지 수" : "pages", value: "131,072" },
      { name: "TLB", value: ko ? "초과 (걷기 반복)" : "overflow (walks)", mono: false },
      { name: ko ? "실측" : "lab", value: "196 ns/hop" },
    ];
    const rows2m = [
      { name: ko ? "페이지 수" : "pages", value: "256 (1/512)" },
      { name: "TLB", value: ko ? "L2 TLB 수용" : "fits L2 TLB", mono: false },
      { name: ko ? "실측" : "lab", value: "137 ns/hop (-30%)" },
    ];

    let c1Pos: { x: number; y: number };
    let c2Pos: { x: number; y: number };
    let pillY: number;

    if (v.narrow) {
      const total = cardH * 2 + g1 + g2 + pillH;
      const top = (v.h - total) / 2;
      c1Pos = { x: v.cx, y: top + cardH / 2 };
      c2Pos = { x: v.cx, y: top + cardH + g1 + cardH / 2 };
      pillY = top + cardH * 2 + g1 + g2 + pillH / 2;
    } else {
      const total = cardH + g2 + pillH;
      const top = (v.h - total) / 2;
      c1Pos = { x: v.cx - 210, y: top + cardH / 2 };
      c2Pos = { x: v.cx + 210, y: top + cardH / 2 };
      pillY = top + cardH + g2 + pillH / 2;
    }

    const t4k: Tone = s.reachStage >= 1 ? "danger" : "dark";
    const t2m: Tone = s.reachStage >= 3 ? "focus" : s.reachStage >= 2 ? "done" : "dark";

    return (
      <>
        <Card
          key="cmp-4k"
          x={c1Pos.x}
          y={c1Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={t4k}
          lift={s.reachStage === 1}
          title={ko ? "512 MiB: 4 KiB 기본 페이지" : "512 MiB: 4 KiB pages"}
          rows={rows4k}
        />
        <Card
          key="cmp-2m"
          x={c2Pos.x}
          y={c2Pos.y}
          w={cardW}
          size={cardSize}
          depth={v.pick(10, 6)}
          tone={t2m}
          lift={s.reachStage === 2}
          title={ko ? "512 MiB: 2 MiB THP 큰 페이지" : "512 MiB: 2 MiB THP"}
          rows={rows2m}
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

  // walk-cmp: Top zone = 4 KiB (5 blocks), Bottom zone = 2 MiB (4 blocks)
  const zW = v.pick(880, 376);
  const zH = v.pick(146, 140);
  const g1 = v.pick(22, 14);
  const g2 = v.pick(22, 14);
  const total = zH * 2 + g1 + g2 + pillH;
  const startY = (v.h - total) / 2;
  const z1Y = startY + zH / 2;
  const z2Y = startY + zH + g1 + zH / 2;
  const pillY = startY + zH * 2 + g1 + g2 + pillH / 2;

  const row4k = [
    { id: "k0", label: "PGD", sub: "9b" },
    { id: "k1", label: "PUD", sub: "9b" },
    { id: "k2", label: "PMD", sub: "9b" },
    { id: "k3", label: "PTE", sub: "9b" },
    { id: "k4", label: "4 KiB", sub: "12b off" },
  ];
  const row2m = [
    { id: "m0", label: "PGD", sub: "9b" },
    { id: "m1", label: "PUD", sub: "9b" },
    { id: "m2", label: "PMD", sub: "PS=1!" },
    { id: "m3", label: "2 MiB", sub: "21b off" },
  ];

  const nw4 = v.pick(122, 64);
  const gap4 = v.pick(168, 72);
  const nw2 = v.pick(154, 78);
  const gap2 = v.pick(210, 91);
  const nh = v.pick(64, 52);
  const y1 = z1Y + v.pick(14, 14);
  const y2 = z2Y + v.pick(14, 14);

  const tone4 = (i: number): Tone => {
    if (s.step4k === 0) return "dark";
    if (i < s.step4k) return "active";
    if (i === s.step4k) return i === 4 ? "focus" : "active";
    return "dark";
  };
  const tone2 = (i: number): Tone => {
    if (s.step2m === 0) return "dark";
    if (i === 2 && s.step2m >= 3) return "done";
    if (i === 3 && s.step2m >= 3) return "done";
    if (i <= s.step2m) return "active";
    return "dark";
  };

  return (
    <>
      <Zone
        key="z-4k"
        x={v.cx}
        y={z1Y}
        w={zW}
        h={zH}
        label={ko ? "기본 4 KiB 페이지 (표 4번 읽기)" : "Standard 4 KiB page (4 table reads)"}
        tone={s.step4k >= 4 ? "focus" : "idle"}
        on={s.step4k > 0}
      />
      {row4k.map((b, i) => (
        <Block
          key={b.id}
          x={spread(v.cx, 5, gap4, i)}
          y={y1}
          w={nw4}
          h={nh}
          depth={v.pick(7, 4)}
          tone={tone4(i)}
          lift={s.step4k === i && s.step4k > 0}
          label={b.label}
          sub={v.narrow && i < 4 ? undefined : b.sub}
          size={v.pick(16, 12)}
        />
      ))}
      {!v.narrow &&
        [0, 1, 2, 3].map((i) => (
          <Wire
            key={`w4-${i}`}
            from={{ x: spread(v.cx, 5, gap4, i) + nw4 / 2 + 4, y: y1 }}
            to={{ x: spread(v.cx, 5, gap4, i + 1) - nw4 / 2 - 4, y: y1 }}
            tone={s.step4k > i ? "active" : "idle"}
            arrow
            dim={s.step4k <= i}
          />
        ))}

      <Zone
        key="z-2m"
        x={v.cx}
        y={z2Y}
        w={zW}
        h={zH}
        label={
          ko
            ? "큰 2 MiB 페이지 (PMD PS=1, 표 3번 읽기)"
            : "Huge 2 MiB page (PMD PS=1, 3 table reads)"
        }
        tone={s.step2m >= 3 ? "done" : "idle"}
        on={s.step2m > 0}
      />
      {row2m.map((b, i) => (
        <Block
          key={b.id}
          x={spread(v.cx, 4, gap2, i)}
          y={y2}
          w={nw2}
          h={nh}
          depth={v.pick(7, 4)}
          tone={tone2(i)}
          lift={i === 2 && s.step2m >= 3}
          label={b.label}
          sub={b.sub}
          size={v.pick(16, 12)}
        />
      ))}
      {!v.narrow &&
        [0, 1, 2].map((i) => (
          <Wire
            key={`w2-${i}`}
            from={{ x: spread(v.cx, 4, gap2, i) + nw2 / 2 + 4, y: y2 }}
            to={{ x: spread(v.cx, 4, gap2, i + 1) - nw2 / 2 - 4, y: y2 }}
            tone={s.step2m >= 3 ? "done" : s.step2m > i ? "active" : "idle"}
            arrow
            dim={s.step2m <= i}
          />
        ))}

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

export function HugePagesAndThpScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "큰 페이지(2 MiB)와 TLB 범위" : "Huge pages (2 MiB) and TLB reach"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
