"use client";

// 셸이 시작할 때 읽는 파일 (OS-021): 왼쪽 열은 로그인할 때만, 오른쪽 열은 대화형일 때 읽는다. 위가 모두의 것, 아래가 내 것이다.
// 번호가 읽은 차례이고, 파일에서 나온 화살표는 그 파일이 부른 것이다. 맨 아래가 셸이 갖게 된 것이다.
import { Block, Say, Wire, Zone, scene, type Point, type Tone } from "@/components/stage";
import { describe, scenarios, type FileName } from "./frames";

const FILES: Record<FileName, { gives: readonly [string, string] }> = {
  "/etc/profile": { gives: ["모두의 설정", "for everyone"] },
  "/etc/bash.bashrc": { gives: ["모두의 프롬프트", "prompt for everyone"] },
  "~/.bash_profile": { gives: ["새로 생긴 것", "the new one"] },
  "~/.profile": { gives: ["PATH 에 ~/bin 더하기", "adds ~/bin to PATH"] },
  "~/.bashrc": { gives: ["별칭 ll", "alias ll"] },
};

export default scene(
  { ko: "셸을 띄우는 길마다 읽는 파일", en: "Files read for each way to start a shell" },
  { scenarios, describe },
  (s, v, ko) => {
    const left = v.pick(270, 111);
    const right = v.pick(690, 289);
    const row = (i: number) => v.pick(150 + i * 90, 110 + i * 80);
    const at: Record<FileName, Point> = {
      "/etc/profile": { x: left, y: row(0) },
      "/etc/bash.bashrc": { x: right, y: row(0) },
      "~/.bash_profile": { x: left, y: row(1) },
      "~/.profile": { x: left, y: row(2) },
      "~/.bashrc": { x: right, y: row(2) },
    };
    const w = v.pick(310, 148);
    const h = v.pick(54, 46);
    const words = (pair: readonly [string, string]) => pair[ko ? 0 : 1];
    const note = { size: v.pick(17, 12.5), dim: true };
    const order = (file: FileName) => s.read.findIndex((r) => r.file === file);
    const gone = s.extra === "none" ? null : (["~/.profile", "~/.bashrc"] as const);
    const chip = (id: "bin" | "ll", x: number, label: string) => {
      const got = s.has[id];
      return (
        <Block
          key={`has-${id}`}
          x={x}
          y={v.pick(460, 392)}
          w={v.pick(300, 166)}
          h={v.pick(54, 46)}
          size={v.pick(20, 13.5)}
          mono={false}
          label={label}
          sub={
            got === "read"
              ? words(["읽어서 생김", "from a file"])
              : got
                ? words(["물려받음", "inherited"])
                : words(["없음", "missing"])
          }
          tone={got ? (got === "read" ? "done" : "teal") : s.done ? "danger" : "ghost"}
          lift={s.done}
        />
      );
    };
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(64, 34)}
          w={v.pick(340, 230)}
          h={v.pick(46, 40)}
          size={v.pick(22, 15)}
          label={`$ ${s.start}`.trim()}
          tone="dark"
        />
        <Say
          key="head-left"
          x={left}
          y={v.pick(106, 72)}
          text={words(["로그인할 때만", "only at login"])}
          {...note}
        />
        <Say
          key="head-right"
          x={right}
          y={v.pick(106, 72)}
          text={words(["대화형일 때", "when interactive"])}
          {...note}
        />
        {s.read.map(({ file, by }) =>
          by ? (
            <Wire
              key={`call-${by}-${file}`}
              from={
                by === "~/.bash_profile"
                  ? { x: left, y: at[by].y + h / 2 + 2 }
                  : { x: at[by].x + w / 2 + v.pick(6, 3), y: at[by].y }
              }
              to={
                by === "~/.bash_profile"
                  ? { x: left, y: at[file].y - h / 2 - 2 }
                  : { x: at[file].x - w / 2 - v.pick(6, 3), y: at[file].y }
              }
              free
              arrow
              active
              tone="active"
            />
          ) : null,
        )}
        {(Object.keys(FILES) as FileName[]).map((file) => {
          const n = order(file);
          const missing = file === "~/.bash_profile" && s.extra === "none";
          const half = n >= 0 && s.read[n].half;
          const left_out = s.done && n < 0 && !!gone && gone.includes(file as "~/.profile");
          const tone: Tone = missing
            ? "ghost"
            : n < 0
              ? left_out
                ? "danger"
                : "idle"
              : half
                ? "focus"
                : "active";
          return (
            <Block
              key={`file-${file}`}
              {...at[file]}
              w={w}
              h={h}
              size={v.pick(21, 14)}
              label={file}
              sub={
                missing
                  ? words(["없음", "not there"])
                  : half
                    ? words(["첫머리까지만", "only the top"])
                    : words(FILES[file].gives)
              }
              tone={tone}
              dim={!missing && n < 0 && !left_out && (s.done || s.read.length > 0)}
              lift={s.now === file}
            />
          );
        })}
        {s.read.map(({ file }, i) => (
          <Say
            key={`order-${file}`}
            x={at[file].x + (at[file].x === left ? -1 : 1) * (w / 2 + v.pick(26, 15))}
            y={at[file].y}
            text={String(i + 1)}
            size={v.pick(22, 14)}
            mono
          />
        ))}
        <Zone
          key="shell"
          x={v.cx}
          y={v.pick(446, 380)}
          w={v.pick(700, 376)}
          h={v.pick(106, 92)}
          label={words(["이 셸이 가진 것", "what this shell has"])}
          size={v.pick(18, 13)}
        />
        {chip("bin", v.pick(v.cx - 164, 108), words(["PATH 의 ~/bin", "~/bin on PATH"]))}
        {chip("ll", v.pick(v.cx + 164, 292), words(["별칭 ll", "alias ll"]))}
      </>
    );
  },
);
