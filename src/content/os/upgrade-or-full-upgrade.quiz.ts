// "apt upgrade 를 했는데 왜 안 올라가나: 남겨 둔 패키지" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const UPGRADE_OR_FULL_UPGRADE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`apt-get upgrade` 를 했더니 커널 패키지가 `kept back` 에 나왔다. 새 커널에는 이름이 다른 패키지가 하나 필요하다. 가장 덜 하면서 올리는 명령은?",
      en: "After `apt-get upgrade`, the kernel package is listed under `kept back`. The new kernel needs one package with a new name. Which command upgrades it while doing no more than that?",
    },
    choices: [
      { ko: "`apt update`", en: "`apt update`" },
      { ko: "`apt upgrade`", en: "`apt upgrade`" },
      { ko: "`apt autoremove`", en: "`apt autoremove`" },
      { ko: "`dpkg --configure -a`", en: "`dpkg --configure -a`" },
    ],
    answer: 1,
    explanation: {
      ko: "필요한 일은 올리기와 새로 깔기입니다. `apt upgrade` 는 둘 다 하면서 지우지는 않습니다. `apt full-upgrade` 로도 올라가지만 지우는 일까지 허락하는 명령입니다.",
      en: "What it takes is upgrading and installing. `apt upgrade` may do both and never removes anything. `apt full-upgrade` would work too, but it is also allowed to remove.",
    },
  },
  {
    prompt: {
      ko: "`apt upgrade` 가 `Not upgrading yet due to phasing` 이라며 한 패키지를 남겼다. 급한 일은 없다. 무엇을 하나?",
      en: "`apt upgrade` leaves one package, saying `Not upgrading yet due to phasing`. There is no hurry. What do you do?",
    },
    choices: [
      {
        ko: "`apt full-upgrade` 로 지울 것을 지운다",
        en: "Remove what is in the way with `apt full-upgrade`",
      },
      { ko: "저장소를 다른 것으로 바꾼다", en: "Switch to another repository" },
      { ko: "`/etc/machine-id` 를 지운다", en: "Delete `/etc/machine-id`" },
      { ko: "아무것도 하지 않고 기다린다", en: "Nothing; just wait" },
    ],
    answer: 3,
    explanation: {
      ko: "새 판을 조금씩 푸는 중이고 이 컴퓨터의 차례가 아직 아닙니다. 비율이 넓어지면 다음 `apt upgrade` 에서 올라갑니다. `/etc/machine-id` 는 다른 프로그램도 쓰는 번호라 이런 일로 건드리지 않습니다.",
      en: "The version is being released little by little, and it is not this computer's turn yet. Once the share has grown, a later `apt upgrade` will take it. Other programs use `/etc/machine-id` as well, so do not touch it for this.",
    },
  },
  {
    prompt: {
      ko: "`apt full-upgrade` 가 `REMOVING:` 아래에 지금 쓰는 프로그램을 보여 주고 `Continue? [Y/n]` 이라고 묻는다. 무엇을 하나?",
      en: "Under `REMOVING:`, `apt full-upgrade` lists a program you are using, and then asks `Continue? [Y/n]`. What do you do?",
    },
    choices: [
      { ko: "`n` 으로 멈추고 까닭을 찾는다", en: "Stop with `n` and find out why" },
      {
        ko: "올린 뒤에 저절로 다시 깔리니 `Y` 를 누른다",
        en: "Press `Y`, since it is installed again afterwards",
      },
      { ko: "설정은 남으니 `Y` 를 누른다", en: "Press `Y`, since the settings stay" },
      { ko: "`-y` 를 붙여 다시 돌린다", en: "Run it again with `-y`" },
    ],
    answer: 0,
    explanation: {
      ko: "`full-upgrade` 는 올리는 데 방해가 되면 쓰던 것도 지웁니다. 저절로 다시 깔아 주지 않고, 남은 설정만으로는 프로그램이 돌지 않습니다. 어느 새 판이 그것과 함께 깔릴 수 없는지 먼저 봅니다.",
      en: "`full-upgrade` removes even what you use if it is in the way. Nothing installs it again for you, and leftover settings alone do not run. First see which new version cannot be installed next to it.",
    },
  },
  {
    prompt: {
      ko: "보안을 고친 `jq` 가 어제 나왔다는데 `apt upgrade` 는 아무 말 없이 `Upgrading: 0` 이라고 한다. 먼저 무엇을 하나?",
      en: "A security fix for `jq` is said to have come out yesterday, but `apt upgrade` reports `Upgrading: 0` and nothing else. What do you do first?",
    },
    choices: [
      { ko: "`apt full-upgrade` 를 돌린다", en: "Run `apt full-upgrade`" },
      { ko: "차례가 올 때까지 기다린다", en: "Wait for your turn" },
      { ko: "`apt update` 를 돌린다", en: "Run `apt update`" },
      { ko: "`jq` 를 지우고 다시 깐다", en: "Remove `jq` and install it again" },
    ],
    answer: 2,
    explanation: {
      ko: "남겨 둔 것이 있으면 이름을 보여 줍니다. 아무 말이 없으면 이 컴퓨터의 목록에 새 판이 없는 것입니다. 목록부터 새로 받습니다. 보안 판은 차례를 나누지 않으니 기다릴 일도 아닙니다.",
      en: "If something were kept back, its name would be shown. With nothing said, the lists on this computer have no new version, so fetch them first. Security updates are not phased either, so waiting is not the answer.",
    },
  },
];
