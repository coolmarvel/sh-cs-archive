"use client";

// 앞의 두 그림은 위가 주 서버, 아래가 대기 서버이고 로그의 상자 하나가 확정 하나다. 상자 위의 알약이 확정을 부탁한 쪽이 받은 답이다.
// 셋째 그림은 확정 기록이 지나는 다섯 자리와, 거기서 답하는 설정이다 (DB-008).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawCommits } from "./commit-tape";
import { LEVELS, TOOK, describe, scenarios, type LevelState, type SyncState } from "./frames";

function drawLevels(s: LevelState, v: StageView, ko: boolean) {
  const wide = !v.narrow;
  const place = (i: number) =>
    wide
      ? { x: v.cx + (i - 2) * 172 + (i > 1 ? 14 : -14), y: 262 }
      : { x: 158, y: [82, 148, 264, 330, 396][i] };
  const names = ko
    ? ["메모리", "디스크", "메모리", "디스크", "다시 함"]
    : ["memory", "disk", "memory", "disk", "replayed"];
  const zones = [
    { key: "primary", first: 0, last: 1, label: ko ? "주 서버" : "primary" },
    { key: "standby", first: 2, last: 4, label: ko ? "대기 서버" : "standby" },
  ];
  const tone = (i: number): Tone =>
    i > s.reached ? "idle" : i === s.reached && !s.times ? "active" : "done";
  const at = place(s.reached);
  return [
    ...zones.map((z) => {
      const a = place(z.first);
      const b = place(z.last);
      return wide ? (
        <Zone
          key={`zone-${z.key}`}
          x={(a.x + b.x) / 2}
          y={v.cy}
          w={b.x - a.x + 164}
          h={440}
          size={18}
          label={z.label}
        />
      ) : (
        <Zone
          key={`zone-${z.key}`}
          x={v.cx}
          y={(a.y + b.y) / 2 - 11}
          w={376}
          h={b.y - a.y + 102}
          size={13}
          label={z.label}
        />
      );
    }),
    ...LEVELS.flatMap((level, i) => {
      const p = place(i);
      const answers = i <= s.reached;
      return [
        <Block
          key={`place-${i}`}
          {...p}
          w={v.pick(130, 112)}
          h={v.pick(82, 44)}
          size={v.pick(24, 16)}
          depth={v.pick(11, 6)}
          mono={false}
          tone={tone(i)}
          label={names[i]}
        />,
        <Pill
          key={`level-${i}`}
          x={wide ? p.x : 296}
          y={wide ? 352 : p.y}
          size={v.pick(17, 13)}
          text={level}
          tone={answers ? "done" : "idle"}
        />,
        s.times ? (
          <Say
            key={`took-${i}`}
            x={wide ? p.x : 296}
            y={wide ? 402 : p.y + 24}
            size={v.pick(20, 13)}
            text={ko ? `${TOOK[i]}밀리초` : `${TOOK[i]} ms`}
          />
        ) : null,
      ];
    }),
    <Block
      key="record"
      x={wide ? at.x : 54}
      y={wide ? 150 : at.y}
      w={v.pick(112, 64)}
      h={v.pick(58, 42)}
      size={v.pick(22, 15)}
      depth={v.pick(9, 5)}
      tone="violet"
      label={ko ? "확정" : "commit"}
      mono={false}
    />,
    s.times ? null : (
      <Wire
        key="record-line"
        from={wide ? { x: at.x, y: 184 } : { x: 90, y: at.y }}
        to={wide ? { x: at.x, y: 214 } : { x: 99, y: at.y }}
        tone="violet"
        active
      />
    ),
  ];
}

export function SynchronousReplicationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "확정했다는 답을 언제 하나" : "When a commit gets its answer"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SyncState, v) => (s.kind === "commit" ? drawCommits(s, v, ko) : drawLevels(s, v, ko))}
    </ScenePlayer>
  );
}
