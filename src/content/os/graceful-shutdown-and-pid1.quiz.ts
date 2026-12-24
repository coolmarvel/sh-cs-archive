// "점잖게 끝내기: SIGTERM, 유예, SIGKILL 과 컨테이너 PID 1" 확인 퀴즈 (OS-007)
import type { QuizQuestion } from "@/lib/quiz";

export const GRACEFUL_SHUTDOWN_AND_PID1_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "docker stop 을 실행했을 때 컨테이너가 매번 10초 동안 멈춰 있다가 종료 코드 137 로 끝납니다. 가장 흔한 원인은?",
      en: "Every time you run docker stop, a container hangs for 10 seconds and then exits with code 137. What is the most common cause?",
    },
    choices: [
      {
        ko: "docker stop 은 원래 10초를 기다린 뒤 SIGTERM 을 보내기 때문이다.",
        en: "docker stop always waits 10 seconds before sending SIGTERM.",
      },
      {
        ko: "컨테이너 안에서는 SIGTERM 이 SIGSTOP 으로 바뀌기 때문이다.",
        en: "SIGTERM turns into SIGSTOP inside containers.",
      },
      {
        ko: "컨테이너 PID 1 에 SIGTERM 처리기가 없어(또는 셸이 전달하지 않아) SIGTERM 이 무시되고 10초 뒤 SIGKILL 로 강제 종료되었기 때문이다.",
        en: "Container PID 1 lacks a SIGTERM handler (or a wrapper shell does not forward it), so SIGTERM is ignored until SIGKILL fires after 10s.",
      },
      {
        ko: "종료 코드 137 은 정상 종료를 뜻하기 때문이다.",
        en: "Exit code 137 means normal success.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "리눅스 네임스페이스 PID 1 은 처리기 없는 시그널을 무시합니다. 그래서 SIGTERM 에 끝나지 않고 10초 유예가 지난 뒤 바깥 네임스페이스의 SIGKILL(128+9=137)로 종료됩니다.",
      en: "Namespace PID 1 ignores unhandled signals, stalling until the 10s grace period expires and outer SIGKILL terminates it with 137.",
    },
  },
  {
    prompt: {
      ko: "systemd 가 서비스를 멈출 때 SIGTERM 직후 SIGCONT 를 함께 보내는 이유는 무엇인가요?",
      en: "Why does systemd send SIGCONT right after SIGTERM when stopping a service?",
    },
    choices: [
      {
        ko: "SIGSTOP 등으로 멈춰 있는(T) 프로세스도 깨어나 SIGTERM 을 처리하고 스스로 종료할 수 있게 하려는 것이다.",
        en: "So any stopped (T) process wakes up to handle SIGTERM and exit cleanly.",
      },
      { ko: "SIGTERM 을 SIGKILL 로 승격시키기 위해서다.", en: "To upgrade SIGTERM into SIGKILL." },
      { ko: "좀비 프로세스(Z)를 즉시 되살리기 위해서다.", en: "To revive zombie (Z) processes." },
      { ko: "서비스를 다시 시작하기 위해서다.", en: "To restart the service immediately." },
    ],
    answer: 0,
    explanation: {
      ko: "systemd.kill(5) 에 따라 멈춰 있는(T) 프로세스는 SIGCONT 로 깨어나야 보류된 SIGTERM 을 처리하고 정리한 뒤 끝날 수 있습니다.",
      en: "Per systemd.kill(5), stopped processes need SIGCONT to resume and process the pending SIGTERM.",
    },
  },
  {
    prompt: {
      ko: "임시 파일을 지우는 trap 이 걸린 일꾼 스크립트에 kill -TERM 과 kill -KILL 을 각각 보냈을 때의 결과 비교로 옳은 것은?",
      en: "A worker script installs a TERM trap that deletes its temp file and exits 0. Comparing kill -TERM vs kill -KILL, which statement is right?",
    },
    choices: [
      {
        ko: "둘 다 임시 파일을 지우고 종료 코드 0 으로 끝난다.",
        en: "Both delete the temp file and exit 0.",
      },
      { ko: "kill -KILL 만 임시 파일을 지운다.", en: "Only kill -KILL deletes the temp file." },
      {
        ko: "kill -TERM 은 143, kill -KILL 은 0 으로 끝난다.",
        en: "kill -TERM exits 143 and kill -KILL exits 0.",
      },
      {
        ko: "kill -TERM 은 임시 파일을 지우고 0 으로 끝나지만, kill -KILL 은 임시 파일을 남긴 채 137 로 끝난다.",
        en: "kill -TERM deletes the temp file and exits 0, whereas kill -KILL leaves the file behind and exits 137.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "SIGTERM 은 처리기로 잡아 정리 후 exit 0 할 수 있지만, SIGKILL 은 잡을 수 없어 정리 코드가 돌지 못하고 128+9 = 137 로 끝납니다.",
      en: "SIGTERM runs the cleanup handler and exits 0, while uncatchable SIGKILL skips cleanup and yields 128+9 = 137.",
    },
  },
  {
    prompt: {
      ko: "컨테이너 PID 1 의 시그널 무시와 좀비 누적 문제를 한꺼번에 해결하려고 docker run 에 붙이는 옵션은?",
      en: "Which docker run flag places a tiny init at PID 1 to both forward signals and reap orphan zombies?",
    },
    choices: [
      { ko: "--rm", en: "--rm" },
      { ko: "--init", en: "--init" },
      { ko: "--detach", en: "--detach" },
      { ko: "--privileged", en: "--privileged" },
    ],
    answer: 1,
    explanation: {
      ko: "docker run --init 은 경량 init 프로세스(tini)를 컨테이너 PID 1 에 배치해 시그널을 자식 프로세스에 전달하고 좀비를 자동으로 거둡니다.",
      en: "docker run --init runs a lightweight init (tini) as PID 1 to forward signals to the app and automatically reap zombies.",
    },
  },
];
