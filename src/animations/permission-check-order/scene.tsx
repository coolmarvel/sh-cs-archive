"use client";

// 한 부류만 본다: 커널의 권한 검사 순서 (레슨 permission-check-order).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "한 부류 검사 순서와 경로 길목 x", en: "One-class check order & path x" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "no-fallthrough")
      return (
        <Rooms
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              label: ko ? "접근하는 프로세스 자격" : "Process credentials",
              boxes: [
                {
                  id: "proc",
                  tone: s.ownerDenied ? "danger" : s.step === 1 ? "focus" : "active",
                  label: s.procLabel,
                  sub: s.procSub,
                },
              ],
            },
            {
              label: ko
                ? "파일 own (sh:dev 0060) 의 세 묶음"
                : "Three classes of own (sh:dev 0060)",
              boxes: [
                { id: "owner", ...s.ownerBox, lift: s.step >= 1 },
                { id: "group", ...s.groupBox },
                { id: "other", ...s.otherBox },
              ],
            },
          ]}
          links={[
            s.step >= 1 && { from: "proc", to: "owner", tone: "focus", blocked: s.ownerDenied },
          ]}
        />
      );
    // 길목에서 막히면 그다음 조각은 보지 않는다
    const stop = s.blockedHopIdx ?? s.hops.length;
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "열기 요청 프로세스" : "Opening process",
            boxes: [
              {
                id: "who",
                tone: s.blockedHopIdx === null ? "active" : "danger",
                label: s.whoLabel,
              },
            ],
          },
          {
            chain: true,
            fold: 2,
            label: ko
              ? "경로 조각별 x (마지막 파일은 r) 검사"
              : "Check x on each dir, r on final file",
            boxes: s.hops.map(({ id, path, info, tone }, i) => ({
              id,
              tone,
              label: path,
              sub: info,
              lift: tone === "focus" || tone === "danger" || (s.step === 2 && i === 3),
            })),
          },
        ]}
        links={s.hops.slice(1).map((hop, i) => ({
          from: s.hops[i].id,
          to: hop.id,
          tone: "done",
          blocked: i === stop,
          dashed: i > stop,
          active: i < stop,
        }))}
      />
    );
  },
);
