// 이중 fork 와 프로세스 나무 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const DOUBLE_FORK_AND_PROCESS_TREE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "셸이 띄운 프로그램이 곧바로 setsid() 를 불렀더니 -1 과 EPERM 이 돌아왔습니다. 까닭은?",
      en: "A program started by the shell calls setsid() right away and gets -1 with EPERM. Why?",
    },
    choices: [
      { ko: "root 가 아니라서", en: "Because it is not root" },
      { ko: "터미널이 열려 있어서", en: "Because a terminal is open" },
      {
        ko: "잡 제어 셸이 그 프로그램을 자기 그룹의 리더로 만들어 두었고, 그룹 리더는 setsid 를 부를 수 없어서",
        en: "Because the job-control shell made it the leader of its own group, and a group leader cannot call setsid",
      },
      {
        ko: "setsid 는 한 프로세스에 한 번만 허락되어서",
        en: "Because setsid is allowed only once per process",
      },
    ],
    answer: 2,
    explanation: {
      ko: "setsid 는 자기 PID 와 같은 그룹 번호가 있으면 EPERM 으로 실패한다. 그래서 먼저 fork 해서 부모의 그룹에 든, 리더가 아닌 자식이 setsid 를 부른다.",
      en: "setsid fails with EPERM if some process group's ID equals the caller's PID. So the program forks first, and the child, a plain member of the parent's group, calls setsid.",
    },
  },
  {
    prompt: {
      ko: "이중 fork 에서 setsid 를 부른 중간 자식이 일을 계속하지 않고, 한 번 더 fork 한 손자에게 맡기는 까닭은?",
      en: "In a double fork, why does the middle child that called setsid hand the work to a grandchild instead of doing it itself?",
    },
    choices: [
      {
        ko: "세션 리더는 터미널을 열면 제어 터미널로 얻을 수 있지만, 리더가 아닌 손자는 다시 얻을 수 없어서",
        en: "A session leader can acquire a controlling terminal by opening one, but the grandchild, not a leader, never can",
      },
      {
        ko: "중간 자식은 메모리를 더 쓸 수 없어서",
        en: "Because the middle child cannot use more memory",
      },
      {
        ko: "fork 를 두 번 해야 PID 가 1 이 되어서",
        en: "Because two forks make the PID equal to 1",
      },
      {
        ko: "setsid 를 부르면 그 프로세스가 곧 끝나서",
        en: "Because calling setsid makes the process end soon",
      },
    ],
    answer: 0,
    explanation: {
      ko: "제어 터미널은 세션 리더만 얻을 수 있다. 리더가 아닌 손자가 일을 맡으면 실수로 터미널을 열어도 그 터미널에 묶이지 않는다.",
      en: "Only a session leader can acquire a controlling terminal. With the work in a grandchild that is not a leader, even opening a terminal by mistake does not tie it to that terminal.",
    },
  },
  {
    prompt: {
      ko: "이중 fork 가 끝난 뒤, 데몬이 된 손자의 부모(PPID)는 대개 누구인가?",
      en: "After the double fork, who is usually the parent (PPID) of the grandchild that became the daemon?",
    },
    choices: [
      { ko: "처음 프로그램", en: "The original program" },
      { ko: "끝난 중간 자식", en: "The middle child that ended" },
      { ko: "로그인 셸", en: "The login shell" },
      {
        ko: "PID 1 (subreaper 조상이 있으면 그 조상)",
        en: "PID 1 (or a subreaper ancestor, if there is one)",
      },
    ],
    answer: 3,
    explanation: {
      ko: "중간 자식이 끝나면 손자는 고아가 되고, 커널이 가장 가까운 subreaper 조상이나 PID 1 에게 맡긴다. 실험에서도 데몬의 PPID 는 1 이었다.",
      en: "When the middle child ends the grandchild becomes an orphan, and the kernel hands it to the nearest subreaper ancestor or to PID 1. In the experiment the daemon's PPID was 1.",
    },
  },
];
