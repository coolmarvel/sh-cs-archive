// TCP 흐름 제어와 혼잡 제어 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_FLOW_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "보내는 쪽의 cwnd 는 조각 20개, 가장 최근에 받은 창 rwnd 는 조각 6개이고, 아직 확인받지 못한 가장 앞 조각은 100 번이다. 조각 번호로 셀 때 지금 보낼 수 있는 가장 높은 번호는?",
      en: "The sender's cwnd is 20 segments, the most recently advertised rwnd is 6 segments, and the earliest unacknowledged segment is number 100. Counting in segment numbers, what is the highest number it may send now?",
    },
    choices: [
      {
        ko: "119. 혼잡 창이 보내는 양을 정하고 rwnd 는 참고 값이다",
        en: "119. The congestion window decides, and rwnd is only advisory",
      },
      {
        ko: "105. 보낼 수 있는 창은 min(cwnd, rwnd) = 6 이다",
        en: "105. The usable window is min(cwnd, rwnd) = 6",
      },
      {
        ko: "125. 두 창을 더한 26 까지 보낼 수 있다",
        en: "125. It may send up to the sum of both windows, 26",
      },
      {
        ko: "없다. rwnd 가 cwnd 보다 작으면 cwnd 가 줄어들 때까지 기다린다",
        en: "None. When rwnd is smaller than cwnd, the sender waits until cwnd shrinks",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 5681 은 확인받은 가장 높은 순서 번호에 cwnd 와 rwnd 가운데 작은 쪽을 더한 값보다 높은 순서 번호의 데이터를 보내서는 안 된다고(MUST NOT) 적는다. 창은 min(20, 6) = 6 이고 100 번부터 6개, 곧 100 ~ 105 번을 보낼 수 있다. 받는 쪽 버퍼가 상한이 되는 흐름 제어다.",
      en: "RFC 5681 says a TCP MUST NOT send data with a sequence number higher than the highest acknowledged one plus the minimum of cwnd and rwnd. The window is min(20, 6) = 6, so six segments starting at 100, numbers 100 to 105, may go out. Here the receiver's buffer is the limit: flow control.",
    },
  },
  {
    prompt: {
      ko: "자바 서버가 `new ServerSocket(9000)` 으로 소켓을 만든 다음 `setReceiveBufferSize(4 * 1024 * 1024)` 를 부르고 accept 를 시작했다. 받은 연결에서 일어나는 일로 맞는 것은?",
      en: "A Java server creates its socket with `new ServerSocket(9000)`, then calls `setReceiveBufferSize(4 * 1024 * 1024)` and starts accepting. What happens on the accepted connections?",
    },
    choices: [
      {
        ko: "bind 뒤에 부른 것이라 IllegalStateException 이 난다",
        en: "It was called after bind, so it throws IllegalStateException",
      },
      {
        ko: "연결마다 4 MiB 받는 창이 그대로 쓰인다",
        en: "Every connection uses a 4 MiB receive window as asked",
      },
      {
        ko: "옵션이 통째로 무시되어 받는 버퍼가 8192 바이트로 남는다",
        en: "The option is ignored entirely and the receive buffer stays at 8192 bytes",
      },
      {
        ko: "오류는 없고 버퍼는 커질 수 있지만, 받은 소켓의 TCP 받는 창은 64K 를 넘지 않는다",
        en: "There is no error and the buffer may grow, but the TCP receive window of accepted sockets stays at or below 64K",
      },
    ],
    answer: 3,
    explanation: {
      ko: "포트를 받는 생성자는 바로 bind 한다. ServerSocket 문서는 64K 넘는 받는 창을 쓰려면 bind 전에 값을 정해야 하고, 어겨도 오류는 없으며 버퍼는 원하는 크기가 될 수 있어도 받은 소켓의 받는 창은 64K 를 넘지 않는다고 적는다. RFC 7323 의 창 크기 조절 자릿수가 SYN 때 정해지기 때문이다. 인자 없는 생성자, setReceiveBufferSize, bind 순서로 써야 한다.",
      en: "The constructor that takes a port binds immediately. The ServerSocket documentation says a receive window above 64K needs the value set before bind; breaking that order raises no error, and although the buffer may get the requested size, the receive window of accepted sockets will be no larger than 64K. RFC 7323 fixes the window scale shift at SYN time. Use the no-argument constructor, then setReceiveBufferSize, then bind.",
    },
  },
  {
    prompt: {
      ko: "받는 쪽이 창 0 을 알린 뒤 앱이 데이터를 읽어 창 갱신 ACK 를 보냈는데, 그 ACK 가 사라졌다. 두 쪽이 서로를 영원히 기다리지 않게 하는 장치는?",
      en: "The receiver advertised a zero window, then its app read data and it sent a window update ACK, but that ACK was lost. What keeps the two sides from waiting on each other forever?",
    },
    choices: [
      {
        ko: "보내는 쪽의 창 탐색 타이머가 창이 0 이어도 1바이트 이상을 보내 창을 두드리고, 받는 쪽은 지금 창을 담은 ACK 로 답한다",
        en: "The sender's persist timer probes the window with at least one byte even though it is zero, and the receiver answers with an ACK carrying its current window",
      },
      {
        ko: "받는 쪽이 창 갱신 ACK 를 RTO 마다 다시 보낸다",
        en: "The receiver retransmits the window update ACK every RTO",
      },
      {
        ko: "보내는 쪽이 RTO 가 지나면 연결을 끊고 다시 맺는다",
        en: "The sender drops the connection after one RTO and reconnects",
      },
      {
        ko: "보내는 쪽이 cwnd 를 1 로 줄이고 느린 시작으로 다시 보낸다",
        en: "The sender cuts cwnd to 1 and starts over with slow start",
      },
    ],
    answer: 0,
    explanation: {
      ko: "ACK 는 다시 보내지 않으므로 창 갱신을 잃으면 교착이 생길 수 있다. RFC 9293 은 창 0 탐색을 반드시 지원해야 하고(MUST-36), 받는 쪽은 창이 0 이어도 다음 번호와 지금 창을 담은 ACK 를 보내야 한다고 적는다. RFC 1122 는 첫 탐색을 RTO 뒤에 보내고 간격을 지수로 늘리라고 한다. 리눅스 ss 에서는 timer:(persist,...) 와 늘어나는 backoff 로 보인다.",
      en: "ACKs are not retransmitted, so losing a window update can deadlock. RFC 9293 says zero-window probing MUST be supported (MUST-36) and the receiver must still send an ACK with its next expected number and current window, even when that window is zero. RFC 1122 has the first probe sent after one RTO and the interval grow exponentially. Linux ss shows it as timer:(persist,...) with a growing backoff.",
    },
  },
  {
    prompt: {
      ko: "RTT 40 ms 인 연결에서 클라이언트가 요청을 머리 100바이트와 몸 100바이트로 나눠 write 두 번에 보내고 답을 기다린다. 서버는 200바이트를 다 받아야 답한다. 요청 하나에 약 122 ms 가 걸리다가 setTcpNoDelay(true) 를 주자 40 ms 가 됐다. 까닭은?",
      en: "On a connection with a 40 ms RTT, a client sends each request as a 100-byte header and a 100-byte body in two writes and waits for the reply. The server answers only after all 200 bytes. Each request took about 122 ms, and with setTcpNoDelay(true) it took 40 ms. Why?",
    },
    choices: [
      {
        ko: "요청마다 느린 시작을 처음부터 다시 해서",
        en: "Each request restarts slow start from scratch",
      },
      {
        ko: "서버의 받는 창이 0 이 되어 창 탐색을 기다려서",
        en: "The server's receive window dropped to 0 and the client waited for a window probe",
      },
      {
        ko: "네이글이 몸을 머리의 ACK 가 올 때까지 붙잡고, 서버는 답할 것이 없어 그 ACK 를 지연 ACK 타이머만큼 미뤄서",
        en: "Nagle holds the body until the header is acknowledged, and the server, with nothing to reply yet, delays that ACK by its delayed-ACK timer",
      },
      {
        ko: "작은 조각을 잃을 때마다 RTO 200 ms 를 기다려서",
        en: "Each small segment was lost and waited out a 200 ms RTO",
      },
    ],
    answer: 2,
    explanation: {
      ko: "RFC 896 과 RFC 1122 의 네이글 알고리즘은 확인받지 못한 데이터가 있으면 작은 새 데이터를 모아 둔다. RFC 1122 와 RFC 5681 은 받는 쪽이 ACK 를 0.5초 안에서 미룰 수 있게 한다. 둘이 만나면 머리, 미룬 ACK, 몸, 답 순서가 되어 RTT 하나보다 한참 길어진다. TCP_NODELAY 는 네이글을 끈다. 머리와 몸을 한 번에 write 해도 같은 효과가 난다.",
      en: "The Nagle algorithm of RFC 896 and RFC 1122 holds small new data while earlier data is unacknowledged. RFC 1122 and RFC 5681 let the receiver delay an ACK by up to 0.5 seconds. Together they produce header, delayed ACK, body, reply, much longer than one RTT. TCP_NODELAY disables Nagle; writing header and body in one write has the same effect.",
    },
  },
  {
    prompt: {
      ko: "cwnd 8, ssthresh 5 인 Reno 연결에서 조각 3 을 잃었다. 첫째와 둘째 중복 ACK 에 한정 전송으로 새 조각을 하나씩 보냈고, 셋째 중복 ACK 가 왔다. RFC 5681 을 따르면 빠른 재전송 직후의 ssthresh 와 cwnd 는?",
      en: "A Reno connection with cwnd 8 and ssthresh 5 loses segment 3. It sent one new segment each on the first and second duplicate ACKs by limited transmit, and the third duplicate ACK arrives. Under RFC 5681, what are ssthresh and cwnd right after the fast retransmit?",
    },
    choices: [
      {
        ko: "ssthresh 5, cwnd 8",
        en: "ssthresh 5, cwnd 8",
      },
      {
        ko: "ssthresh 4, cwnd 7",
        en: "ssthresh 4, cwnd 7",
      },
      {
        ko: "ssthresh 4, cwnd 1",
        en: "ssthresh 4, cwnd 1",
      },
      {
        ko: "ssthresh 5, cwnd 5",
        en: "ssthresh 5, cwnd 5",
      },
    ],
    answer: 1,
    explanation: {
      ko: "날아가는 조각은 10개지만 RFC 5681 은 한정 전송으로 보낸 조각을 FlightSize 셈에 넣지 말라고(MUST NOT) 한다. 그래서 ssthresh = max(8 / 2, 2) = 4 이고, 잃은 조각을 다시 보내며 cwnd 는 ssthresh + 3 = 7 이 된다. cwnd 1 은 타임아웃 때의 값이다. 애니메이션의 중복 ACK 셋 시나리오 6단계가 이 장면이다.",
      en: "Ten segments are in flight, but RFC 5681 says segments sent by limited transmit MUST NOT be counted in FlightSize. So ssthresh = max(8 / 2, 2) = 4, and with the retransmission cwnd becomes ssthresh + 3 = 7. A cwnd of 1 belongs to a timeout. Step 6 of the animation's three-duplicate-ACK scenario is this moment.",
    },
  },
  {
    prompt: {
      ko: "cwnd 16, ssthresh 는 아주 크고 RTO 가 1초인 연결에서 보낸 16개가 모두 사라졌다. 타임아웃으로 맨 앞 조각을 다시 보냈지만 그것도 사라져 두 번째 타임아웃이 났다. RFC 5681 과 RFC 6298 을 따르면 두 번째 타임아웃 직후의 값은?",
      en: "A connection with cwnd 16, a very large ssthresh and an RTO of 1 second loses all 16 segments it sent. The timeout retransmits the earliest segment, that copy is lost too, and a second timeout fires. Under RFC 5681 and RFC 6298, what are the values right after the second timeout?",
    },
    choices: [
      {
        ko: "ssthresh 8, cwnd 1, RTO 4초",
        en: "ssthresh 8, cwnd 1, RTO 4 s",
      },
      {
        ko: "ssthresh 2, cwnd 1, RTO 4초",
        en: "ssthresh 2, cwnd 1, RTO 4 s",
      },
      {
        ko: "ssthresh 8, cwnd 8, RTO 2초",
        en: "ssthresh 8, cwnd 8, RTO 2 s",
      },
      {
        ko: "ssthresh 4, cwnd 1, RTO 1초",
        en: "ssthresh 4, cwnd 1, RTO 1 s",
      },
    ],
    answer: 0,
    explanation: {
      ko: "첫 타임아웃에서 ssthresh = max(16 / 2, 2) = 8, cwnd 는 LW 인 1, RTO 는 두 배인 2초가 된다. RFC 5681 은 같은 조각을 타이머로 또 다시 보낼 때 ssthresh 를 그대로 두라고 하므로 8 이 남고, cwnd 는 다시 1, RTO 는 RFC 6298 (5.5) 대로 또 두 배인 4초다. 다시 보낸 조각으로는 RTT 를 재지 않으니(Karn) RTO 가 1초로 돌아오지도 않는다.",
      en: "The first timeout gives ssthresh = max(16 / 2, 2) = 8, cwnd = LW = 1 and an RTO doubled to 2 s. RFC 5681 holds ssthresh constant when the same segment is retransmitted by the timer again, so it stays 8; cwnd is 1 again and the RTO doubles once more per RFC 6298 (5.5) to 4 s. No RTT sample comes from a retransmitted segment (Karn), so the RTO does not fall back to 1 s either.",
    },
  },
];
