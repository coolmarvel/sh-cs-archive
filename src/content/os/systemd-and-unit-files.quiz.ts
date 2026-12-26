// "systemd 와 유닛 파일" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_AND_UNIT_FILES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "유닛 파일의 [Install] 칸에 WantedBy= 를 적고 systemctl start 만 했다. 다음 부팅 때 이 서비스는 어떻게 되나?",
      en: "You wrote WantedBy= in the [Install] section and ran only systemctl start. What happens to this service at the next boot?",
    },
    choices: [
      { ko: "[Install] 에 적었으므로 저절로 뜬다", en: "It starts, because [Install] says so" },
      {
        ko: "뜨지 않는다. enable 을 해야 부팅 목록에 걸린다",
        en: "It does not start. Only enable hooks it into the boot",
      },
      { ko: "한 번만 뜨고 그다음부터는 뜨지 않는다", en: "It starts once and never again" },
      { ko: "파일이 잘못되었다는 오류가 난다", en: "The file is reported as broken" },
    ],
    answer: 1,
    explanation: {
      ko: "[Install] 은 systemd 가 도는 동안에는 해석하지 않는다. systemctl enable 이 이 칸을 보고 부팅 목록에 링크를 만들어야 다음 부팅에 뜬다.",
      en: "systemd does not interpret [Install] while it is running. The service starts at boot only after systemctl enable has read this section and created a link in the boot list.",
    },
  },
  {
    prompt: {
      ko: "서비스의 프로세스가 오류로 죽었다. systemd 가 그것을 바로 아는 까닭은?",
      en: "A service's process dies with an error. Why does systemd know at once?",
    },
    choices: [
      { ko: "1초마다 프로세스 목록을 훑어서", en: "It scans the process list every second" },
      { ko: "프로그램이 죽기 전에 신고해서", en: "The program reports it before dying" },
      {
        ko: "systemd 가 부모라서 커널이 알려 주므로",
        en: "systemd is the parent, so the kernel tells it",
      },
      { ko: "로그에서 오류라는 글자를 찾아서", en: "It looks for the word error in the logs" },
    ],
    answer: 2,
    explanation: {
      ko: "자식이 끝나면 커널이 부모에게 알린다. 서비스를 띄운 것이 systemd 이므로 끝난 때와 종료 값을 바로 받고, Restart= 에 적힌 대로 할 수 있다.",
      en: "When a child ends, the kernel notifies its parent. systemd started the service, so it receives the time and the exit value right away and can act on Restart=.",
    },
  },
  {
    prompt: {
      ko: "죽으면 다시 띄우라는 설정은 어느 칸에 적나?",
      en: "Which section holds the setting that says to restart the service when it dies?",
    },
    choices: [
      { ko: "[Service]", en: "[Service]" },
      { ko: "[Unit]", en: "[Unit]" },
      { ko: "[Install]", en: "[Install]" },
      { ko: "아무 칸에나 적어도 된다", en: "Any section will do" },
    ],
    answer: 0,
    explanation: {
      ko: "무엇을 실행하고 끝나면 어떻게 할지는 서비스에만 있는 일이라 [Service] 에 적는다. [Unit] 은 모든 종류가 함께 쓰는 설명과 순서, [Install] 은 부팅 목록에 거는 일을 적는다.",
      en: "What to run and what to do when it ends concerns only services, so it goes into [Service]. [Unit] holds the description and order common to all types, and [Install] says how to hook into the boot.",
    },
  },
  {
    prompt: {
      ko: "backup.timer 라는 유닛이 타이머라는 것은 무엇이 정하나?",
      en: "What makes backup.timer a timer?",
    },
    choices: [
      { ko: "파일이 놓인 디렉터리", en: "The directory the file is in" },
      { ko: "파일 안의 Description=", en: "Description= inside the file" },
      { ko: "enable 할 때 고른 값", en: "A choice made at enable time" },
      { ko: "이름 끝의 점 뒤", en: "The part of the name after the dot" },
    ],
    answer: 3,
    explanation: {
      ko: "유닛의 종류는 이름 끝의 점 뒤가 정한다. .service, .timer, .socket 을 비롯해 열한 가지가 있고, 종류에 따라 가운데 칸의 이름도 달라진다.",
      en: "The type is the part after the dot. There are eleven types, such as .service, .timer and .socket, and the name of the middle section follows the type.",
    },
  },
];
