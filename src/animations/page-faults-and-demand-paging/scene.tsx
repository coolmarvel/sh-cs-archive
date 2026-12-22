"use client";

// 페이지 부재, 요구 페이징과 SIGSEGV (레슨 page-faults-and-demand-paging).
// 위 구역: 접근 명령 + 3단계(PTE -> 커널 처리기 -> VMA 영역). 아래: 오류 코드/통계 상자 둘 + 결과 알약.
import {
  Block,
  Cross,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type PageFaultState } from "./frames";

function actors(s: PageFaultState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const topW = v.pick(860, 376);
  const topH = v.pick(196, 224);
  const statH = v.pick(56, 46);
  const g1 = v.pick(26, 14);
  const g2 = v.pick(24, 14);
  const total = topH + g1 + statH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const statY = startY + topH + g1 + statH / 2;
  const pillY = startY + topH + g1 + statH + g2 + pillH / 2;

  const nw = v.pick(212, 146);
  const nh = v.pick(80, 54);
  const ptePos = v.narrow
    ? { x: v.cx - 93, y: topY - 26 }
    : { x: spread(v.cx, 3, 276, 0), y: topY + 14 };
  const kernPos = v.narrow
    ? { x: v.cx + 93, y: topY - 26 }
    : { x: spread(v.cx, 3, 276, 1), y: topY + 14 };
  const vmaPos = v.narrow
    ? { x: v.cx, y: topY + 62 }
    : { x: spread(v.cx, 3, 276, 2), y: topY + 14 };

  const statW = v.pick(290, 178);
  const statGap = v.pick(320, 190);

  return (
    <>
      <Zone
        key="pf-zone"
        x={v.cx}
        y={topY}
        w={topW}
        h={topH}
        label={ko ? `메모리 접근: ${s.opText}` : `Memory access: ${s.opText}`}
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "idle"}
        on={s.verdictTone !== "idle"}
      />
      <Block
        key="blk-pte"
        x={ptePos.x}
        y={ptePos.y}
        w={nw}
        h={nh}
        depth={v.pick(8, 5)}
        tone={s.pteTone}
        label={s.pteLabel}
        sub={s.pteSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="blk-kern"
        x={kernPos.x}
        y={kernPos.y}
        w={nw}
        h={nh}
        depth={v.pick(8, 5)}
        tone={s.kernelTone}
        lift={s.kernelTone === "focus" || s.kernelTone === "danger"}
        label={s.kernelLabel}
        sub={s.kernelSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="blk-vma"
        x={vmaPos.x}
        y={vmaPos.y}
        w={nw}
        h={nh}
        depth={v.pick(8, 5)}
        tone={s.vmaTone}
        label={s.showCross ? "" : s.vmaLabel}
        sub={s.showCross ? undefined : s.vmaSub}
        size={v.pick(16, 12)}
      />
      {s.showCross && <Cross key="x-vma" x={vmaPos.x} y={vmaPos.y} r={v.pick(18, 13)} />}
      <Wire
        key="w-pte-k"
        from={{ x: ptePos.x + nw / 2 + 4, y: ptePos.y }}
        to={{ x: kernPos.x - nw / 2 - 4, y: kernPos.y }}
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "active"}
        arrow
        dim={s.verdictTone === "idle"}
      />
      <Wire
        key="w-k-vma"
        from={
          v.narrow
            ? { x: kernPos.x - 18, y: kernPos.y + nh / 2 + 6 }
            : { x: kernPos.x + nw / 2 + 4, y: kernPos.y }
        }
        to={
          v.narrow
            ? { x: vmaPos.x + 24, y: vmaPos.y - nh / 2 - 6 }
            : { x: vmaPos.x - nw / 2 - 4, y: vmaPos.y }
        }
        tone={s.vmaTone === "danger" ? "danger" : s.vmaTone === "done" ? "done" : "active"}
        arrow
        dim={s.vmaTone === "dark"}
      />

      <Block
        key="stat-err"
        x={spread(v.cx, 2, statGap, 0)}
        y={statY}
        w={statW}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.errorTone}
        label={s.errorCode}
        size={v.pick(15, 12)}
      />
      <Block
        key="stat-rss"
        x={spread(v.cx, 2, statGap, 1)}
        y={statY}
        w={statW}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.rssPages > 5 && s.mode === "minor" ? "done" : "dark"}
        label={
          ko
            ? `상주 ${s.rssPages}페이지 | minflt ${s.minflt}`
            : `RSS ${s.rssPages} pages | minflt ${s.minflt}`
        }
        size={v.pick(15, 12)}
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

export function PageFaultsAndDemandPagingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "페이지 부재, 요구 페이징과 SIGSEGV" : "Page faults, demand paging, and SIGSEGV"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
