"use client";

// 위가 주 서버에 남은 로그 파일, 아래가 대기 서버다. 파일 위의 표지가 되살릴 때 시작할 곳, 아래의 표지가 슬롯이다.
// 파랑은 지금 쓰는 파일, 주황은 대기 서버가 아직 다 받지 못한 파일, 초록은 받은 파일, 점선은 지운 자리 (DB-008).
import {
  Block,
  Cross,
  Pill,
  Pointer,
  ScenePlayer,
  Shelf,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { FILE_MB, SLOTS, describe, scenarios, type SlotState } from "./frames";

function draw(s: SlotState, v: StageView, ko: boolean) {
  const step = v.pick(104, 44);
  const mid = v.cx - v.pick(0, 6);
  const left = mid - (step * SLOTS) / 2;
  const at = (n: number) => left + step * (n - 0.5);
  const zone = {
    primary: { y: v.pick(181, 148), h: v.pick(282, 262) },
    standby: { y: v.pick(424, 370), h: v.pick(152, 146) },
  };
  const y = v.pick(178, 146);
  const box = { w: step - v.pick(12, 6), h: v.pick(72, 54) };
  const file = (n: number): Tone => (n === s.last ? "active" : n < s.next ? "done" : "focus");
  const count = s.last - s.first + 1;
  const used = ko
    ? `파일 ${count}개, ${count * FILE_MB}MB`
    : `${count} ${count === 1 ? "file" : "files"}, ${count * FILE_MB} MB`;
  const over = s.limit !== null && count > s.limit;
  const limit = s.limit === null ? "" : ko ? ` (한도 ${s.limit}개)` : ` (limit ${s.limit})`;
  const standby: Record<SlotState["standby"], { text: string; tone: Tone }> = {
    on: { text: ko ? "받는 중" : "receiving", tone: "done" },
    off: { text: ko ? "꺼짐" : "off", tone: "idle" },
    asks: { text: ko ? "이어 받기" : "asking", tone: "active" },
    refused: { text: ko ? "이어 받지 못함" : "cannot resume", tone: "danger" },
  };
  const next = { x: v.pick(390, 118), y: v.pick(434, 380) };
  const asks = s.standby === "asks" || s.standby === "refused";
  const slot = typeof s.slot === "number" ? s.slot : null;
  return [
    <Zone
      key="primary"
      x={v.cx}
      y={zone.primary.y}
      w={v.pick(880, 376)}
      h={zone.primary.h}
      size={v.pick(18, 13)}
      label={ko ? "주 서버의 로그 파일" : "log files on the primary"}
    />,
    <Zone
      key="standby"
      x={v.cx}
      y={zone.standby.y}
      w={v.pick(880, 376)}
      h={zone.standby.h}
      size={v.pick(18, 13)}
      label={ko ? "대기 서버" : "standby"}
    />,
    <Shelf key="shelf" x={mid} y={y + box.h / 2 + 5} w={step * SLOTS + v.pick(8, 4)} />,
    ...Array.from({ length: SLOTS }, (_, i) => i + 1).map((n) =>
      n > s.last ? null : n < s.first ? (
        <Block
          key={`gone-${n}`}
          x={at(n)}
          y={y}
          {...box}
          tone="ghost"
          mono={false}
          size={v.pick(18, 12)}
          label={
            s.standby === "refused" && n === s.next
              ? ""
              : ko
                ? "지움"
                : v.narrow
                  ? "gone"
                  : "removed"
          }
        />
      ) : (
        <Block
          key={`file-${n}`}
          x={at(n)}
          y={y}
          {...box}
          depth={v.pick(10, 5)}
          size={v.pick(28, 18)}
          tone={file(n)}
          label={String(n)}
        />
      ),
    ),
    <Pointer
      key="redo"
      x={at(s.redo)}
      y={y - box.h / 2 - v.pick(12, 8)}
      side="above"
      size={v.pick(17, 12)}
      mono={!ko}
      tone="teal"
      label={ko ? (v.narrow ? "되살리기" : "되살리기 시작") : v.narrow ? "redo" : "redo starts"}
    />,
    slot === null ? null : (
      <Pointer
        key="slot"
        x={at(slot)}
        y={y + box.h / 2 + v.pick(20, 16)}
        side="below"
        size={v.pick(17, 12)}
        mono={!ko}
        tone="violet"
        label={ko ? "슬롯" : "slot"}
      />
    ),
    s.slot === "lost" ? (
      <Pill
        key="lost"
        x={v.pick(716, 286)}
        y={v.pick(252, 212)}
        size={v.pick(18, 12)}
        tone="danger"
        text={ko ? "못 쓰는 슬롯" : "slot invalidated"}
      />
    ) : null,
    <Pill
      key="used"
      x={v.pick(716, 286)}
      y={v.pick(292, 246)}
      size={v.pick(18, 12)}
      tone={over ? "danger" : "idle"}
      text={`${used}${limit}`}
    />,
    <Block
      key="next"
      x={next.x}
      y={next.y}
      w={v.pick(240, 140)}
      h={v.pick(76, 62)}
      depth={v.pick(11, 7)}
      size={v.pick(24, 15)}
      mono={false}
      tone={s.standby === "refused" ? "danger" : s.standby === "off" ? "idle" : "active"}
      label={ko ? `${s.next}번 파일` : `file ${s.next}`}
      sub={ko ? "다음에 받을 곳" : "next to receive"}
    />,
    <Pill
      key="state"
      x={v.pick(650, 292)}
      y={next.y}
      size={v.pick(20, 12)}
      {...standby[s.standby]}
    />,
    s.standby === "on" || asks ? (
      <Wire
        key="ask"
        from={{ x: next.x, y: next.y - v.pick(46, 36) }}
        to={{
          x: at(s.next),
          y: y + box.h / 2 + (slot === s.next ? v.pick(70, 57) : v.pick(24, 18)),
        }}
        tone={s.standby === "refused" ? "danger" : "active"}
        active
        arrow
      />
    ) : null,
    s.standby === "refused" ? <Cross key="no" x={at(s.next)} y={y} r={v.pick(18, 11)} /> : null,
  ];
}

export function ReplicationSlotScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "어느 로그 파일까지 지워도 되나" : "Which log files may be removed"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
