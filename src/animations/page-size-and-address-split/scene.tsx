"use client";

// 페이지 크기와 주소 나누기 (레슨 page-size-and-address-split).
// 위: 가상 주소(VPN 36비트 + 위치 12비트). 가운데: 왼쪽 페이지 표 번역, 오른쪽 위치 직통 화살표.
// 아래: 물리 주소(PFN + 위치 12비트) + 결과 알약.
import { Block, Pill, Say, ScenePlayer, Wire, Zone, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type AddressSplitState } from "./frames";

function actors(s: AddressSplitState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const vaZoneW = v.pick(660, 368);
  const vaZoneH = v.pick(116, 98);
  const midH = v.pick(92, 76);
  const paZoneH = v.pick(124, 108);
  const g1 = v.pick(22, 14);
  const g2 = v.pick(22, 14);
  const g3 = v.pick(22, 14);
  const total = vaZoneH + g1 + midH + g2 + paZoneH + g3 + pillH;
  const top = (v.h - total) / 2;

  const vaY = top + vaZoneH / 2;
  const midY = top + vaZoneH + g1 + midH / 2;
  const paY = top + vaZoneH + g1 + midH + g2 + paZoneH / 2;
  const pillY = top + vaZoneH + g1 + midH + g2 + paZoneH + g3 + pillH / 2;

  const leftW = v.pick(350, 198);
  const rightW = v.pick(220, 134);
  const boxH = v.pick(58, 46);
  const leftX = v.cx - v.pick(122, 74);
  const rightX = v.cx + v.pick(188, 104);
  const vaBoxY = vaY + v.pick(12, 10);
  const paBoxY = paY - v.pick(12, 11);
  const paLabelY = paY + paZoneH / 2 - v.pick(19, 16);
  const offWireX = v.narrow ? rightX + 34 : rightX;
  const passLabelX = v.narrow ? rightX - 18 : rightX + 74;

  return (
    <>
      <Zone
        key="va-zone"
        x={v.cx}
        y={vaY}
        w={vaZoneW}
        h={vaZoneH}
        label={ko ? `가상 주소: ${s.vaText} (48비트)` : `Virtual address: ${s.vaText} (48-bit)`}
        tone="active"
        on
      />
      <Block
        key="va-vpn"
        x={leftX}
        y={vaBoxY}
        w={leftW}
        h={boxH}
        depth={v.pick(8, 5)}
        tone={s.vpnTone}
        label={s.vpn}
        sub={ko ? "가상 페이지 번호 (36비트)" : "VPN (36 bits)"}
        size={v.pick(17, 13)}
      />
      <Block
        key="va-off"
        x={rightX}
        y={vaBoxY}
        w={rightW}
        h={boxH}
        depth={v.pick(8, 5)}
        tone={s.offTone}
        label={s.offset}
        sub={ko ? "위치 (아래 12비트)" : "Offset (12b)"}
        size={v.pick(17, 13)}
      />

      <Block
        key="pt-box"
        x={leftX}
        y={midY}
        w={v.pick(310, 186)}
        h={v.pick(62, 50)}
        depth={v.pick(8, 5)}
        tone={s.showTable ? s.tableTone : "ghost"}
        lift={s.showTable && !s.showPa}
        label={ko ? "페이지 표 번역" : "Page table lookup"}
        sub={s.tableNote}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-vpn-pt"
        from={{ x: leftX, y: vaBoxY + boxH / 2 + 6 }}
        to={{ x: leftX, y: midY - v.pick(31, 25) - 6 }}
        tone={s.showTable ? "focus" : "idle"}
        arrow
      />
      <Wire
        key="w-pt-pfn"
        from={{ x: leftX, y: midY + v.pick(31, 25) + 6 }}
        to={{ x: leftX, y: paBoxY - boxH / 2 - 6 }}
        tone={s.showPa ? "done" : "idle"}
        arrow
        dim={!s.showPa}
      />

      <Wire
        key="w-off-pass"
        from={{ x: offWireX, y: vaBoxY + boxH / 2 + 6 }}
        to={{ x: offWireX, y: paBoxY - boxH / 2 - 6 }}
        tone={s.showPa ? "teal" : "idle"}
        arrow
      />
      <Say
        key="lbl-pass"
        x={passLabelX}
        y={midY}
        text={ko ? "그대로 통과" : "unchanged"}
        tone="teal"
        size={v.pick(15, 12)}
        anchor={v.narrow ? "middle" : "start"}
      />

      <Zone
        key="pa-zone"
        x={v.cx}
        y={paY}
        w={vaZoneW}
        h={paZoneH}
        tone={s.showPa ? "done" : "idle"}
        on={s.showPa}
      />
      <Say
        key="pa-label"
        x={v.cx}
        y={paLabelY}
        size={v.pick(16, 13)}
        text={
          s.showPa
            ? ko
              ? `물리 주소: ${s.paText}`
              : `Physical address: ${s.paText}`
            : ko
              ? "물리 주소 (번역 대기)"
              : "Physical address (pending)"
        }
      />
      <Block
        key="pa-pfn"
        x={leftX}
        y={paBoxY}
        w={leftW}
        h={boxH}
        depth={v.pick(8, 5)}
        tone={s.showPa ? s.pfnTone : "ghost"}
        label={s.showPa ? s.pfn : "?"}
        sub={ko ? "물리 프레임 번호 (PFN)" : "Physical frame (PFN)"}
        size={v.pick(17, 13)}
      />
      <Block
        key="pa-off"
        x={rightX}
        y={paBoxY}
        w={rightW}
        h={boxH}
        depth={v.pick(8, 5)}
        tone={s.showPa ? s.offTone : "ghost"}
        label={s.showPa ? s.offset : "?"}
        sub={ko ? "같은 위치 (12비트)" : "Same (12b)"}
        size={v.pick(17, 13)}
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

export function PageSizeAndAddressSplitScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "페이지 크기와 주소 나누기" : "Page size and address splitting"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
