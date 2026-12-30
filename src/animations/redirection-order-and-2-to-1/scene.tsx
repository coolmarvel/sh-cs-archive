"use client";

// 순서가 중요하다: > out 2>&1 대 2>&1 > out (레슨 redirection-order-and-2-to-1).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  {
    ko: "리다이렉션 순서 비교: > out 2>&1 대 2>&1 > out",
    en: "Redirection order: > out 2>&1 vs 2>&1 > out",
  },
  { scenarios, describe },
  (s, _view, ko) => {
    const end = s.step === 3;
    const toFile = s.fd2 === "out.txt";
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: s.stepTitle,
            boxes: [
              { id: "fd0", tone: "dark", label: "fd 0 (in)", sub: s.fd0 },
              { id: "fd1", tone: s.t1, label: "fd 1 (out)", sub: s.fd1, lift: s.t1 !== "dark" },
              { id: "fd2", tone: s.t2, label: "fd 2 (err)", sub: s.fd2, lift: s.t2 !== "dark" },
            ],
          },
          {
            label: ko ? "최종 출력 목적지" : "Output destinations",
            boxes: [
              {
                id: "file",
                tone:
                  s.fd1 !== "out.txt" ? "dark" : end && s.mode === "file-first" ? "done" : "active",
                label: "out.txt",
                sub: s.outContent,
                lift: end,
              },
              {
                id: "tty",
                tone: s.ttyContent === "ERR" ? "danger" : "dark",
                label: ko ? "터미널 (tty)" : "Terminal (tty)",
                sub: s.ttyContent,
                lift: s.ttyContent === "ERR",
              },
            ],
          },
        ]}
        links={[
          s.fd1 === "out.txt" && { from: "fd1", to: "file" },
          s.t2 !== "dark" && {
            from: "fd2",
            to: toFile ? "file" : "tty",
            tone: toFile && end ? "done" : s.t2 === "danger" ? "danger" : "focus",
          },
        ]}
      />
    );
  },
);
