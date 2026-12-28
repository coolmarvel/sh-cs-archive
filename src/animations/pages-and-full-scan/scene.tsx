"use client";

// 표를 다 읽는다는 것 (DB-003). 파란 구역이 지금 읽는 페이지, 파란 줄이 지금 견주는 줄, 초록이 찾던 줄,
// 회색이 아직 읽지 않은 줄, 흐린 줄이 견주고 버린 줄이다. 남색은 디스크에 있는 페이지, 보라는 찾는 것이다.
import { Block, Gauge, Pill, ScenePlayer, Wire, Zone, spread } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { MEASURED, NEEDED, PAGES, TARGET, describe, scenarios, type ScanState } from "./frames";
import { pageHeight, pageName, tablePage, type PageSize } from "./table-actors";

type Of<V extends ScanState["view"]> = Extract<ScanState, { view: V }>;

function scan(s: Of<"scan">, v: StageView, ko: boolean) {
  const size: PageSize = {
    w: v.pick(202, 180),
    head: v.pick(50, 32),
    rowH: v.pick(50, 32),
    gap: v.pick(10, 7),
    foot: v.pick(14, 9),
    text: v.pick(21, 15),
    name: v.pick(19, 14),
  };
  const tall = pageHeight(size);
  const bar = v.pick(38, 28);
  const space = v.pick(34, 18);
  const rows = v.pick(1, 2);
  const gap = v.pick(20, 14);
  const body = rows * tall + (rows - 1) * gap;
  const top = v.cy - (bar + space + body + space + bar) / 2;
  const at = s.done ? 0 : s.read;
  return (
    <>
      <Pill
        key="want"
        x={v.cx}
        y={top + bar / 2}
        size={v.pick(21, 15)}
        tone="violet"
        text={ko ? `찾는 손님 ${TARGET}` : `looking for customer ${TARGET}`}
      />
      {PAGES.flatMap((orders, i) => {
        const col = v.narrow ? i % 2 : i;
        const row = v.narrow ? Math.floor(i / 2) : 0;
        const read = i < s.read;
        return tablePage({
          n: i + 1,
          orders,
          x: spread(v.cx, v.pick(4, 2), size.w + gap, col),
          top: top + bar + space + row * (tall + gap),
          size,
          ko,
          on: at === i + 1,
          tone: (o) => (s.found.includes(o.id) ? "done" : at === i + 1 ? "active" : "idle"),
          lift: (o) => s.found.includes(o.id) && (s.done || at === i + 1),
          dim: (o) => read && at !== i + 1 && !s.found.includes(o.id),
        });
      })}
      <Pill
        key="read"
        x={v.cx - v.pick(140, 92)}
        y={top + bar + space + body + space + bar / 2}
        size={v.pick(20, 14)}
        tone={s.done ? "focus" : "active"}
        text={ko ? `읽은 페이지 ${s.read}` : `pages read: ${s.read}`}
      />
      <Pill
        key="found"
        x={v.cx + v.pick(140, 92)}
        y={top + bar + space + body + space + bar / 2}
        size={v.pick(20, 14)}
        tone={s.found.length ? "done" : "idle"}
        text={
          ko
            ? `찾은 주문 ${s.found.map((id) => `#${id}`).join(" ") || "없음"}`
            : `found: ${s.found.map((id) => `#${id}`).join(" ") || "none"}`
        }
      />
    </>
  );
}

