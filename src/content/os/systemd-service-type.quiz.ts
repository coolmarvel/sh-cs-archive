// "Type=" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_SERVICE_TYPE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "Type=simple 인 서비스의 ExecStart= 에 없는 파일을 적었다. systemctl start 의 결과는?",
      en: "A Type=simple service has a missing file in ExecStart=. What does systemctl start report?",
    },
    choices: [
      { ko: "바로 오류를 알리고 멈춘다", en: "It reports an error right away" },
      {
        ko: "성공을 알리고, 서비스는 곧 failed 가 된다",
        en: "Success, and the service turns failed a moment later",
      },
      { ko: "파일이 생길 때까지 기다린다", en: "It waits until the file appears" },
      {
        ko: "성공을 알리고 서비스도 active 로 남는다",
        en: "Success, and the service stays active",
      },
    ],
    answer: 1,
    explanation: {
      ko: "simple 은 프로세스를 만든 바로 뒤에 시작을 마쳤다고 친다. 파일을 실행하려다 실패하는 것은 그다음이다. exec 라면 실행까지 확인하므로 시작 명령이 실패를 알린다.",
      en: "simple counts the start as complete right after the process is created, and the failed attempt to execute the file comes later. exec also waits for the execution, so the start command reports the failure.",
    },
  },
  {
    prompt: {
      ko: "app 은 Type=exec 이고 켜진 뒤 준비에 몇 초가 걸린다. next 는 After=app.service 인데 접속을 거절당했다. 까닭은?",
      en: "app is Type=exec and needs a few seconds to get ready. next has After=app.service, yet its connection is refused. Why?",
    },
    choices: [
      { ko: "After= 는 멈출 때만 쓰인다", en: "After= is used only when stopping" },
      { ko: "app 이 failed 가 되었다", en: "app has become failed" },
      { ko: "next 가 app 보다 먼저 시작했다", en: "next started before app" },
      {
        ko: "exec 는 실행된 때까지만 기다리고 준비된 때는 모른다",
        en: "exec waits until execution and knows nothing about readiness",
      },
    ],
    answer: 3,
    explanation: {
      ko: "After= 는 앞 유닛이 시작을 마칠 때까지 기다린다. exec 에서는 프로그램이 실행된 때다. 포트를 열 때까지 기다리게 하려면 notify 로 알리거나 ExecStartPost= 에서 확인한다.",
      en: "After= waits until the start of the other unit is complete, which for exec means the program has been executed. To wait for the open port, use notify or check for it in ExecStartPost=.",
    },
  },
  {
    prompt: {
      ko: "Type=notify 인 서비스가 시작을 마친 것으로 치는 때는?",
      en: "When does the start of a Type=notify service count as complete?",
    },
    choices: [
      {
        ko: "프로그램이 READY=1 을 보낸 때",
        en: "When the program sends READY=1",
      },
      { ko: "프로세스가 만들어진 때", en: "When the process is created" },
      { ko: "프로세스가 끝난 때", en: "When the process ends" },
      { ko: "90초가 지난 때", en: "When 90 seconds have passed" },
    ],
    answer: 0,
    explanation: {
      ko: "준비가 끝난 때를 아는 것은 프로그램뿐이라, 프로그램이 systemd 의 소켓에 READY=1 을 보낸다. 90초는 알림이 끝내 오지 않을 때 실패로 치는 기본 제한 시간이다.",
      en: "Only the program knows when it is ready, so it sends READY=1 to systemd's socket. 90 seconds is the default limit after which a missing message counts as a failure.",
    },
  },
  {
    prompt: {
      ko: "데이터베이스를 옮기는 작업이 다 끝난 다음에 app 을 시작하게 하려고 한다. 옮기는 작업의 유닛에 적을 Type= 은?",
      en: "app must start only after a database migration has finished. Which Type= fits the migration's unit?",
    },
    choices: [
      { ko: "simple", en: "simple" },
      { ko: "exec", en: "exec" },
      { ko: "oneshot", en: "oneshot" },
      { ko: "forking", en: "forking" },
    ],
    answer: 2,
    explanation: {
      ko: "oneshot 은 프로세스가 끝나야 시작을 마친 것으로 친다. app 에 After= 를 적으면 작업이 끝난 다음에 시작한다. simple 이나 exec 라면 작업이 시작되자마자 app 도 시작한다.",
      en: "With oneshot the start is complete only when the process has ended, so an app with After= starts after the job is done. With simple or exec, app would start as soon as the job begins.",
    },
  },
];
