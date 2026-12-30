"use client";

// 경로 해석: 커널이 이름을 한 조각씩 따라가는 법 (레슨 linux-path-resolution).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "경로 해석: 마운트 건너기, 링크, 오류", en: "Path resolution: mounts, symlinks & errors" },
  { scenarios, describe },
  (s, _view, ko) => {
    const tone = s.verdictTone === "idle" ? "active" : s.verdictTone;
    if (s.mode === "walk-cross") {
      const crossing = s.step === 1 || s.step === 4;
      return (
        <Rooms
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              label: s.step <= 2 ? "/mnt/usb/photos/cat.jpg" : "/proc/self/status",
              boxes: s.tokens.map(({ text, tone: color }, i) => ({
                id: `part${i}`,
                label: text,
                tone: color,
                lift: color === "focus" || color === "violet" || color === "active",
              })),
            },
            {
              label: ko
                ? "현재 디렉터리와 파일 시스템 상태"
                : "Current directory & filesystem state",
              boxes: [
                {
                  id: "dir",
                  tone,
                  label: s.curDir,
                  sub: ko ? "현재 위치" : "current path",
                  lift: true,
                },
                {
                  id: "fs",
                  tone: crossing ? s.verdictTone : "dark",
                  label: s.curFs,
                  sub: s.actionText,
                  lift: crossing,
                },
              ],
            },
          ]}
        />
      );
    }
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "입력 조건과 경로" : "Starting context & path",
            boxes: [
              {
                id: "start",
                tone: "dark",
                label: s.inputStart,
                sub: ko ? "기준 / 대상" : "context",
              },
              {
                id: "path",
                tone: s.verdictTone,
                label: s.inputPath,
                sub: ko ? "해석할 경로" : "path",
                lift: true,
              },
            ],
          },
          {
            label: ko ? "커널 경로 해석 결과" : "Kernel path resolution outcome",
            boxes: [
              {
                id: "result",
                tone: s.verdictTone,
                label: s.resultMain,
                sub: s.resultSub,
                lift: true,
              },
            ],
          },
        ]}
        links={[{ from: "path", to: "result", tone }]}
      />
    );
  },
);
