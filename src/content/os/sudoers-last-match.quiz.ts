// "sudoers 읽기: 마지막에 맞은 줄이 이긴다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SUDOERS_LAST_MATCH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "규칙이 차례로 `lee ALL=(root) NOPASSWD: /usr/bin/id`, `%ops ALL=(ALL) ALL` 두 줄이다. lee 는 ops 에 들어 있고, 방금 로그인해 sudo 를 아직 쓰지 않았다. `sudo id` 를 치면?",
      en: "There are two rules, in this order: `lee ALL=(root) NOPASSWD: /usr/bin/id` and `%ops ALL=(ALL) ALL`. lee is in ops, has just logged in and has not used sudo yet. What does `sudo id` do?",
    },
    choices: [
      { ko: "묻지 않고 돈다", en: "It runs without asking" },
      { ko: "거절된다", en: "It is refused" },
      { ko: "비밀번호를 묻는다", en: "It asks for the password" },
      { ko: "규칙이 겹쳐 오류가 난다", en: "The overlapping rules cause an error" },
    ],
    answer: 2,
    explanation: {
      ko: "두 줄 모두 맞고, 마지막에 맞은 `%ops` 줄에는 `NOPASSWD` 가 없습니다. 좁은 규칙을 아래로 옮기면 묻지 않습니다.",
      en: "Both lines match, and the last one to match, `%ops`, has no `NOPASSWD`. Move the narrow rule below it, and there is no question.",
    },
  },
  {
    prompt: {
      ko: "lee 에게 맞는 규칙은 `lee ALL=(root) /usr/local/bin/svc nginx` 하나뿐이다. `sudo svc mysql` 은?",
      en: "The only rule for lee is `lee ALL=(root) /usr/local/bin/svc nginx`. What about `sudo svc mysql`?",
    },
    choices: [
      { ko: "거절된다. 인자가 다르다", en: "Refused, since the argument differs" },
      { ko: "된다. 같은 프로그램이다", en: "Allowed, since it is the same program" },
      { ko: "nginx 를 대신 다시 띄운다", en: "nginx is restarted instead" },
      { ko: "root 의 비밀번호를 묻는다", en: "It asks for root's password" },
    ],
    answer: 0,
    explanation: {
      ko: "규칙에 인자를 적으면 그 인자일 때만 맞습니다. 맞은 줄이 하나도 없으니 거절입니다.",
      en: "A rule with arguments matches only for those arguments. No line matches here, so the answer is no.",
    },
  },
  {
    prompt: {
      ko: "`lee ALL=(ALL) ALL, !/usr/bin/passwd` 로 lee 가 남의 비밀번호를 못 바꾸게 하려 한다. 어떤 문제가 있나?",
      en: "`lee ALL=(ALL) ALL, !/usr/bin/passwd` is meant to keep lee from changing other people's passwords. What is wrong with it?",
    },
    choices: [
      { ko: "`!` 는 sudoers 에서 쓸 수 없는 글자다", en: "`!` is not allowed in sudoers" },
      { ko: "lee 가 아무 명령도 못 쓰게 된다", en: "lee can no longer run any command" },
      { ko: "문제가 없다. 확실히 막는다", en: "Nothing, it blocks reliably" },
      {
        ko: "셸을 띄우거나 파일을 베껴 돌아갈 수 있다",
        en: "It can be bypassed with a shell or a copy of the file",
      },
    ],
    answer: 3,
    explanation: {
      ko: "`sudo sh` 로 root 셸을 띄우면 그 안에서 무엇이든 됩니다. 뺄 것이 아니라 lee 에게 꼭 필요한 명령만 적습니다.",
      en: "Start a root shell with `sudo sh`, and anything goes inside it. Instead of excluding, list only the commands lee really needs.",
    },
  },
  {
    prompt: {
      ko: "우분투에서 `/etc/sudoers.d/deploy.rules` 에 바른 규칙을 적었는데 듣지 않는다. 문법 오류도 없다. 까닭은?",
      en: "In Ubuntu, a correct rule in `/etc/sudoers.d/deploy.rules` has no effect. There is no syntax error either. Why?",
    },
    choices: [
      { ko: "컴퓨터를 껐다 켜야 읽는다", en: "It is read only after a reboot" },
      { ko: "이름에 점이 든 파일은 건너뛴다", en: "Files with a dot in the name are skipped" },
      {
        ko: "규칙은 `/etc/sudoers` 에만 적을 수 있다",
        en: "Rules can be written only in `/etc/sudoers`",
      },
      { ko: "파일의 임자가 lee 여야 한다", en: "The file has to belong to lee" },
    ],
    answer: 1,
    explanation: {
      ko: "편집기나 패키지가 남긴 사본을 읽지 않으려고, 이름에 점이 있거나 `~` 로 끝나는 파일은 건너뜁니다. `deploy` 로 이름을 바꾸면 됩니다.",
      en: "To avoid reading leftovers from editors and packages, files with a dot in the name or a `~` at the end are skipped. Rename it to `deploy`.",
    },
  },
];
