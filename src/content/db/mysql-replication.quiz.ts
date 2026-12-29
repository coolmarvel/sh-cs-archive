// "MySQL 의 복제" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const MYSQL_REPLICATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "MySQL 8.4 에서 반동기 복제를 다른 설정은 기본값인 채로 쓰고 있습니다. 앱은 확정했다는 답을 받았는데, 보내는 쪽을 잃고 보니 받는 쪽의 릴레이 로그에도 표에도 그 변경이 없었습니다. 받는 쪽은 꺼진 적이 없습니다. 무슨 일이 있었을까요?",
      en: "You use semisynchronous replication in MySQL 8.4 with the other settings at their defaults. An app was told that its commit was done, but after the source was lost, the change was in neither the relay log nor the tables of the replica. The replica was never turned off. What happened?",
    },
    choices: [
      {
        ko: "받는 쪽이 릴레이 로그에 적기만 하고 아직 표에 반영하지 않았다",
        en: "The replica had written it to the relay log but had not applied it to the table yet",
      },
      {
        ko: "받는 쪽에 쓰기가 막혀 있어 건너온 변경을 거절했다",
        en: "Writes were blocked on the replica, so it refused the change that arrived",
      },
      {
        ko: "그 확정이 여러 줄을 고쳐서 일부만 건너갔다",
        en: "The commit changed several rows, and only some of them crossed",
      },
      {
        ko: "길이 오래 막혀 한도를 넘기자, 보내는 쪽이 비동기로 바꾸고 답했다",
        en: "The network was stuck past the limit, so the source switched to asynchronous and answered",
      },
    ],
    answer: 3,
    explanation: {
      ko: "반동기일 때의 답은 릴레이 로그에 적은 뒤에 온다. 한도(기본 10초)를 넘기면 답 없이도 확정했다고 알리므로, 그때의 확정은 보내는 쪽에만 있을 수 있다.",
      en: "While it is semisynchronous, the answer comes after the change is written to the relay log. Past the limit (ten seconds by default) the commit is reported even without an answer, so it may exist only on the source.",
    },
  },
  {
    prompt: {
      ko: "MySQL 8.4 의 반동기 복제에서 기다리는 한도를 4초로 바꿨습니다. 하나뿐인 받는 쪽이 꺼진 뒤, 앱이 확정 100개를 하나씩 차례로 보냅니다. 답을 기다리느라 드는 시간은 모두 얼마쯤일까요?",
      en: "In MySQL 8.4 with semisynchronous replication you set the waiting limit to 4 seconds. After the only replica is turned off, an app sends 100 commits one after another. About how much time is spent waiting for answers in total?",
    },
    choices: [
      { ko: "0초", en: "0 seconds" },
      { ko: "4초", en: "4 seconds" },
      { ko: "400초", en: "400 seconds" },
      { ko: "받는 쪽이 돌아올 때까지", en: "Until the replica comes back" },
    ],
    answer: 1,
    explanation: {
      ko: "첫 확정이 4초를 기다린 뒤 비동기로 바뀐다. 나머지 99개는 기다리지 않는다.",
      en: "The first commit waits 4 seconds, and then the source is asynchronous. The other 99 do not wait.",
    },
  },
  {
    prompt: {
      ko: "MySQL 8.4 의 기본 설정에서 큰 표에 열을 하나 더했습니다. 이 일은 받는 쪽에 어떻게 전해질까요?",
      en: "With the default settings of MySQL 8.4, you added a column to a big table. How does this reach the replica?",
    },
    choices: [
      {
        ko: "명령이 문장으로 건너가고, 받는 쪽도 제 표에 그 명령을 돌린다",
        en: "The command crosses as a statement, and the replica runs it on its own table",
      },
      {
        ko: "모양이 바뀐 줄들이 하나씩 건너간다",
        en: "The reshaped rows cross one by one",
      },
      {
        ko: "바뀐 페이지들이 그대로 건너간다",
        en: "The changed pages cross as they are",
      },
      {
        ko: "건너가지 않는다. 받는 쪽에서 따로 해야 한다",
        en: "It does not cross. You have to do it on the replica yourself",
      },
    ],
    answer: 0,
    explanation: {
      ko: "바이너리 로그에는 줄의 변경과 함께 표를 바꾸는 명령도 적힌다. 따로 해야 하는 것은 PostgreSQL 의 논리 복제다.",
      en: "Besides changes to rows, the binary log holds the commands that alter tables. It is PostgreSQL logical replication where you have to do it yourself.",
    },
  },
  {
    prompt: {
      ko: "기본 설정으로 띄운 MySQL 8.4 의 받는 쪽에 어떤 앱이 실수로 주문 500번을 넣었습니다. 잠시 뒤 보내는 쪽에서도 주문 500번이 생겼습니다. 어떤 일이 벌어질까요?",
      en: "On a MySQL 8.4 replica running with the default settings, an app added order 500 by mistake. A little later, order 500 is created on the source as well. What happens?",
    },
    choices: [
      {
        ko: "건너온 주문이 받는 쪽의 주문을 덮어쓴다",
        en: "The order that arrives overwrites the one on the replica",
      },
      {
        ko: "건너온 주문만 건너뛰고 다음 변경부터 반영한다",
        en: "Only the order that arrives is skipped, and applying goes on with the next change",
      },
      {
        ko: "반영이 멈춘다. 받은 기록은 릴레이 로그에 계속 쌓인다",
        en: "Applying stops. What is received keeps piling up in the relay log",
      },
      {
        ko: "보내는 쪽의 주문이 오류로 되돌려진다",
        en: "The order on the source fails and is rolled back",
      },
    ],
    answer: 2,
    explanation: {
      ko: "같은 키의 줄이 이미 있어 반영하는 일이 오류 1062로 멈춘다. 받아 적는 일은 따로 돌고 있어 이어진다. 보내는 쪽은 이 일을 모른다.",
      en: "A row with the same key is already there, so applying stops with error 1062. Receiving is a separate job and goes on. The source knows nothing about it.",
    },
  },
];
