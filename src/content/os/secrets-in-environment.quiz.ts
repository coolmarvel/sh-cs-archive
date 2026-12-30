// "환경 변수에 둔 비밀: 누가 볼 수 있나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SECRETS_IN_ENVIRONMENT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "여럿이 쓰는 서버에서 `tool --password=hunter2` 를 띄웠다. 도는 동안 비밀번호를 볼 수 있는 사람은? `/proc` 는 처음 설정 그대로다.",
      en: "On a shared server you start `tool --password=hunter2`. Who can see the password while it runs? `/proc` has its original settings.",
    },
    choices: [
      { ko: "나와 root 만", en: "Only you and root" },
      { ko: "root 만", en: "Only root" },
      { ko: "아무도 볼 수 없다", en: "Nobody" },
      { ko: "그 서버에 로그인한 누구나", en: "Anyone logged in to that server" },
    ],
    answer: 3,
    explanation: {
      ko: "인자가 든 `/proc/번호/cmdline` 은 누구나 읽을 수 있고, `ps` 가 그것을 보여 줍니다.",
      en: "Anyone may read `/proc/NUMBER/cmdline`, which holds the arguments, and `ps` shows it.",
    },
  },
  {
    prompt: {
      ko: "한 컴퓨터에서 서비스 A 와 B 가 같은 사용자 `app` 으로 돈다. 컨테이너로 나누지는 않았다. B 가 공격자의 손에 넘어갔다. A 의 환경 변수에 둔 비밀은?",
      en: "On one computer, services A and B run as the same user, `app`, and not in separate containers. An attacker takes over B. What about the secret in A's environment variables?",
    },
    choices: [
      {
        ko: "안전하다. 프로세스마다 메모리가 따로다",
        en: "Safe, since each process has its own memory",
      },
      {
        ko: "B 가 읽을 수 있다. 같은 사용자이기 때문이다",
        en: "B can read it, because it is the same user",
      },
      { ko: "A 가 다시 뜰 때만 위험하다", en: "It is at risk only when A starts again" },
      { ko: "B 가 A 의 자식일 때만 읽을 수 있다", en: "B can read it only if it is a child of A" },
    ],
    answer: 1,
    explanation: {
      ko: "`/proc/번호/environ` 은 같은 사용자로 도는 프로그램이면 읽을 수 있습니다. 서비스마다 사용자를 따로 두면 막힙니다.",
      en: "A program running as the same user can read `/proc/NUMBER/environ`. Giving each service its own user blocks this.",
    },
  },
  {
    prompt: {
      ko: "환경 변수 `SECRET` 을 받은 프로그램이 그림을 줄이려고 다른 프로그램을 띄운다. 따로 손대지 않았다면 그 프로그램은?",
      en: "A program that received the environment variable `SECRET` starts another one to shrink a picture. If nothing special was done, what does that one have?",
    },
    choices: [
      { ko: "`SECRET` 까지 물려받는다", en: "It inherits `SECRET` as well" },
      { ko: "`PATH` 만 물려받는다", en: "It inherits only `PATH`" },
      { ko: "`SECRET` 이라는 이름만 받는다", en: "It receives only the name `SECRET`" },
      { ko: "아무것도 물려받지 않는다", en: "It inherits nothing" },
    ],
    answer: 0,
    explanation: {
      ko: "환경은 통째로 베껴집니다. 필요 없는 비밀은 `env -u SECRET 명령` 처럼 빼고 띄웁니다.",
      en: "The environment is copied as a whole. Leave out a secret that is not needed, as in `env -u SECRET command`.",
    },
  },
  {
    prompt: {
      ko: "비밀번호가 든 `.env` 를 공개 저장소에 올렸다가 다음 커밋에서 지웠다. 가장 먼저 할 일은?",
      en: "You pushed a `.env` file with a password to a public repository and deleted it in the next commit. What comes first?",
    },
    choices: [
      { ko: "`.gitignore` 에 적었으니 끝이다", en: "Nothing more; it is in `.gitignore` now" },
      { ko: "파일 이름을 바꿔 다시 올린다", en: "Push it again under another name" },
      { ko: "그 비밀번호를 새것으로 바꾼다", en: "Replace that password with a new one" },
      { ko: "저장소의 권한을 `600` 으로 바꾼다", en: "Set the mode of the repository to `600`" },
    ],
    answer: 2,
    explanation: {
      ko: "지난 커밋에 그대로 남아 있고 이미 누가 받아 갔을 수 있습니다. 쓸모없는 값으로 만드는 것이 먼저입니다.",
      en: "It is still in the earlier commit, and someone may already have taken it. First make the value useless.",
    },
  },
];
