// "드롭인" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_DROP_INS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "패키지가 /usr/lib/systemd/system 에 깐 유닛 파일을 직접 고치면 안 되는 까닭은?",
      en: "Why should you not edit a unit file that a package installed in /usr/lib/systemd/system?",
    },
    choices: [
      { ko: "systemd 가 그 디렉터리를 읽지 않아서", en: "systemd does not read that directory" },
      { ko: "고치면 서비스가 바로 멈춰서", en: "Editing it stops the service at once" },
      {
        ko: "패키지를 갱신할 때 덮어써져서",
        en: "The next package update overwrites it",
      },
      { ko: "재부팅하면 그 디렉터리가 비워져서", en: "The directory is emptied at every reboot" },
    ],
    answer: 2,
    explanation: {
      ko: "그 파일의 주인은 패키지다. 새 판이 오면 통째로 바뀐다. 바꿀 줄만 /etc 의 드롭인에 적으면 갱신한 뒤에도 남는다.",
      en: "The file belongs to the package and is replaced as a whole by a new version. Lines written in a drop-in under /etc stay after the update.",
    },
  },
  {
    prompt: {
      ko: "본 파일에는 Restart=no 와 TimeoutStopSec=60s 가 있고, 드롭인에는 Restart=always 한 줄만 있다. systemd 가 다시 읽은 뒤의 TimeoutStopSec= 는?",
      en: "The main file has Restart=no and TimeoutStopSec=60s. The drop-in has a single line, Restart=always. What is TimeoutStopSec= after a reload?",
    },
    choices: [
      {
        ko: "60s. 드롭인에 적지 않은 줄은 본 파일의 값이다",
        en: "60s. Lines not in the drop-in keep the main file's value",
      },
      { ko: "기본값으로 돌아간다", en: "It goes back to the default" },
      { ko: "0 이 된다", en: "It becomes 0" },
      { ko: "드롭인에 없으므로 오류가 난다", en: "It is an error, since the drop-in lacks it" },
    ],
    answer: 0,
    explanation: {
      ko: "드롭인은 본 파일을 대신하지 않고 그 위에 덮인다. 적힌 줄만 바뀐다. 이름이 같은 유닛 파일을 /etc 에 통째로 두었을 때에만 본 파일 전체가 가려진다.",
      en: "A drop-in does not replace the main file but is laid on top of it, so only its own lines change. The main file is hidden completely only when a whole unit file with the same name is placed in /etc.",
    },
  },
  {
    prompt: {
      ko: "드롭인 파일을 손으로 만들었다. systemctl cat 에는 새 값이 보이는데 systemctl show 에는 옛 값이 나온다. 빠뜨린 일은?",
      en: "You created a drop-in by hand. systemctl cat shows the new value, but systemctl show still prints the old one. What did you forget?",
    },
    choices: [
      { ko: "systemctl enable", en: "systemctl enable" },
      { ko: "systemctl reload", en: "systemctl reload" },
      { ko: "컴퓨터 다시 켜기", en: "Rebooting the machine" },
      { ko: "systemctl daemon-reload", en: "systemctl daemon-reload" },
    ],
    answer: 3,
    explanation: {
      ko: "cat 은 디스크의 파일을, show 는 systemd 가 메모리에 쥔 값을 보여 준다. daemon-reload 를 해야 파일을 다시 읽는다. reload 는 서비스에게 자기 설정을 다시 읽으라고 시키는 다른 명령이다.",
      en: "cat shows the files on disk, while show prints what systemd holds in memory. daemon-reload makes it read the files again. reload is a different command that asks the service to read its own configuration.",
    },
  },
  {
    prompt: {
      ko: "명령을 바꾸려고 드롭인에 새 ExecStart= 한 줄만 적었더니 서비스가 시작하지 못한다. 까닭은?",
      en: "To change the command you put a single new ExecStart= line into a drop-in, and now the service will not start. Why?",
    },
    choices: [
      { ko: "드롭인에는 ExecStart= 를 적을 수 없다", en: "ExecStart= is not allowed in a drop-in" },
      {
        ko: "목록이라 본 파일의 명령에 더해져 명령이 둘이 되었다",
        en: "It is a list, so the line was added and there are now two commands",
      },
      { ko: "본 파일을 먼저 지워야 한다", en: "The main file has to be deleted first" },
      { ko: "드롭인은 부팅 때만 읽는다", en: "Drop-ins are read only at boot" },
    ],
    answer: 1,
    explanation: {
      ko: "ExecStart= 는 목록이라 드롭인의 줄이 뒤에 더해진다. oneshot 이 아닌 서비스는 명령이 꼭 하나여야 한다. 빈 ExecStart= 로 먼저 비우고 새 명령을 적는다.",
      en: "ExecStart= is a list, so the line in the drop-in is added to it. A service that is not oneshot must have exactly one command. Clear the list with an empty ExecStart= first, then write the new command.",
    },
  },
];
