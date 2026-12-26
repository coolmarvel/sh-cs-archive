// "cron 이 주는 환경" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CRON_JOB_ENVIRONMENT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "터미널에서는 report 가 잘 도는데 cron 에서는 report: not found 로 끝난다. 가장 그럴듯한 까닭은?",
      en: "report works in a terminal, but under cron it ends with report: not found. What is the most likely reason?",
    },
    choices: [
      { ko: "cron 은 홈 디렉터리를 모른다", en: "cron does not know the home directory" },
      { ko: "cron 은 root 로만 명령을 돌린다", en: "cron runs commands only as root" },
      {
        ko: "~/.profile 이 PATH 에 더한 디렉터리에 report 가 있다",
        en: "report is in a directory that ~/.profile adds to PATH",
      },
      { ko: "파일에 실행 권한이 없다", en: "The file is not executable" },
    ],
    answer: 2,
    explanation: {
      ko: "cron 은 로그인 셸을 거치지 않으므로 ~/.profile 을 읽지 않는다. 그 디렉터리가 PATH 에 없으니 파일이 있어도 찾지 못한다. 실행 권한이 없다면 터미널에서도 돌지 않는다.",
      en: "cron does not go through a login shell, so ~/.profile is not read. The directory is not in PATH, and the file is not found although it exists. Without execute permission it would fail in the terminal as well.",
    },
  },
  {
    prompt: {
      ko: "표의 맨 위에 PATH=/opt/tool/bin:$PATH 라고 적었다. 그 아래 줄에서 일어나는 일은?",
      en: "At the top of a table somebody wrote PATH=/opt/tool/bin:$PATH. What happens to the lines below?",
    },
    choices: [
      {
        ko: "원래 PATH 앞에 디렉터리가 하나 더 붙는다",
        en: "One directory is put in front of the old PATH",
      },
      {
        ko: "$PATH 가 글자 그대로 남아 date 같은 명령도 찾지 못한다",
        en: "$PATH stays as plain text, so even commands such as date are not found",
      },
      { ko: "저장할 때 거절된다", en: "The table is refused when saved" },
      { ko: "PATH= 줄은 무시된다", en: "The PATH= line is ignored" },
    ],
    answer: 1,
    explanation: {
      ko: "crontab 은 값 안의 변수를 펼치지 않는다. /opt/tool/bin 다음에는 $PATH 라는 이름의 디렉터리를 찾게 되고 /usr/bin 은 목록에 없다. 디렉터리를 모두 적어야 한다.",
      en: "crontab does not expand variables inside a value. After /opt/tool/bin it looks for a directory literally named $PATH, and /usr/bin is not in the list. All directories must be written out.",
    },
  },
  {
    prompt: {
      ko: "명령 칸에 tar czf b-$(date +%F).tgz data 라고 적었더니 오류로 끝난다. 고치는 법은?",
      en: "The command column says tar czf b-$(date +%F).tgz data, and the job ends with an error. How do you fix it?",
    },
    choices: [
      { ko: "date +\\%F 로 적는다", en: "Write date +\\%F" },
      { ko: "date +%%F 로 적는다", en: "Write date +%%F" },
      { ko: "명령 전체를 큰따옴표로 묶는다", en: "Put the whole command in double quotes" },
      { ko: "맨 위에 SHELL=/bin/bash 를 적는다", en: "Put SHELL=/bin/bash at the top" },
    ],
    answer: 0,
    explanation: {
      ko: "cron 은 첫 % 에서 명령을 자른다. 셸이 받기 전에 일어나는 일이라 따옴표나 다른 셸로는 막지 못한다. 역슬래시를 붙이거나 명령을 스크립트 파일로 옮긴다.",
      en: "cron cuts the command at the first %. That happens before the shell gets it, so neither quotes nor another shell can prevent it. Use a backslash, or move the command into a script.",
    },
  },
  {
    prompt: {
      ko: "터미널에서 되던 if [[ -f a.txt ]] 가 cron 에서는 [[: not found 로 끝난다. 까닭은?",
      en: "if [[ -f a.txt ]] works in a terminal but ends with [[: not found under cron. Why?",
    },
    choices: [
      { ko: "a.txt 가 없다", en: "a.txt does not exist" },
      { ko: "cron 은 조건문을 쓰지 못한다", en: "cron cannot handle conditions" },
      {
        ko: "대괄호는 crontab 의 특별한 글자다",
        en: "Brackets are special characters in a crontab",
      },
      {
        ko: "cron 은 bash 가 아니라 /bin/sh 로 명령을 돌린다",
        en: "cron runs commands with /bin/sh, not with bash",
      },
    ],
    answer: 3,
    explanation: {
      ko: "[[ 는 bash 의 문법이고 데비안과 우분투의 /bin/sh 는 dash 다. 표에 SHELL=/bin/bash 를 적거나 bash 스크립트 파일로 옮긴다.",
      en: "[[ is bash syntax, while /bin/sh on Debian and Ubuntu is dash. Write SHELL=/bin/bash in the table, or move the commands into a bash script.",
    },
  },
];
