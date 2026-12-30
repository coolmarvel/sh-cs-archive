// "공유 폴더에는 문이 둘: 좁은 쪽이 이긴다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SHARE_PERMISSIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "폴더 `team` 의 공유 권한은 `Everyone` 의 읽기뿐이고, 명단에는 `lee:(OI)(CI)(M)` 이 있다. lee 가 다른 컴퓨터에서 안의 파일을 고쳐 저장하면?",
      en: "The share permission of the folder `team` is only Read for `Everyone`, and its list has `lee:(OI)(CI)(M)`. From another computer, lee changes a file in it and saves. What happens?",
    },
    choices: [
      {
        ko: "저장된다. 명단이 공유 권한보다 앞선다",
        en: "It is saved: the list comes before the share",
      },
      {
        ko: "거절된다. 공유 권한이 읽기만 허락한다",
        en: "It is refused: the share only allows reading",
      },
      {
        ko: "저장된다. 둘 가운데 넓은 쪽이 걸린다",
        en: "It is saved: the wider of the two applies",
      },
      { ko: "읽기도 거절된다", en: "Even reading is refused" },
    ],
    answer: 1,
    explanation: {
      ko: "네트워크로 온 요청은 두 곳이 모두 허락해야 됩니다. 공유 권한을 변경이나 모든 권한으로 넓히면 저장됩니다.",
      en: "Over the network, both places have to allow a request. Widen the share to Change or Full Control, and saving works.",
    },
  },
  {
    prompt: {
      ko: "공유 권한에는 kim 만 있고, 파일의 명단에는 `Users:(RX)` 가 있다. lee 가 그 컴퓨터에 직접 로그인해 `D:\\team` 의 파일을 열면?",
      en: "The share permission only has kim, and the list of a file has `Users:(RX)`. lee signs in at that computer and opens the file in `D:\\team`. What happens?",
    },
    choices: [
      { ko: "거절된다. 공유 권한에 lee 가 없다", en: "It is refused: lee is not on the share" },
      { ko: "kim 의 암호를 묻는다", en: "It asks for kim's password" },
      {
        ko: "공유를 끄기 전에는 아무도 열지 못한다",
        en: "Nobody can open it until sharing is switched off",
      },
      {
        ko: "열린다. 이 길에서는 파일의 명단만 본다",
        en: "It opens: only the file's list is checked on this way",
      },
    ],
    answer: 3,
    explanation: {
      ko: "공유 권한은 네트워크로 온 사람에게만 걸립니다. 그 컴퓨터를 쓰는 사람을 막으려면 파일의 명단에서 `Users` 를 빼야 합니다.",
      en: "A share permission only applies to people who come over the network. To keep out those who use that computer, take `Users` off the file's list.",
    },
  },
  {
    prompt: {
      ko: "공유 권한은 `Everyone` 의 모든 권한이고, 파일의 명단에서 lee 에게 걸리는 줄은 `lee:(RX)` 뿐이다. 네트워크로 온 lee 가 할 수 있는 것은?",
      en: "The share permission is Full Control for `Everyone`, and the only line for lee on the file's list is `lee:(RX)`. What can lee do over the network?",
    },
    choices: [
      { ko: "읽기만", en: "Only read it" },
      { ko: "읽고 고치고 지우기", en: "Read, change and delete it" },
      { ko: "권한 바꾸기까지 모두", en: "Everything, even change permissions" },
      { ko: "아무것도 못 한다", en: "Nothing at all" },
    ],
    answer: 0,
    explanation: {
      ko: "공유 권한이 아무리 넓어도 명단이 `RX` 면 읽기와 실행까지입니다. 좁은 쪽이 답입니다.",
      en: "However wide the share is, `RX` on the list means reading and running. The narrower one decides.",
    },
  },
  {
    prompt: {
      ko: "공유 권한을 `Everyone` 의 모든 권한으로 열어 두고 명단으로만 거르려고 한다. 공유하기 전에 꼭 해 둘 일은?",
      en: "You want to leave the share open with Full Control for `Everyone` and let only the list decide. What must you do before sharing?",
    },
    choices: [
      { ko: "공유 이름 끝에 `$` 를 붙인다", en: "Add `$` to the end of the share name" },
      {
        ko: "`Everyone` 을 관리자 그룹에 넣는다",
        en: "Put `Everyone` into the administrators group",
      },
      {
        ko: "폴더의 명단에 넓게 물려받은 줄이 없는지 본다",
        en: "Check the folder's list for wide lines it has inherited",
      },
      { ko: "파일마다 주인을 바꾼다", en: "Change the owner of every file" },
    ],
    answer: 2,
    explanation: {
      ko: "이제 명단이 하나뿐인 문입니다. `Authenticated Users:(I)(M)` 같은 줄이 물려져 있으면 누구나 고칠 수 있습니다. `$` 는 숨길 뿐 막지 않습니다.",
      en: "The list is the only door now. If it has inherited a line such as `Authenticated Users:(I)(M)`, anyone can change the files. `$` only hides the share and keeps nobody out.",
    },
  },
];
