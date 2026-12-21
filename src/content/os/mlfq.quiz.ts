// MLFQ: 지난 모습으로 짐작하는 큐 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const MLFQ_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "긴 일 A 가 MLFQ 의 맨 아래 큐에서 도는 중에 짧은 일 B 가 새로 왔다. 무슨 일이 일어나나?",
      en: "A long job A is running in MLFQ's bottom queue when a short job B arrives. What happens?",
    },
    choices: [
      {
        ko: "B 는 맨 위 큐에 들어가 A 를 밀어내고, 짧으면 아래로 내려가기 전에 끝난다",
        en: "B enters the top queue and preempts A, and if it is short it finishes before sinking",
      },
      {
        ko: "B 는 A 가 끝날 때까지 맨 아래 큐에서 A 뒤에 기다린다",
        en: "B waits behind A in the bottom queue until A finishes",
      },
      {
        ko: "B 는 A 와 같은 맨 아래 큐에서 번갈아 돈다",
        en: "B takes turns with A in the same bottom queue",
      },
      {
        ko: "스케줄러가 B 의 길이를 물어 짧으면 맨 위에 둔다",
        en: "The scheduler asks for B's length and puts it at the top if it is short",
      },
    ],
    answer: 0,
    explanation: {
      ko: "규칙 3 으로 새 일은 맨 위에 서고, 규칙 1 로 위층 일이 아래층 일을 밀어낸다. B 가 짧으면 할당을 몇 번 쓰기 전에 끝나므로, 길이를 묻지 않고도 SJF 처럼 짧은 일이 먼저 끝난다. 장면의 첫 시나리오와 OSTEP 의 예가 이 모습이다.",
      en: "By rule 3 a new job joins the top, and by rule 1 an upper-level job preempts a lower one. If B is short it finishes within a few allotments, so short jobs finish first, as in SJF, without anyone asking for lengths. The scene's first scenario and OSTEP's example both show this.",
    },
  },
  {
    prompt: {
      ko: "옛 규칙 4a, 4b 아래에서, 할당의 99% 를 쓰고 입출력을 하기를 되풀이하는 일은 어떻게 되나?",
      en: "Under the old rules 4a and 4b, what happens to a job that keeps using 99% of its allotment and then doing I/O?",
    },
    choices: [
      {
        ko: "한 층씩 내려가 결국 맨 아래에 닿는다",
        en: "It moves down one level at a time and ends up at the bottom",
      },
      {
        ko: "입출력을 할 때마다 맨 아래로 떨어진다",
        en: "It drops to the bottom at every I/O",
      },
      {
        ko: "같은 층에 머물러 CPU 를 거의 독차지할 수 있다",
        en: "It stays at the same level and can nearly monopolize the CPU",
      },
      {
        ko: "입출력을 하는 동안에도 CPU 를 쥐고 있어 다른 일이 돌지 못한다",
        en: "It keeps the CPU even during its I/O, so nothing else runs",
      },
    ],
    answer: 2,
    explanation: {
      ko: "4b 는 할당을 다 쓰기 전에 CPU 를 내놓으면 같은 층에 두고 할당을 처음부터 다시 준다. 그래서 할당 직전에 입출력을 하면 늘 맨 위에 머문다. OSTEP 은 이렇게 CPU 를 거의 독차지할 수 있다고 적었고, 규칙 4 가 쓴 시간을 모두 세어 막는다.",
      en: "Rule 4b keeps a job that gives up the CPU before its allotment is up at the same level with a fresh allotment. So doing I/O just before the allotment runs out keeps it at the top forever. OSTEP notes such a job could nearly monopolize the CPU, and rule 4 stops it by counting all the time used.",
    },
  },
  {
    prompt: {
      ko: "규칙 4 를 쓰는 MLFQ 에서 맨 위 큐의 할당은 3 이다. G 가 맨 위에서 2 를 쓰고 입출력을 했다가 돌아왔다. G 가 맨 위에서 얼마를 더 쓰면 가운데로 내려가나?",
      en: "In an MLFQ using rule 4, the top queue's allotment is 3. G used 2 at the top, did I/O and came back. How much more can G use at the top before moving to the middle?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "2", en: "2" },
      { ko: "내려가지 않는다", en: "It never moves down" },
      { ko: "1", en: "1" },
    ],
    answer: 3,
    explanation: {
      ko: "규칙 4 는 입출력을 해도 그 층에서 쓴 시간을 잊지 않는다. 이미 2 를 썼으니 1 만 더 쓰면 할당 3 을 채워 내려간다. 장면의 셋째 시나리오에서 G 는 6 에 돌아와 7 에 가운데로 내려갔다. 옛 규칙 4b 라면 0 부터 다시 세어 3 을 더 쓸 수 있다.",
      en: "Rule 4 does not forget the time used at a level, even across I/O. G has already used 2, so 1 more fills the allotment of 3 and it moves down. In the scene's third scenario G came back at 6 and moved to the middle at 7. Under the old rule 4b it would start again from 0 and could use 3 more.",
    },
  },
  {
    prompt: {
      ko: "OSTEP 의 MLFQ 규칙 5 는 일정 시간 S 마다 모든 일을 맨 위 큐로 올린다. 이 규칙이 푸는 문제는?",
      en: "Rule 5 of OSTEP's MLFQ moves every job to the topmost queue after some period S. What does it solve?",
    },
    choices: [
      {
        ko: "새로 온 짧은 일을 가장 먼저 끝낸다",
        en: "It finishes newly arrived short jobs first",
      },
      {
        ko: "오래 도는 일이 굶지 않게 하고, CPU 위주에서 대화형으로 바뀐 일을 다시 제대로 대접한다",
        en: "Long-running jobs no longer starve, and a job that turned interactive is treated as such again",
      },
      {
        ko: "문맥 교환 횟수를 줄인다",
        en: "It reduces the number of context switches",
      },
      {
        ko: "할당 직전에 입출력을 해 높은 층에 머무는 속임수를 막는다",
        en: "It stops the trick of doing I/O just before the allotment ends to stay high",
      },
    ],
    answer: 1,
    explanation: {
      ko: "맨 위로 올라간 일은 다른 높은 일과 번갈아 돌아 언젠가 CPU 를 받고, 대화형으로 바뀐 일도 다시 위에서 대접받는다. 새 일을 먼저 끝내는 것은 규칙 3 과 1, 속임수를 막는 것은 규칙 4 다. S 가 너무 길면 굶고 너무 짧으면 대화형 일이 손해를 본다.",
      en: "A job moved to the top takes turns with the other high jobs and eventually gets the CPU, and a job that turned interactive is treated well again up there. Finishing new jobs first comes from rules 3 and 1, and stopping the trick is rule 4. Too long an S lets jobs starve; too short hurts interactive jobs.",
    },
  },
];
