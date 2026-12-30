"use client";

// 파일 서술자: 번호표와 열린 파일 설명 (레슨 file-descriptors-and-open-table).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "fd 3계층 오프셋 공유와 최소 빈 번호", en: "FD 3-layer offset sharing & lowest free fd" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "three-layers") {
      // 지금 쓰는 쪽의 색이 서술자에서 파일까지 이어진다
      const now = s.step === 2 ? "danger" : s.step === 4 ? "done" : null;
      const link = s.sharedLink ? "violet" : "active";
      return (
        <Rooms
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              label: ko ? "프로세스 fd 표 (번호 -> 참조)" : "Per-process fd table (slot -> ref)",
              boxes: [
                {
                  id: "fd3",
                  tone: s.step === 1 ? "focus" : link,
                  label: s.fd3Label,
                  sub: "write AAAA",
                  lift: s.step === 1 || s.step === 3,
                },
                {
                  id: "fd4",
                  tone: now ?? link,
                  label: s.fd4Label,
                  sub: "write BB",
                  lift: s.step === 2 || s.step === 4,
                },
              ],
            },
            {
              label: ko
                ? "커널 열린 파일 설명 (오프셋 보유)"
                : "Kernel open file description (offset)",
              boxes: [
                {
                  id: "a",
                  tone: s.step === 4 ? "done" : s.step === 1 ? "focus" : link,
                  label: s.ofdALabel,
                  sub: s.sharedLink
                    ? ko
                      ? "공유 책갈피"
                      : "shared bookmark"
                    : ko
                      ? "독립 오프셋"
                      : "own offset",
                  lift: s.step === 1 || s.sharedLink,
                },
                {
                  id: "b",
                  tone: !s.ofdBVisible ? "ghost" : s.step === 2 ? "danger" : "active",
                  label: s.ofdBLabel,
                  sub: !s.ofdBVisible ? "-" : ko ? "별도 오프셋" : "own offset",
                  lift: s.step === 2,
                },
              ],
            },
            {
              bare: true,
              boxes: [
                {
                  id: "file",
                  tone: now ?? "dark",
                  label: `inode data: ${s.fileBytes}`,
                  lift: now !== null,
                },
              ],
            },
          ]}
          links={[
            { from: "fd3", to: "a", tone: link },
            { from: "fd4", to: s.sharedLink ? "a" : "b", tone: now ?? link },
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
            label: ko
              ? "프로세스 fd 표 (0 ~ 3, 예시 한도 4)"
              : "Process fd table (0..3, example limit 4)",
            boxes: s.slots.map(({ fd, target, tone }) => ({
              id: `fd${fd}`,
              tone,
              label: `fd ${fd}`,
              sub: target,
              lift: tone === "active" || tone === "danger",
            })),
          },
          {
            chain: true,
            label: ko ? "시스템 호출과 커널 반환" : "System call & kernel result",
            boxes: [
              { id: "call", tone: "dark", label: s.callText, sub: ko ? "호출" : "syscall" },
              {
                id: "return",
                tone: s.verdictTone,
                label: s.returnText,
                sub: ko ? "결과" : "result",
                lift: s.step > 0,
              },
            ],
          },
        ]}
        links={[
          {
            from: "call",
            to: "return",
            tone: s.verdictTone === "idle" ? "active" : s.verdictTone,
            active: s.step > 0,
          },
        ]}
      />
    );
  },
);
