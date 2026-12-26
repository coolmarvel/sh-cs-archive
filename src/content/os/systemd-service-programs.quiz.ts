// "어떻게 끝나야 깨끗한가" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_SERVICE_PROGRAMS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "app 은 SIGTERM 을 받으면 정리를 다 마치고 종료 값 143 으로 끝난다. systemctl stop 을 한 뒤 상태가 failed 인 까닭은?",
      en: "On SIGTERM, app tidies up completely and exits with 143. Why is its state failed after systemctl stop?",
    },
    choices: [
      { ko: "정리가 제시간에 끝나지 않아서", en: "The tidying did not finish in time" },
      {
        ko: "0 이 아닌 종료 값이라 실패로 보아서",
        en: "The exit value is not 0, so it counts as a failure",
      },
      { ko: "SIGTERM 은 언제나 실패라서", en: "SIGTERM always means a failure" },
      { ko: "stop 명령이 실패해서", en: "The stop command failed" },
    ],
    answer: 1,
    explanation: {
      ko: "systemd 는 정리를 잘했는지 알 수 없고 종료 값만 본다. 143 이 정상인 프로그램이면 SuccessExitStatus=143 을 적고, 고칠 수 있으면 0 으로 끝내게 한다.",
      en: "systemd cannot tell how well the program tidied up and looks only at the exit value. If 143 is normal, write SuccessExitStatus=143, or change the program to exit with 0.",
    },
  },
  {
    prompt: {
      ko: "SIGTERM 을 따로 다루지 않는 프로그램을 systemctl stop 으로 멈췄다. 프로세스는 SIGTERM 에 그대로 죽었다. 상태는?",
      en: "A program does not handle SIGTERM. You stop it with systemctl stop, and SIGTERM simply kills the process. What is the state?",
    },
    choices: [
      {
        ko: "inactive. SIGTERM 에 죽은 것은 깨끗한 끝이다",
        en: "inactive. Dying from SIGTERM is a clean end",
      },
      {
        ko: "failed. 시그널에 죽으면 언제나 실패다",
        en: "failed. Any death by signal is a failure",
      },
      { ko: "activating. 곧 다시 뜬다", en: "activating. It is about to start again" },
      { ko: "active. 아직 돌고 있다", en: "active. It is still running" },
    ],
    answer: 0,
    explanation: {
      ko: "SIGHUP, SIGINT, SIGTERM, SIGPIPE 에 죽은 것은 oneshot 이 아닌 서비스에서 깨끗한 끝으로 친다. 멈추라고 보낸 시그널에 죽었으니 바란 대로 된 셈이다.",
      en: "For services other than oneshot, dying from SIGHUP, SIGINT, SIGTERM or SIGPIPE is clean. It died from the very signal that asked it to stop, so everything went as wanted.",
    },
  },
  {
    prompt: {
      ko: "셸에서 잘 돌던 프로그램이 서비스로는 config.ini 가 없다며 죽는다. 프로그램은 상대 경로로 config.ini 를 연다. 먼저 살펴볼 설정은?",
      en: "A program works in a shell but dies as a service, saying that config.ini is missing. It opens config.ini by a relative path. Which setting do you check first?",
    },
    choices: [
      { ko: "Restart=", en: "Restart=" },
      { ko: "TimeoutStopSec=", en: "TimeoutStopSec=" },
      { ko: "WantedBy=", en: "WantedBy=" },
      { ko: "WorkingDirectory=", en: "WorkingDirectory=" },
    ],
    answer: 3,
    explanation: {
      ko: "적지 않으면 서비스의 작업 디렉터리는 / 이다. 상대 경로 config.ini 는 /config.ini 가 된다. WorkingDirectory= 를 적거나 절대 경로로 연다.",
      en: "Without the setting, the working directory of a service is /, so the relative path config.ini means /config.ini. Set WorkingDirectory= or open the file by its absolute path.",
    },
  },
  {
    prompt: {
      ko: "서비스가 뜨지 않고 저널에 status=203/EXEC 가 남았다. 무엇이 잘못되었나?",
      en: "A service does not come up, and the journal says status=203/EXEC. What went wrong?",
    },
    choices: [
      {
        ko: "프로그램이 설정을 읽다가 오류를 냈다",
        en: "The program hit an error while reading its settings",
      },
      { ko: "시작 횟수 제한에 걸렸다", en: "The start limit was hit" },
      {
        ko: "ExecStart= 에 적은 파일을 실행하지 못했다",
        en: "The file in ExecStart= could not be executed",
      },
      { ko: "네트워크가 준비되지 않았다", en: "The network was not ready" },
    ],
    answer: 2,
    explanation: {
      ko: "200번대는 프로그램이 실행되기 전에 systemd 가 남기는 값이다. 203 은 파일이 없거나 실행 권한이 없을 때 가장 많이 나온다. 프로그램은 한 줄도 돌지 않았다.",
      en: "Values in the 200s are left by systemd before the program is executed. 203 mostly means that the file is missing or not executable. Not a single line of the program has run.",
    },
  },
];
