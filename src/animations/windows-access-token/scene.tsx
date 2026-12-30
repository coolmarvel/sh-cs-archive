"use client";

// 로그인할 때 받는 표 (OS-024). 왼쪽(좁은 화면은 위)부터 계정 목록, 표, 떠 있는 프로그램, 파일의 명단이다.
// 보라는 로그인하며 적는 길과 방금 넣은 그룹, 표의 빨간 줄은 거부에만 쓰는 그룹, 초록과 빨강 선은 연 결과다.
import {
  Block,
  Card,
  Cross,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  spread,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { cardHeight } from "@/components/stage/boards";
import { aceText } from "../windows-acl/ace";
import {
  describe,
  outcome,
  scenarios,
  type DeskState,
  type Entry,
  type ListState,
  type Program,
  type Token,
} from "./frames";

type Words = (ko: string, en: string) => string;

const rowsOf = (groups: readonly Entry[]) =>
  groups.map(
    ({ name, denyOnly }) => ({ value: name, tone: denyOnly ? "danger" : undefined }) as const,
  );

function desk(s: DeskState, v: StageView, say: Words) {
  const titles: Record<Token["id"], string> = {
    own: say("kim 의 표", "kim's token"),
    standard: say("보통 표", "standard token"),
    admin: say("관리자 표", "administrator token"),
  };
  const names: Record<Program["id"], string> = {
    desktop: say("바탕 화면", "desktop"),
    editor: say("편집기", "editor"),
    elevated: say("관리자 창", "admin window"),
  };
  const ok = outcome(s);
  const judged: Tone = ok === null ? "idle" : ok ? "done" : "danger";
  const letter = v.pick(17, 12.5);
  const wide = lay(v.cx, [186, 216, 156, 212], 36);
  const mid = v.pick(252, 0);

  const accounts = v.pick(
    { x: wide[0].x, y: mid, w: wide[0].w, h: 256 },
    { x: 200, y: 62, w: 376, h: 76 },
  );
  const file = v.pick(
    { x: wide[3].x, y: mid, w: wide[3].w, h: 256 },
    { x: 200, y: 402, w: 376, h: 78 },
  );
  const size = v.pick(17, 12.5);
  const card = { w: v.pick(wide[1].w, 178), h: cardHeight(3, size, true) };
  const tokenAt = (i: number): Point =>
    v.pick(
      { x: wide[1].x, y: spread(mid, s.tokens.length, card.h + 24, i) },
      { x: spread(200, s.tokens.length, card.w + 14, i), y: 190 },
    );
  const order: readonly Program["id"][] = ["desktop", "editor", "elevated"];
  const seats = s.tokens.length > 1 ? 3 : 2;
  const box = { w: v.pick(wide[2].w, 118), h: v.pick(58, 44) };
  const seat = (id: Program["id"]): Point => {
    const i = order.indexOf(id);
    return v.pick(
      { x: wide[2].x, y: spread(mid, seats, 92, i) },
      { x: spread(200, seats, 128, i), y: 304 },
    );
  };
  const gap = v.pick(5, 3);
  /** 앞 칸의 테에서 다음 칸의 테까지 */
  const hop = (a: Point, aw: number, ah: number, b: Point, bw: number, bh: number) =>
    v.narrow
      ? { from: { x: a.x, y: a.y + ah / 2 + gap }, to: { x: b.x, y: b.y - bh / 2 - gap } }
      : { from: { x: a.x + aw / 2 + gap, y: a.y }, to: { x: b.x - bw / 2 - gap, y: b.y } };
  const knock = s.tried
    ? hop(
        seat(s.tried),
        box.w,
        box.h,
        v.narrow ? { x: seat(s.tried).x, y: file.y } : { x: file.x, y: seat(s.tried).y },
        file.w,
        file.h,
      )
    : null;
  const chip = { w: v.pick(156, 114), h: v.pick(46, 34) };
  const low = v.pick(16, 10);

  return (
    <>
      <Zone
        key="accounts"
        {...accounts}
        label={say("계정 목록: kim 의 그룹", "account list: kim")}
        size={letter}
      />
      <Zone key="file" {...file} label={s.file} size={letter} tone={judged} on={knock !== null} />
      {s.signing
        ? s.tokens.map(({ id }, i) => (
            <Wire
              key={`write-${id}`}
              {...hop(
                v.pick({ x: accounts.x, y: tokenAt(i).y }, { x: tokenAt(i).x, y: accounts.y }),
                accounts.w,
                accounts.h,
                tokenAt(i),
                card.w,
                card.h,
              )}
              free
              arrow
              active
              tone="violet"
            />
          ))
        : null}
      {s.programs.map(({ id, token }) => (
        <Wire
          key={`copy-${id}`}
          {...hop(
            tokenAt(s.tokens.findIndex((t) => t.id === token)),
            card.w,
            card.h,
            seat(id),
            box.w,
            box.h,
          )}
          free
          arrow
          dim={s.tried !== null && s.tried !== id}
        />
      ))}
      {knock ? (
        <Wire
          key={`knock-${s.tried}-${ok}`}
          {...knock}
          free
          arrow={!!ok}
          active
          broken={!ok}
          tone={judged}
        />
      ) : null}
      {knock && !ok ? (
        <Cross
          key={`stop-${s.tried}`}
          x={(knock.from.x + knock.to.x) / 2}
          y={(knock.from.y + knock.to.y) / 2}
          r={v.pick(12, 8)}
        />
      ) : null}
      {s.groups.map((name, i) => (
        <Block
          key={`group-${name}`}
          x={v.pick(accounts.x, spread(200, s.groups.length, chip.w + 8, i))}
          y={v.pick(spread(mid + low, s.groups.length, 66, i), accounts.y + low)}
          {...chip}
          size={v.pick(17, 12.5)}
          label={name}
          tone={s.fresh === name || s.signing ? "violet" : "idle"}
          lift={s.fresh === name}
        />
      ))}
      {s.tokens.map(({ id, groups }, i) => (
        <Card
          key={`token-${id}-${groups.length}`}
          {...tokenAt(i)}
          w={card.w}
          size={size}
          title={titles[id]}
          rows={rowsOf(groups)}
          tone="active"
        />
      ))}
      {s.programs.map(({ id }) => (
        <Block
          key={`program-${id}`}
          {...seat(id)}
          {...box}
          size={v.pick(19, 13.5)}
          mono={false}
          label={names[id]}
          tone={s.tried === id ? "focus" : "idle"}
          lift={s.tried === id}
        />
      ))}
      {s.asking ? (
        <Block
          key="asking"
          {...seat("elevated")}
          {...box}
          size={v.pick(19, 13.5)}
          mono={false}
          label={say("허용할까요?", "Allow?")}
          tone="focus"
          lift
        />
      ) : null}
      {v.narrow && ok !== null ? null : (
        <Say
          key="who"
          x={v.pick(file.x, file.x - 96)}
          y={v.pick(mid - 52, file.y + low)}
          text={say("허락하는 줄", "allowing line")}
          size={v.pick(16, 12)}
          dim
        />
      )}
      <Block
        key={`line-${s.line.who}`}
        x={v.pick(file.x, file.x + 60)}
        y={v.pick(mid - 10, file.y + low)}
        w={v.pick(192, 160)}
        h={v.pick(48, 36)}
        size={v.pick(15, 12)}
        label={aceText(s.line)}
        tone={judged}
      />
      {ok === null ? null : (
        <Pill
          key={`answer-${s.tried}-${ok}`}
          x={v.pick(file.x, file.x - 96)}
          y={v.pick(mid + 56, file.y + low)}
          size={v.pick(18, 13)}
          mono={false}
          text={ok ? say("열린다", "opens") : say("거절", "refused")}
          tone={judged}
        />
      )}
    </>
  );
}

function list(s: ListState, v: StageView, say: Words) {
  const size = v.pick(20, 14);
  const [left, right] = v.pick(
    lay(v.cx, [280, 460], 70).map(({ x, w }) => ({ x, y: 240, w, h: 230 })),
    [
      { x: 200, y: 112, w: 250, h: 0 },
      { x: 200, y: 296, w: 340, h: 156 },
    ],
  );
  const judged: Tone = s.ok === null ? "idle" : s.ok ? "done" : "danger";
  return (
    <>
      <Card
        key={`token-${s.gone}`}
        x={left.x}
        y={left.y}
        w={left.w}
        size={size}
        title={
          s.gone ? say("빼 버린 표라면", "with the group gone") : say("보통 표", "standard token")
        }
        rows={rowsOf(s.token)}
        tone="active"
        dim={false}
      />
      <Zone
        key="list"
        {...right}
        label={say(`${s.file} 의 명단`, `the list of ${s.file}`)}
        size={v.pick(18, 12.5)}
        tone={judged}
        on={s.ok !== null}
      />
      {s.lines.map((line, i) => (
        <Block
          key={`line-${aceText(line)}`}
          x={right.x}
          y={spread(right.y + v.pick(16, 12), s.lines.length, v.pick(76, 56), i)}
          w={right.w - v.pick(48, 32)}
          h={v.pick(58, 44)}
          size={v.pick(20, 13.5)}
          label={aceText(line)}
          tone={s.hit === i ? judged : "idle"}
          lift={s.hit === i}
          dim={s.ok !== null && s.hit !== i}
        />
      ))}
      {s.ok === null ? null : (
        <Pill
          key={`answer-${s.ok}`}
          x={right.x}
          y={v.pick(420, 408)}
          size={v.pick(20, 13.5)}
          mono={false}
          text={s.ok ? say("열린다", "opens") : say("거절", "refused")}
          tone={judged}
        />
      )}
    </>
  );
}

export default scene(
  {
    ko: "로그인할 때 적은 표와 그것을 지닌 프로그램",
    en: "Tokens from sign-in and the programs that carry them",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return s.view === "desk" ? desk(s, v, say) : list(s, v, say);
  },
);
