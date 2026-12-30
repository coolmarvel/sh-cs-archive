"use client";

// 주요 디렉터리: /, /etc, /usr, /var, /home, /run (레슨 fhs-key-directories).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

const DIRS = [
  { path: "/etc", ko: "설정", en: "config", tone: "active" },
  { path: "/var/log", ko: "로그", en: "logs", tone: "focus" },
  { path: "/var/lib", ko: "상태", en: "state", tone: "violet" },
  { path: "/run", ko: "실행중", en: "runtime", tone: "done" },
] as const;

export default scene(
  { ko: "FHS 디렉터리 역할과 재부팅 보존 규칙", en: "FHS directory roles & reboot rules" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "by-role" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "서비스 프로그램(webd)의 파일" : "Files of a service (webd)",
            boxes: [
              {
                id: "file",
                tone: s.verdictTone === "idle" ? "active" : s.verdictTone,
                label: s.artifactLabel,
                sub: s.artifactSub,
              },
            ],
          },
          {
            label: ko ? "FHS 역할별 표준 디렉터리" : "FHS standard directories by role",
            boxes: DIRS.map((dir, i) => ({
              id: `dir${i}`,
              label: dir.path,
              sub: ko ? dir.ko : dir.en,
              tone: s.step === 4 ? "done" : s.targetIdx === i ? dir.tone : "dark",
              lift: s.targetIdx === i,
            })),
          },
        ]}
        links={[
          s.targetIdx !== -1 && {
            from: "file",
            to: `dir${s.targetIdx}`,
            tone: s.verdictTone === "idle" ? "active" : s.verdictTone,
          },
        ]}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label:
              s.step === 0
                ? ko
                  ? "재부팅 전 임시 파일 상태"
                  : "Temp files before reboot"
                : ko
                  ? "재부팅 뒤 임시 파일 상태"
                  : "Temp files after reboot",
            boxes: [
              {
                id: "run",
                tone: s.runAlive ? "active" : "ghost",
                label: "/run",
                sub: s.runAlive ? "app.pid" : ko ? "비워짐" : "cleared",
                gone: !s.runAlive,
              },
              {
                id: "tmp",
                tone: s.tmpAlive ? "active" : "ghost",
                label: "/tmp",
                sub: s.tmpAlive ? "work.tmp" : ko ? "비우기 권장" : "may clear",
                gone: !s.tmpAlive,
              },
              {
                id: "vartmp",
                tone: s.step === 3 ? "done" : "active",
                label: "/var/tmp",
                sub: s.step === 0 ? "draft.tmp" : ko ? "유지됨" : "kept!",
                lift: s.step === 3,
              },
            ],
          },
          {
            label: ko ? "FHS 3.0 부팅 시 보존 규칙" : "FHS 3.0 boot persistence rules",
            boxes: [
              {
                id: "rule-run",
                tone: s.step === 1 ? "danger" : "dark",
                label: ko ? "반드시 비움" : "Must clear",
                sub: "tmpfs",
                lift: s.step === 1,
              },
              {
                id: "rule-tmp",
                tone: s.step === 2 ? "focus" : "dark",
                label: ko ? "비우기 권장" : "Rec. clear",
                sub: ko ? "보존 미보장" : "no promise",
                lift: s.step === 2,
              },
              {
                id: "rule-vartmp",
                tone: s.step === 3 ? "done" : "dark",
                label: ko ? "삭제 금지" : "Must keep",
                sub: ko ? "재부팅 보존" : "survives",
                lift: s.step === 3,
              },
            ],
          },
        ]}
      />
    ),
);
