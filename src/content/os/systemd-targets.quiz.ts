// "target" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_TARGETS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "부팅이 multi-user.target 에 닿았다. 확실히 말할 수 있는 것은?",
      en: "The boot has reached multi-user.target. What can you say for certain?",
    },
    choices: [
      { ko: "걸어 둔 서비스가 모두 잘 돌고 있다", en: "All enabled services are running well" },
      {
        ko: "걸어 둔 서비스들의 시작이 성공이든 실패든 끝났다",
        en: "The enabled services have finished starting, successfully or not",
      },
      { ko: "네트워크가 바깥과 이어졌다", en: "The network is connected to the outside" },
      { ko: "누군가 로그인했다", en: "Somebody has logged in" },
    ],
    answer: 1,
    explanation: {
      ko: "target 은 자기가 부른 유닛들의 시작 작업이 끝나기를 기다릴 뿐이고, 성공했는지는 따지지 않는다. 실패한 것이 있는지는 systemctl --failed 로 본다.",
      en: "A target only waits until the units it asked for have finished starting and does not care whether they succeeded. Use systemctl --failed to see failures.",
    },
  },
  {
    prompt: {
      ko: "report.service 는 시작하자마자 다른 컴퓨터의 db 에 접속해야 하고, 실패하면 다시 시도하지 않는다. 유닛 파일에 적을 것은?",
      en: "report.service must connect to a db on another computer as soon as it starts, and it does not retry. What goes into the unit file?",
    },
    choices: [
      { ko: "After=network.target 만", en: "Only After=network.target" },
      { ko: "Wants=network.target 만", en: "Only Wants=network.target" },
      {
        ko: "Wants= 와 After= 에 network-online.target",
        en: "network-online.target in both Wants= and After=",
      },
      { ko: "아무것도 필요 없다", en: "Nothing is needed" },
    ],
    answer: 2,
    explanation: {
      ko: "network.target 은 네트워크를 맡는 서비스가 떴다는 뜻이라 주소가 없을 수 있다. network-online.target 은 쓰는 쪽이 직접 불러야 부팅에 들어온다. 그래서 부르기와 순서를 함께 적는다.",
      en: "network.target only means that the network manager is up, so there may be no address yet. network-online.target takes part in the boot only if a consumer asks for it, hence both the request and the order.",
    },
  },
  {
    prompt: {
      ko: "유닛 파일에 순서를 하나도 적지 않은 서비스가 로컬 디스크가 붙기 전에 뜨지 않는 까닭은?",
      en: "A service has no order in its unit file. Why does it never start before the local disks are attached?",
    },
    choices: [
      {
        ko: "systemd 가 기본으로 sysinit.target 과 basic.target 뒤에 세워서",
        en: "systemd places it after sysinit.target and basic.target by default",
      },
      { ko: "서비스는 언제나 이름 순서로 떠서", en: "Services always start in alphabetical order" },
      { ko: "디스크가 붙기 전에는 systemd 가 없어서", en: "systemd does not exist before that" },
      { ko: "운이 좋아서. 언젠가는 먼저 뜬다", en: "Luck. One day it will start first" },
    ],
    answer: 0,
    explanation: {
      ko: "보통의 서비스에는 적지 않아도 기본 관계가 붙는다. 그래서 유닛 파일에는 이 서비스만의 순서만 적으면 된다.",
      en: "Ordinary services get default relations without writing anything, so the unit file needs only the order that is special to this service.",
    },
  },
  {
    prompt: {
      ko: "접속을 받는 서버에 After=network.target 을 적어 두면 어떤 점이 좋은가?",
      en: "A server that accepts connections has After=network.target. What is it good for?",
    },
    choices: [
      { ko: "부팅이 빨라진다", en: "The boot gets faster" },
      { ko: "주소를 받을 때까지 기다려 준다", en: "It waits until there is an address" },
      {
        ko: "네트워크가 끊기면 서버를 다시 띄워 준다",
        en: "It restarts the server when the network breaks",
      },
      {
        ko: "끌 때 네트워크가 내려가기 전에 서버가 먼저 멈춘다",
        en: "At shutdown the server stops before the network goes away",
      },
    ],
    answer: 3,
    explanation: {
      ko: "멈출 때는 시작의 거꾸로다. 네트워크 뒤에 시작한 서버는 네트워크보다 먼저 멈추므로, 접속해 있던 상대에게 마지막 답을 보낼 수 있다.",
      en: "Stopping reverses the starting order. A server that starts after the network stops before it, so it can still send final answers to its clients.",
    },
  },
];
