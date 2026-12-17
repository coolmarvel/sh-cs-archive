// "MAC 주소 읽기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const MAC_ADDRESS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "다음 가운데 여러 인터페이스가 함께 받는 주소는?",
      en: "Which of these addresses is received by many interfaces?",
    },
    choices: [
      { ko: "01:00:5e:00:00:fb", en: "01:00:5e:00:00:fb" },
      { ko: "02:00:00:00:00:0a", en: "02:00:00:00:00:0a" },
      { ko: "00:00:5e:00:53:02", en: "00:00:5e:00:53:02" },
      { ko: "0a:00:00:00:00:01", en: "0a:00:00:00:00:01" },
    ],
    answer: 0,
    explanation: {
      ko: "첫 바이트의 맨 아래 비트가 그룹 비트다. 0x01 은 0000 0001 이라 그룹 비트가 1 이다. 0x02(0000 0010), 0x00, 0x0a(0000 1010)는 모두 맨 아래 비트가 0 이라 한 곳만 받는다.",
      en: "The lowest bit of the first byte is the group bit. 0x01 is 0000 0001, so its group bit is 1. 0x02 (0000 0010), 0x00 and 0x0a (0000 1010) all have a lowest bit of 0, so one interface receives them.",
    },
  },
  {
    prompt: {
      ko: "MAC 이 06:12:34:56:78:9a 인 장비가 있다. 첫 바이트 0x06 은 0000 0110 이다. 이 주소는?",
      en: "A device has the MAC 06:12:34:56:78:9a. The first byte, 0x06, is 0000 0110. What kind of address is it?",
    },
    choices: [
      { ko: "회사가 매긴, 한 곳이 받는 주소", en: "Set by a company, received by one" },
      { ko: "회사가 매긴, 여럿이 받는 주소", en: "Set by a company, received by many" },
      { ko: "로컬 비트가 켜진, 한 곳이 받는 주소", en: "Local bit set, received by one" },
      { ko: "로컬 비트가 켜진, 여럿이 받는 주소", en: "Local bit set, received by many" },
    ],
    answer: 2,
    explanation: {
      ko: "맨 아래 비트는 0 이라 한 곳이 받고, 그 위 비트는 1 이라 로컬 주소다. 나머지 비트는 이 두 질문과 상관이 없다.",
      en: "The lowest bit is 0, so one interface receives it. The bit above is 1, so it is a local address. The other bits have nothing to do with these two questions.",
    },
  },
  {
    prompt: {
      ko: "회사 망에서 등록된 MAC 주소만 접속을 허락하기로 했다. 이것만으로 안전하지 않은 까닭은?",
      en: "A company network admits only registered MAC addresses. Why is that not secure on its own?",
    },
    choices: [
      {
        ko: "MAC 주소는 매일 저절로 바뀌기 때문",
        en: "MAC addresses change by themselves every day",
      },
      {
        ko: "다른 장비가 등록된 MAC 을 흉내 낼 수 있기 때문",
        en: "Another device can pretend to have a registered MAC",
      },
      { ko: "모든 카드의 MAC 이 같기 때문", en: "Every card has the same MAC" },
      { ko: "스위치는 MAC 을 읽지 못하기 때문", en: "Switches cannot read MAC addresses" },
    ],
    answer: 1,
    explanation: {
      ko: "많은 장비에서 MAC 주소는 설정으로 바꿀 수 있다. RFC 9542 도 주소를 흉내 낼 수 있으니 정책의 근거로 쓸 때 조심하라고 적는다. 진짜인지 확인하려면 암호를 쓰는 인증이 따로 필요하다.",
      en: "On many devices the MAC address can be changed in the settings. RFC 9542 also says to be careful when basing policy on these addresses because they can be spoofed. Proving identity needs separate, cryptographic authentication.",
    },
  },
];
