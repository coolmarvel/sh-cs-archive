// 운영체제 "예약 작업: cron 과 timer" 묶음 (plans/0005, plans/0006).
// 옛 레슨 cron-timers 를 언어 없이 작은 레슨과 새 장면으로 나누는 중이다. 다 나누면 옛 레슨을 빼고 그 주소를 이 묶음이 받는다.
import { group, lesson, type GroupEntry, type LessonEntry } from "../catalog-model";

export const cronGroup = (old: LessonEntry): GroupEntry =>
  group(
    "cron",
    { ko: "예약 작업: cron 과 timer", en: "Scheduled jobs: cron and timers" },
    {
      ko: "crontab 의 다섯 칸, 일 칸과 요일 칸의 규칙, 표가 사는 세 곳과 사용자, cron 이 명령에 주는 환경",
      en: "The five fields of a crontab line, how the two day fields combine, the three places for tables and their users, and the environment cron gives a command",
    },
    [
      lesson({
        slug: "crontab-five-fields",
        title: {
          ko: "crontab 의 다섯 칸: 매분 시각을 맞춰 본다",
          en: "The five fields of a crontab: compared every minute",
        },
        summary: {
          ko: "분 시 일 월 요일의 다섯 칸, 별과 범위와 목록과 걸음, 다음 실행 시각 찾기, @daily 같은 줄임말, 여섯 칸짜리 줄을 옮겨 올 때의 함정",
          en: "Minute, hour, day, month and weekday; stars, ranges, lists and steps; finding the next run; short names such as @daily; and the trap of copying a six-field line",
        },
        keywords: {
          ko: [
            "cron",
            "crontab",
            "크론",
            "예약 작업",
            "스케줄링",
            "다섯 칸",
            "*/15",
            "@reboot",
            "@daily",
          ],
          en: [
            "cron",
            "crontab",
            "scheduled job",
            "schedule",
            "five fields",
            "*/15",
            "@reboot",
            "@daily",
          ],
        },
        status: "published",
      }),
      lesson({
        slug: "cron-day-fields",
        title: {
          ko: "일 칸과 요일 칸: 하나만 맞아도 돈다",
          en: "Day and weekday fields: one match is enough",
        },
        summary: {
          ko: "날짜를 정하는 두 칸을 함께 적었을 때의 규칙, 첫 글자가 별이면 둘 다 맞아야 하는 까닭, 매달 첫 금요일을 적는 법",
          en: "How the two fields that choose the day combine, why both must match when one starts with a star, and how to write the first Friday of each month",
        },
        keywords: {
          ko: ["요일", "일 칸", "요일 칸", "OR", "첫 금요일", "*/2", "crontab"],
          en: ["weekday", "day of month", "day of week", "OR", "first Friday", "*/2", "crontab"],
        },
        status: "published",
      }),
      lesson({
        slug: "crontab-files-and-users",
        title: {
          ko: "crontab 이 사는 세 곳: 누구로 도나",
          en: "Three places for a crontab: who runs the job",
        },
        summary: {
          ko: "개인 표와 /etc/crontab, /etc/cron.d 의 차이, 시스템 표에만 있는 사용자 칸, 파일이 통째로 무시되는 까닭, 고친 표를 다시 읽는 때, cron.daily",
          en: "Personal tables, /etc/crontab and /etc/cron.d; the user column that only system tables have; why a whole file is ignored; when a changed table is read again; and cron.daily",
        },
        keywords: {
          ko: [
            "crontab -e",
            "crontab -r",
            "/etc/crontab",
            "/etc/cron.d",
            "cron.daily",
            "run-parts",
            "사용자 칸",
          ],
          en: [
            "crontab -e",
            "crontab -r",
            "/etc/crontab",
            "/etc/cron.d",
            "cron.daily",
            "run-parts",
            "user column",
          ],
        },
        status: "published",
      }),
      lesson({
        slug: "cron-job-environment",
        title: {
          ko: "cron 이 주는 환경: 터미널에서는 되던 명령",
          en: "The environment cron provides: it worked in my terminal",
        },
        summary: {
          ko: "로그인 셸을 거치지 않아 짧은 PATH, 고치는 법 셋, bash 가 아닌 /bin/sh, 명령 칸의 % 가 줄바꿈이 되는 규칙",
          en: "A short PATH because there is no login shell, three ways to fix it, /bin/sh instead of bash, and the rule that turns % into a newline",
        },
        keywords: {
          ko: [
            "PATH",
            "환경 변수",
            "not found",
            "로그인 셸",
            ".profile",
            "SHELL",
            "퍼센트",
            "crontab",
          ],
          en: [
            "PATH",
            "environment variable",
            "not found",
            "login shell",
            ".profile",
            "SHELL",
            "percent sign",
            "crontab",
          ],
        },
        status: "published",
      }),
      old,
    ],
  );
