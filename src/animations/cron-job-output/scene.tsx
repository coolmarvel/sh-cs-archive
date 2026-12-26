"use client";

// cron 작업의 출력이 가는 곳 (OS-012). 맨 위가 표에 적은 명령, 왼쪽부터 작업, cron 이 모은 것, 마지막에 닿는 세 곳이다.
// 출력 두 줄이 칸에서 칸으로 옮겨 간다. 청록이 표준 출력, 빨강이 표준 오류다.
import { Block, ScenePlayer, Zone, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  commandOf,
  describe,
  journalOf,
  scenarios,
  type OutputState,
  type Spot,
  type Stream,
} from "./frames";

const SPOTS: readonly Spot[] = ["job", "cron", "mail", "gone", "file"];

function Output({ s, v, ko }: { s: OutputState; v: StageView; ko: boolean }) {
  const box: Record<Spot, { x: number; y: number; w: number; h: number }> = v.narrow
    ? {
        job: { x: 200, y: 122, w: 356, h: 62 },
        cron: { x: 200, y: 194, w: 356, h: 62 },
        mail: { x: 200, y: 266, w: 356, h: 62 },
        gone: { x: 200, y: 338, w: 356, h: 62 },
        file: { x: 200, y: 410, w: 356, h: 62 },
      }
    : {
        job: { x: 184, y: 276, w: 256, h: 140 },
        cron: { x: 474, y: 276, w: 256, h: 140 },
        mail: { x: 776, y: 148, w: 272, h: 122 },
        gone: { x: 776, y: 282, w: 272, h: 122 },
        file: { x: 776, y: 416, w: 272, h: 122 },
      };
  const label: Record<Spot, string> = ko
    ? {
        job: "report.sh 가 찍은 것",
        cron: "cron 이 모은 것",
        mail: s.mailer ? "주인 app 의 메일" : "메일: 보낼 프로그램 없음",
        gone: "버려짐",
        file: "report.log 파일",
      }
    : {
        job: "printed by report.sh",
        cron: "collected by cron",
        mail: s.mailer ? "mail to the owner, app" : "mail: no program for it",
        gone: "thrown away",
        file: "the file report.log",
      };
  const used = (spot: Spot) => s.spots.out === spot || s.spots.err === spot;
  const line = (stream: Stream, i: number) => {
    const b = box[s.spots[stream]];
    return (
      <Block
        key={stream}
        x={v.pick(b.x, b.x + (i ? 86 : -86))}
        y={v.pick(b.y - 4 + i * 42, b.y + 10)}
        w={v.pick(216, 158)}
        h={v.pick(32, 28)}
        depth={v.pick(6, 5)}
        size={v.pick(17, 12.5)}
        label={stream === "out" ? "120 rows saved" : "disk 91% full"}
        tone={stream === "out" ? "teal" : "danger"}
        after={i}
      />
    );
  };
  return (
    <>
      <Block
        key="command"
        x={v.pick(329, 200)}
        y={v.pick(124, 46)}
        w={v.pick(546, 356)}
        h={v.pick(76, 52)}
        size={v.pick(22, 14)}
        label={commandOf(s)}
        sub={ko ? "crontab 의 명령 칸" : "the command column of the crontab"}
        tone="violet"
      />
      {SPOTS.map((spot) => (
        <Zone
          key={spot}
          {...box[spot]}
          label={label[spot]}
          size={v.pick(17, 12.5)}
          tone={spot === "gone" ? "danger" : spot === "file" || spot === "mail" ? "done" : "active"}
          on={used(spot)}
        />
      ))}
      {v.narrow ? null : (
        <Block
          key="journal"
          x={329}
          y={430}
          w={546}
          h={76}
          size={17}
          label={journalOf(s)}
          sub={ko ? "저널에 남은 줄" : "what the journal says"}
          tone="dark"
        />
      )}
      {line("out", 0)}
      {line("err", 1)}
    </>
  );
}

export function CronJobOutputScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "cron 작업의 출력이 가는 곳" : "Where the output of a cron job goes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => Output({ s, v, ko })}
    </ScenePlayer>
  );
}
