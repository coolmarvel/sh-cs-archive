"use client";

// 비밀번호가 있는 곳 (OS-022): 위 구역이 /etc/shadow 의 lee 줄, 아래가 로그인할 때 벌어지는 일이다.
// 첫 장면: 친 글자(파랑)와 방식, 소금(보라)을 섞어 나온 결과를 적힌 결과와 견준다. 같으면 초록, 다르면 빨강.
// 둘째 장면은 두 사람의 줄, 셋째 장면은 들어오는 두 길이다.
import {
  Block,
  Cross,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import { describe, scenarios, LEE_SALT, type LoginState, type TwinsState } from "./frames";

type Words = (ko: string, en: string) => string;

const verdict = (v: StageView, text: string, ok: boolean | null) => (
  <Pill
    key={`end-${text}`}
    x={v.cx}
    y={v.pick(472, 404)}
    size={v.pick(20, 13.5)}
    text={text}
    mono={false}
    tone={ok === null ? "active" : ok ? "done" : "danger"}
  />
);

/** 파일 한 줄의 구역과 칸 이름들 */
const fileOf = (v: StageView, label: string, y: number, h: number) => (
  <Zone
    key="file"
    x={v.cx}
    y={y}
    w={v.pick(880, 376)}
    h={h}
    label={label}
    size={v.pick(18, 12.5)}
  />
);

function login(s: LoginState, v: StageView, say: Words) {
  const cols = v.pick(lay(v.cx, [150, 150, 180, 200], 44), lay(v.cx, [48, 64, 84, 84], 22));
  const [, method, salt, result] = cols;
  const size = v.pick(20, 13);
  const h = v.pick(58, 46);
  const top = v.pick(162, 118);
  const low = v.pick(348, 238);
  /** 방식 칸의 왼쪽에서 소금 칸의 오른쪽까지. 좁은 화면은 결과로 가는 화살표의 틈을 남긴다 */
  const span = [method.x - method.w / 2, salt.x + salt.w / 2 - v.pick(0, 16)];
  const mixer = { x: (span[0] + span[1]) / 2, y: low, w: span[1] - span[0] };
  // 넓은 화면은 왼쪽에서, 좁은 화면은 아래에서 섞는 곳으로 올라간다
  const typed = v.pick({ x: cols[0].x, y: low, w: 150 }, { x: mixer.x, y: 326, w: 110 });
  const judged: Tone = s.ok === null ? "idle" : s.ok ? "done" : "danger";
  const names = [
    say("이름", "name"),
    say("방식", "method"),
    say("소금", "salt"),
    say("섞은 결과", "result"),
  ];
  const cells = ["lee", "$y$j9T", LEE_SALT, s.stored];
  const tones: Tone[] = [
    "idle",
    s.mixing ? "violet" : "idle",
    s.mixing ? "violet" : "idle",
    judged,
  ];
  return (
    <>
      {fileOf(
        v,
        say("/etc/shadow 의 lee 줄", "lee's line in /etc/shadow"),
        v.pick(144, 104),
        v.pick(156, 124),
      )}
      {s.mixing
        ? [method, salt].map(({ x }, i) => (
            <Wire
              key={`feed-${i}`}
              from={{ x, y: top }}
              to={{ x, y: low }}
              arrow
              active
              tone="violet"
            />
          ))
        : null}
      {s.mixing ? <Wire key="typed-in" from={typed} to={mixer} arrow active tone="active" /> : null}
      {s.made ? (
        <Wire key="made-out" from={mixer} to={{ x: result.x, y: low }} arrow active tone={judged} />
      ) : null}
      {s.made ? (
        <Wire
          key="compare"
          from={{ x: result.x, y: low }}
          to={{ x: result.x, y: top }}
          active
          broken={!s.ok}
          tone={judged}
        />
      ) : null}
      {names.map((name, i) => (
        <Say
          key={`name-${i}`}
          x={cols[i].x}
          y={top - v.pick(46, 36)}
          text={name}
          size={v.pick(16, 12)}
          dim
        />
      ))}
      {cells.map((label, i) => (
        <Block
          key={`cell-${i}`}
          x={cols[i].x}
          y={top}
          w={cols[i].w}
          h={h}
          size={size}
          label={label}
          tone={tones[i]}
        />
      ))}
      <Say
        key="typed-name"
        x={v.pick(typed.x, typed.x - typed.w / 2 - 10)}
        y={v.pick(typed.y - 48, typed.y)}
        text={say("친 글자", "typed")}
        size={v.pick(16, 12)}
        anchor={v.pick("middle", "end")}
        dim
      />
      <Block
        key="typed"
        {...typed}
        h={h}
        size={size}
        label={s.typed ?? undefined}
        tone={s.typed ? "active" : "ghost"}
      />
      <Block
        key="mixer"
        {...mixer}
        h={v.pick(74, 54)}
        size={v.pick(21, 13.5)}
        mono={false}
        label={say("yescrypt 로 섞기", "mix with yescrypt")}
        tone="dark"
        lift={s.mixing && !s.made}
      />
      <Block
        key={`made-${s.made}`}
        x={result.x}
        y={low}
        w={result.w}
        h={h}
        size={size}
        label={s.made ?? undefined}
        tone={s.made ? judged : "ghost"}
      />
      {s.ok === null
        ? null
        : verdict(
            v,
            s.ok
              ? say("같다. 들어온다", "equal: let in")
              : say("다르다. 거절", "different: refused"),
            s.ok,
          )}
    </>
  );
}

function twins(s: TwinsState, v: StageView, say: Words) {
  const cols = v.pick(lay(v.cx, [190, 270, 270], 40), lay(v.cx, [84, 118, 118], 12));
  const size = v.pick(20, 13);
  const h = v.pick(58, 46);
  const y = v.pick([204, 316], [166, 258]);
  const heads = [say("이름", "name"), say("소금", "salt"), say("섞은 결과", "result")];
  return (
    <>
      {fileOf(v, "/etc/shadow", v.pick(232, 188), v.pick(294, 236))}
      {heads.map((text, i) => (
        <Say
          key={`head-${i}`}
          x={cols[i].x}
          y={y[0] - v.pick(50, 40)}
          text={text}
          size={v.pick(17, 12)}
          dim
        />
      ))}
      {s.rows.flatMap(({ name, salt, made }, i) => [
        <Block key={`who-${name}`} {...cols[0]} y={y[i]} h={h} size={size} label={name} />,
        <Block
          key={`salt-${name}`}
          {...cols[1]}
          y={y[i]}
          h={h}
          size={size}
          mono={salt !== null}
          label={salt ?? say("없음", "none")}
          tone={salt ? "violet" : "ghost"}
        />,
        <Block
          key={`made-${name}-${s.hidden}`}
          {...cols[2]}
          y={y[i]}
          h={h}
          size={size}
          label={s.hidden ? undefined : made}
          tone={s.hidden ? "ghost" : s.same ? "danger" : "done"}
          lift={!s.hidden && s.same}
        />,
      ])}
      {verdict(v, s.end.text, s.end.ok)}
    </>
  );
}

export default scene(
  { ko: "비밀번호 대신 섞은 결과를 견주는 길", en: "Comparing mixed results, not passwords" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    if (s.view === "login") return login(s, v, say);
    if (s.view === "twins") return twins(s, v, say);

    const size = v.pick(20, 13);
    const h = v.pick(58, 46);
    const cols = v.pick(lay(v.cx, [170, 380, 200], 30), lay(v.cx, [58, 172, 96], 12));
    const top = v.pick(162, 122);
    const y = v.pick([322, 426], [260, 346]);
    const locked = s.field.startsWith("!");
    /** 위 줄의 두 끝에 맞춘다 */
    const ends = { left: cols[0].x - cols[0].w / 2, right: cols[2].x + cols[2].w / 2 };
    const way = { x: ends.left + v.pick(130, 59), w: v.pick(260, 118) };
    const out = { x: ends.right - v.pick(120, 54), w: v.pick(240, 108) };
    const gate = (way.x + way.w / 2 + out.x - out.w / 2) / 2;
    const gap = v.pick(4, 2);
    const cells: { key: string; label?: string; sub?: string; tone: Tone }[] = [
      { key: "who", label: "lee", tone: "idle" },
      { key: `field-${locked}`, label: s.field, tone: locked ? "danger" : "idle" },
      {
        key: `until-${s.expired}`,
        label: s.expired ? "1" : undefined,
        sub: s.expired ? "1970-01-02" : undefined,
        tone: s.expired ? "danger" : "ghost",
      },
    ];
    const heads = [
      say("이름", "name"),
      say("방식, 소금, 결과", "method, salt, result"),
      say("만료일", "expires"),
    ];
    return (
      <>
        {fileOf(
          v,
          say("/etc/shadow 의 lee 줄", "lee's line in /etc/shadow"),
          v.pick(142, 106),
          v.pick(156, 126),
        )}
        {heads.map((text, i) => (
          <Say
            key={`head-${i}`}
            x={cols[i].x}
            y={top - v.pick(48, 37)}
            text={text}
            size={v.pick(16, 12)}
            dim
          />
        ))}
        {cells.map(({ key, ...cell }, i) => (
          <Block key={key} {...cols[i]} y={top} h={h} size={size} {...cell} />
        ))}
        {s.doors.map(({ how, open }, i) => (
          <Wire
            key={`road-${how}`}
            from={{ x: way.x + way.w / 2 + gap, y: y[i] }}
            to={{ x: out.x - out.w / 2 - gap, y: y[i] }}
            free
            arrow
            active={open === true}
            broken={open === false}
            dim={open === null}
            tone={open === false ? "danger" : "done"}
          />
        ))}
        {s.doors.map(({ how, open }, i) => (
          <Block
            key={`way-${how}`}
            {...way}
            y={y[i]}
            h={h}
            size={size}
            mono={false}
            label={
              how === "password" ? say("비밀번호로", "password") : say("ssh 열쇠로", "ssh key")
            }
            tone={open === null ? "idle" : "active"}
          />
        ))}
        {s.doors.map(({ how, open }, i) =>
          open === false ? <Cross key={`stop-${how}`} x={gate} y={y[i]} r={v.pick(13, 9)} /> : null,
        )}
        {s.doors.map(({ how, open }, i) => (
          <Block
            key={`out-${how}-${open}`}
            {...out}
            y={y[i]}
            h={h}
            size={size}
            mono={false}
            label={
              open === null ? undefined : open ? say("들어온다", "gets in") : say("거절", "refused")
            }
            tone={open === null ? "ghost" : open ? "done" : "danger"}
          />
        ))}
      </>
    );
  },
);
