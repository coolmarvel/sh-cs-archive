// "sudo 와 ssh 를 건너면 남는 것" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ENV_ACROSS_SUDO_AND_SSH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "셸에서 `export TOKEN=abc` 를 하고 `sudo ./setup` 을 돌렸다. 우분투의 처음 설정 그대로일 때 `setup` 에서 `TOKEN` 은?",
      en: "You `export TOKEN=abc` in the shell and run `sudo ./setup`. With Ubuntu's original settings, what is `TOKEN` in `setup`?",
    },
    choices: [
      {
        ko: "`abc` 다. export 했으니 자식이 받는다",
        en: "`abc`, since an exported variable reaches the child",
      },
      { ko: "`root` 다", en: "`root`" },
      { ko: "없다. sudo 가 환경을 새로 짠다", en: "None. sudo builds a fresh environment" },
      { ko: "이름만 있고 값은 가려진다", en: "The name is there, but the value is hidden" },
    ],
    answer: 2,
    explanation: {
      ko: "sudo 는 정해 둔 이름만 남깁니다. 꼭 건네야 하면 `sudo --preserve-env=TOKEN ./setup` 처럼 이름을 적고, 규칙이 허락해야 됩니다.",
      en: "sudo keeps only names it was told to keep. If the variable has to get across, name it with `sudo --preserve-env=TOKEN ./setup`, and the rules have to allow it.",
    },
  },
  {
    prompt: {
      ko: "일반 사용자가 `sudo echo hi > /etc/motd` 를 쳤더니 `Permission denied` 다. 까닭은?",
      en: "An ordinary user types `sudo echo hi > /etc/motd` and gets `Permission denied`. Why?",
    },
    choices: [
      {
        ko: "파일을 여는 것은 sudo 가 아니라 내 셸이다",
        en: "It is not sudo but the user's own shell that opens the file",
      },
      { ko: "`echo` 는 root 가 쓸 수 없는 명령이다", en: "root is not allowed to use `echo`" },
      { ko: "비밀번호가 틀렸다", en: "The password was wrong" },
      { ko: "`/etc` 에는 아무도 파일을 만들 수 없다", en: "Nobody can create files in `/etc`" },
    ],
    answer: 0,
    explanation: {
      ko: "셸은 `>` 를 먼저 처리해 파일부터 엽니다. 거기서 막히니 sudo 는 뜨지도 않습니다. `echo hi | sudo tee /etc/motd` 처럼 여는 일을 root 에게 맡깁니다.",
      en: "The shell deals with `>` first and opens the file. That fails, so sudo never starts. Leave the opening to root, as in `echo hi | sudo tee /etc/motd`.",
    },
  },
  {
    prompt: {
      ko: "내 컴퓨터의 홈은 `/home/kim`, 서버의 홈은 `/home/dev` 다. `ssh dev@server ls ~/logs` 가 서버에서 찾는 곳은?",
      en: "Your home folder is `/home/kim`, and on the server it is `/home/dev`. Which folder does `ssh dev@server ls ~/logs` look for on the server?",
    },
    choices: [
      { ko: "`/home/dev/logs`", en: "`/home/dev/logs`" },
      { ko: "`/home/kim/logs`", en: "`/home/kim/logs`" },
      { ko: "`~/logs` 라는 글자 그대로의 폴더", en: "A folder literally called `~/logs`" },
      { ko: "`/root/logs`", en: "`/root/logs`" },
    ],
    answer: 1,
    explanation: {
      ko: "따옴표가 없으니 `~` 를 내 셸이 먼저 펴서 건넵니다. 서버의 홈을 뜻했다면 `ssh dev@server 'ls ~/logs'` 라고 적습니다.",
      en: "Without quotes your own shell expands the `~` before handing it over. If you meant the home folder on the server, write `ssh dev@server 'ls ~/logs'`.",
    },
  },
  {
    prompt: {
      ko: "`ssh` 로 `APP_MODE` 라는 환경 변수를 보내려고 내 쪽 설정에 `SendEnv APP_MODE` 를 적었다. 서버에서는 비어 있다. 가장 먼저 볼 것은?",
      en: "To send an environment variable called `APP_MODE` over `ssh`, you write `SendEnv APP_MODE` into your own settings. On the server it is empty. What do you check first?",
    },
    choices: [
      {
        ko: "서버의 `PATH` 에 `APP_MODE` 가 있는지",
        en: "Whether `APP_MODE` is on the server's `PATH`",
      },
      { ko: "내 컴퓨터의 `/etc/sudoers`", en: "`/etc/sudoers` on your own computer" },
      { ko: "변수 이름에 밑줄을 써도 되는지", en: "Whether an underscore is allowed in the name" },
      {
        ko: "서버의 `AcceptEnv` 에 그 이름이 있는지",
        en: "Whether `AcceptEnv` on the server lists that name",
      },
    ],
    answer: 3,
    explanation: {
      ko: "보내는 쪽과 받는 쪽이 모두 허락해야 갑니다. 받는 쪽의 기본은 아무것도 받지 않는 것이고, 우분투는 `LANG` 과 `LC_*` 같은 몇 개만 적어 둡니다.",
      en: "Both the sending and the receiving side have to allow it. By default the receiver accepts nothing, and Ubuntu lists only a few names such as `LANG` and `LC_*`.",
    },
  },
];
