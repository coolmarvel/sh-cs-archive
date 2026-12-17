// "ARP 를 믿을 수 있을까" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ARP_SPOOFING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 의 캐시에 192.168.0.1 = 02:00:00:00:00:01 이 있다. 보낸 쪽이 192.168.0.1, MAC 이 02:00:00:00:00:66 인 ARP 메시지가 왔다. RFC 826 의 규칙에서 A 는?",
      en: "A's cache holds 192.168.0.1 = 02:00:00:00:00:01. An ARP message arrives with sender IP 192.168.0.1 and MAC 02:00:00:00:00:66. What does A do under the rules of RFC 826?",
    },
    choices: [
      { ko: "먼저 적은 줄이 우선이므로 무시한다", en: "Ignores it, because the first line wins" },
      { ko: "두 MAC 을 모두 적어 둔다", en: "Keeps both MACs" },
      { ko: "라우터에게 진짜인지 물어본다", en: "Asks the router whether it is genuine" },
      {
        ko: "MAC 을 끝이 66 인 값으로 덮어쓴다",
        en: "Overwrites the MAC with the one ending in 66",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이미 아는 IP 면 확인 없이 새 MAC 으로 고친다. 카드를 바꾼 장비를 빨리 따라가려는 규칙인데, 거짓 메시지에도 똑같이 움직인다.",
      en: "For a known IP the MAC is updated without any check. The rule is there to follow a device that changed its card, but it works the same for a false message.",
    },
  },
  {
    prompt: {
      ko: "카페의 와이파이에서 누군가 ARP 로 게이트웨이인 척하고 있다. HTTPS 로 은행에 접속하면?",
      en: "On a cafe's Wi-Fi someone pretends to be the gateway through ARP. What if you connect to your bank over HTTPS?",
    },
    choices: [
      { ko: "ARP 스푸핑이 저절로 풀린다", en: "The ARP spoofing is undone by itself" },
      {
        ko: "프레임은 그 장비를 거치지만, 내용은 읽거나 고칠 수 없다",
        en: "Frames pass through that device, but it cannot read or change the contents",
      },
      {
        ko: "프레임이 그 장비를 거치지 않게 된다",
        en: "Frames no longer pass through that device",
      },
      { ko: "그 장비가 비밀번호를 그대로 본다", en: "That device sees your password as it is" },
    ],
    answer: 1,
    explanation: {
      ko: "HTTPS 는 프레임이 지나는 길을 바꾸지 못한다. 대신 인증서로 서버가 진짜인지 확인하고 내용을 암호화하므로, 중간에 누가 있어도 읽거나 고칠 수 없다. 브라우저의 인증서 경고를 무시하면 이 보호가 사라진다.",
      en: "HTTPS does not change the path of the frames. It checks with a certificate that the server is genuine and encrypts the contents, so whoever is in between can neither read nor change them. Ignoring the browser's certificate warning throws this protection away.",
    },
  },
  {
    prompt: {
      ko: "지구 반대편의 컴퓨터가 우리 집 PC 의 ARP 캐시를 속일 수 없는 까닭은?",
      en: "Why can a computer on the other side of the world not fool the ARP cache of your PC at home?",
    },
    choices: [
      {
        ko: "ARP 는 라우터를 넘어가지 않기 때문",
        en: "ARP does not cross a router",
      },
      { ko: "ARP 메시지는 암호화되기 때문", en: "ARP messages are encrypted" },
      { ko: "집 PC 는 ARP 를 쓰지 않기 때문", en: "A home PC does not use ARP" },
      { ko: "ARP 답은 하루에 한 번만 받기 때문", en: "ARP accepts one answer a day" },
    ],
    answer: 0,
    explanation: {
      ko: "ARP 메시지는 한 구간 안의 프레임으로만 다닌다. 라우터는 IP 패킷을 넘길 뿐 ARP 를 넘기지 않으므로, 속이려면 같은 네트워크에 들어와 있어야 한다.",
      en: "ARP messages travel only as frames within one link. A router forwards IP packets, not ARP, so whoever wants to fool the cache has to be on the same network.",
    },
  },
];
