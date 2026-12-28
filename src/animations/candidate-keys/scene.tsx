"use client";

// 규칙을 써서 아는 열을 늘려 가기 (DB-009). 보라가 처음부터 안다고 한 열과 키, 주황이 방금 알게 된 열, 초록이 알게 된 열, 회색이 모르는 열,
// 파랑이 지금 쓰는 규칙, 남색이 쓰지 않는 규칙, 빨강이 쓸 수 없는 규칙과 끝내 모르는 열과 군더더기다.
import { Block, Pill, Say, ScenePlayer, Shelf, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, tableOf, type Col, type KeyState } from "./frames";

const NAMES: Record<Col, [string, string]> = {
  no: ["주문", "order"],
  item: ["상품", "item"],
  qty: ["개수", "quantity"],
  who: ["손님", "customer"],
  city: ["도시", "city"],
  id: ["번호", "number"],
  email: ["이메일", "email"],
  name: ["이름", "name"],
};

const VERDICT: Record<NonNullable<KeyState["verdict"]>, [string, string, Tone]> = {
  superkey: ["슈퍼키", "superkey", "done"],
  short: ["키가 아님", "not a key", "danger"],
  candidate: ["후보 키", "candidate key", "done"],
  extra: ["슈퍼키지만 후보 키는 아님", "a superkey, not a candidate key", "danger"],
  chosen: ["기본 키는 번호", "primary key: number", "done"],
};

function draw(s: KeyState, v: StageView, ko: boolean) {
  const word = (c: Col) => NAMES[c][ko ? 0 : 1];
  const { cols, rules } = tableOf(s);
  const n = cols.length;
  const w = v.pick(n > 3 ? 126 : 150, n > 3 ? 65 : 96);
  const gap = v.pick(n > 3 ? 150 : 178, n > 3 ? 71 : 106);
  const h = v.pick(50, 36);
  const top = v.pick(140, 98);
  const bottom = v.pick(410, 366);
  const shelf = (n - 1) * gap + w + v.pick(26, 6);
  const x = (i: number) => spread(v.cx, n, gap, i);
  const rw = v.pick(n > 3 ? 274 : 262, 214);
  const rh = v.pick(48, 32);
  const label = (y: number, text: string, key: string) => (
    <Say key={key} x={v.cx} y={y - h - v.pick(8, 5)} text={text} size={v.pick(21, 15)} />
  );
  const text = (r: (typeof rules)[number]) =>
    `${r.from.map(word).join(" + ")} -> ${r.to.map(word).join(", ")}`;
  const verdict = s.verdict ? VERDICT[s.verdict] : null;
  return (
    <>
      {label(top, ko ? "모르는 열" : "columns we do not know", "unknown")}
      <Shelf key="top" x={v.cx} y={top + h / 2 + 5} w={shelf} />
      {label(bottom, ko ? "아는 열" : "columns we know", "known")}
      <Shelf key="bottom" x={v.cx} y={bottom + h / 2 + 5} w={shelf} />
      {rules.map((r, i) => {
        const used = s.used.includes(i);
        const blocked = s.blocked.includes(i);
        return (
          <Block
            key={`${s.table}-rule-${i}`}
            x={v.pick(spread(v.cx, rules.length, rw + 20, i), v.cx)}
            y={v.pick(v.cy + 4, spread(v.cy + 2, rules.length, rh + 10, i))}
            w={rw}
            h={rh}
            depth={v.pick(8, 6)}
            mono={false}
            size={v.pick(n > 3 ? 18 : 20, 14)}
            tone={used ? "active" : blocked ? "danger" : "dark"}
            lift={used}
            label={text(r)}
          />
        );
      })}
      {cols.map((c, i) => {
        const known = s.known.includes(c);
        const extra = s.verdict === "extra" && c === "name";
        const key = s.start.includes(c);
        const fresh = s.fresh.includes(c);
        const tone: Tone = extra
          ? "danger"
          : key
            ? "violet"
            : fresh
              ? "focus"
              : known
                ? "done"
                : s.verdict === "short"
                  ? "danger"
                  : "idle";
        return (
          <Block
            key={`${s.table}-${c}`}
            x={x(i)}
            y={known ? bottom : top}
            w={w}
            h={h}
            mono={false}
            size={v.pick(23, 16)}
            tone={tone}
            lift={fresh}
            label={word(c)}
          />
        );
      })}
      {verdict ? (
        <Pill
          key="verdict"
          x={v.cx}
          y={bottom + h / 2 + v.pick(44, 32)}
          text={verdict[ko ? 0 : 1]}
          tone={verdict[2]}
          size={v.pick(19, 14)}
        />
      ) : null}
    </>
  );
}

export function CandidateKeysScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "어떤 열을 알면 줄 하나가 정해지나" : "Which columns identify one row?"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
