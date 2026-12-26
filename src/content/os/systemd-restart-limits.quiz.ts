// "다시 띄우기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_RESTART_LIMITS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "켜지자마자 오류로 죽는 서비스에 Restart=on-failure 와 RestartSec=1 을 적었다. 횟수 제한은 기본값이다. 무슨 일이 일어나나?",
      en: "A service dies with an error right after starting. It has Restart=on-failure and RestartSec=1, and the start limit is the default. What happens?",
    },
    choices: [
      { ko: "한 번만 다시 띄우고 그만둔다", en: "It is restarted once, and that is all" },
      { ko: "1초마다 영원히 다시 띄운다", en: "It is restarted every second forever" },
      {
        ko: "다섯 번까지 시작하고 여섯 번째는 거절되어 failed 로 남는다",
        en: "It is started five times, the sixth start is refused, and it stays failed",
      },
      { ko: "다시 띄우지 않는다", en: "It is not restarted" },
    ],
    answer: 2,
    explanation: {
      ko: "1초씩 쉬면 10초 창 안에 다섯 번이 금세 찬다. 처음 시작도 한 번으로 세므로 다시 띄운 것은 네 번이고, 그다음 시작이 거절된다.",
      en: "With a rest of 1 second, five starts quickly fill the 10-second window. The first start counts as one, so there are four restarts, and the start after those is refused.",
    },
  },
  {
    prompt: {
      ko: "원인을 고치고 바로 systemctl start 를 했는데 Start request repeated too quickly 로 거절되었다. 바로 띄우려면?",
      en: "You fixed the cause, but systemctl start is refused with Start request repeated too quickly. How do you get it going right away?",
    },
    choices: [
      { ko: "systemctl enable 을 한다", en: "Run systemctl enable" },
      {
        ko: "systemctl reset-failed 를 한 다음 시작한다",
        en: "Run systemctl reset-failed, then start it",
      },
      { ko: "될 때까지 start 를 빠르게 되풀이한다", en: "Repeat start quickly until it works" },
      { ko: "컴퓨터를 다시 켜는 수밖에 없다", en: "Reboot, there is no other way" },
    ],
    answer: 1,
    explanation: {
      ko: "손으로 한 시작도 같은 창에서 센다. reset-failed 는 센 횟수를 지운다. 창이 지나기를 기다렸다가 시작해도 된다.",
      en: "Manual starts are counted in the same window. reset-failed clears the count. You could also wait until the window has passed.",
    },
  },
  {
    prompt: {
      ko: "Restart=always 인 서비스에 systemctl stop 을 했다. 그다음은?",
      en: "You run systemctl stop on a service with Restart=always. What follows?",
    },
    choices: [
      { ko: "0.1초 뒤 다시 뜬다", en: "It comes back after 0.1 seconds" },
      { ko: "failed 가 된다", en: "It becomes failed" },
      { ko: "stop 명령이 거절된다", en: "The stop command is refused" },
      { ko: "멈춘 채로 있다", en: "It stays stopped" },
    ],
    answer: 3,
    explanation: {
      ko: "Restart= 는 저절로 끝난 것에만 쓰인다. 사람이 systemctl 로 멈춘 것은 always 라도 다시 띄우지 않는다.",
      en: "Restart= applies only to services that ended by themselves. What was stopped through systemctl is not started again, even with always.",
    },
  },
  {
    prompt: {
      ko: "app 은 상대 서버에 붙지 못하면 오류로 끝난다. 상대가 몇 분씩 꺼지는 일이 있어도 app 이 결국 다시 뜨게 하려면?",
      en: "app ends with an error when it cannot reach another server. That server is sometimes down for minutes. How can app come back in the end?",
    },
    choices: [
      {
        ko: "쉬는 시간을 늘려 창 하나에 다섯 번이 차지 않게 한다",
        en: "Lengthen the rest so that five starts never fit into one window",
      },
      { ko: "RestartSec= 를 0 으로 줄인다", en: "Reduce RestartSec= to 0" },
      { ko: "Restart=no 로 바꾼다", en: "Change it to Restart=no" },
      { ko: "enable 을 두 번 한다", en: "Run enable twice" },
    ],
    answer: 0,
    explanation: {
      ko: "RestartSec=5 만 되어도 10초 창에 다섯 번이 들어가지 않아 제한에 걸리지 않는다. RestartSteps= 와 RestartMaxDelaySec= 로 점점 길게 쉬면 꺼진 상대를 자주 두드리지도 않는다.",
      en: "Even RestartSec=5 keeps five starts from fitting into the 10-second window, so the limit is never hit. With RestartSteps= and RestartMaxDelaySec= the rests grow, and the absent server is not hammered either.",
    },
  },
];
