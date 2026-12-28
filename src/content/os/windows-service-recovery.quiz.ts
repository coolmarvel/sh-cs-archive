import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SERVICE_RECOVERY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서비스가 디스크를 읽지 못하자 오류 코드를 적어 STOPPED 를 보고하고 멈췄다. 첫째 실패의 동작은 '서비스 다시 시작' 이고 나머지는 기본값이다. 어떻게 될까?",
      en: "A service cannot read the disk. It reports STOPPED with an error code and stops. The first action is to restart, and everything else is at its default. What happens?",
    },
    choices: [
      { ko: "곧바로 다시 뜬다", en: "It starts again at once" },
      { ko: "멈춘 채로 남는다", en: "It stays stopped" },
      { ko: "컴퓨터가 다시 켜진다", en: "The computer restarts" },
      { ko: "시작 유형이 사용 안 함으로 바뀐다", en: "Its start type becomes disabled" },
    ],
    answer: 1,
    explanation: {
      ko: "보고하고 멈췄으니 실패로 치지 않는다. '오류로 중지된 경우 작업 사용' 을 켜야 이것도 실패가 된다.",
      en: "It reported the stop, so this is not a failure. It counts only if 'Enable actions for stops with errors' is switched on.",
    },
  },
  {
    prompt: {
      ko: "세 칸이 다시 시작, 다시 시작, 동작하지 않음이다. 서비스가 10분 사이에 세 번 죽었고 횟수를 되돌리는 기간은 하루다. 지금 서비스는?",
      en: "The three boxes say restart, restart, no action. The service has crashed three times in 10 minutes, and the count is reset after one day. What is its state now?",
    },
    choices: [
      { ko: "세 번째로 다시 떠서 돌고 있다", en: "It was started a third time and is running" },
      { ko: "하루 뒤에 저절로 뜬다", en: "It will start by itself in a day" },
      { ko: "목록에서 지워졌다", en: "It was deleted from the list" },
      { ko: "멈춰 있다. 손으로 띄워야 한다", en: "It is stopped. Somebody has to start it" },
    ],
    answer: 3,
    explanation: {
      ko: "세 번째에는 셋째 칸을 본다. 하루가 지나면 횟수를 0 으로 볼 뿐이지 서비스를 띄워 주지는 않는다.",
      en: "The third failure uses the third box. The day only sets the count back to 0. It does not start the service.",
    },
  },
  {
    prompt: {
      ko: "웹 서버 서비스가 RUNNING 인데 아무 요청에도 답하지 않는다. 복구 탭에는 모두 '서비스 다시 시작' 이 적혀 있다. 왜 다시 뜨지 않을까?",
      en: "A web server is RUNNING but answers no request. All boxes on the Recovery tab say to restart the service. Why does nothing happen?",
    },
    choices: [
      {
        ko: "프로세스가 끝나지 않아 SCM 이 실패로 치지 않는다",
        en: "The process has not ended, so the SCM sees no failure",
      },
      { ko: "웹 서버는 복구할 수 없는 종류다", en: "Recovery does not work for web servers" },
      { ko: "로그인한 사람이 없다", en: "Nobody is logged on" },
      { ko: "실패 횟수가 너무 많다", en: "There were too many failures" },
    ],
    answer: 0,
    explanation: {
      ko: "SCM 은 프로세스가 끝나는 것만 본다. 멎은 서비스는 바깥에서 요청을 보내 보아야 알 수 있다.",
      en: "The SCM only notices that a process ends. To find one that hangs, send it a request from outside.",
    },
  },
  {
    prompt: {
      ko: "설정 파일이 틀려서 뜨자마자 죽는 서비스가 있다. 세 칸을 모두 다시 시작으로 두면?",
      en: "A service dies right after its start because its settings file is wrong. What if all three boxes say restart?",
    },
    choices: [
      { ko: "세 번째에는 제대로 뜬다", en: "It works at the third try" },
      { ko: "SCM 이 설정 파일을 고친다", en: "The SCM repairs the settings file" },
      { ko: "뜨고 죽기를 되풀이한다", en: "It starts and dies over and over" },
      { ko: "네 번째부터는 띄우지 않는다", en: "From the fourth time on it is not started" },
    ],
    answer: 2,
    explanation: {
      ko: "칸이 모자라면 마지막 칸을 되풀이한다. 다시 띄우기는 원인을 고치지 않는다. 이벤트 로그와 서비스의 로그에서 까닭을 찾는다.",
      en: "After the last box, its action is repeated. A restart does not repair the cause. Look for the reason in the event log and in the log of the service.",
    },
  },
];
