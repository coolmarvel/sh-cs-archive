// "crontab 의 다섯 칸" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CRONTAB_FIVE_FIELDS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "crontab 의 줄이 */15 9-17 * * 1-5 로 시작한다. 지금은 금요일 18:00 이다. 이 줄은 지금 도나?",
      en: "A crontab line begins with */15 9-17 * * 1-5. It is Friday, 18:00. Does the line run now?",
    },
    choices: [
      { ko: "돈다. 17시 다음 정각까지는 담긴다", en: "Yes, the hour after 17 is still included" },
      { ko: "돌지 않는다. 시 18 이 9-17 밖이다", en: "No, hour 18 is outside 9-17" },
      { ko: "돌지 않는다. 분 0 이 */15 에 없다", en: "No, minute 0 is not part of */15" },
      { ko: "돌지 않는다. 금요일이 1-5 에 없다", en: "No, Friday is not part of 1-5" },
    ],
    answer: 1,
    explanation: {
      ko: "분 0 은 */15 에 들고 금요일은 5 라서 맞는다. 어긋난 것은 시뿐이지만, 이 줄은 한 칸만 어긋나도 돌지 않는다. 이날의 마지막 실행은 17:45 였다.",
      en: "Minute 0 belongs to */15 and Friday is 5, so both match. Only the hour does not, and for this line one mismatch is enough. The last run of the day was at 17:45.",
    },
  },
  {
    prompt: {
      ko: "분 칸에 */40 을 적었다. 실행 사이의 간격은?",
      en: "The minute field is */40. How far apart are the runs?",
    },
    choices: [
      { ko: "언제나 40분", en: "Always 40 minutes" },
      { ko: "언제나 20분", en: "Always 20 minutes" },
      { ko: "40분과 20분이 번갈아 나온다", en: "40 and 20 minutes, in turn" },
      { ko: "40 은 60 을 나누지 못해 거절된다", en: "It is refused because 40 does not divide 60" },
    ],
    answer: 2,
    explanation: {
      ko: "걸음은 지난 실행부터 센 시간이 아니라 칸의 값을 고르는 법이다. 0분과 40분이 골라지므로 0, 40, 다음 시간 0, 40 으로 이어진다.",
      en: "A step does not count from the last run; it picks values of the field. The picked minutes are 0 and 40, so the runs go 0, 40, then 0 and 40 of the next hour.",
    },
  },
  {
    prompt: {
      ko: "하루에 한 번, 새벽 2시에 돌리려고 * 2 * * * 로 적었다. 무슨 일이 일어나나?",
      en: "To run a job once a day at 2 a.m., somebody wrote * 2 * * *. What happens?",
    },
    choices: [
      { ko: "바란 대로 02:00 에 한 번 돈다", en: "It runs once at 02:00, as intended" },
      { ko: "저장할 때 거절된다", en: "It is refused when saved" },
      { ko: "2분마다 돈다", en: "It runs every two minutes" },
      { ko: "02:00 부터 02:59 까지 매분 돈다", en: "It runs every minute from 02:00 to 02:59" },
    ],
    answer: 3,
    explanation: {
      ko: "분 칸의 별은 모든 분이다. 시가 2 인 동안 매분 맞으므로 60번 돈다. 한 번만 돌리려면 0 2 * * * 로 적는다.",
      en: "A star in the minute field is every minute. While the hour is 2, every minute matches, so it runs 60 times. For a single run write 0 2 * * *.",
    },
  },
  {
    prompt: {
      ko: "초까지 여섯 칸을 적는 도구에서 쓰던 0 30 9 * * 1 을 그대로 crontab 에 옮겼다. 명령은 뒤에 붙였다. cron 은 어떻게 읽나?",
      en: "A line 0 30 9 * * 1 comes from a tool with six fields, seconds first. It was copied into a crontab with the command after it. How does cron read it?",
    },
    choices: [
      {
        ko: "시 칸이 30 이라 저장할 때 거절한다",
        en: "It refuses the line, because the hour field is 30",
      },
      { ko: "월요일 09:30 에 돌린다", en: "It runs it on Mondays at 09:30" },
      {
        ko: "초를 빼고 읽어 날마다 09:30 에 돌린다",
        en: "It drops the seconds and runs it daily at 09:30",
      },
      { ko: "30분마다 돌린다", en: "It runs it every 30 minutes" },
    ],
    answer: 0,
    explanation: {
      ko: "cron 은 앞의 다섯 칸을 분, 시, 일, 월, 요일로 읽는다. 둘째 칸 30 은 시로 쓸 수 없어 거절된다. 이번에는 운이 좋은 것이다. 값이 모두 범위 안에 들고 여섯째 칸이 별이 아니면 오류 없이 다른 뜻으로 저장된다.",
      en: "cron reads the first five as minute, hour, day, month and weekday. The second one, 30, is not a possible hour, so the line is refused. That is luck: when all values fit and the sixth field is not a star, the line is saved with another meaning and no error.",
    },
  },
];
