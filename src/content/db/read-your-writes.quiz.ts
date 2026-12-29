// "방금 쓴 값 읽기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const READ_YOUR_WRITES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "회원이 전화번호를 바꾸고 '바꿨습니다' 라는 답을 봤습니다. 이어서 연 내 정보 쪽에는 옛 번호가 나왔고, 1초 뒤에 새로 고치니 새 번호가 나왔습니다. 내 정보는 대기 서버에서 읽습니다. 가장 그럴듯한 까닭은 무엇일까요?",
      en: "A member changes their phone number and is told that it has been changed. The profile page opened next shows the old number, and after a reload one second later it shows the new one. The profile is read from a standby. What is the most likely reason?",
    },
    choices: [
      {
        ko: "주 서버가 확정을 되돌렸다가 다시 했다",
        en: "The primary rolled the change back and then made it again",
      },
      { ko: "대기 서버가 쓰기를 거절했다", en: "The standby refused the write" },
      {
        ko: "처음 읽을 때는 대기 서버가 그 확정을 아직 다시 하지 않았다",
        en: "At the first read the standby had not replayed that commit yet",
      },
      {
        ko: "두 서버의 시계가 1초 어긋나 있었다",
        en: "The clocks of the two servers were one second apart",
      },
    ],
    answer: 2,
    explanation: {
      ko: "확정은 주 서버에서 끝났고, 대기 서버는 조금 뒤에 따라왔다. 읽을 때 이미 다시 했는지만이 중요하고 시계는 상관없다.",
      en: "The commit was complete on the primary, and the standby followed a little later. All that matters is whether it had been replayed when the read came. Clocks play no part.",
    },
  },
  {
    prompt: {
      ko: "글을 쓴 사람의 읽기를 쓴 뒤 3초 동안 주 서버로 보내기로 했습니다. 이 방법을 써도 그 사람이 제 글을 못 보는 때는 언제일까요?",
      en: "You decide to send the reads of a person who has written something to the primary for 3 seconds. When can this person still miss their own message?",
    },
    choices: [
      {
        ko: "대기 서버가 3초보다 더 뒤처져 있을 때",
        en: "When the standby is more than 3 seconds behind",
      },
      { ko: "쓰고 나서 1초 만에 읽을 때", en: "When they read one second after writing" },
      { ko: "다른 사람도 함께 글을 쓸 때", en: "When other people are writing too" },
      { ko: "주 서버에서 여러 번 읽을 때", en: "When they read from the primary several times" },
    ],
    answer: 0,
    explanation: {
      ko: "3초 뒤에는 다시 대기 서버에서 읽는데, 그때까지 그 글이 건너오지 않았다면 보이지 않는다. 그래서 지연을 함께 지켜본다.",
      en: "After 3 seconds they read from the standby again, and if the message has not arrived by then, it is missing. So keep an eye on the lag as well.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 19 의 대기 서버에서, 방금 쓴 뒤의 위치까지 최대 0.5초를 기다리게 했더니 시간이 다 됐다는 답(timeout)이 왔습니다. 이 사람에게 방금 쓴 값을 보여 주려면 어떻게 하는 것이 좋을까요?",
      en: "On a PostgreSQL 19 standby you wait for the position after a write, for at most 0.5 seconds, and the answer is timeout. What should you do to show this person what they have just written?",
    },
    choices: [
      {
        ko: "그대로 대기 서버에서 읽는다. 기다렸으니 새 값이다",
        en: "Read from the standby anyway, since you have waited",
      },
      { ko: "주 서버에서 방금 쓴 것을 되돌린다", en: "Roll back the write on the primary" },
      {
        ko: "대기 서버에 같은 값을 직접 적는다",
        en: "Write the same value into the standby yourself",
      },
      { ko: "이번에는 주 서버에서 읽는다", en: "Read from the primary this time" },
    ],
    answer: 3,
    explanation: {
      ko: "timeout 은 아직 그 위치에 닿지 못했다는 뜻이다. 주 서버에는 언제나 확정한 값이 있다.",
      en: "The answer timeout means that the position has not been reached. The primary always has what was committed.",
    },
  },
  {
    prompt: {
      ko: "경기 점수를 보는 사람이 화면을 새로 고칠 때마다 90, 85, 90, 85 가 번갈아 나옵니다. 점수는 85에서 90으로 한 번만 바뀌었고, 이 사람은 보기만 합니다. 읽기는 두 대기 서버로 번갈아 갑니다. 거꾸로 가지 않게 하려면 무엇을 해야 할까요?",
      en: "Someone watching a game sees the score go 90, 85, 90, 85 each time they reload. It has changed only once, from 85 to 90, and this person only reads. Their reads go to two standbys in turn. What keeps the score from going backward?",
    },
    choices: [
      { ko: "새로 고치는 사이를 1초로 늘린다", en: "Make them wait one second between reloads" },
      {
        ko: "이 사람의 읽기를 늘 같은 대기 서버로 보낸다",
        en: "Send this person's reads to the same standby every time",
      },
      { ko: "대기 서버를 하나 더 둔다", en: "Add another standby" },
      {
        ko: "점수를 쓴 사람의 읽기만 주 서버로 보낸다",
        en: "Send only the reads of whoever wrote the score to the primary",
      },
    ],
    answer: 1,
    explanation: {
      ko: "돌고 있는 한 대기 서버의 값은 앞으로만 간다. 서버를 오갈 때 뒤처진 쪽을 만나 거꾸로 가는 것처럼 보인다.",
      en: "As long as one standby keeps running, its data only moves forward. Going back and forth between servers makes it look as if time ran backward whenever the slower one answers.",
    },
  },
];
