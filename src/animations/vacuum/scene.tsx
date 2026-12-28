"use client";

// 위가 하는 일, 가운데가 표의 파일을 이루는 페이지들이다. 초록이 지금의 버전, 주황이 방금 쓴 버전, 흐린 회색이 죽은 버전이다.
// 작은 점선이 빈자리, 큰 점선이 파일에 없는 페이지, 파랑이 이번에 하는 일과 그 일이 훑은 페이지다 (DB-005).
import { Block, Say, ScenePlayer, Zone, spread } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type VacuumState } from "./frames";
import { SLOTS, count } from "./page-file";

const PAGES = 3;

function draw(s: VacuumState, v: StageView, ko: boolean) {
  const page = { w: v.pick(252, 122), h: v.pick(326, 262), gap: v.pick(36, 6) };
  const mid = v.pick(294, 236);
  const pitch = v.pick(68, 54);
  const slot = { w: v.pick(200, 98), h: v.pick(52, 42) };
  const x = (i: number) => spread(v.cx, PAGES, page.w + page.gap, i);
  const y = (i: number) => mid + v.pick(14, 10) + (i - (SLOTS - 1) / 2) * pitch;
  const small = v.pick(18, 13);
  const act = {
    none: ko ? "아직 아무 일도 없음" : "nothing yet",
    update: ko ? "넷을 모두 고침" : "update all four",
    read: ko ? "처음부터 읽기" : "read it all",
    vacuum: ko ? "청소 VACUUM" : "VACUUM",
    front: ko ? "앞의 넷 지우기" : "delete the first 4",
    back: ko ? "뒤의 넷 지우기" : "delete the last 4",
    full: "VACUUM FULL",
  }[s.act];
  const swept = s.act === "read" || s.act === "vacuum" || s.act === "full";
  const n = s.pages.length;
  return [
    <Block
      key="act"
      x={v.cx}
      y={v.pick(82, 60)}
      w={v.pick(330, 196)}
      h={v.pick(52, 42)}
      depth={v.pick(9, 6)}
      mono={false}
      size={v.pick(21, 15)}
      tone={s.act === "none" ? "idle" : "active"}
      label={act}
      lift={s.act !== "none"}
    />,
    Array.from({ length: PAGES }, (_, i) =>
      i < n ? (
        <Zone
          key={`page-${i}`}
          x={x(i)}
          y={mid}
          w={page.w}
          h={page.h}
          size={small}
          label={ko ? `페이지 ${i + 1}` : `page ${i + 1}`}
          on={swept}
          tone="active"
        />
      ) : (
        <Block
          key={`gone-${i}`}
          x={x(i)}
          y={mid}
          w={page.w}
          h={page.h}
          tone="ghost"
          mono={false}
          size={small}
          label={i < n + s.cut ? (ko ? "잘라 냄" : "cut off") : undefined}
        />
      ),
    ),
    s.pages.map((p, i) =>
      p.map((c, k) =>
        c === null ? (
          <Block key={`empty-${i}-${k}`} x={x(i)} y={y(k)} w={slot.w} h={slot.h} tone="ghost" />
        ) : (
          <Block
            key={`${c.row}-${c.value}`}
            x={x(i)}
            y={y(k)}
            w={slot.w}
            h={slot.h}
            depth={v.pick(8, 5)}
            mono={false}
            size={v.pick(22, 16)}
            tone={c.dead ? "idle" : s.fresh.includes(`${c.row} ${c.value}`) ? "focus" : "done"}
            label={`${c.row} ${c.value}`}
            sub={c.dead && !v.narrow ? (ko ? "죽은 버전" : "dead version") : undefined}
            dim={c.dead}
            lift={s.fresh.includes(`${c.row} ${c.value}`)}
          />
        ),
      ),
    ),
    <Say
      key="count"
      x={v.cx}
      y={v.pick(488, 402)}
      size={small}
      text={
        ko
          ? `파일 ${n}페이지, 지금의 줄 ${count(s.pages, false)}, 죽은 버전 ${count(s.pages, true)}`
          : `${n} ${n > 1 ? "pages" : "page"}, ${count(s.pages, false)} current rows, ${count(s.pages, true)} dead versions`
      }
    />,
  ];
}

export function VacuumScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "죽은 버전을 치우는 청소" : "Cleaning away dead versions"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
