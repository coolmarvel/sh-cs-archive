// 운영체제 윈도우의 "드라이브와 경로" 묶음 (plans/0005, plans/0006).
// 옛 레슨 windows-paths 를 언어 없이 작은 레슨과 새 장면으로 나누는 중이다. 다 나누면 옛 레슨을 빼고 그 주소를 이 묶음이 받는다.
import { group, lesson, type GroupEntry, type LessonEntry } from "../catalog-model";

export const windowsPathsGroup = (old: LessonEntry): GroupEntry =>
  group(
    "filesystem",
    { ko: "드라이브와 경로", en: "Drives and paths" },
    {
      ko: "드라이브 문자와 볼륨, 경로의 종류와 기준, 윈도우가 경로를 다듬는 다섯 단계, 파일 이름의 규칙",
      en: "Drive letters and volumes, kinds of paths and where they start from, the five steps in which Windows tidies a path, and the rules for file names",
    },
    [
      lesson({
        slug: "drive-letters-and-volumes",
        title: {
          ko: "드라이브 문자와 볼륨: 문자는 이름표다",
          en: "Drive letters and volumes: a letter is a label",
        },
        summary: {
          ko: "볼륨을 가리키는 드라이브 문자, 문자마다 따로 있는 뿌리, 문자가 없는 볼륨과 볼륨 GUID 경로, subst 와 네트워크 드라이브, 폴더에 붙인 볼륨",
          en: "Drive letters that point at volumes, a root for every letter, volumes without a letter and volume GUID paths, subst and network drives, and volumes attached to a folder",
        },
        keywords: {
          ko: [
            "윈도우",
            "드라이브",
            "드라이브 문자",
            "볼륨",
            "C:",
            "D:",
            "mountvol",
            "subst",
            "네트워크 드라이브",
            "탑재된 폴더",
            "재분석 지점",
            "NTFS",
          ],
          en: [
            "Windows",
            "drive",
            "drive letter",
            "volume",
            "C:",
            "D:",
            "mountvol",
            "subst",
            "network drive",
            "mounted folder",
            "reparse point",
            "NTFS",
          ],
        },
        status: "published",
      }),
      lesson({
        slug: "windows-path-kinds",
        title: {
          ko: "윈도우 경로의 종류: 앞부분이 기준을 정한다",
          en: "Kinds of Windows paths: the front decides the base",
        },
        summary: {
          ko: "완전한 경로와 상대 경로, C:\\temp 와 C:temp 의 차이, 드라이브마다 기억하는 자리와 cd /d, 공유 폴더의 UNC 경로, 원 표시로 보이는 역슬래시",
          en: "Fully qualified and relative paths, how C:\\temp differs from C:temp, the place remembered for each drive and cd /d, UNC paths of shared folders, and backslashes that look like a won sign",
        },
        keywords: {
          ko: [
            "경로",
            "절대 경로",
            "상대 경로",
            "역슬래시",
            "UNC",
            "현재 디렉터리",
            "cd /d",
            "명령 프롬프트",
            "cmd",
            "₩",
          ],
          en: [
            "path",
            "absolute path",
            "relative path",
            "backslash",
            "UNC",
            "current directory",
            "cd /d",
            "Command Prompt",
            "cmd",
          ],
        },
        status: "published",
      }),
      lesson({
        slug: "windows-path-normalization",
        title: {
          ko: "경로 정규화: 파일을 찾기 전의 다섯 단계",
          en: "Path normalization: five steps before the lookup",
        },
        summary: {
          ko: "기준 붙이기, 구분자 맞추기, . 과 .. 지우기, 끝 글자 자르기, 뿌리 위로 가지 못하는 까닭, 리눅스와 다른 점, 남이 준 이름을 검사하는 차례",
          en: "Attaching the base, tidying separators, removing . and .., trimming the end, why nothing gets above the root, how Linux differs, and when to check a name someone else sent",
        },
        keywords: {
          ko: [
            "정규화",
            "경로 정규화",
            "GetFullPathName",
            "..",
            "슬래시",
            "구분자",
            "경로 조작",
            "path traversal",
            "\\\\?\\",
          ],
          en: [
            "normalization",
            "path normalization",
            "canonicalize",
            "GetFullPathName",
            "..",
            "slash",
            "separator",
            "path traversal",
            "\\\\?\\",
          ],
        },
        status: "published",
      }),
      lesson({
        slug: "windows-file-names",
        title: {
          ko: "윈도우의 파일 이름: 적은 이름과 생긴 이름",
          en: "Windows file names: what you write and what you get",
        },
        summary: {
          ko: "쓸 수 없는 글자, NUL 과 CON 같은 장치 이름, 잘리는 마침표와 공백, 기억만 하는 대소문자, 리눅스에서 온 이름을 git 으로 받을 때, 규칙을 건너뛰어 만든 이름",
          en: "Forbidden characters, device names such as NUL and CON, dots and spaces that are cut off, case that is only remembered, names from Linux fetched with git, and names made by skipping the rules",
        },
        keywords: {
          ko: [
            "파일 이름",
            "금지 글자",
            "NUL",
            "CON",
            "장치 이름",
            "대소문자",
            "aux.h",
            "invalid path",
            "스트림",
            "git",
          ],
          en: [
            "file name",
            "forbidden characters",
            "NUL",
            "CON",
            "device name",
            "case-insensitive",
            "aux.h",
            "invalid path",
            "stream",
            "git",
          ],
        },
        status: "published",
      }),
      old,
    ],
  );
