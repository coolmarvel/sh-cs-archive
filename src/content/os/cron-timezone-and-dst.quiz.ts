// "cron 의 시간대와 서머타임" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CRON_TIMEZONE_AND_DST_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버의 시간대는 UTC 다. 서울의 월요일 아침 8시에 돌리려면?",
      en: "The server is set to UTC. Which line runs on Monday at 08:00 in Seoul?",
    },
    choices: [
      { ko: "0 8 * * 1", en: "0 8 * * 1" },
      { ko: "0 23 * * 1", en: "0 23 * * 1" },
      { ko: "0 17 * * 1", en: "0 17 * * 1" },
      { ko: "0 23 * * 0", en: "0 23 * * 0" },
    ],
    answer: 3,
    explanation: {
      ko: "서울에서 9시간을 빼면 일요일 23시다. 시만 고치고 요일을 그대로 두면 하루 늦은 화요일 아침에 돈다.",
      en: "Nine hours before Monday 08:00 is Sunday 23:00. If you change only the hour and leave the weekday, the job runs a day late, on Tuesday morning.",
    },
  },
  {
    prompt: {
      ko: "UTC 서버에서 표의 맨 위에 TZ=Asia/Seoul, 아래에 0 9 * * * /opt/app/report.sh 를 적었다. 데비안 cron 은 언제 돌리나?",
      en: "On a UTC server the table starts with TZ=Asia/Seoul, followed by 0 9 * * * /opt/app/report.sh. When does Debian's cron run it?",
    },
    choices: [
      { ko: "서울의 저녁 6시", en: "At 18:00 in Seoul" },
      { ko: "서울의 아침 9시", en: "At 09:00 in Seoul" },
      { ko: "서울의 0시", en: "At midnight in Seoul" },
      { ko: "돌리지 않는다. 잘못된 줄이다", en: "Never; the line is invalid" },
    ],
    answer: 0,
    explanation: {
      ko: "cron 은 서버의 시간대로만 센다. UTC 9시가 서울의 저녁 6시다. TZ 는 띄운 명령에 전해져, report.sh 안에서 찍는 시각만 서울 시각이 된다.",
      en: "cron counts only in the server's zone, and 09:00 UTC is 18:00 in Seoul. TZ is passed on to the command, so only the times printed by report.sh are Seoul times.",
    },
  },
  {
    prompt: {
      ko: "시간대가 뉴욕인 서버에 30 2 * * * 작업이 있다. 02:00 이 곧바로 03:00 이 되는 날에는?",
      en: "A server set to New York has a job at 30 2 * * *. What happens on the day when 02:00 becomes 03:00?",
    },
    choices: [
      { ko: "그날은 돌지 않는다", en: "It does not run that day" },
      { ko: "03:30 에 돈다", en: "It runs at 03:30" },
      { ko: "03:00 이 되자마자 돈다", en: "It runs as soon as it is 03:00" },
      { ko: "두 번 돈다", en: "It runs twice" },
    ],
    answer: 2,
    explanation: {
      ko: "cron 은 시계가 3시간 안쪽으로 뛴 것을 보면, 정해진 때의 작업 가운데 건너뛴 것을 바로 돌린다. 그래서 하루 한 번의 약속이 지켜진다.",
      en: "When cron sees a jump of under three hours, it immediately runs the skipped jobs that have a fixed time. The promise of one run a day is kept.",
    },
  },
  {
    prompt: {
      ko: "02:00 이 다시 01:00 이 되는 밤, 01:30 에 두 번 도는 것은?",
      en: "On the night when 02:00 becomes 01:00 again, which job runs at both 01:30s?",
    },
    choices: [
      { ko: "30 1 * * *", en: "30 1 * * *" },
      { ko: "*/30 * * * *", en: "*/30 * * * *" },
      { ko: "둘 다", en: "Both" },
      { ko: "둘 다 아니다", en: "Neither" },
    ],
    answer: 1,
    explanation: {
      ko: "분 칸이나 시 칸이 별로 시작하는 작업은 새 시각을 그냥 따른다. 정해진 때의 작업은 이미 돌았으므로 다시 돌리지 않는다.",
      en: "A job whose minute or hour field starts with a star simply follows the new time. The job with a fixed time has already run and is not run again.",
    },
  },
];
