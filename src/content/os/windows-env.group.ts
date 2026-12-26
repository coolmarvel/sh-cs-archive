// 운영체제 윈도우의 "환경 변수와 PATH" 묶음 (plans/0005, plans/0006).
// 옛 레슨 windows-env-path 를 언어 없이 작은 레슨과 새 장면으로 나누는 중이다. 다 나누면 옛 레슨을 빼고 그 주소를 이 묶음이 받는다.
import { group, lesson, type GroupEntry, type LessonEntry } from "../catalog-model";

export const windowsEnvGroup = (old: LessonEntry): GroupEntry =>
  group(
    "shell",
    { ko: "환경 변수와 PATH", en: "Environment variables and PATH" },
    {
      ko: "프로세스마다 가진 환경 변수, 레지스트리에 저장된 두 목록, 이름만 친 명령을 PATH 와 PATHEXT 로 찾는 차례",
      en: "The environment variables of every process, the two lists stored in the registry, and the order in which PATH and PATHEXT find a bare name",
    },
    [
      lesson({
        slug: "windows-environment-block",
        title: {
          ko: "환경 변수: 프로세스마다 따로 가진 목록",
          en: "Environment variables: a list for every process",
        },
        summary: {
          ko: "이름과 값의 목록인 환경 블록, 자식이 부모의 목록을 베껴 받는 때, 남의 목록을 고칠 수 없는 까닭, 배치 파일로 정한 값이 남을 때와 사라질 때",
          en: "The environment block as a list of names and values, when a child copies the list of its parent, why nobody can change the list of another, and when a value set by a batch file stays or vanishes",
        },
        keywords: {
          ko: [
            "환경 변수",
            "환경 블록",
            "프로세스",
            "상속",
            "set",
            "setlocal",
            "call",
            "배치 파일",
            "명령 프롬프트",
            "$Env",
          ],
          en: [
            "environment variable",
            "environment block",
            "process",
            "inheritance",
            "set",
            "setlocal",
            "call",
            "batch file",
            "Command Prompt",
            "$Env",
          ],
        },
        status: "published",
      }),
      lesson({
        slug: "windows-persistent-variables",
        title: {
          ko: "시스템 변수와 사용자 변수: 열린 창은 왜 모를까",
          en: "System and user variables: why an open window does not know",
        },
        summary: {
          ko: "레지스트리에 저장된 두 목록과 합치는 법, 새 값이 새로 연 창에만 있는 까닭, 편집기 안의 터미널이 옛 목록을 가질 때, set 과 setx 의 차이, setx 로 Path 를 고치면 안 되는 까닭",
          en: "The two lists stored in the registry and how they are merged, why only a new window has the new value, a terminal inside an editor with an old list, how set differs from setx, and why setx must not edit Path",
        },
        keywords: {
          ko: [
            "시스템 변수",
            "사용자 변수",
            "setx",
            "1024자",
            "레지스트리",
            "WM_SETTINGCHANGE",
            "환경 변수 편집",
            "윈도우 터미널",
            "새 창",
            "Path",
          ],
          en: [
            "system variable",
            "user variable",
            "setx",
            "1024 characters",
            "registry",
            "WM_SETTINGCHANGE",
            "edit environment variables",
            "Windows Terminal",
            "new window",
            "Path",
          ],
        },
        status: "published",
      }),
      lesson({
        slug: "windows-path-and-pathext",
        title: {
          ko: "PATH 와 PATHEXT: 이름만 치면 무엇이 실행될까",
          en: "PATH and PATHEXT: what runs when you type only a name",
        },
        summary: {
          ko: "지금 폴더와 PATH 의 폴더를 보는 차례, 확장자를 붙이는 차례, where 로 미리 보기, 파일을 찾지 않는 명령, 명령을 찾을 수 없다고 나올 때",
          en: "The order of the current folder and the folders of PATH, the order of the extensions, looking ahead with where, commands that are not files, and what to do when a command is not recognized",
        },
        keywords: {
          ko: [
            "PATH",
            "PATHEXT",
            "where",
            "실행 파일 찾기",
            "현재 디렉터리",
            "명령 프롬프트",
            "cmd",
            "내부 또는 외부 명령",
            "확장자",
          ],
          en: [
            "PATH",
            "PATHEXT",
            "where",
            "executable search",
            "current directory",
            "Command Prompt",
            "cmd",
            "not recognized as an internal or external command",
            "extension",
          ],
        },
        status: "published",
      }),
      old,
    ],
  );
