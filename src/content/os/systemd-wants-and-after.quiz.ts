// "Wants= 와 After=" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_WANTS_AND_AFTER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "app.service 에 After=db.service 만 적었다. db 가 멈춰 있을 때 systemctl start app 을 하면?",
      en: "app.service has only After=db.service. db is stopped. What does systemctl start app do?",
    },
    choices: [
      { ko: "db 를 먼저 띄우고 app 을 띄운다", en: "It starts db first, then app" },
      { ko: "db 와 app 을 동시에 띄운다", en: "It starts db and app together" },
      { ko: "db 가 없으므로 거절한다", en: "It refuses, because db is not there" },
      { ko: "app 만 띄운다. db 는 그대로 멈춰 있다", en: "It starts only app. db stays stopped" },
    ],
    answer: 3,
    explanation: {
      ko: "After= 는 둘 다 시작할 때의 순서만 정한다. db 를 부르는 말이 아니므로 app 만 시작한다. 함께 띄우려면 Wants=db.service 도 적는다.",
      en: "After= only sets the order for when both are starting. It does not call db, so only app starts. To start db too, add Wants=db.service.",
    },
  },
  {
    prompt: {
      ko: "app.service 에 Wants=db.service 만 적고 After= 를 빠뜨렸다. 무슨 일이 생길 수 있나?",
      en: "app.service has Wants=db.service but no After=. What can happen?",
    },
    choices: [
      {
        ko: "둘이 동시에 시작해, db 가 준비되기 전에 app 이 접속하다 거절당한다",
        en: "Both start together, and app is refused because it connects before db is ready",
      },
      { ko: "db 가 뜨지 않는다", en: "db is not started" },
      { ko: "app 이 영원히 기다린다", en: "app waits forever" },
      { ko: "유닛 파일이 틀렸다는 오류가 난다", en: "The unit file is reported as wrong" },
    ],
    answer: 0,
    explanation: {
      ko: "부르기에는 순서가 들어 있지 않다. 순서를 적지 않은 유닛들은 동시에 시작한다. 그래서 같은 이름을 Wants= 와 After= 에 함께 적는 일이 많다.",
      en: "An invitation contains no order, and units without an order start at the same time. That is why the same name is so often written in both Wants= and After=.",
    },
  },
  {
    prompt: {
      ko: "app 에 Wants=db.service 와 After=db.service 를 적었는데 db 가 시작하다 실패했다. app 은?",
      en: "app has Wants=db.service and After=db.service, and db fails to start. What about app?",
    },
    choices: [
      { ko: "시작하지 않는다", en: "It does not start" },
      { ko: "db 를 고칠 때까지 기다린다", en: "It waits until db is repaired" },
      { ko: "그래도 시작한다", en: "It starts anyway" },
      { ko: "시작했다가 바로 멈춘다", en: "It starts and is stopped at once" },
    ],
    answer: 2,
    explanation: {
      ko: "After= 는 성공이든 실패든 시작이 끝나기를 기다릴 뿐이고, Wants= 는 상대가 실패해도 이쪽을 막지 않는다. 막으려면 Requires= 와 After= 를 함께 적는다.",
      en: "After= only waits for the start to be over, whether it succeeded or not, and Wants= does not hold this unit back when the other fails. To hold it back, write Requires= together with After=.",
    },
  },
  {
    prompt: {
      ko: "app 에 After=db.service 가 있다. 둘 다 도는 컴퓨터를 끄면 멈추는 순서는?",
      en: "app has After=db.service and both are running. In which order do they stop at shutdown?",
    },
    choices: [
      { ko: "db 가 먼저, 그다음 app", en: "db first, then app" },
      { ko: "app 이 먼저, 그다음 db", en: "app first, then db" },
      { ko: "언제나 동시에", en: "Always at the same time" },
      { ko: "이름의 가나다 순서대로", en: "In alphabetical order" },
    ],
    answer: 1,
    explanation: {
      ko: "멈출 때는 시작한 순서의 거꾸로다. app 이 다 멈춘 다음에 db 가 멈추므로, app 은 정리하는 동안에도 db 를 쓸 수 있다.",
      en: "Stopping reverses the starting order. db stops only after app has stopped, so app can still use db while it cleans up.",
    },
  },
];
