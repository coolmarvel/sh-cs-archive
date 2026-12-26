// 운영체제 "예약 작업: cron 과 timer" 묶음 (plans/0005, plans/0006).
// 옛 레슨 cron-timers 를 언어 없이 작은 레슨과 새 장면으로 나누는 중이다. 다 나누면 옛 레슨을 빼고 그 주소를 이 묶음이 받는다.
import { group, lesson, type GroupEntry, type LessonEntry } from "../catalog-model";

export const cronGroup = (old: LessonEntry): GroupEntry =>
  group(
    "cron",
    { ko: "예약 작업: cron 과 timer", en: "Scheduled jobs: cron and timers" },
    {
      ko: "crontab 의 다섯 칸, 일 칸과 요일 칸의 규칙, 표가 사는 세 곳과 사용자, cron 이 주는 환경, 출력이 가는 곳, 겹쳐 도는 작업과 자물쇠, 시간대와 서머타임",
      en: "The five fields of a crontab line, how the two day fields combine, the three places for tables and their users, the environment cron gives a command, where its output goes, overlapping runs and locks, time zones and clock changes",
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
      lesson({
        slug: "cron-job-output",
        title: {
          ko: "출력은 어디로 가나: 메일과 버려짐",
          en: "Where the output goes: mailed or thrown away",
        },
        summary: {
          ko: "작업의 두 출력을 모아 보내는 메일, 메일 프로그램이 없을 때 버려지는 출력, 파일과 저널로 남기는 법, 돌았는지와 성공했는지를 따로 확인하기",
          en: "The mail that carries both outputs of a job, output thrown away when there is no mail program, keeping it in a file or the journal, and checking separately whether a job ran and whether it succeeded",
        },
        keywords: {
          ko: ["MAILTO", "로그", "표준 출력", "표준 오류", "2>&1", "MTA", "systemd-cat", "종료 값"],
          en: [
            "MAILTO",
            "log",
            "standard output",
            "standard error",
            "2>&1",
            "MTA",
            "systemd-cat",
            "exit status",
          ],
        },
        status: "published",
      }),
      lesson({
        slug: "cron-overlap-and-flock",
        title: {
          ko: "겹쳐 도는 작업과 flock: 하나만 돌게 하기",
          en: "Overlapping runs and flock: only one at a time",
        },
        summary: {
          ko: "앞의 실행을 기다리지 않는 cron, 겹치면 생기는 문제, 건너뛰는 flock -n 과 기다리는 flock, 표시 파일보다 나은 까닭",
          en: "cron does not wait for the run before, what goes wrong when runs overlap, flock -n that skips and flock that waits, and why it beats a marker file",
        },
        keywords: {
          ko: ["flock", "겹침", "중복 실행", "자물쇠", "잠금 파일", "동시 실행"],
          en: ["flock", "overlap", "overlapping runs", "lock", "lock file", "run once"],
        },
        status: "published",
      }),
      lesson({
        slug: "cron-timezone-and-dst",
        title: {
          ko: "cron 의 시간대와 서머타임: 서버의 시계 하나",
          en: "Time zones and clock changes: cron goes by one clock",
        },
        summary: {
          ko: "서버의 시간대 하나로 세는 cron, 9시간을 빼며 날짜와 요일이 바뀌는 함정, 시계가 앞으로 뛰는 밤과 뒤로 돌아가는 밤, UTC 로 두기",
          en: "cron counts in the one time zone of the server, the trap of dates and weekdays that shift with it, the nights when the clock jumps ahead or goes back, and keeping servers on UTC",
        },
        keywords: {
          ko: ["시간대", "타임존", "UTC", "서머타임", "TZ", "CRON_TZ", "timedatectl"],
          en: ["time zone", "UTC", "daylight saving time", "DST", "TZ", "CRON_TZ", "timedatectl"],
        },
        status: "published",
      }),
      old,
    ],
  );
