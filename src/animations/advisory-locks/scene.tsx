"use client";

// 양옆이 서버, 위가 데이터베이스의 이름, 아래가 받은 편지함이다.
// 파랑이 이름 없이 일하는 쪽, 주황이 이름을 가진 쪽과 그 이름, 빨강이 거절과 꺼짐과 겹친 보고서, 초록이 온 보고서다 (DB-006).
import {
  Block,
  Cross,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type NameState, type Who } from "./frames";

function draw(s: NameState, v: StageView, ko: boolean) {
  const db = { y: v.pick(126, 84), w: v.pick(330, 214), h: v.pick(148, 108) };
  const mail = { y: v.pick(414, 384), w: v.pick(330, 214), h: v.pick(132, 104) };
  const mid = v.pick(252, 218);
  const size = v.pick(118, 78);
  const small = v.pick(18, 13);
  const serverX = (who: Who) => v.cx + (who === "A" ? -1 : 1) * v.pick(330, 138);
  const tone = (who: Who): Tone => {
    const d = s.doing[who];
    if (d === "down" || d === "refused") return "danger";
    if (d === "rests") return "idle";
    return s.holder === who ? "focus" : "active";
  };
  const doing = (who: Who) =>
    ({
      rests: ko ? "쉼" : "idle",
      makes: ko
        ? v.pick("보고서 만드는 중", "만드는 중")
        : v.pick("making the report", "making it"),
      got: ko ? "이름 받음" : v.pick("got the name", "got it"),
      refused: ko ? "거절받음" : "told no",
      sends: ko ? "보냄" : "sends it",
      down: ko ? "꺼짐" : "crashed",
    })[s.doing[who]];
  /** 서버와 위아래 상자를 잇는 길 */
  const way = (who: Who, to: "db" | "mail") => {
    const side = who === "A" ? -1 : 1;
    const box = to === "db" ? db : mail;
    const up = to === "db" ? -1 : 1;
    return {
      from: { x: serverX(who) - side * v.pick(74, up < 0 ? 34 : 46), y: mid + up * v.pick(34, 40) },
      to: {
        x: v.cx + side * (box.w / 2 + v.pick(8, up < 0 ? -26 : -40)),
        y: v.pick(box.y, box.y - (up * box.h) / 2 - up * 8),
      },
    };
  };
  const plate = s.holder
    ? ko
      ? `${s.holder} 가 가짐`
      : `held by ${s.holder}`
    : ko
      ? "가진 쪽 없음"
      : "nobody has it";
  const both: Who[] = ["A", "B"];
  return [
    <Zone
      key="db"
      x={v.cx}
      y={db.y}
      w={db.w}
      h={db.h}
      size={small}
      label={ko ? "데이터베이스" : "database"}
      on={s.asks !== null}
      tone={s.asks && s.doing[s.asks] === "refused" ? "danger" : "focus"}
    />,
    <Block
      key="name"
      x={v.cx}
      y={db.y + v.pick(16, 12)}
      w={v.pick(236, 164)}
      h={v.pick(76, 56)}
      mono={false}
      size={v.pick(24, 17)}
      tone={s.named ? (s.holder ? "focus" : "idle") : "ghost"}
      label={s.named ? (ko ? "밤 보고서" : "nightly report") : ko ? "묻지 않음" : "not asked"}
      sub={s.named ? plate : undefined}
      lift={s.asks !== null && s.doing[s.asks] === "got"}
    />,
    <Zone
      key="mail"
      x={v.cx}
      y={mail.y}
      w={mail.w}
      h={mail.h}
      size={small}
      label={ko ? "받은 편지함" : "inbox"}
      on={s.sends !== null}
      tone="done"
    />,
    s.sent.map((who, i) => (
      <Block
        key={`report-${who}`}
        x={spread(v.cx, s.sent.length, v.pick(152, 100), i)}
        y={mail.y + v.pick(16, 12)}
        w={v.pick(134, 88)}
        h={v.pick(66, 52)}
        depth={v.pick(9, 6)}
        mono={false}
        size={v.pick(22, 15)}
        tone={i ? "danger" : "done"}
        label={ko ? "보고서" : "report"}
        sub={ko ? `${who} 가 보냄` : `from ${who}`}
        lift={s.sends === who}
        from={{ x: serverX(who), y: mid }}
      />
    )),
    both.map((who) => {
      const ask = s.asks === who;
      const no = s.doing[who] === "refused";
      const up = way(who, "db");
      const down = way(who, "mail");
      return [
        ask || s.holder === who || s.cut === who ? (
          <Wire
            key={`ask-${who}`}
            {...up}
            tone={ask && no ? "danger" : "focus"}
            active={ask}
            arrow={ask}
            broken={s.cut === who || (ask && no)}
          />
        ) : null,
        s.cut === who ? (
          <Cross
            key={`cut-${who}`}
            x={(up.from.x + up.to.x) / 2}
            y={(up.from.y + up.to.y) / 2}
            r={v.pick(13, 10)}
          />
        ) : null,
        s.sends === who ? <Wire key={`send-${who}`} {...down} tone="done" active arrow /> : null,
        <Device
          key={`server-${who}`}
          kind="server"
          x={serverX(who)}
          y={mid}
          size={size}
          tone={tone(who)}
          label={ko ? `서버 ${who}` : `server ${who}`}
          labelSize={v.pick(20, 15)}
          lift={ask || s.sends === who || s.cut === who}
          dim={s.doing[who] === "down"}
        />,
        <Pill
          key={`doing-${who}`}
          x={serverX(who)}
          y={mid + v.pick(120, 82)}
          size={small}
          tone={tone(who)}
          text={doing(who)}
        />,
      ];
    }),
  ];
}

export function AdvisoryLocksScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "이름을 먼저 잡은 쪽만 일하기" : "Only the one with the name does the work"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
