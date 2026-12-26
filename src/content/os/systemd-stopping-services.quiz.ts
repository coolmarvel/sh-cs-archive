// "서비스 멈추기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_STOPPING_SERVICES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "기본 설정인 서비스에 systemctl stop 을 했다. systemd 가 하는 일의 순서로 맞는 것은?",
      en: "You run systemctl stop on a service with default settings. Which order is right?",
    },
    choices: [
      { ko: "SIGKILL 을 보내고 로그를 남긴다", en: "Send SIGKILL and write a log line" },
      { ko: "90초를 기다렸다가 SIGTERM 을 보낸다", en: "Wait 90 seconds, then send SIGTERM" },
      { ko: "SIGTERM 만 보내고 바로 끝낸다", en: "Send SIGTERM and be done at once" },
      {
        ko: "SIGTERM 을 보내고 기다리다가, 남은 것이 있으면 SIGKILL 을 보낸다",
        en: "Send SIGTERM, wait, and send SIGKILL if something is left",
      },
    ],
    answer: 3,
    explanation: {
      ko: "정리할 시간을 주는 부탁이 먼저이고, 받을 수 없는 SIGKILL 은 시간을 넘겼을 때만 쓴다.",
      en: "The request, which leaves time to tidy up, comes first. SIGKILL, which cannot be handled, is used only when the time is up.",
    },
  },
  {
    prompt: {
      ko: "TimeoutStopSec= 는 90초인데 프로그램이 SIGTERM 을 받고 2초 만에 끝났다. stop 은 언제 끝나나?",
      en: "TimeoutStopSec= is 90 seconds, and the program ends 2 seconds after SIGTERM. When is the stop complete?",
    },
    choices: [
      { ko: "약 2초 뒤", en: "After about 2 seconds" },
      { ko: "90초를 다 채운 뒤", en: "After the full 90 seconds" },
      { ko: "SIGKILL 을 보낸 뒤", en: "After SIGKILL has been sent" },
      { ko: "다음 부팅 때", en: "At the next boot" },
    ],
    answer: 0,
    explanation: {
      ko: "90초는 기다리는 한도다. 이 서비스의 프로세스가 모두 끝나면 바로 멈춘 상태가 된다. 그래서 한도를 넉넉히 잡아도 평소에는 느려지지 않는다.",
      en: "90 seconds is only the upper limit. As soon as all processes of the service have ended, it is stopped. A generous limit therefore does not slow down the normal case.",
    },
  },
  {
    prompt: {
      ko: "서비스를 멈췄는데 그 자식 프로세스가 포트를 쥔 채 남아 있었다. 유닛 파일에서 의심할 줄은?",
      en: "A service was stopped, but one of its child processes is still there holding a port. Which line in the unit file is suspicious?",
    },
    choices: [
      { ko: "Restart=on-failure", en: "Restart=on-failure" },
      { ko: "KillMode=process", en: "KillMode=process" },
      { ko: "Type=exec", en: "Type=exec" },
      { ko: "After=network.target", en: "After=network.target" },
    ],
    answer: 1,
    explanation: {
      ko: "process 는 주 프로세스에게만 시그널을 보내므로 자식이 남을 수 있다. 기본값인 control-group 은 묶음의 모두에게 보낸다.",
      en: "With process, signals go only to the main process, so children may be left. The default, control-group, sends them to the whole group.",
    },
  },
  {
    prompt: {
      ko: "서비스의 프로세스가 자식을 남기고 먼저 죽어, 그 자식이 PID 1 에게 맡겨졌다. systemd 는 왜 그것이 이 서비스의 것인 줄 아나?",
      en: "A process of a service dies first and leaves a child, which is handed over to PID 1. How does systemd still know that the child belongs to this service?",
    },
    choices: [
      { ko: "프로세스 이름이 같아서", en: "The process name is the same" },
      { ko: "자식이 systemd 에게 신고해서", en: "The child reports to systemd" },
      {
        ko: "자식이 부모의 cgroup 을 물려받아서",
        en: "The child inherited its parent's cgroup",
      },
      { ko: "PID 가 이어지는 번호라서", en: "Its PID is the next number" },
    ],
    answer: 2,
    explanation: {
      ko: "cgroup 은 부모와 자식의 관계와 따로 있는 묶음이다. 부모가 사라져도 묶음은 바뀌지 않으므로, 멈출 때 함께 시그널을 받는다.",
      en: "A cgroup is a grouping apart from the parent-child relation. It does not change when the parent disappears, so the child gets the signals too when the service is stopped.",
    },
  },
];
