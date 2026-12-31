"use client";

// 화면의 글자 하나와 번호 여럿 (NET-026): 모은 '각' 과 푼 '각' 을 바이트까지 펼쳐 견주고, 같은 이름의 두 파일을 찾고,
// 가족 그림 문자를 번호로 연다. 파랑은 모은 모습, 보라는 푼 모습, 주황은 잇는 번호, 회색은 바이트다.
import { Fragment } from "react";
import {
  Block,
  Device,
  Pill,
  Say,
  Wire,
  lay,
  scene,
  type DeviceKind,
  type StageView,
} from "@/components/stage";
import { codePoint, hex, utf8 } from "@/lib/bytes";
import {
  FILE,
  JOINER,
  LETTER,
  NAMES,
  NUMBERS,
  SOLID,
  SOUNDS,
  describe,
  scenarios,
  secondOf,
  type FamilyState,
  type FileState,
  type FormState,
} from "./frames";

function drawForm(s: FormState, v: StageView, ko: boolean) {
  const cell = { pitch: v.pick(62, 31), w: v.pick(56, 28.5), h: v.pick(54, 36) };
  const gap = v.pick(14, 7);
  const left = v.pick(288, 98);
  const group = 3 * cell.pitch + gap;
  const letter = { x: v.pick(176, 40), w: v.pick(112, 56), h: v.pick(124, 82) };
  const rows = [
    { key: "first", y: v.pick(150, 114), word: SOLID, on: true },
    { key: "second", y: v.pick(346, 268), word: secondOf(s), on: s.loose },
  ];
  const name = (word: string) =>
    word === SOLID
      ? ko
        ? "번호 하나 (모은 모습)"
        : "one number (composed)"
      : ko
        ? "번호 셋 (푼 모습)"
        : "three numbers (decomposed)";
  const small = v.pick(20, 14);
  const step = v.pick(35, 23);
  return (
    <>
      {rows
        .filter((row) => row.on)
        .map((row) => {
          const solid = row.word === SOLID;
          return (
            <Fragment key={row.key}>
              <Say
                key={`name-${row.key}`}
                x={left - cell.w / 2}
                y={row.y - v.pick(82, 56)}
                text={name(row.word)}
                size={small}
                anchor="start"
                tone={solid ? "active" : "violet"}
              />
              <Block
                key={`letter-${row.key}`}
                {...letter}
                y={row.y}
                size={v.pick(56, 32)}
                mono={false}
                label={LETTER}
                tone="dark"
              />
              {[...row.word].map((c, i) => {
                const x = left + i * group + cell.pitch;
                return (
                  <Fragment key={i}>
                    <Block
                      key={`number-${row.key}-${i}`}
                      x={x}
                      y={row.y - step}
                      w={2 * cell.pitch + cell.w}
                      h={cell.h}
                      size={v.pick(24, 14.5)}
                      label={solid ? codePoint(c) : `${SOUNDS[i]} ${codePoint(c)}`}
                      tone={solid ? "active" : "violet"}
                    />
                    {s.bytes
                      ? utf8(c).map((b, j) => (
                          <Block
                            key={`byte-${row.key}-${i}-${j}`}
                            x={x + (j - 1) * cell.pitch}
                            y={row.y + step}
                            w={cell.w}
                            h={cell.h}
                            size={v.pick(23, 14)}
                            label={hex(b)}
                            tone="idle"
                            from={{ x, y: row.y - step }}
                          />
                        ))
                      : null}
                  </Fragment>
                );
              })}
            </Fragment>
          );
        })}
      {s.bytes ? (
        <Pill
          key={`said-${s.joined}`}
          x={v.cx}
          y={v.pick(468, 368)}
          text={
            s.joined
              ? ko
                ? "바이트까지 같음"
                : "same bytes"
              : ko
                ? "3바이트와 9바이트: 다름"
                : "3 bytes and 9 bytes: different"
          }
          size={v.pick(22, 15)}
          tone={s.joined ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

function drawFile(s: FileState, v: StageView, ko: boolean) {
  const row = (i: number) => v.pick(170, 178) + i * v.pick(128, 96);
  const box = { x: v.pick(596, 243), w: v.pick(460, 226), h: v.pick(96, 72) };
  const typedY = v.pick(446, 370);
  const names = ko ? ["모은 모습", "푼 모습"] : ["composed", "decomposed"];
  const folder = v.pick({ x: 176, y: 224, size: 140 }, { x: 60, y: 216, size: 86 });
  return (
    <>
      <Device
        key="folder"
        kind="folder"
        {...folder}
        tone="idle"
        label={ko ? "폴더" : "folder"}
        labelSize={v.pick(21, 14.5)}
      />
      <Say
        key="head"
        x={box.x}
        y={v.pick(92, 122)}
        text={ko ? "안에 든 파일" : "files inside"}
        size={v.pick(20, 14)}
        dim
      />
      {NAMES.slice(0, s.files).map((name, i) => {
        const count = utf8(name).length;
        return (
          <Block
            key={`file-${i}`}
            {...box}
            y={row(i)}
            size={v.pick(32, 21)}
            mono={false}
            label={FILE}
            sub={
              s.compared
                ? ko
                  ? `${names[i]}, ${count}바이트`
                  : `${names[i]}, ${count} bytes`
                : names[i]
            }
            tone={i ? "violet" : "active"}
            lift={s.typed && i === 0}
            dim={s.typed && i === 1}
          />
        );
      })}
      {s.typed ? (
        <>
          <Block
            key="typed"
            x={v.pick(176, 78)}
            y={typedY}
            w={v.pick(252, 132)}
            h={v.pick(76, 58)}
            size={v.pick(26, 17)}
            mono={false}
            label={FILE}
            sub={ko ? "자판으로 친 이름" : "typed name"}
            tone="dark"
          />
          <Wire
            key="find"
            from={{ x: v.pick(302, 144), y: typedY }}
            to={{ x: box.x + box.w / 2, y: row(0) }}
            bend={[
              { x: v.pick(882, 386), y: typedY },
              { x: v.pick(882, 386), y: row(0) },
            ]}
            arrow
            tone="done"
            active
          />
        </>
      ) : null}
    </>
  );
}

const DRAWN: Readonly<Record<number, { kind: DeviceKind; ko: string; en: string }>> = {
  0: { kind: "man", ko: "남자", en: "man" },
  2: { kind: "woman", ko: "여자", en: "woman" },
  4: { kind: "child", ko: "남자아이", en: "boy" },
};

function drawFamily(s: FamilyState, v: StageView, ko: boolean) {
  const y = v.pick({ whole: 146, parts: 350, name: 440 }, { whole: 128, parts: 282, name: 340 });
  const widths = NUMBERS.map((c) => (c === JOINER ? v.pick(124, 62) : v.pick(150, 74)));
  const at = lay(v.cx, widths, v.pick(12, 6));
  const small = v.pick(20, 13);
  return (
    <>
      <Device
        key={s.cut ? "whole-man" : "whole"}
        kind={s.cut ? "man" : "family"}
        x={v.cx}
        y={y.whole}
        size={v.pick(170, 116)}
        tone={s.cut ? "danger" : "active"}
      />
      {s.open
        ? NUMBERS.map((c, i) => {
            const person = DRAWN[i];
            const gone = s.cut && i > 0;
            const { x } = at[i];
            return person ? (
              <Fragment key={i}>
                <Device
                  key={`person-${i}`}
                  kind={person.kind}
                  x={x}
                  y={y.parts}
                  size={v.pick(110, 66)}
                  tone={s.cut && !gone ? "danger" : "idle"}
                  dim={gone}
                />
                <Say
                  key={`number-${i}`}
                  x={x}
                  y={y.name}
                  text={codePoint(c)}
                  size={small}
                  mono
                  dim={gone}
                />
                <Say
                  key={`name-${i}`}
                  x={x}
                  y={y.name + v.pick(32, 22)}
                  text={ko ? person.ko : person.en}
                  size={small}
                  dim
                />
              </Fragment>
            ) : (
              <Block
                key={`joiner-${i}`}
                x={x}
                y={y.parts}
                w={at[i].w}
                h={v.pick(62, 42)}
                size={v.pick(24, 14.5)}
                label={codePoint(c)}
                tone="focus"
                lift={s.joiner}
                dim={gone}
              />
            );
          })
        : null}
    </>
  );
}

export default scene(
  { ko: "글자 하나와 번호 여럿", en: "One letter, many numbers" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "form"
      ? drawForm(s, v, ko)
      : s.kind === "file"
        ? drawFile(s, v, ko)
        : drawFamily(s, v, ko),
);
