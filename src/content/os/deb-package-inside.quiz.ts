// "패키지 하나를 열어 보면: 파일, 이름표, 스크립트" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DEB_PACKAGE_INSIDE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`apt install shop` 을 했더니 `shop` 이라는 계정이 새로 생겼다. 누가 만들었나?",
      en: "After `apt install shop` there is a new account called `shop`. What made it?",
    },
    choices: [
      { ko: "패키지에 든 `postinst` 스크립트", en: "The `postinst` script in the package" },
      { ko: "패키지에 든 `/etc/passwd` 파일", en: "An `/etc/passwd` file in the package" },
      { ko: "`shop` 을 처음 띄운 커널", en: "The kernel, when `shop` first started" },
      { ko: "이름표의 `Depends` 줄", en: "The `Depends` line of the label" },
    ],
    answer: 0,
    explanation: {
      ko: "파일을 놓는 것만으로는 계정이 생기지 않습니다. 파일을 푼 다음에 `postinst` 가 root 로 돌면서 만듭니다.",
      en: "Placing files does not create an account. Once they are unpacked, `postinst` runs as root and makes it.",
    },
  },
  {
    prompt: {
      ko: "`dpkg -S /usr/bin/jq` 가 `no path found` 라고 한다. 옳게 읽은 것은?",
      en: "`dpkg -S /usr/bin/jq` answers `no path found`. Which reading is right?",
    },
    choices: [
      { ko: "저장소에 그런 패키지가 없다", en: "No repository has such a package" },
      { ko: "그 파일의 지문이 다르다", en: "The fingerprint of that file differs" },
      {
        ko: "지금 깔린 패키지의 목록에 그 경로가 없다",
        en: "That path is in the list of no installed package",
      },
      { ko: "root 가 아니라서 못 찾았다", en: "It could not search without being root" },
    ],
    answer: 2,
    explanation: {
      ko: "`dpkg -S` 는 깔린 패키지가 남긴 목록에서만 찾습니다. 아직 깔지 않은 패키지에 그 파일이 있을 수 있습니다.",
      en: "`dpkg -S` searches only the lists left by installed packages. A package you have not installed may well have the file.",
    },
  },
  {
    prompt: {
      ko: "`dpkg -V` 가 세 줄을 찍었다. 먼저 까닭을 찾아야 하는 것은?",
      en: "`dpkg -V` printed three lines. Which one calls for an explanation first?",
    },
    choices: [
      { ko: "`??5?????? c /etc/crontab`", en: "`??5?????? c /etc/crontab`" },
      { ko: "`??5??????   /usr/sbin/cron`", en: "`??5??????   /usr/sbin/cron`" },
      { ko: "`??5?????? c /etc/default/cron`", en: "`??5?????? c /etc/default/cron`" },
      { ko: "셋 다 평범하다", en: "None: all three are ordinary" },
    ],
    answer: 1,
    explanation: {
      ko: "`c` 가 붙은 둘은 설정 파일이라 고쳤으면 다른 것이 당연합니다. 프로그램의 지문이 다르면 누가 바꿨거나 파일이 상한 것입니다.",
      en: "The two with a `c` are settings files, and edited ones naturally differ. A program with another fingerprint was changed by someone, or is damaged.",
    },
  },
  {
    prompt: {
      ko: "블로그에서 받은 `tool.deb` 를 까는 일이 압축 파일을 푸는 것보다 위험한 까닭은?",
      en: "Why is installing a `tool.deb` from a blog riskier than unpacking an archive?",
    },
    choices: [
      { ko: "파일이 더 커서", en: "The file is larger" },
      { ko: "`dpkg` 가 인터넷에 접속해서", en: "`dpkg` connects to the internet" },
      { ko: "설정 파일을 늘 덮어써서", en: "It always overwrites settings files" },
      {
        ko: "안에 든 스크립트가 root 로 돌아서",
        en: "The scripts inside it run as root",
      },
    ],
    answer: 3,
    explanation: {
      ko: "압축을 푸는 것은 파일을 놓는 데서 끝납니다. 패키지는 그 사이에 스크립트를 root 로 돌리므로 무슨 일이든 할 수 있습니다.",
      en: "Unpacking an archive ends with files on the disk. A package runs scripts as root along the way, and those can do anything.",
    },
  },
];
