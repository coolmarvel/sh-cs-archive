// "지웠는데 남는 것: remove, purge, autoremove" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const REMOVE_PURGE_AUTOREMOVE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`/etc/shop.conf` 를 고쳐 쓰다가 `apt remove shop` 을 했다. 이틀 뒤 같은 판을 다시 깔았다. 설정은?",
      en: "You had edited `/etc/shop.conf` and then ran `apt remove shop`. Two days later you install the same version again. What about the settings?",
    },
    choices: [
      { ko: "고쳐 둔 설정이 그대로 쓰인다", en: "Your edited settings are used as before" },
      { ko: "처음 설정으로 돌아간다", en: "They are back to the original settings" },
      { ko: "설정 파일이 없어 뜨지 않는다", en: "There is no config file, so it does not start" },
      { ko: "어느 쪽을 쓸지 묻는다", en: "You are asked which one to use" },
    ],
    answer: 0,
    explanation: {
      ko: "`remove` 는 설정 파일을 남깁니다. 실수로 지웠을 때 다시 깔기만 하면 이어지게 하려는 것입니다. 같은 판이라 패키지의 설정은 바뀌지 않았으니 묻지도 않습니다.",
      en: "`remove` leaves the config files, so that after a mistake you only have to install again. The version is the same, so the package's own settings have not changed and there is nothing to ask.",
    },
  },
  {
    prompt: {
      ko: "`dpkg -l` 에서 어떤 줄이 `rc` 로 시작한다. 무슨 뜻인가?",
      en: "A line in `dpkg -l` starts with `rc`. What does that mean?",
    },
    choices: [
      { ko: "깔리다가 멈췄다", en: "The installation stopped half way" },
      { ko: "새 판이 나와 있다", en: "A new version is available" },
      { ko: "지웠고, 설정 파일이 남아 있다", en: "It was removed, and config files are left" },
      { ko: "따라온 패키지다", en: "It is a package that came along" },
    ],
    answer: 2,
    explanation: {
      ko: "`r` 은 지우라고 했다는 뜻이고 `c` 는 설정 파일이 남았다는 뜻입니다. `apt purge` 에 그 이름을 대면 줄이 사라집니다. 깔려 있는 것은 `ii` 입니다.",
      en: "`r` says that removal was asked for, and `c` that config files are left. Give the name to `apt purge`, and the line is gone. What is installed shows `ii`.",
    },
  },
  {
    prompt: {
      ko: "`apt autoremove` 가 지우겠다는 목록에, 예전에 `shop` 을 따라왔지만 지금은 내가 직접 쓰는 `cart` 가 있다. 이것만 남기려면?",
      en: "`apt autoremove` lists `cart`, which once came along with `shop`, but which you now use yourself. How do you keep just that one?",
    },
    choices: [
      { ko: "`apt-mark auto cart`", en: "`apt-mark auto cart`" },
      { ko: "`apt-mark manual cart`", en: "`apt-mark manual cart`" },
      { ko: "`apt purge cart`", en: "`apt purge cart`" },
      { ko: "`apt update` 뒤에 다시 한다", en: "Run `apt update` and try again" },
    ],
    answer: 1,
    explanation: {
      ko: "직접 시킨 것으로 적어 두면 `autoremove` 가 건드리지 않고, `cart` 가 필요로 하는 것도 함께 남습니다. `apt-mark hold` 로도 남기는 하지만, 그러면 새 판으로 올라가지도 않습니다.",
      en: "Once it is noted as asked for, `autoremove` leaves it alone, along with what `cart` needs. `apt-mark hold` would keep it too, but then it would not be upgraded either.",
    },
  },
  {
    prompt: {
      ko: "쓰임을 모르는 `libcoin1` 을 `apt remove` 했더니 `REMOVING` 에 `cart` 와 `shop` 까지 나온다. 까닭은?",
      en: "You run `apt remove` on `libcoin1`, not knowing what it is for, and `REMOVING` lists `cart` and `shop` as well. Why?",
    },
    choices: [
      { ko: "셋이 한 파일에 들어 있다", en: "All three are in one file" },
      { ko: "둘에 오래 쓰지 않은 표시가 있다", en: "The two are marked as unused for long" },
      { ko: "`libcoin1` 이 둘을 필요로 한다", en: "`libcoin1` needs the two" },
      { ko: "둘이 `libcoin1` 을 필요로 한다", en: "The two need `libcoin1`" },
    ],
    answer: 3,
    explanation: {
      ko: "필요한 것이 없으면 돌지 못하니, 기대는 쪽을 거꾸로 따라가며 함께 지웁니다. 이때는 `n` 을 누르고 라이브러리는 `autoremove` 에 맡깁니다.",
      en: "Without what they need they cannot run, so `apt` follows the needs backwards and removes them too. Press `n` here, and leave libraries to `autoremove`.",
    },
  },
];
