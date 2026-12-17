// "ARP 캐시의 수명" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ARP_CACHE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "ip neigh 에서 어떤 이웃의 상태가 STALE 이다. 무슨 뜻인가?",
      en: "In ip neigh a neighbor has the state STALE. What does it mean?",
    },
    choices: [
      { ko: "그 장비가 꺼졌다", en: "The device is switched off" },
      {
        ko: "유효 시간이 지나 의심스럽지만, 줄은 남아 있다",
        en: "The time is up and the line is suspicious, but still there",
      },
      { ko: "MAC 이 틀린 것으로 확인됐다", en: "The MAC was found to be wrong" },
      { ko: "관리자가 고정한 줄이다", en: "An administrator made the line permanent" },
    ],
    answer: 1,
    explanation: {
      ko: "STALE 은 한동안 확인하지 못했다는 표시일 뿐이다. 그 이웃에게 보낼 것이 생기면 그때 확인한다. 답이 끝내 없으면 FAILED, 고정 줄이면 PERMANENT 로 나온다.",
      en: "STALE only says that the line has not been confirmed for a while. It is checked when there is something to send to that neighbor. No answer in the end would be FAILED, and a permanent line would be PERMANENT.",
    },
  },
  {
    prompt: {
      ko: "STALE 인 줄을 확인할 때 리눅스가 먼저 쓰는 방법은?",
      en: "What does Linux try first when it checks a STALE line?",
    },
    choices: [
      { ko: "모두에게 브로드캐스트로 묻는다", en: "Ask everyone by broadcast" },
      { ko: "줄을 지우고 처음부터 다시 묻는다", en: "Delete the line and start over" },
      { ko: "라우터에게 대신 물어 달라고 한다", en: "Have the router ask instead" },
      {
        ko: "적어 둔 MAC 으로 그 이웃에게만 묻는다",
        en: "Ask only that neighbor, at the noted MAC",
      },
    ],
    answer: 3,
    explanation: {
      ko: "MAC 을 이미 알고 있으니 그 장비에게만 물어볼 수 있다. 세 번 물어도 답이 없으면 FAILED 로 적고, 다음에 보낼 것이 생겼을 때 모두에게 묻는다. 다른 장비들을 귀찮게 하지 않으려는 순서다.",
      en: "A already has a MAC, so it can ask that one device. After three unanswered questions the line becomes FAILED, and everyone is asked the next time there is data to send. The order avoids bothering other devices.",
    },
  },
  {
    prompt: {
      ko: "A 와 B 가 TCP 로 한 시간째 쉬지 않고 데이터를 주고받는다. A 의 캐시에서 B 의 줄은 어떻게 되나?",
      en: "A and B have been exchanging data over TCP without a pause for an hour. What happens to B's line in A's cache?",
    },
    choices: [
      {
        ko: "ACK 가 올 때마다 유효 시간이 늘어나 거의 계속 REACHABLE 이다",
        en: "Every ACK extends its validity, so it stays REACHABLE almost all the time",
      },
      {
        ko: "45초마다 지워지고 다시 만들어진다",
        en: "It is deleted and recreated every 45 seconds",
      },
      { ko: "1초마다 ARP 로 다시 묻는다", en: "ARP asks again every second" },
      { ko: "한 시간이 지나면 PERMANENT 가 된다", en: "It becomes PERMANENT after an hour" },
    ],
    answer: 0,
    explanation: {
      ko: "TCP 가 ACK 를 받았다는 것은 B 까지 잘 가고 있다는 증거다. 윗계층의 이런 소식이 유효 시간을 늘려 주므로, 대화가 이어지는 상대에게는 ARP 를 다시 보낼 일이 거의 없다.",
      en: "A TCP ACK is proof that data is reaching B. This feedback from the higher layer extends the validity, so a neighbor you are talking to rarely needs a new ARP question.",
    },
  },
];
