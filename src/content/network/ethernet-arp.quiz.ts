// 이더넷 프레임과 MAC, ARP 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ETHERNET_ARP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A(192.168.0.10)가 B(192.168.0.20)의 MAC 을 모른다. A 가 보내는 ARP 요청 프레임의 목적지 MAC 은?",
      en: "A (192.168.0.10) does not know B's (192.168.0.20) MAC. What is the destination MAC of the ARP request frame A sends?",
    },
    choices: [
      { ko: "B 의 MAC", en: "B's MAC" },
      { ko: "00:00:00:00:00:00", en: "00:00:00:00:00:00" },
      { ko: "ff:ff:ff:ff:ff:ff", en: "ff:ff:ff:ff:ff:ff" },
      { ko: "기본 게이트웨이의 MAC", en: "The default gateway's MAC" },
    ],
    answer: 2,
    explanation: {
      ko: "A 는 B 의 MAC 을 모르니 B 에게 바로 보낼 수 없다. RFC 826 은 요청을 이더넷의 모든 장비에게 브로드캐스트하라고 하고, 이더넷 브로드캐스트 주소는 모든 비트가 1 인 ff:ff:ff:ff:ff:ff 다. ARP 메시지 안의 대상 MAC 칸에는 정해진 값이 없지만, 그것은 프레임의 목적지 MAC 과 다른 칸이다. B 는 같은 네트워크에 있으므로 게이트웨이는 상관없다.",
      en: "A does not know B's MAC, so it cannot send to B directly. RFC 826 has the request broadcast to every station, and the Ethernet broadcast address is all ones, ff:ff:ff:ff:ff:ff. The target MAC field inside the ARP message has no set value, but that is a different field from the frame's destination MAC. B is on the same network, so the gateway plays no part.",
    },
  },
  {
    prompt: {
      ko: "A(192.168.0.10/24, 기본 게이트웨이 192.168.0.1)가 203.0.113.20 에게 IP 패킷을 보낸다. A 가 만드는 이더넷 프레임의 목적지 MAC 과, 안에 든 IP 패킷의 목적지 주소는?",
      en: "A (192.168.0.10/24, default gateway 192.168.0.1) sends an IP packet to 203.0.113.20. What are the destination MAC of A's Ethernet frame and the destination address of the IP packet inside?",
    },
    choices: [
      { ko: "203.0.113.20 의 MAC, 203.0.113.20", en: "203.0.113.20's MAC, 203.0.113.20" },
      { ko: "게이트웨이의 MAC, 203.0.113.20", en: "The gateway's MAC, 203.0.113.20" },
      { ko: "게이트웨이의 MAC, 192.168.0.1", en: "The gateway's MAC, 192.168.0.1" },
      { ko: "ff:ff:ff:ff:ff:ff, 203.0.113.20", en: "ff:ff:ff:ff:ff:ff, 203.0.113.20" },
    ],
    answer: 1,
    explanation: {
      ko: "마스크 /24 로 자르면 192.168.0.0 과 203.0.113.0 이 달라 같은 네트워크가 아니다(RFC 1122 3.3.1.1절). 그래서 A 는 ARP 로 게이트웨이 192.168.0.1 의 MAC 을 묻고, 프레임은 게이트웨이에게 보낸다. ARP 는 같은 링크 안에서만 쓰므로 203.0.113.20 의 MAC 은 물을 수도 없다. IP 패킷의 목적지는 끝까지 203.0.113.20 이고, 바뀌는 것은 구간마다 새로 싸는 프레임이다.",
      en: "Cut with the /24 mask, 192.168.0.0 and 203.0.113.0 differ, so the destination is not on the same network (RFC 1122 section 3.3.1.1). A uses ARP to ask for the MAC of gateway 192.168.0.1 and sends the frame to the gateway. ARP works only within one link, so A could not even ask for 203.0.113.20's MAC. The IP packet stays addressed to 203.0.113.20 all the way; what changes is the frame, rebuilt for every hop.",
    },
  },
  {
    prompt: {
      ko: "스위치의 MAC 표가 0a = 포트 1, 0b = 포트 2 다. 포트 3 으로 출발지 0c, 목적지 0d 인 프레임이 들어왔다. 스위치는 어떻게 하나?",
      en: "A switch's MAC table holds 0a = port 1 and 0b = port 2. A frame with source 0c and destination 0d arrives on port 3. What does the switch do?",
    },
    choices: [
      {
        ko: "0d 를 몰라서 프레임을 버린다",
        en: "It drops the frame because it does not know 0d",
      },
      {
        ko: "ARP 요청을 보내 0d 의 포트를 알아낸 뒤 보낸다",
        en: "It sends an ARP request to find 0d's port, then forwards",
      },
      {
        ko: "0c = 포트 3 을 배우고 포트 1, 2, 4 로 보낸다",
        en: "It learns 0c = port 3 and sends the frame out of ports 1, 2 and 4",
      },
      {
        ko: "0d = 포트 3 을 배우고 포트 3 으로 돌려보낸다",
        en: "It learns 0d = port 3 and sends the frame back out of port 3",
      },
    ],
    answer: 2,
    explanation: {
      ko: "스위치는 출발지 MAC 으로 배운다. 그래서 0c 가 포트 3 쪽에 있다고 적는다. 목적지 0d 는 표에 없으므로 들어온 포트 3 만 빼고 모든 포트로 넘쳐 보낸다. 스위치는 IP 를 보지 않으므로 ARP 를 쓰지 않고, 목적지 MAC 은 배울 근거가 되지 않는다.",
      en: "A switch learns from the source MAC, so it records 0c as being behind port 3. Destination 0d is not in the table, so the frame is flooded out of every port except port 3, where it came in. A switch does not look at IP, so it never uses ARP, and a destination MAC tells it nothing to learn.",
    },
  },
  {
    prompt: {
      ko: "다음 MAC 주소 가운데 여러 인터페이스에게 가는 그룹 주소(멀티캐스트)는?",
      en: "Which of these MAC addresses is a group (multicast) address that goes to many interfaces?",
    },
    choices: [
      { ko: "01:00:5e:00:00:01", en: "01:00:5e:00:00:01" },
      { ko: "02:00:00:00:00:0a", en: "02:00:00:00:00:0a" },
      { ko: "00:00:5e:00:53:02", en: "00:00:5e:00:53:02" },
      { ko: "0a:00:00:00:00:01", en: "0a:00:00:00:00:01" },
    ],
    answer: 0,
    explanation: {
      ko: "첫 바이트의 맨 아래 비트가 그룹 비트다(RFC 9542). 0x01 은 0000 0001 이라 그룹 주소이고, 01-00-5E-00-00-00 ~ 01-00-5E-7F-FF-FF 는 IPv4 멀티캐스트용이다. 0x02(0000 0010)와 0x0a(0000 1010)는 맨 아래 비트가 0 인 유니캐스트이고, 둘째 비트가 1 이라 로컬 주소다. 00:00:5e:00:53:02 는 문서용 전역 유니캐스트다.",
      en: "The lowest bit of the first byte is the group bit (RFC 9542). 0x01 is 0000 0001, so it is a group address, and 01-00-5E-00-00-00 to 01-00-5E-7F-FF-FF is for IPv4 multicast. 0x02 (0000 0010) and 0x0a (0000 1010) have a lowest bit of 0, so they are unicast, and their second bit of 1 makes them local addresses. 00:00:5e:00:53:02 is a global unicast address reserved for documentation.",
    },
  },
  {
    prompt: {
      ko: "B 가 A 의 ARP 요청(대상 IP 가 B 의 IP)을 받았다. RFC 826 의 받기 규칙에서 B 가 하는 일로 맞는 것은?",
      en: "B receives A's ARP request (the target IP is B's IP). Under RFC 826's receiving rules, what does B do?",
    },
    choices: [
      {
        ko: "캐시는 그대로 두고, 응답을 브로드캐스트한다",
        en: "It leaves its cache alone and broadcasts the reply",
      },
      {
        ko: "A 의 MAC 이 필요해지면 그때 따로 ARP 요청을 보낸다",
        en: "It sends its own ARP request later, when it needs A's MAC",
      },
      {
        ko: "연산 코드를 먼저 보고, 요청이면 캐시를 건드리지 않고 응답만 한다",
        en: "It checks the opcode first and, for a request, replies without touching its cache",
      },
      {
        ko: "A 의 IP 와 MAC 을 자기 캐시에 적고, A 에게 유니캐스트로 응답한다",
        en: "It writes A's IP and MAC into its cache and replies to A by unicast",
      },
    ],
    answer: 3,
    explanation: {
      ko: "RFC 826 은 통신이 양방향이라고 가정해, 대상이 자기면 연산 코드를 보기 전에 보낸 쪽 (IP, MAC) 을 표에 적는다. 그 뒤에야 연산 코드를 보고, 요청이면 응답을 요청한 인터페이스에게 바로(유니캐스트) 보낸다. 그래서 B 는 A 에게 따로 물을 필요가 없다.",
      en: "RFC 826 assumes communication is bidirectional, so when it is the target it adds the sender's (IP, MAC) to its table before looking at the opcode. Only then does it check the opcode and, for a request, send the reply directly (unicast) to the interface that asked. So B never needs to ask about A.",
    },
  },
  {
    prompt: {
      ko: "IP 헤더 레슨의 HELLO 패킷(Total Length 45바이트)을 이더넷 프레임에 실을 때 일어나는 일은?",
      en: "What happens when the HELLO packet from the IP header lesson (Total Length 45 bytes) is carried in an Ethernet frame?",
    },
    choices: [
      {
        ko: "0 이 1바이트 붙고, Total Length 도 46 으로 고친다",
        en: "One zero byte is added, and Total Length is changed to 46 as well",
      },
      {
        ko: "데이터 칸이 46바이트가 되도록 0 이 1바이트 붙고, Total Length 는 45 그대로다",
        en: "One zero byte is added so the data field is 46 bytes, and Total Length stays 45",
      },
      {
        ko: "64바이트가 안 되는 프레임은 보낼 수 없어 IP 가 데이터를 늘린다",
        en: "Frames under 64 bytes cannot be sent, so IP enlarges the data",
      },
      {
        ko: "아무것도 붙지 않는다. 최소 길이는 IP 패킷에만 있다",
        en: "Nothing is added. Only IP packets have a minimum length",
      },
    ],
    answer: 1,
    explanation: {
      ko: "이더넷의 데이터 칸은 최소 46바이트다(14바이트 헤더와 4바이트 FCS 를 더해 64바이트). RFC 894 는 모자란 만큼 0 으로 채우되, 이 패딩은 IP 패킷의 일부가 아니고 Total Length 에 들어가지 않는다고 정한다. 받는 쪽 IP 는 Total Length 45 를 보고 패딩을 무시한다.",
      en: "Ethernet's data field is at least 46 bytes (64 bytes with the 14-byte header and 4-byte FCS). RFC 894 has the shortfall filled with zeros, and says this padding is not part of the IP packet and is not counted in Total Length. The receiving IP reads Total Length 45 and ignores the padding.",
    },
  },
];
