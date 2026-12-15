// TCP 와 UDP 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_UDP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TCP 받는 쪽이 순서 번호 1, 2 바이트를 받은 뒤 3 은 빠진 채 5 를 받았다. 이때 보내는 ACK 번호는?",
      en: "A TCP receiver got bytes 1 and 2, then byte 5 while byte 3 is missing. Which ACK number does it send?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "5", en: "5" },
      { ko: "6", en: "6" },
    ],
    answer: 0,
    explanation: {
      ko: "확인 번호는 다음에 받기를 기다리는 순서 번호이고 누적이다. 3 이 빠져 있으면 5 를 받아도 ACK 는 3 에 멈춘다. 5 는 버리지 않고 버퍼에 보관한다.",
      en: "The acknowledgment number is the next sequence number expected, and it is cumulative. With 3 missing, the ACK stays at 3 even after 5 arrives. Byte 5 is kept in the buffer, not thrown away.",
    },
  },
  {
    prompt: {
      ko: "옵션이 없는 TCP 헤더의 크기는?",
      en: "How large is a TCP header without options?",
    },
    choices: [
      { ko: "8바이트", en: "8 bytes" },
      { ko: "16바이트", en: "16 bytes" },
      { ko: "20바이트", en: "20 bytes" },
      { ko: "40바이트", en: "40 bytes" },
    ],
    answer: 2,
    explanation: {
      ko: "Data Offset 은 헤더 길이를 32비트(4바이트) 단위로 적고, 옵션은 Data Offset 이 5 보다 클 때만 있다. 5 x 4 = 20바이트. 8바이트는 UDP 헤더다.",
      en: "Data Offset gives the header length in 32-bit (4-byte) words, and options exist only when Data Offset is larger than 5. 5 x 4 = 20 bytes. 8 bytes is the UDP header.",
    },
  },
  {
    prompt: {
      ko: "HELLO 5바이트를 UDP 데이터그램 하나로 보낸다. UDP 헤더의 Length 값은?",
      en: "HELLO (5 bytes) is sent as one UDP datagram. What is the Length field in the UDP header?",
    },
    choices: [
      { ko: "5", en: "5" },
      { ko: "8", en: "8" },
      { ko: "13", en: "13" },
      { ko: "25", en: "25" },
    ],
    answer: 2,
    explanation: {
      ko: "Length 는 UDP 헤더와 데이터를 합친 길이(바이트)다. 헤더 8 + 데이터 5 = 13. 헤더만 있어도 8 이라 최솟값은 8 이다.",
      en: "Length covers the UDP header plus the data, in bytes. Header 8 + data 5 = 13. The header alone is 8, so the minimum is 8.",
    },
  },
  {
    prompt: {
      ko: "TCP 보내는 쪽이 같은 번호의 중복 ACK 를 2개 받았다. 다음에 일어나는 일은?",
      en: "A TCP sender has received 2 duplicate ACKs with the same number. What happens next?",
    },
    choices: [
      { ko: "바로 빠른 재전송을 한다", en: "It fast-retransmits right away" },
      {
        ko: "중복 ACK 가 하나 더 오거나 재전송 타이머가 끝나야 다시 보낸다",
        en: "It resends only after one more duplicate ACK or when the retransmission timer expires",
      },
      { ko: "연결을 끊는다", en: "It closes the connection" },
      {
        ko: "남은 데이터를 모두 처음부터 다시 보낸다",
        en: "It resends all remaining data from the start",
      },
    ],
    answer: 1,
    explanation: {
      ko: "빠른 재전송은 중복 ACK 3개에서 일어난다(RFC 5681). 2개뿐이면 타이머를 기다리고, 타이머가 끝나면 가장 이른 미확인 세그먼트를 다시 보내며 RTO 를 두 배로 한다(RFC 6298). 애니메이션의 TCP 가 이 경우다.",
      en: "Fast retransmit needs 3 duplicate ACKs (RFC 5681). With only 2 the sender waits for the timer; when it expires it resends the earliest unacknowledged segment and doubles the RTO (RFC 6298). That is the TCP case in the animation.",
    },
  },
  {
    prompt: {
      ko: '자바 Socket 의 OutputStream 에 write("HEL"), write("LO") 를 차례로 했다. 받는 쪽의 read 한 번은 무엇을 돌려줄 수 있나?',
      en: 'A Java program calls write("HEL") and then write("LO") on a Socket\'s OutputStream. What can a single read on the other side return?',
    },
    choices: [
      { ko: "언제나 HEL 만 돌려준다", en: "Always just HEL" },
      {
        ko: "HELLO 를 한 번에 돌려줄 수도 있다",
        en: "It may return HELLO in one go",
      },
      {
        ko: "LO 를 HEL 보다 먼저 돌려줄 수 있다",
        en: "It may return LO before HEL",
      },
      { ko: "두 번째 write 는 버려진다", en: "The second write is discarded" },
    ],
    answer: 1,
    explanation: {
      ko: "TCP 는 메시지 경계가 없는 바이트 흐름이다. 두 번 쓴 바이트가 한 번에 읽힐 수도, 다르게 나뉘어 읽힐 수도 있지만 순서는 바뀌지 않는다. 그래서 TCP 위의 DNS 는 메시지 앞에 2바이트 길이를 붙인다.",
      en: "TCP is a byte stream without message boundaries. Bytes written in two calls may be read in one, or split differently, but their order never changes. That is why DNS over TCP puts a two-byte length in front of each message.",
    },
  },
  {
    prompt: {
      ko: "UDP 로 보낸 DNS 질의가 네트워크에서 사라졌다. 누가 다시 보내야 하나?",
      en: "A DNS query sent over UDP was lost in the network. Who has to send it again?",
    },
    choices: [
      { ko: "UDP 가 알아서 다시 보낸다", en: "UDP resends it automatically" },
      { ko: "IP 가 다시 보낸다", en: "IP resends it" },
      {
        ko: "응용 프로그램(DNS 클라이언트)이 다시 보내야 한다",
        en: "The application (the DNS client) has to resend it",
      },
      {
        ko: "받는 서버가 다시 요청한다",
        en: "The receiving server asks for it again",
      },
    ],
    answer: 2,
    explanation: {
      ko: "UDP 에는 순서 번호도 확인 응답도 없어 손실을 모른다(RFC 768: 전달을 보장하지 않음). RFC 1035 는 UDP 로 보낸 DNS 질의가 사라질 수 있으니 재전송 전략이 필요하다고 적는다. 그 일은 응용 프로그램의 몫이다.",
      en: "UDP has no sequence numbers or acknowledgments, so it does not know about the loss (RFC 768: delivery is not guaranteed). RFC 1035 notes that DNS queries over UDP may be lost, so a retransmission strategy is required. That job belongs to the application.",
    },
  },
];
