// "start 와 enable" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_ENABLE_AND_START_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "멈춰 있던 app.service 에 systemctl enable 만 했다. 지금 상태는?",
      en: "app.service was stopped, and you ran only systemctl enable. What is its state now?",
    },
    choices: [
      { ko: "돌고 있고, 부팅 때도 뜬다", en: "Running, and it will start at boot" },
      { ko: "돌고 있지만 부팅 때는 뜨지 않는다", en: "Running, but it will not start at boot" },
      { ko: "멈춰 있고, 다음 부팅 때 뜬다", en: "Stopped, and it will start at the next boot" },
      { ko: "막혀서 시작할 수 없다", en: "Blocked, so it cannot be started" },
    ],
    answer: 2,
    explanation: {
      ko: "enable 은 부팅 때 볼 링크를 만들 뿐 프로세스를 띄우지 않는다. 지금도 띄우려면 start 를 따로 하거나 enable --now 를 쓴다.",
      en: "enable only creates the link looked at during boot and does not launch a process. To start it now as well, run start or use enable --now.",
    },
  },
  {
    prompt: {
      ko: "몇 달 동안 잘 돌던 서비스가 재부팅한 뒤 뜨지 않았다. 유닛 파일은 그대로다. 가장 먼저 의심할 것은?",
      en: "A service ran well for months, but after a reboot it is not up. The unit file is unchanged. What do you suspect first?",
    },
    choices: [
      {
        ko: "처음에 start 만 하고 enable 을 하지 않았다",
        en: "It was started but never enabled",
      },
      { ko: "실행 파일이 저절로 지워졌다", en: "The program file deleted itself" },
      { ko: "재부팅하면 유닛 파일이 초기화된다", en: "A reboot resets unit files" },
      { ko: "부팅할 때마다 mask 가 걸린다", en: "Every boot masks the unit" },
    ],
    answer: 0,
    explanation: {
      ko: "start 는 지금 도는 프로세스만 만들고 디스크에는 아무것도 남기지 않는다. is-enabled 로 확인하고, 새 서비스는 enable --now 로 두 일을 한 번에 한다.",
      en: "start creates only the process that runs now and leaves nothing on disk. Check with is-enabled, and for a new service do both at once with enable --now.",
    },
  },
  {
    prompt: {
      ko: "disable 하고 멈춰 둔 서비스가 다음 날 돌고 있었다. 있을 수 있는 일인가?",
      en: "You disabled and stopped a service, and the next day it was running. Is that possible?",
    },
    choices: [
      { ko: "아니다. disable 하면 절대 뜨지 않는다", en: "No. A disabled unit never starts" },
      {
        ko: "그렇다. 다른 유닛이 Wants= 로 부르면 뜬다",
        en: "Yes. It starts when another unit asks for it with Wants=",
      },
      { ko: "그렇다. disable 은 하루 뒤에 풀린다", en: "Yes. disable expires after a day" },
      { ko: "아니다. 표시가 잘못된 것이다", en: "No. The display must be wrong" },
    ],
    answer: 1,
    explanation: {
      ko: "disable 은 부팅 목록에서 뺄 뿐이다. 다른 유닛이나 타이머, 사람이 부르면 뜬다. 어떤 방법으로도 뜨지 않게 하려면 mask 를 쓴다.",
      en: "disable only takes the unit off the boot list. Another unit, a timer or a person can still start it. To rule out every way, use mask.",
    },
  },
  {
    prompt: {
      ko: "systemctl is-enabled report.service 가 static 이라고 한다. 무슨 뜻인가?",
      en: "systemctl is-enabled report.service prints static. What does it mean?",
    },
    choices: [
      { ko: "유닛 파일이 망가졌다", en: "The unit file is broken" },
      { ko: "절대로 시작할 수 없다", en: "It can never be started" },
      { ko: "부팅할 때마다 뜬다", en: "It starts at every boot" },
      {
        ko: "[Install] 칸이 없어 걸 수 없고, 다른 유닛이 부를 때 뜬다",
        en: "It has no [Install] section to enable. It starts when another unit asks for it",
      },
    ],
    answer: 3,
    explanation: {
      ko: "타이머가 부르는 서비스가 보통 static 이다. 이때는 서비스가 아니라 report.timer 를 enable 한다.",
      en: "A service called by a timer is usually static. In that case you enable report.timer rather than the service.",
    },
  },
];
