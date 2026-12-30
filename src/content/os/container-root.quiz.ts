// "컨테이너 안의 root 는 밖에서 누구인가" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CONTAINER_ROOT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "도커를 깐 그대로 쓰는 리눅스에서 컨테이너를 띄워 빌드했더니, 밖의 `ls -ln` 에 임자와 그룹이 `0 0` 인 파일이 생겼다. 까닭은?",
      en: "On a Linux machine with Docker as installed, a build in a container leaves files that `ls -ln` outside shows as `0 0`. Why?",
    },
    choices: [
      { ko: "파일이 깨져 임자를 잃었다", en: "The files are damaged and lost their owner" },
      { ko: "컨테이너는 번호를 적지 않는다", en: "Containers do not record numbers" },
      { ko: "컨테이너 안에서 root 로 돌았다", en: "The build ran as root inside the container" },
      { ko: "`ls` 가 남의 명단을 읽었다", en: "`ls` read the wrong list" },
    ],
    answer: 2,
    explanation: {
      ko: "따로 정하지 않으면 번호 0 으로 돌고, 표가 번호를 그대로 두니 디스크에도 0 이 적힙니다. `-u` 로 내 번호를 주면 됩니다.",
      en: "Unless told otherwise it runs as number 0, and the map leaves numbers alone, so 0 lands on the disk. Pass your own number with `-u`.",
    },
  },
  {
    prompt: {
      ko: "`docker run -u 1001:1001` 로 띄운 컨테이너에서 `whoami` 가 이름을 찾지 못한다. 함께 쓰는 폴더(임자 1001)에 파일을 만들면?",
      en: "In a container started with `docker run -u 1001:1001`, `whoami` finds no name. What about creating a file in the shared folder, which belongs to 1001?",
    },
    choices: [
      { ko: "잘 만들어지고 임자는 1001 이다", en: "It works, and the owner is 1001" },
      { ko: "이름이 없어 거절된다", en: "It is refused, as there is no name" },
      { ko: "만들어지지만 임자는 root 다", en: "It works, but the owner is root" },
      { ko: "만들어지지만 임자는 nobody 다", en: "It works, but the owner is nobody" },
    ],
    answer: 0,
    explanation: {
      ko: "커널은 번호만 봅니다. 이름을 찾는 것은 `whoami` 같은 프로그램이 명단을 읽어 하는 일입니다.",
      en: "The kernel looks only at numbers. Finding a name is something programs like `whoami` do by reading the list.",
    },
  },
  {
    prompt: {
      ko: "`uid_map` 이 `0 1002 1` 과 `1 231072 65535` 두 줄이다. 컨테이너 안에서 33번 사용자가 만든 파일의 임자는 밖에서 몇 번인가?",
      en: "`uid_map` has the two lines `0 1002 1` and `1 231072 65535`. User 33 inside the container makes a file. What number owns it outside?",
    },
    choices: [
      { ko: "33", en: "33" },
      { ko: "1035", en: "1035" },
      { ko: "231105", en: "231105" },
      { ko: "231104", en: "231104" },
    ],
    answer: 3,
    explanation: {
      ko: "33 은 둘째 줄에 들고, 그 줄은 안의 1 에서 시작합니다. 231072 + (33 - 1) = 231104 입니다.",
      en: "33 falls into the second line, which starts at 1 inside. 231072 + (33 - 1) = 231104.",
    },
  },
  {
    prompt: {
      ko: "lee(1002)가 위의 표로 띄운 셸 안에서 `id -u` 는 `0` 이다. 여기서 밖의 `/etc/shadow`(임자 0, `640`)를 읽으면?",
      en: "In a shell that lee (1002) started with the map above, `id -u` prints `0`. What happens when it reads `/etc/shadow` outside (owner 0, `640`)?",
    },
    choices: [
      { ko: "root 이니 읽힌다", en: "It is root, so it can read it" },
      { ko: "커널이 1002 로 보아 거절한다", en: "The kernel treats it as 1002 and refuses" },
      { ko: "빈 파일로 보인다", en: "The file looks empty" },
      { ko: "lee 의 비밀번호를 묻는다", en: "It asks for lee's password" },
    ],
    answer: 1,
    explanation: {
      ko: "안의 0 은 표를 거쳐 1002 가 됩니다. 이 셸이 root 인 것은 제 이름공간 안에서뿐입니다.",
      en: "0 inside goes through the map and becomes 1002. This shell is root only within its own namespace.",
    },
  },
];
