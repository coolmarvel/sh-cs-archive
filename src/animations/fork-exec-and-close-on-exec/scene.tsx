"use client";

// fork, exec 와 close-on-exec: fd 가 살아남을 때와 닫힐 때 (레슨 fork-exec-and-close-on-exec).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "fork 공유 오프셋과 exec 의 FD_CLOEXEC", en: "fork shared offsets & FD_CLOEXEC on exec" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "fork-share") {
      const tone = s.verdictTone === "idle" ? "active" : s.verdictTone;
      return (
        <Rooms
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              label: s.cmdLabel,
              boxes: [
                {
                  id: "one",
                  tone: s.step === 1 ? "focus" : s.step === 3 ? "danger" : "active",
                  label: "echo one",
                  sub: s.p1State,
                  lift: s.step === 1,
                },
                {
                  id: "two",
                  tone: s.step === 2 ? "done" : s.step === 3 ? "danger" : "dark",
                  label: "echo two",
                  sub: s.p2State,
                  lift: s.step === 2 || s.step === 3,
                },
              ],
            },
            {
              label: ko ? "출력 파일 f 의 내용" : "Contents of output file f",
              boxes: [
                {
                  id: "file",
                  tone: s.verdictTone,
                  label: `f: ${s.fileData}`,
                  sub:
                    s.step === 3
                      ? ko
                        ? "O_TRUNC 두 번"
                        : "truncated twice"
                      : ko
                        ? "공유 오프셋 이어쓰기"
                        : "shared offset",
                  lift: true,
                },
              ],
            },
          ]}
          links={[
            s.step <= 1 && { from: "one", to: "file", tone },
            s.step !== 1 && { from: "two", to: "file", tone },
          ]}
        />
      );
    }
    const shut = s.step >= 2;
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: s.phaseLabel,
            boxes: [
              {
                id: "fd3",
                label: "fd 3",
                sub: s.fd3Open ? "CLOEXEC=1" : "EBADF",
                tone: s.fd3Open ? "active" : "ghost",
                lift: s.fd3Open && s.step === 1,
                gone: shut,
              },
              {
                id: "fd4",
                label: "fd 4",
                sub: "CLOEXEC=0",
                tone: shut ? "violet" : "dark",
                dim: !s.fd4Open,
                lift: s.fd4Open && (s.step === 1 || s.step === 2),
              },
              {
                id: "fd5",
                label: "fd 5",
                sub: s.fd5Open ? s.fd5Sub : "-",
                tone: !s.fd5Open ? "ghost" : s.step === 1 ? "focus" : "violet",
                lift: s.fd5Open && (s.step === 1 || s.step === 2),
              },
              {
                id: "fd6",
                label: "fd 6",
                sub: s.fd6Open ? "dup3=1" : shut ? "EBADF" : "-",
                tone: s.fd6Open ? "done" : "ghost",
                lift: s.fd6Open && s.step === 1,
                gone: shut,
              },
            ],
          },
          {
            label: ko ? "execve 경계 규칙" : "execve boundary rule",
            boxes: [
              {
                id: "rule",
                tone: s.verdictTone,
                label: !shut
                  ? "O_CLOEXEC vs dup2 vs dup3"
                  : ko
                    ? "표시 켜짐(3, 6): 닫힘 / 4, 5: 유지"
                    : "marked 3,6: closed / 4,5: open",
                lift: true,
              },
            ],
          },
        ]}
      />
    );
  },
);
