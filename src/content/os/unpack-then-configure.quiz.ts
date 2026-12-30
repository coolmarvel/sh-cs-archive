// "설치의 두 걸음: 풀기와 차리기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const UNPACK_THEN_CONFIGURE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "받아 둔 `shop.deb` 를 `dpkg -i` 로 깔았더니 `dependency problems prevent configuration` 으로 끝났다. 지금 `shop` 은 어떤 상태인가?",
      en: "Installing a downloaded `shop.deb` with `dpkg -i` ended in `dependency problems prevent configuration`. What state is `shop` in now?",
    },
    choices: [
      { ko: "아무 파일도 놓이지 않았다", en: "None of its files were placed" },
      { ko: "다 깔렸고 경고만 나온 것이다", en: "Fully installed, with just a warning" },
      {
        ko: "파일은 놓였고 차리기만 남았다",
        en: "Its files are in place, and only configuring is left",
      },
      { ko: "지워지고 설정 파일만 남았다", en: "Removed, with only settings files left" },
    ],
    answer: 2,
    explanation: {
      ko: "풀기는 되었고 차리기에서 거절된 것이니 `iU` 입니다. 빠진 것이 차려지면 파일을 다시 풀지 않고 차리기만 이어집니다.",
      en: "Unpacking worked and configuring was refused, so it is `iU`. Once the missing package is configured, only the configuring goes on; the files are not unpacked again.",
    },
  },
  {
    prompt: {
      ko: "위의 상태에서 저장소를 쓸 수 있다. 빠진 것까지 한 번에 고치는 명령은?",
      en: "In the state above, with a repository available, which command fixes everything at once?",
    },
    choices: [
      { ko: "`apt --fix-broken install`", en: "`apt --fix-broken install`" },
      { ko: "`dpkg --configure -a`", en: "`dpkg --configure -a`" },
      { ko: "`dpkg -i shop.deb` 를 한 번 더", en: "`dpkg -i shop.deb` once more" },
      { ko: "`apt update`", en: "`apt update`" },
    ],
    answer: 0,
    explanation: {
      ko: "`dpkg` 는 빠진 것을 찾아 오지 않으니 몇 번을 돌려도 같습니다. `apt` 가 저장소에서 받아 깔고 `shop` 까지 차립니다.",
      en: "`dpkg` never fetches what is missing, so repeating it changes nothing. `apt` gets it from the repository, installs it and configures `shop` too.",
    },
  },
  {
    prompt: {
      ko: "설치가 차례로 `Setting up bad (1.0) ...`, `no disk`, `dpkg: error processing package bad (--configure):`, `... subprocess failed with exit status 3` 네 줄을 찍고 끝났다. 까닭이 적힌 줄은?",
      en: "An installation ended after printing four lines, in this order: `Setting up bad (1.0) ...`, `no disk`, `dpkg: error processing package bad (--configure):`, `... subprocess failed with exit status 3`. Which line gives the reason?",
    },
    choices: [
      { ko: "첫 줄. 판이 1.0 이라서", en: "The first: the version is 1.0" },
      { ko: "둘째 줄. 스크립트가 한 말이다", en: "The second: that is what the script said" },
      { ko: "셋째 줄. `dpkg` 가 고장 났다", en: "The third: `dpkg` is broken" },
      { ko: "넷째 줄. 3 은 권한이 없다는 뜻이다", en: "The fourth: 3 means no permission" },
    ],
    answer: 1,
    explanation: {
      ko: "`dpkg` 는 스크립트가 0 이 아닌 번호로 끝났다는 것만 압니다. 까닭은 스크립트가 끝나기 전에 찍은 줄에 있습니다. 번호의 뜻은 스크립트가 정하기 나름입니다.",
      en: "`dpkg` only knows that the script ended with a number other than 0. The reason is in what the script printed before it ended, and what the number means is up to the script.",
    },
  },
  {
    prompt: {
      ko: "`Could not get lock /var/lib/dpkg/lock-frontend. It is held by process 70 (apt-get)` 라는 말이 나왔다. 먼저 할 일은?",
      en: "You get `Could not get lock /var/lib/dpkg/lock-frontend. It is held by process 70 (apt-get)`. What do you do first?",
    },
    choices: [
      { ko: "`lock-frontend` 파일을 지운다", en: "Delete the file `lock-frontend`" },
      { ko: "컴퓨터를 껐다 켠다", en: "Restart the computer" },
      { ko: "`dpkg --configure -a` 를 돌린다", en: "Run `dpkg --configure -a`" },
      {
        ko: "70번 프로세스가 끝나기를 기다린다",
        en: "Wait for process 70 to finish",
      },
    ],
    answer: 3,
    explanation: {
      ko: "다른 설치가 도는 중입니다. 끝나면 잠금이 저절로 풀립니다. 도중에 끄면 차리다 만 패키지가 남습니다.",
      en: "Another installation is running, and the lock goes away when it ends. Turn the machine off in the middle, and you are left with a half-configured package.",
    },
  },
];
