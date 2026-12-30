// "root 의 힘을 나누면: 80번 포트만 여는 프로그램" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CAPABILITIES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "일반 사용자가 띄우는 `web` 이 80번 포트를 열어야 한다. 문턱은 1024 다. 가장 적은 힘을 주는 방법은?",
      en: "`web`, started by an ordinary user, has to open port 80. The threshold is 1024. Which way hands out the least power?",
    },
    choices: [
      {
        ko: "`web` 의 임자를 root 로 하고 setuid 를 켠다",
        en: "Make root the owner of `web` and turn on setuid",
      },
      {
        ko: "`web` 에 `cap_net_bind_service` 만 붙인다",
        en: "Attach only `cap_net_bind_service` to `web`",
      },
      { ko: "그 사용자를 sudo 그룹에 넣는다", en: "Put that user into the group sudo" },
      { ko: "`web` 에 `cap_sys_admin` 을 붙인다", en: "Attach `cap_sys_admin` to `web`" },
    ],
    answer: 1,
    explanation: {
      ko: "나머지는 모두 훨씬 많은 힘을 주고, `cap_sys_admin` 으로는 포트가 열리지도 않습니다. 10번 조각만 있으면, 프로그램이 뚫려도 비밀번호 파일은 열리지 않습니다.",
      en: "All the others hand out far more power, and `cap_sys_admin` does not even open the port. With only piece 10, the password file stays closed even if the program is broken into.",
    },
  },
  {
    prompt: {
      ko: "`setcap` 으로 잘 돌던 `web` 을 새로 빌드해 같은 자리에 덮어썼더니 80번 포트가 거절된다. 까닭은?",
      en: "`web` ran well after `setcap`. After a new build was written over it, port 80 is refused. Why?",
    },
    choices: [
      { ko: "포트를 옛 프로그램이 아직 쓰고 있다", en: "The old program is still using the port" },
      { ko: "조각은 하루가 지나면 사라진다", en: "Pieces expire after a day" },
      { ko: "새 프로그램이 조각을 스스로 버렸다", en: "The new program threw the piece away" },
      {
        ko: "붙여 둔 조각이 덮어쓸 때 떨어졌다",
        en: "The attached piece came off when it was overwritten",
      },
    ],
    answer: 3,
    explanation: {
      ko: "파일의 내용이 바뀌면 커널이 조각을 떼어 냅니다. 새 판을 올리는 차례에 `setcap` 을 넣거나, 서비스라면 유닛 파일에 적습니다.",
      en: "When the contents of a file change, the kernel takes the piece off. Make `setcap` part of each release, or write it into the unit file for a service.",
    },
  },
  {
    prompt: {
      ko: "도커를 깐 그대로 띄운 컨테이너에서 root 로 시계를 바꾸려 했더니 거절된다. 까닭은?",
      en: "In a container started by Docker as installed, root tries to change the clock and is refused. Why?",
    },
    choices: [
      { ko: "`CAP_SYS_TIME` 이 꺼져 있다", en: "`CAP_SYS_TIME` is off" },
      { ko: "컨테이너에는 시계가 없다", en: "A container has no clock" },
      { ko: "번호가 사실은 0 이 아니다", en: "Its number is not really 0" },
      { ko: "네트워크로 시각을 맞추고 있다", en: "The time is being set over the network" },
    ],
    answer: 0,
    explanation: {
      ko: "컨테이너와 밖은 시계를 함께 씁니다. 도커는 처음부터 이 조각을 빼고 띄우므로, 번호가 0 이어도 바꿀 수 없습니다.",
      en: "A container shares the clock with the outside. Docker starts it without this piece, so not even number 0 can change it.",
    },
  },
  {
    prompt: {
      ko: "어떤 프로그램의 `/proc/<번호>/status` 에 `CapEff: 0000000000000400` 이 있다. 16진수 400 은 1024 다. 켜진 조각은?",
      en: "The `/proc/<number>/status` of a program says `CapEff: 0000000000000400`. Hexadecimal 400 is 1024. Which pieces are on?",
    },
    choices: [
      { ko: "400번 하나", en: "Number 400 alone" },
      { ko: "0번부터 10번까지", en: "Numbers 0 to 10" },
      { ko: "10번 하나", en: "Number 10 alone" },
      { ko: "모두", en: "All of them" },
    ],
    answer: 2,
    explanation: {
      ko: "1024 는 2의 10제곱이라 10번 자리만 1 입니다. `capsh --decode` 가 이름으로 풀어 줍니다.",
      en: "1024 is 2 to the power of 10, so only position 10 is a 1. `capsh --decode` turns it into names.",
    },
  },
];
