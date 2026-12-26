// "crontab 이 사는 세 곳" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CRONTAB_FILES_AND_USERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "개인 표에서 잘 돌던 줄 0 2 * * * /opt/app/backup.sh 를 /etc/cron.d/backup 파일에 그대로 옮겼다. 결과는?",
      en: "The line 0 2 * * * /opt/app/backup.sh worked in a personal table. It was moved unchanged into the file /etc/cron.d/backup. What happens?",
    },
    choices: [
      {
        ko: "/opt/app/backup.sh 를 사용자 이름으로 읽어 파일 전체를 무시한다",
        en: "/opt/app/backup.sh is read as a user name, and the whole file is ignored",
      },
      { ko: "root 로 잘 돈다", en: "It runs fine as root" },
      { ko: "파일을 만든 사람으로 돈다", en: "It runs as whoever created the file" },
      { ko: "저장할 때 편집기가 거절한다", en: "The editor refuses to save it" },
    ],
    answer: 0,
    explanation: {
      ko: "/etc/cron.d 의 줄에는 시각 다음에 사용자 칸이 있어야 한다. 0 2 * * * app /opt/app/backup.sh 처럼 적는다. 편집기는 crontab 의 규칙을 모르므로 막아 주지 않는다.",
      en: "In /etc/cron.d a user column must follow the time, as in 0 2 * * * app /opt/app/backup.sh. The editor does not know the rules of a crontab and cannot stop you.",
    },
  },
  {
    prompt: {
      ko: "/etc/cron.d/backup.sh 파일을 올바른 모양으로 만들었는데 돌지 않고, 저널에도 아무 말이 없다. 먼저 의심할 것은?",
      en: "A file /etc/cron.d/backup.sh was written correctly, but it never runs, and the journal says nothing. What do you suspect first?",
    },
    choices: [
      { ko: "실행 권한을 주지 않았다", en: "It is not executable" },
      { ko: "cron 을 다시 시작하지 않았다", en: "cron was not restarted" },
      { ko: "파일 이름에 점이 있다", en: "There is a dot in the file name" },
      { ko: "사용자 칸이 빠졌다", en: "The user column is missing" },
    ],
    answer: 2,
    explanation: {
      ko: "점이 든 이름은 읽지도 않고 기록도 남기지 않는다. 사용자 칸이 빠졌다면 bad username 이나 bad command 기록이 남는다. /etc/cron.d 의 파일은 스크립트가 아니라 표라서 실행 권한이 필요 없다.",
      en: "A name with a dot is not read and leaves nothing in the log. A missing user column would leave a bad username or bad command entry. Files in /etc/cron.d are tables, not scripts, so they need no execute permission.",
    },
  },
  {
    prompt: {
      ko: "crontab -e 로 표를 고쳤다. 새 줄이 쓰이기 시작하는 때는?",
      en: "You changed a table with crontab -e. When does the new line take effect?",
    },
    choices: [
      { ko: "cron 을 다시 시작한 뒤", en: "After cron is restarted" },
      { ko: "컴퓨터를 다시 켠 뒤", en: "After a reboot" },
      { ko: "다음 날 0시부터", en: "From midnight on" },
      { ko: "다음 분에 cron 이 깨어날 때부터", en: "From the next minute, when cron wakes up" },
    ],
    answer: 3,
    explanation: {
      ko: "cron 은 매분 깨어나 표가 바뀐 때를 먼저 보고, 바뀌었으면 다시 읽은 다음 시각을 견준다. 다시 시작할 필요가 없다.",
      en: "cron wakes up every minute, first looks at when the tables changed, reads the changed ones again and only then compares the time. No restart is needed.",
    },
  },
  {
    prompt: {
      ko: "/etc/cron.d 의 파일 하나에 줄이 다섯 개 있다. 한 줄의 분 칸을 70 으로 잘못 고쳤다. 나머지 네 줄은?",
      en: "A file in /etc/cron.d has five lines. One of them gets a wrong minute, 70. What about the other four?",
    },
    choices: [
      { ko: "평소처럼 돈다", en: "They run as usual" },
      {
        ko: "모두 돌지 않는다. 파일 전체가 무시된다",
        en: "None of them runs; the whole file is ignored",
      },
      { ko: "틀린 줄보다 위에 있는 것만 돈다", en: "Only those above the wrong line run" },
      { ko: "분 칸이 0 인 것처럼 돈다", en: "They run as if the minute were 0" },
    ],
    answer: 1,
    explanation: {
      ko: "데비안의 cron 은 파일을 읽다가 틀린 줄을 만나면 그 파일을 통째로 버리고 기록을 남긴다. 고친 뒤에는 저널을 확인한다.",
      en: "When Debian's cron meets a wrong line while reading a file, it drops the entire file and logs it. Check the journal after every change.",
    },
  },
];
