// "답이 다른 문으로 돌아오면" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const STATEFUL_RETURN_PATH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PC 의 첫 조각은 방화벽 F1 로 나가고 서버의 답은 F2 로 왔다. 표를 나누지 않는 F2 가 답을 버리는 까닭은 무엇인가?",
      en: "The PC's first segment left through firewall F1, and the server's answer came to F2. The two share no table. Why does F2 drop it?",
    },
    choices: [
      {
        ko: "서버의 주소가 막을 목록에 있다.",
        en: "The server's address is on a list of blocked ones.",
      },
      {
        ko: "답이 너무 늦게 와서 시간이 지났다.",
        en: "The answer came too late and has expired.",
      },
      {
        ko: "답에 적힌 번호가 F1 을 지나며 바뀌었다.",
        en: "The numbers in the answer were changed by F1.",
      },
      {
        ko: "이 연결이 시작된 것을 보지 못해 제 표에 없다.",
        en: "It never saw this connection start, so it is not in its table.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "방화벽의 표에는 저를 지나간 연결만 있습니다. F2 에게 이 답은 밖에서 갑자기 들어온 조각이라 규칙대로 버립니다.",
      en: "A firewall's table holds only what passed that firewall. To F2 this answer is a segment that turned up from outside, and by the rule it is dropped.",
    },
  },
  {
    prompt: {
      ko: "위와 같은 때 PC 의 화면에는 어떻게 보이나?",
      en: "In the same situation, what does it look like on the PC?",
    },
    choices: [
      {
        ko: "답이 없어 기다리다 시간이 다 된다.",
        en: "No answer comes, and it waits until the time is up.",
      },
      {
        ko: "바로 거절당했다는 답이 온다.",
        en: "A refusal comes back at once.",
      },
      {
        ko: "F2 가 막았다는 알림이 온다.",
        en: "A message arrives saying that F2 blocked it.",
      },
      {
        ko: "연결은 열리는데 글이 깨져서 온다.",
        en: "The connection opens, but the text arrives garbled.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "서버는 답을 보냈고 F2 는 말없이 버렸습니다. PC 는 첫 조각을 다시 보내다 그만둡니다. 버린 자리가 PC 쪽에서 보낸 길에 없으니 `traceroute` 로도 찾기 어렵습니다.",
      en: "The server did answer, and F2 dropped the answer without a word. The PC sends its first segment again and then gives up. F2 is not on the way there, so `traceroute` does not reveal it either.",
    },
  },
  {
    prompt: {
      ko: "`conntrack -L` 의 한 줄에 `SYN_SENT` 와 `[UNREPLIED]` 가 적혀 있다. 무슨 뜻인가?",
      en: "A line of `conntrack -L` says `SYN_SENT` and `[UNREPLIED]`. What does that mean?",
    },
    choices: [
      {
        ko: "서버가 연결을 거절했다.",
        en: "The server refused the connection.",
      },
      {
        ko: "첫 조각은 나갔는데 이 방화벽은 답을 보지 못했다.",
        en: "The first segment went out, and this firewall has not seen an answer.",
      },
      {
        ko: "연결이 열려 잘 쓰이고 있다.",
        en: "The connection is open and in use.",
      },
      {
        ko: "이 방화벽이 첫 조각을 버렸다.",
        en: "This firewall dropped the first segment.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "답이 정말 없었을 수도 있고, 다른 길로 돌아갔을 수도 있습니다. 서버가 답을 보내고 있다면 오는 길을 살펴볼 때입니다.",
      en: "Maybe there was no answer, maybe it went back another way. If the server is sending answers, it is time to look at the way back.",
    },
  },
  {
    prompt: {
      ko: "방화벽 둘을 길마다 하나씩 세워 둘 다 쓰고 싶다. 한쪽이 꺼져도 열린 연결을 되도록 지키려면 무엇이 필요한가?",
      en: "You want to use two firewalls, one on each path. What helps to keep open connections alive when one of them goes down?",
    },
    choices: [
      {
        ko: "두 방화벽의 규칙을 한 글자도 다르지 않게 맞춘다.",
        en: "Make the rules of both firewalls identical to the letter.",
      },
      {
        ko: "PC 가 연결을 열 때 기다리는 시간을 늘린다.",
        en: "Let the PC wait longer when it opens a connection.",
      },
      {
        ko: "두 방화벽이 연결의 표를 서로 베껴 둔다.",
        en: "Let the two firewalls copy their tables of connections to each other.",
      },
      {
        ko: "두 길의 비용을 다르게 적는다.",
        en: "Give the two paths different costs.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "규칙이 같아도 표가 다르면 다음 조각이 버려집니다. 표를 미리 베껴 두었더니 같은 규칙에서 바로 지나갔습니다. 막 열려 아직 베끼지 못한 연결은 놓칠 수 있습니다.",
      en: "Equal rules do not help if the tables differ. With the table copied in advance, the next segment passed under the very same rule. A connection opened a moment ago may not be copied yet and can still be lost.",
    },
  },
];
