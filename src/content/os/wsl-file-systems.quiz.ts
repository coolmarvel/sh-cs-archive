import type { QuizQuestion } from "@/lib/quiz";

export const WSL_FILE_SYSTEMS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "WSL 2 의 리눅스 명령으로 작은 파일 수천 개를 읽는 빌드를 한다. 저장소를 어디에 두는 것이 좋나?",
      en: "A build with Linux commands in WSL 2 reads thousands of small files. Where should the repository be?",
    },
    choices: [
      { ko: "/mnt/c/Users/sh/app", en: "/mnt/c/Users/sh/app" },
      { ko: "/home/sh/app", en: "/home/sh/app" },
      { ko: "C:\\app 을 X: 로 붙인 곳", en: "C:\\app, with the letter X: attached to it" },
      { ko: "어디에 두어도 같다", en: "It makes no difference" },
    ],
    answer: 1,
    explanation: {
      ko: "/mnt/c 의 파일은 하나하나 두 나무 사이의 파일 서버를 지난다. 파일을 도구와 같은 쪽에 두면 지날 일이 없다.",
      en: "Every file under /mnt/c goes through the file server between the two trees. With the files on the same side as the tool there is no gate to pass.",
    },
  },
  {
    prompt: {
      ko: "윈도우 프로그램에서 우분투의 /home/sh/a.txt 를 열려고 한다. 어떻게 적나?",
      en: "A Windows program has to open /home/sh/a.txt of Ubuntu. What path do you write?",
    },
    choices: [
      { ko: "C:\\home\\sh\\a.txt", en: "C:\\home\\sh\\a.txt" },
      { ko: "AppData 안의 ext4.vhdx 를 고친다", en: "Edit ext4.vhdx in AppData" },
      { ko: "\\\\wsl$\\Ubuntu\\home\\sh\\a.txt", en: "\\\\wsl$\\Ubuntu\\home\\sh\\a.txt" },
      { ko: "윈도우에서는 열 수 없다", en: "Windows cannot open it" },
    ],
    answer: 2,
    explanation: {
      ko: "\\\\wsl$ 로 들어가면 리눅스 쪽의 파일 서버가 열어 준다. ext4.vhdx 를 윈도우 도구로 직접 건드리면 리눅스가 망가질 수 있다.",
      en: "Through \\\\wsl$ the file server on the Linux side opens it. Touching ext4.vhdx directly with Windows tools can damage the Linux system.",
    },
  },
  {
    prompt: {
      ko: "/mnt/c/app 에 Makefile 이 있다. 리눅스 창에서 echo hi > makefile 을 하면? 설정은 기본값이다.",
      en: "/mnt/c/app holds a file named Makefile. In the Linux window you run echo hi > makefile. What happens with default settings?",
    },
    choices: [
      { ko: "Makefile 의 내용이 그 글로 바뀐다", en: "The contents of Makefile are replaced" },
      { ko: "파일이 둘이 된다", en: "There are two files" },
      { ko: "이름이 겹친다는 오류가 난다", en: "An error reports that the names collide" },
      { ko: "이름이 makefile 로 바뀐다", en: "The file is renamed to makefile" },
    ],
    answer: 0,
    explanation: {
      ko: "/mnt/c 는 윈도우의 폴더라 두 이름이 같다. 있던 파일을 덮고, 이름은 처음 만들 때의 것 그대로다.",
      en: "/mnt/c is a Windows folder, where both names are the same. The existing file is overwritten and keeps the name it was created with.",
    },
  },
  {
    prompt: {
      ko: "/mnt/c 에 둔 개인 열쇠에 chmod 600 을 했는데 ssh 가 여전히 열쇠를 거절한다. 가장 나은 방법은?",
      en: "You ran chmod 600 on a private key under /mnt/c, and ssh still refuses it. What is the best way out?",
    },
    choices: [
      { ko: "chmod 777 로 바꾼다", en: "Use chmod 777" },
      { ko: "ssh 를 관리자 권한으로 띄운다", en: "Run ssh with administrator rights" },
      { ko: "컴퓨터를 다시 켠다", en: "Restart the computer" },
      {
        ko: "열쇠를 리눅스 쪽의 ~/.ssh 로 옮기고 600 으로 한다",
        en: "Move the key to ~/.ssh on the Linux side and set it to 600",
      },
    ],
    answer: 3,
    explanation: {
      ko: "기본 설정의 /mnt/c 에서는 chmod 600 이 듣지 않아 모두에게 열린 것으로 보인다. 리눅스 쪽에 두면 권한이 적은 그대로 남는다.",
      en: "With default settings chmod 600 has no effect under /mnt/c, and the key still looks open to everybody. On the Linux side the permissions stay as you set them.",
    },
  },
];
