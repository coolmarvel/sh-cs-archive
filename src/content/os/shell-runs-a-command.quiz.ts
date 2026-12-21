// 셸이 명령 한 줄을 돌리는 순서 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const SHELL_RUNS_A_COMMAND_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "셸이 uname > out.txt 를 돌릴 때, 1번 서술자를 out.txt 로 바꾸는 일은 언제 누가 하나?",
      en: "When the shell runs uname > out.txt, who switches descriptor 1 to out.txt, and when?",
    },
    choices: [
      { ko: "uname 이 시작한 뒤 uname 이 직접", en: "uname itself, after it starts" },
      {
        ko: "셸이 fork 하기 전에 셸 자신의 1번을",
        en: "The shell, on its own descriptor 1, before forking",
      },
      {
        ko: "fork 한 자식이 exec 하기 전에 open 과 dup2 로",
        en: "The forked child, with open and dup2, before it calls exec",
      },
      { ko: "커널이 exec 할 때 저절로", en: "The kernel, automatically during exec" },
    ],
    answer: 2,
    explanation: {
      ko: "자식이 out.txt 를 열고 dup2 로 1번에 겹친 다음 exec 한다. 서술자는 exec 뒤에도 남으므로 uname 은 그냥 1번에 쓰는데도 글이 파일로 간다. 셸 자신의 1번은 그대로라 다음 명령은 화면에 나온다.",
      en: "The child opens out.txt, puts it on descriptor 1 with dup2, then calls exec. Descriptors survive exec, so uname simply writes to 1 and the text lands in the file. The shell's own descriptor 1 is untouched, so the next command prints to the screen.",
    },
  },
  {
    prompt: {
      ko: "cd 가 바깥 프로그램이 아니라 셸 내장 명령이어야 하는 까닭은?",
      en: "Why must cd be a shell builtin rather than an outside program?",
    },
    choices: [
      {
        ko: "작업 디렉터리는 프로세스마다 따로라, 자식이 바꾸면 셸의 디렉터리는 그대로라서",
        en: "The working directory belongs to each process, so a child changing it leaves the shell's unchanged",
      },
      { ko: "cd 는 root 권한이 필요해서", en: "Because cd needs root privileges" },
      {
        ko: "디렉터리를 바꾸는 시스템 호출이 없어서",
        en: "Because there is no system call to change directory",
      },
      {
        ko: "바깥 프로그램은 PATH 에서 찾을 수 없어서",
        en: "Because outside programs cannot be found in PATH",
      },
    ],
    answer: 0,
    explanation: {
      ko: "chdir 은 부른 프로세스의 작업 디렉터리만 바꾼다. fork 한 자식이 cd 를 하면 자식의 디렉터리만 바뀌고 끝나 버리므로, 셸이 자기 안에서 직접 chdir 을 불러야 한다.",
      en: "chdir changes only the calling process's working directory. If a forked child ran cd, only the child's directory would change before it ended, so the shell must call chdir itself.",
    },
  },
  {
    prompt: {
      ko: "잡 제어 셸에서 부모(셸)와 자식이 둘 다 setpgid 로 자식의 그룹을 정하는 까닭은?",
      en: "In a job-control shell, why do both the parent (shell) and the child call setpgid to set the child's group?",
    },
    choices: [
      { ko: "한 번만 부르면 무시되므로", en: "Because a single call is ignored" },
      { ko: "그룹이 두 개 필요하므로", en: "Because two groups are needed" },
      {
        ko: "커널이 두 번 불러야 받아 주므로",
        en: "Because the kernel accepts it only on the second call",
      },
      {
        ko: "fork 뒤 누가 먼저 돌지 모르기 때문. 자식이 exec 하기 전에, 셸이 다음 일을 하기 전에 그룹이 정해져 있어야 한다",
        en: "Because nobody knows which runs first after fork; the group must be set before the child execs and before the shell moves on",
      },
    ],
    answer: 3,
    explanation: {
      ko: "둘 다 부르면 먼저 도는 쪽이 정하고 늦은 쪽은 같은 값을 다시 넣는다. 자식이 이미 exec 한 뒤라면 셸의 setpgid 는 EACCES 로 실패하지만, 그때는 자식이 이미 정해 두었다.",
      en: "With both calling, whichever runs first sets it and the later one sets the same value again. If the child has already exec'd, the shell's setpgid fails with EACCES, but by then the child has set it already.",
    },
  },
];
