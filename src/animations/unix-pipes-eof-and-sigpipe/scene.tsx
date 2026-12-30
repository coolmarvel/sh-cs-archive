"use client";

// 파이프: 셸의 연결, EOF, SIGPIPE, 버퍼 막힘 (레슨 unix-pipes-eof-and-sigpipe).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "파이프 연결, EOF 조건, 그리고 SIGPIPE", en: "Pipe wiring, EOF rule & SIGPIPE" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "wire-eof") {
      const piped = s.step === 1 || s.step === 2;
      return (
        <Rooms
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              label: "ls | wc -l",
              boxes: [
                {
                  id: "sh",
                  tone: s.step === 0 ? "active" : s.step === 1 ? "focus" : "dark",
                  label: ko ? "셸 (sh)" : "shell (sh)",
                  sub: s.shLabel,
                  lift: s.step <= 1,
                },
                {
                  id: "ls",
                  tone: s.step === 0 ? "ghost" : s.step === 3 ? "dark" : "violet",
                  label: "ls",
                  sub: s.lsLabel,
                  lift: s.step === 2,
                },
                {
                  id: "wc",
                  tone: s.step === 0 ? "ghost" : s.step === 3 ? "done" : "active",
                  label: "wc -l",
                  sub: s.wcLabel,
                  lift: s.step === 3,
                },
              ],
            },
            {
              label: ko
                ? "커널 파이프 버퍼와 열린 끝 개수"
                : "Kernel pipe buffer & open-end counts",
              boxes: [
                {
                  id: "pipe",
                  tone: s.verdictTone,
                  label: `pipe (W=${s.writersCount}, R=${s.readersCount})`,
                  sub: s.pipeBuf,
                  lift: true,
                },
              ],
            },
          ]}
          links={[
            piped && { from: "ls", to: "pipe", tone: "violet" },
            piped && { from: "pipe", to: "wc", tone: "active" },
          ]}
        />
      );
    }
    const left = s.step >= 2;
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "파이프 양쪽 프로세스" : "Writer & reader processes",
            boxes: [
              {
                id: "left",
                tone: left ? s.verdictTone : "dark",
                label: s.leftActor,
                sub: s.leftSub,
                lift: left,
              },
              {
                id: "right",
                tone: s.step === 0 ? "danger" : s.step === 1 ? "done" : "dark",
                label: s.rightActor,
                sub: s.rightSub,
                lift: !left,
              },
            ],
          },
          {
            label: ko ? "커널 파이프 판정" : "Kernel pipe outcome",
            boxes: [
              {
                id: "kernel",
                tone: s.verdictTone,
                label: s.pipeStateMain,
                sub: s.pipeStateSub,
                lift: true,
              },
            ],
          },
        ]}
        links={[
          {
            from: left ? "left" : "right",
            to: "kernel",
            tone: s.verdictTone === "idle" ? "active" : s.verdictTone,
          },
        ]}
      />
    );
  },
);
