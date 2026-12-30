// "게이트웨이 둘이 주소 하나를 함께 쓰기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SHARED_GATEWAY_ADDRESS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "두 라우터가 주소와 MAC 을 함께 쓴다. 대표가 R1 에서 R2 로 바뀐 뒤 PC 에서 고쳐야 할 것은 무엇인가?",
      en: "Two routers share an address and a MAC. After R2 takes over from R1, what has to change on the PC?",
    },
    choices: [
      { ko: "게이트웨이의 IP 주소", en: "The IP address of the gateway" },
      { ko: "게이트웨이의 MAC 주소", en: "The MAC address of the gateway" },
      { ko: "IP 주소와 MAC 주소 둘 다", en: "Both the IP and the MAC address" },
      { ko: "아무것도 없다", en: "Nothing at all" },
    ],
    answer: 3,
    explanation: {
      ko: "PC 가 아는 IP 주소와 MAC 주소는 그대로이고, 그 주소로 일하는 라우터만 바뀝니다. 고쳐지는 것은 스위치가 기억하는 MAC 의 자리입니다.",
      en: "The IP and MAC the PC knows stay the same, and only the router working under them changes. What gets corrected is the place of that MAC in the switch's table.",
    },
  },
  {
    prompt: {
      ko: "알림 간격이 1초이고 예비의 우선값은 `100` 이다. 예비는 마지막 알림을 듣고 얼마 뒤에 대표로 나서나?",
      en: "Messages come every second and the backup has priority `100`. How long after the last message does it take over?",
    },
    choices: [
      { ko: "1초", en: "1 second" },
      { ko: "3.61초쯤", en: "About 3.61 seconds" },
      { ko: "3.39초쯤", en: "About 3.39 seconds" },
      { ko: "100초", en: "100 seconds" },
    ],
    answer: 1,
    explanation: {
      ko: "알림 셋의 3초에 (256 - 100) / 256 인 0.61초를 더합니다. 우선값이 클수록 더하는 시간이 짧아 먼저 나섭니다.",
      en: "Three messages make 3 seconds, plus (256 - 100) / 256, which is 0.61. The higher the priority, the shorter the extra wait, so that one goes first.",
    },
  },
  {
    prompt: {
      ko: "게이트웨이 둘이 MAC 하나를 함께 쓴다. 꺼진 대표는 PC 와 다른 스위치에 물려 있었다. 새 대표가 그 MAC 으로 아무 말도 하지 않으면 어떤 일이 생기나?",
      en: "Two gateways share one MAC. The one that went down was plugged into a different switch than the PC. What happens if the new active one says nothing with that MAC?",
    },
    choices: [
      {
        ko: "스위치가 PC 의 프레임을 한동안 꺼진 라우터 쪽으로 보낸다.",
        en: "For a while the switch sends the PC's frames toward the router that is down.",
      },
      {
        ko: "PC 가 게이트웨이의 IP 주소를 잊는다.",
        en: "The PC forgets the IP address of its gateway.",
      },
      {
        ko: "꺼진 라우터가 다시 켜져도 돌아오지 못한다.",
        en: "The router that is down can never come back.",
      },
      {
        ko: "새 대표의 우선값이 0 이 된다.",
        en: "The priority of the new active router becomes 0.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "스위치는 프레임에 적힌 보낸 MAC 을 보고 자리를 배웁니다. PC 쪽 스위치의 포트는 켜진 채라 낡은 줄이 남고, 새 대표가 말을 해야 그 MAC 의 자리가 고쳐집니다.",
      en: "A switch learns places from the source MAC in frames. The port on the PC's switch stays up, so the old row stays too, and it is corrected only when the new one speaks.",
    },
  },
  {
    prompt: {
      ko: "대표를 일부러 끄자 예비가 1초도 안 되어 이어받았다. 까닭은 무엇인가?",
      en: "The active router was shut down on purpose, and the backup took over in less than a second. Why?",
    },
    choices: [
      {
        ko: "예비가 대표의 카드가 꺼진 것을 바로 보았다.",
        en: "The backup saw at once that the other router's card went dark.",
      },
      {
        ko: "PC 가 예비에게 알려 주었다.",
        en: "The PC told the backup.",
      },
      {
        ko: "대표가 우선값 0 을 알려 그만둔다고 말했다.",
        en: "The active one announced priority 0, which says that it quits.",
      },
      {
        ko: "예비의 우선값이 더 컸다.",
        en: "The backup had the higher priority.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "우선값 0 을 들은 예비는 알림 셋을 기다리지 않고 뒤에 더하는 짧은 시간만 기다립니다. 갑자기 꺼지면 이 말을 남길 수 없어 끝까지 기다려야 합니다.",
      en: "On hearing priority 0 the backup skips the three messages and waits only the short extra time. After a sudden failure nobody says so, and it has to wait to the end.",
    },
  },
];
