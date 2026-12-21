// 좀비와 고아, 그리고 입양 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const ZOMBIES_AND_ORPHANS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "ps 에 STAT 가 Z 인 프로세스가 수십 개 쌓였습니다. 없애는 방법으로 맞는 것은?",
      en: "Dozens of processes with STAT Z have piled up in ps. Which way gets rid of them?",
    },
    choices: [
      { ko: "kill -9 로 좀비를 하나씩 죽인다", en: "Kill each zombie with kill -9" },
      {
        ko: "좀비의 부모가 waitpid 로 거두게 하거나, 부모를 끝내 PID 1 이 거두게 한다",
        en: "Make the zombies' parent reap them with waitpid, or end the parent so PID 1 reaps them",
      },
      { ko: "메모리를 늘린다", en: "Add more memory" },
      { ko: "좀비에게 SIGCONT 를 보내 다시 돌린다", en: "Send the zombies SIGCONT to resume them" },
    ],
    answer: 1,
    explanation: {
      ko: "좀비는 이미 끝난 프로세스라 시그널이 할 일이 없다. 남은 것은 부모에게 넘길 상태 값뿐이므로, 부모가 거두거나, 부모가 끝나 고아가 된 좀비를 새 부모(PID 1 이나 subreaper)가 거둬야 사라진다.",
      en: "A zombie has already ended, so signals have nothing to do. All that is left is the status for its parent, so it goes away only when the parent reaps it, or when the parent ends and the new parent (PID 1 or a subreaper) reaps the orphaned zombie.",
    },
  },
  {
    prompt: {
      ko: "부모 501 이 먼저 끝났고, 위쪽 조상 중에 subreaper 는 없습니다. 자식 502 에서 getppid() 는 무엇을 돌려주나?",
      en: "Parent 501 ended first, and no ancestor above it is a subreaper. What does getppid() return in child 502?",
    },
    choices: [
      { ko: "여전히 501", en: "Still 501" },
      { ko: "0", en: "0" },
      { ko: "할아버지 500", en: "The grandparent, 500" },
      { ko: "502 가 속한 PID 이름공간의 PID 1", en: "PID 1 of the PID namespace 502 lives in" },
    ],
    answer: 3,
    explanation: {
      ko: "고아는 가장 가까운 subreaper 조상에게, 없으면 그 PID 이름공간의 init(PID 1)에게 간다. 할아버지가 입양하는 것은 할아버지가 subreaper 일 때뿐이다.",
      en: "An orphan goes to its nearest subreaper ancestor, or to the init (PID 1) of its PID namespace when there is none. The grandparent adopts it only if the grandparent is a subreaper.",
    },
  },
  {
    prompt: {
      ko: "SIGCHLD 처리기에서 waitpid(-1, NULL, WNOHANG) 를 한 번만 부르지 않고 0 이하가 나올 때까지 되풀이하는 까닭은?",
      en: "Why does a SIGCHLD handler call waitpid(-1, NULL, WNOHANG) in a loop until it returns 0 or less, rather than once?",
    },
    choices: [
      {
        ko: "자식 여럿이 거의 함께 끝나도 SIGCHLD 는 한 번만 올 수 있다. 표준 시그널은 쌓이지 않는다",
        en: "Several children can end almost together and still deliver only one SIGCHLD; standard signals do not queue",
      },
      {
        ko: "waitpid 는 처음 부르면 늘 실패하므로",
        en: "Because waitpid always fails the first time",
      },
      {
        ko: "WNOHANG 는 두 번 불러야 효과가 있으므로",
        en: "Because WNOHANG only takes effect on the second call",
      },
      {
        ko: "처리기가 끝나면 거둔 자식이 다시 살아나므로",
        en: "Because reaped children come back when the handler returns",
      },
    ],
    answer: 0,
    explanation: {
      ko: "같은 표준 시그널은 여러 번 생겨도 하나만 대기한다. 그래서 SIGCHLD 한 번에 좀비가 여럿일 수 있고, 남은 좀비가 없을 때까지 거둬야 한다.",
      en: "A standard signal generated several times stays pending only once. So one SIGCHLD can stand for several zombies, and the handler must reap until none are left.",
    },
  },
];