function unit(s: Of<"unit">, v: StageView, ko: boolean) {
  const size: PageSize = {
    w: v.pick(236, 164),
    head: v.pick(42, 31),
    rowH: v.pick(36, 32),
    gap: v.pick(7, 6),
    foot: v.pick(12, 9),
    text: v.pick(19, 15),
    name: v.pick(18, 14),
  };
  const bar = v.pick(34, 28);
  const space = v.pick(16, 14);
  const disk = { w: v.pick(148, 80), h: v.pick(46, 36), gap: v.pick(28, 10) };
  const label = v.pick(42, 30);
  const diskH = label + disk.h + v.pick(14, 12);
  const memoryH = label + pageHeight(size) + v.pick(14, 11);
  const wide = v.pick(760, 376);
  const top = v.cy - (bar + diskH + memoryH + bar + space * 3) / 2;
  const diskTop = top + bar + space;
  const memoryTop = diskTop + diskH + space;
  const diskX = (n: number) => spread(v.cx, PAGES.length, disk.w + disk.gap, n - 1);
  const slotX = (i: number) => spread(v.cx, 2, size.w + v.pick(70, 18), i);
  const endY = memoryTop + memoryH + space + bar / 2;
  return (
    <>
      <Pill
        key="want"
        x={v.cx}
        y={top + bar / 2}
        size={v.pick(20, 15)}
        tone={s.want ? "violet" : "idle"}
        text={
          s.want
            ? ko
              ? `필요한 줄 #${s.want}`
              : `row needed: #${s.want}`
            : ko
              ? "더 필요한 줄 없음"
              : "nothing more needed"
        }
      />
      <Zone
        key="disk"
        x={v.cx}
        y={diskTop + diskH / 2}
        w={wide}
        h={diskH}
        size={v.pick(18, 13.5)}
        label={ko ? "디스크에 있는 표" : "the table on disk"}
      />
      <Zone
        key="memory"
        x={v.cx}
        y={memoryTop + memoryH / 2}
        w={wide}
        h={memoryH}
        size={v.pick(18, 13.5)}
        label={ko ? "메모리" : "memory"}
      />
      {PAGES.map((_, i) => (
        <Block
          key={`disk${i + 1}`}
          x={diskX(i + 1)}
          y={diskTop + label + disk.h / 2}
          w={disk.w}
          h={disk.h}
          depth={v.pick(8, 5)}
          size={v.pick(18, 13.5)}
          mono={false}
          tone="dark"
          lift={s.loading === i + 1}
          label={pageName(i + 1, ko)}
        />
      ))}
      {s.loaded.flatMap((n, i) =>
        tablePage({
          n,
          orders: PAGES[n - 1],
          x: slotX(i),
          top: memoryTop + label,
          size,
          ko,
          on: s.loading === n || (s.want !== null && PAGES[n - 1].some((o) => o.id === s.want)),
          tone: (o) => (s.got.includes(o.id) ? "done" : "idle"),
          lift: (o) => s.want === o.id && s.got.includes(o.id),
        }),
      )}
      {s.loading ? (
        <Wire
          key={`load${s.loading}`}
          from={{ x: diskX(s.loading), y: diskTop + label + disk.h + v.pick(5, 3) }}
          to={{ x: slotX(s.loaded.indexOf(s.loading)), y: memoryTop + label - v.pick(2, 1) }}
          active
          arrow
        />
      ) : null}
      <Pill
        key="read"
        x={v.cx - v.pick(140, 92)}
        y={endY}
        size={v.pick(20, 14)}
        tone={s.want === null ? "focus" : "active"}
        text={ko ? `읽은 페이지 ${s.loaded.length}` : `pages read: ${s.loaded.length}`}
      />
      <Pill
        key="got"
        x={v.cx + v.pick(140, 92)}
        y={endY}
        size={v.pick(20, 14)}
        tone={s.got.length ? "done" : "idle"}
        text={ko ? `얻은 줄 ${s.got.length}` : `rows obtained: ${s.got.length}`}
      />
    </>
  );
}

function grow(s: Of<"grow">, v: StageView, ko: boolean) {
  const most = MEASURED[MEASURED.length - 1].pages;
  const count = (n: number) => n.toLocaleString("en-US");
  const bars = [
    ...MEASURED.map((m, i) => ({
      key: `rows${m.rows}`,
      on: i < s.shown,
      value: m.pages / most,
      tone: "active" as const,
      label: ko
        ? `${["1만", "10만", "100만"][i]} 줄: ${count(m.pages)}페이지`
        : `${count(m.rows)} rows: ${count(m.pages)} pages`,
    })),
    {
      key: "needed",
      on: s.needed,
      value: NEEDED / most,
      tone: "done" as const,
      label: ko
        ? `필요한 줄이 든 곳: ${NEEDED}페이지`
        : `holding the rows we need: ${NEEDED} pages`,
    },
  ];
  const step = v.pick(104, 92);
  return bars.map((b, i) => (
    <Gauge
      key={b.key}
      x={v.cx}
      y={spread(v.cy + v.pick(17, 13), bars.length, step, i)}
      w={v.pick(780, 356)}
      h={v.pick(34, 26)}
      size={v.pick(22, 15)}
      value={b.on ? b.value : 0}
      tone={b.on ? b.tone : "idle"}
      label={b.on ? b.label : ko ? "아직 재지 않음" : "not measured yet"}
    />
  ));
}

export function PagesAndFullScanScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한 손님을 찾으려고 읽는 페이지" : "The pages read to find one customer"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "scan" ? scan(s, v, ko) : s.view === "unit" ? unit(s, v, ko) : grow(s, v, ko)
      }
    </ScenePlayer>
  );
}
