"use client";

// 위가 할 일, 아래가 일꾼이다. 파랑이 새 일, 주황이 붙든 쪽과 붙들린 일, 빨강이 기다림과 오류, 초록이 끝난 일이다 (DB-006).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type QueueState } from "./frames";

function draw(s: QueueState, v: StageView, ko: boolean) {
  const n = s.items.length;
  const gap = v.pick(24, 14);
  const w = (v.pick(860, 356) - gap * (n - 1)) / n;
  const h = v.pick(96, 72);
  const top = v.pick(104, 90);
  const mid = v.pick(262, 224);
  const low = v.pick(400, 346);
  const x = (i: number) => spread(v.cx, n, w + gap, i);
  const small = v.pick(18, 13);
  // 아래 두 줄도 할 일과 같은 세로줄에 놓는다. 쉬는 자리는 왼쪽부터다
  const crewW = w - v.pick(16, 0);
  const itemTone: Record<QueueState["items"][number]["state"], Tone> = {
    new: "active",
    held: "focus",
    done: "done",
  };
  const itemSub = {
    new: ko ? "비어 있음" : "free",
    held: ko ? "붙들림" : "held",
    done: s.how === "nowait" ? (ko ? "예약됨" : "booked") : ko ? "끝남" : "done",
  };
  const doing = (who: QueueState["who"][number]) =>
    ({
      holds: s.how === "nowait" ? (ko ? "예약하는 중" : "booking") : ko ? "붙들고 일함" : "at work",
      // 줄이 비어 있어도 앞의 트랜잭션이 끝나야 하므로, 누가 끝나기를 기다리는지 적는다
      waits: ko ? `${who.on} 기다림` : `waits for ${who.on}`,
      fails: ko ? "바로 오류" : "error at once",
      rests: ko ? "쉼" : "idle",
    })[who.doing];
  return [
    s.items.map((item, i) => (
      <Block
        key={`item-${i}`}
        x={x(i)}
        y={top}
        w={w}
        h={h}
        depth={v.narrow ? 7 : undefined}
        mono={false}
        size={v.pick(26, n > 3 ? 16 : 18)}
        tone={itemTone[item.state]}
        label={item.name}
        sub={itemSub[item.state]}
      />
    )),
    s.skipped.map((i) => (
      <Pill
        key={`skip-${i}`}
        x={x(i)}
        y={top + h / 2 + v.pick(34, 24)}
        size={small}
        tone="idle"
        text={ko ? "건너뜀" : "skipped"}
      />
    )),
    s.who.map((who, i) => {
      const line = s.who.filter((o, j) => j < i && o.at === who.at && o.doing === "waits").length;
      const holding = who.doing === "holds";
      const at =
        who.at === null
          ? { x: x(i), y: low }
          : holding
            ? { x: x(who.at), y: mid }
            : { x: x(who.at + line), y: low };
      return (
        <Block
          key={`who-${who.name}`}
          x={at.x}
          y={at.y}
          w={crewW}
          h={v.pick(84, 64)}
          depth={v.narrow ? 7 : undefined}
          mono={false}
          size={v.pick(26, 18)}
          tone={holding ? "focus" : who.doing === "rests" ? "idle" : "danger"}
          label={who.name}
          sub={doing(who)}
          lift={s.now.includes(who.name)}
        />
      );
    }),
    <Say
      key="how"
      x={v.cx}
      y={v.pick(488, 420)}
      size={small}
      text={
        { wait: "FOR UPDATE", skip: "FOR UPDATE SKIP LOCKED", nowait: "FOR UPDATE NOWAIT" }[s.how]
      }
      mono
    />,
  ];
}

export function NowaitAndSkipLockedScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "붙들린 줄을 만났을 때" : "Meeting a row that is held"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
