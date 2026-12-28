"use client";

// 가운데가 표의 한 페이지, 왼쪽이 고치는 T1, 오른쪽이 읽는 T2, 아래가 트랜잭션마다의 상태다.
// 주황이 이번에 적은 것과 하는 중, 초록이 읽은 버전과 확정, 빨강이 되돌림이다 (DB-005).
import { Block, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type PageState } from "./frames";
import { FATE_TONE, asRow, drawPage, drawTiles, fateText, pageLayout } from "./version-actors";

function draw(s: PageState, v: StageView, ko: boolean) {
  const shape = { slots: 3, y: v.pick(222, 182) };
  const L = pageLayout(v, shape);
  const box = { w: v.pick(136, 60), h: v.pick(66, 54) };
  const { doing } = s.writer;
  const writerTone: Tone =
    doing === "rests"
      ? "idle"
      : doing === "commits"
        ? "done"
        : doing === "undoes"
          ? "danger"
          : "focus";
  const act = {
    rests: ko ? "쉼" : "idle",
    updates: ko ? "고침" : "updates",
    deletes: ko ? "지움" : "deletes",
    commits: ko ? "확정" : "commits",
    undoes: ko ? "되돌림" : v.pick("rolls back", "undoes"),
  }[doing];
  const reads = s.reader
    ? s.reader.value === null
      ? ko
        ? "A 없음"
        : "no A"
      : ko
        ? `${s.reader.value} 읽음`
        : `reads ${s.reader.value}`
    : ko
      ? "쉼"
      : "idle";
  const writerY = L.y(s.writer.slot);
  const readerY = L.y(s.reader?.slot ?? 1);
  return [
    drawPage(
      v,
      shape,
      s.versions.map(asRow),
      (slot) => {
        const wrote = s.wrote?.slot === slot ? s.wrote.cell : null;
        const read = s.reader?.slot === slot;
        return {
          tone: read ? "done" : wrote === "all" ? "focus" : "idle",
          lift: read || wrote === "all",
          dim: s.unseen === slot,
          born: wrote === "all" ? { tone: "focus", lift: true } : undefined,
          third: wrote === "died" ? { tone: "focus", lift: true } : undefined,
        };
      },
      ko,
    ),
    s.wrote && !v.narrow ? (
      <Wire
        key="write"
        from={{ x: L.x.writer + box.w / 2 + 14, y: writerY }}
        to={{ x: L.x.value - L.w.value / 2 - 8, y: writerY }}
        tone="focus"
        active
        arrow
      />
    ) : null,
    s.reader && s.reader.slot !== null && !v.narrow ? (
      <Wire
        key="read"
        from={{ x: L.x.died + L.w.died / 2 + 14, y: readerY }}
        to={{ x: L.x.reader - box.w / 2 - 6, y: readerY }}
        tone="done"
        active
        arrow
      />
    ) : null,
    <Block
      key="writer"
      x={L.x.writer}
      y={writerY}
      w={box.w}
      h={box.h}
      depth={v.pick(10, 5)}
      mono={false}
      size={v.pick(24, 17)}
      tone={writerTone}
      label="T1"
      sub={act}
      lift={s.wrote !== null || s.ended !== null}
    />,
    <Block
      key="reader"
      x={L.x.reader}
      y={readerY}
      w={box.w}
      h={box.h}
      depth={v.pick(10, 5)}
      mono={false}
      size={v.pick(24, 17)}
      tone={s.reader ? "done" : "idle"}
      label="T2"
      sub={reads}
      lift={s.reader !== null}
    />,
    drawTiles(
      v,
      "fates",
      { x: v.cx, y: v.pick(450, 374), w: v.pick(484, 344), h: v.pick(112, 88) },
      ko ? "트랜잭션마다의 상태" : "status of each transaction",
      s.fates.map((f) => ({
        key: String(f.id),
        label: String(f.id),
        sub: fateText(f.fate, ko),
        tone: FATE_TONE[f.fate],
        lift: s.ended === f.id,
      })),
      { w: v.pick(122, 88), h: v.pick(54, 44), gap: v.pick(18, 12) },
      s.ended === null ? undefined : FATE_TONE[s.fates.find((f) => f.id === s.ended)!.fate],
    ),
  ];
}

export function RowVersionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "고칠 때마다 늘어나는 버전" : "Every change adds a version"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
