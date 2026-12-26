// "OnCalendar 의 달력 식" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_CALENDAR_EVENTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "OnCalendar=Fri *-*-01,15 12:00 은 언제 울리나?",
      en: "When does OnCalendar=Fri *-*-01,15 12:00 fire?",
    },
    choices: [
      { ko: "금요일마다, 그리고 1일과 15일마다", en: "On every Friday, and on every 1st and 15th" },
      { ko: "1일이나 15일이면서 금요일인 날", en: "On a 1st or 15th that is also a Friday" },
      { ko: "1일과 15일 바로 다음 금요일", en: "On the Friday right after the 1st and the 15th" },
      {
        ko: "요일과 날짜를 함께 적을 수 없어 거절된다",
        en: "Never; a weekday and a date cannot be combined",
      },
    ],
    answer: 1,
    explanation: {
      ko: "적은 것은 모두 맞아야 한다. 2026년 12월에는 1일과 15일이 화요일이라 한 번도 울리지 않고, 2027년 1월에는 둘 다 금요일이라 두 번 울린다.",
      en: "Everything written must match. In December 2026 the 1st and the 15th are Tuesdays, so it never fires; in January 2027 both are Fridays, so it fires twice.",
    },
  },
  {
    prompt: {
      ko: "crontab 의 @weekly 작업을 OnCalendar=weekly 로 옮겼다. 달라지는 것은?",
      en: "You move an @weekly job from a crontab to OnCalendar=weekly. What changes?",
    },
    choices: [
      { ko: "없다. 이름이 같으면 때도 같다", en: "Nothing; the same name means the same time" },
      { ko: "0시가 아니라 정오에 돈다", en: "It runs at noon instead of midnight" },
      {
        ko: "일요일 0시에서 월요일 0시로 바뀐다",
        en: "It moves from midnight on Sunday to midnight on Monday",
      },
      { ko: "금요일 0시로 바뀐다", en: "It moves to midnight on Friday" },
    ],
    answer: 2,
    explanation: {
      ko: "crontab 의 @weekly 는 0 0 * * 0, 곧 일요일 0시다. systemd 의 weekly 는 Mon *-*-* 00:00:00 이다. 일요일을 지키려면 Sun *-*-* 00:00 이라고 적는다.",
      en: "@weekly in a crontab is 0 0 * * 0, midnight on Sunday. weekly in systemd is Mon *-*-* 00:00:00. To keep Sunday, write Sun *-*-* 00:00.",
    },
  },
  {
    prompt: {
      ko: "달마다 마지막 날 23시에 한 번 돌리려면?",
      en: "Which expression fires once a month, at 23:00 on the last day?",
    },
    choices: [
      { ko: "*-*~01 23:00", en: "*-*~01 23:00" },
      { ko: "*-*-31 23:00", en: "*-*-31 23:00" },
      { ko: "*-*-28..31 23:00", en: "*-*-28..31 23:00" },
      { ko: "*-*-00 23:00", en: "*-*-00 23:00" },
    ],
    answer: 0,
    explanation: {
      ko: "물결표는 달의 끝에서 센다. 31 이라고 적으면 30일까지인 달을 건너뛰고, 28..31 은 한 달에 여러 번 울린다.",
      en: "The tilde counts from the end of the month. With 31, months of 30 days are skipped, and 28..31 fires several times a month.",
    },
  },
  {
    prompt: {
      ko: "금요일마다, 그리고 달마다 1일에도 정오에 돌리고 싶다. 어떻게 적나?",
      en: "A job should run at noon every Friday and also on the 1st of every month. How do you write that?",
    },
    choices: [
      { ko: "OnCalendar=Fri *-*-01 12:00 한 줄", en: "One line, OnCalendar=Fri *-*-01 12:00" },
      { ko: "timer 하나로는 할 수 없다", en: "It cannot be done with one timer" },
      {
        ko: "OnCalendar=Fri or *-*-01 12:00 한 줄",
        en: "One line, OnCalendar=Fri or *-*-01 12:00",
      },
      { ko: "OnCalendar= 을 두 줄로 나누어 적는다", en: "Two OnCalendar= lines" },
    ],
    answer: 3,
    explanation: {
      ko: "한 줄 안은 모두 맞아야 하고, 줄과 줄 사이는 하나만 맞아도 된다. 1일이 금요일이면 두 줄이 같은 때를 가리켜 한 번만 울린다.",
      en: "Within a line everything must match; between lines, one is enough. If the 1st is a Friday, both lines name the same moment and it fires once.",
    },
  },
];
