// 운영체제 윈도우의 "링크" 묶음 (plans/0003, OS-025).
// 링크처럼 보이지만 파일인 바로 가기에서 시작해 하드 링크, 정션, 심볼릭 링크, 그 밑에 있는 재분석 지점, 네트워크, 지우기와 베끼기까지.
import { group, lesson, type GroupEntry } from "../catalog-model";

export const WINDOWS_LINKS_GROUP: GroupEntry = group(
  "links",
  { ko: "링크", en: "Links" },
  {
    ko: "바로 가기와 링크의 차이, 파일 하나에 이름을 더하는 하드 링크, 폴더 자리에 놓는 정션, 심볼릭 링크, 그 밑에서 돌아가는 재분석 지점, 공유 폴더 속의 링크, 링크를 지우고 베낄 때 벌어지는 일",
    en: "How a shortcut differs from a link, hard links that add a name to a file, junctions in place of a folder, symbolic links, the reparse points underneath, links inside shared folders, and what happens when links are deleted and copied",
  },
  [
    lesson({
      slug: "windows-shortcut-is-a-file",
      title: {
        ko: "바로 가기는 링크가 아니라 파일",
        en: "A shortcut is a file, not a link",
      },
      summary: {
        ko: "경로가 적힌 .lnk 파일과 그것을 따라가 주는 셸, 바로 가기만 베껴 보내면 열리지 않는 까닭, 대상을 옮겨도 찾아내는 것",
        en: "The .lnk file with a path in it and the shell that follows it, why sending someone only the shortcut does not work, and how a moved target is still found",
      },
      keywords: {
        ko: ["바로 가기", "바로가기", ".lnk", "단축 아이콘", "바탕 화면 아이콘", "셸 링크"],
        en: ["shortcut", ".lnk", "lnk file", "desktop icon", "shell link"],
      },
      status: "published",
    }),
    lesson({
      slug: "windows-hard-links",
      title: {
        ko: "파일 하나에 이름 둘: 하드 링크",
        en: "One file, two names: hard links",
      },
      summary: {
        ko: "mklink /h 로 이름을 더하는 것, 원본이 따로 없는 것, 저장하는 방법에 따라 이름이 갈라지는 까닭, 폴더의 크기가 실제보다 크게 나오는 까닭",
        en: "Adding a name with mklink /h, why no name is the original, why the way a program saves can part the names, and why the size of a folder can look bigger than it is",
      },
      keywords: {
        ko: [
          "하드 링크",
          "하드링크",
          "mklink /h",
          "fsutil hardlink",
          "WinSxS",
          "파일 이름 여러 개",
        ],
        en: ["hard link", "hardlink", "mklink /h", "fsutil hardlink", "WinSxS", "several names"],
      },
      status: "published",
    }),
    lesson({
      slug: "windows-junctions",
      title: {
        ko: "폴더 자리에 놓은 표지판: 정션",
        en: "A signpost in place of a folder: junctions",
      },
      summary: {
        ko: "mklink /j 로 만드는 정션과 경로를 바꿔 다시 짚는 과정, 폴더를 다른 드라이브로 옮기고 옛 자리를 살려 두는 법, Documents and Settings 의 목록이 막힌 까닭",
        en: "Junctions made with mklink /j and how the path is rewritten and walked again, moving a folder to another drive while keeping the old place alive, and why the listing of Documents and Settings is barred",
      },
      keywords: {
        ko: [
          "정션",
          "교차점",
          "디렉터리 정션",
          "mklink /j",
          "JUNCTION",
          "폴더 옮기기",
          "Documents and Settings",
        ],
        en: [
          "junction",
          "directory junction",
          "mklink /j",
          "JUNCTION",
          "move a folder to another drive",
          "Documents and Settings",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "windows-symbolic-links",
      title: {
        ko: "파일도, 상대 경로도 되는 링크: 심볼릭 링크",
        en: "Symbolic links on Windows: files and relative paths too",
      },
      summary: {
        ko: "mklink 와 mklink /d, 상대 경로를 링크의 자리에서 세는 것, 권한이 없다며 만들어지지 않는 까닭과 개발자 모드, 하드 링크와 정션 가운데 고르는 법",
        en: "mklink and mklink /d, relative paths counted from where the link is, why you may lack the privilege to make one and what Developer Mode changes, and choosing between it, a hard link and a junction",
      },
      keywords: {
        ko: [
          "심볼릭 링크",
          "기호화된 링크",
          "mklink",
          "mklink /d",
          "SYMLINKD",
          "개발자 모드",
          "SeCreateSymbolicLinkPrivilege",
          "권한이 없습니다",
        ],
        en: [
          "symbolic link",
          "symlink",
          "mklink",
          "mklink /d",
          "SYMLINKD",
          "Developer Mode",
          "SeCreateSymbolicLinkPrivilege",
          "sufficient privilege",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "windows-reparse-points",
      title: {
        ko: "열다가 멈추는 표시: 재분석 지점",
        en: "A mark that stops the opening: reparse points",
      },
      summary: {
        ko: "정션과 심볼릭 링크를 돌아가게 하는 태그와 자료, 크기가 0인 프로그램과 클라우드 파일의 정체, 한 경로에서 따라가는 수의 한도",
        en: "The tag and data that make junctions and symbolic links work, what programs of size 0 and cloud files really are, and the limit to how many are followed on one path",
      },
      keywords: {
        ko: [
          "재분석 지점",
          "reparse point",
          "재분석 태그",
          "fsutil reparsepoint",
          "앱 실행 별칭",
          "WindowsApps",
          "주문형 파일",
          "0바이트 exe",
          "오류 1920",
          "오류 1921",
        ],
        en: [
          "reparse point",
          "reparse tag",
          "fsutil reparsepoint",
          "app execution alias",
          "WindowsApps",
          "Files On-Demand",
          "0 byte exe",
          "error 1920",
          "error 1921",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "windows-links-over-network",
      title: {
        ko: "네트워크 너머의 링크: 누가 따라가나",
        en: "Links across a network: who follows them",
      },
      summary: {
        ko: "공유 폴더 속의 정션은 서버가, 심볼릭 링크는 내 컴퓨터가 푸는 것, 유형을 사용할 수 없다는 오류와 fsutil 의 네 갈래 설정",
        en: "Why the server follows a junction in a shared folder while your computer follows a symbolic link, the error saying its type is disabled, and the four settings of fsutil",
      },
      keywords: {
        ko: [
          "공유 폴더",
          "SMB",
          "SymlinkEvaluation",
          "fsutil behavior",
          "원격-로컬",
          "원격-원격",
          "오류 1463",
          "UNC 경로",
        ],
        en: [
          "shared folder",
          "SMB",
          "SymlinkEvaluation",
          "fsutil behavior",
          "remote to local",
          "remote to remote",
          "error 1463",
          "UNC path",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "windows-deleting-links",
      title: {
        ko: "링크 지우기: 링크에서 멈추나, 지나가나",
        en: "Deleting a link: does it stop there or go through?",
      },
      summary: {
        ko: "rd 와 del 의 결과가 다른 까닭, 링크의 종류마다 지우는 명령, 정션을 지나 대상까지 고치거나 지우는 명령들",
        en: "Why rd and del give different results, the command that deletes each kind of link, and the commands that go through a junction and change or delete the target",
      },
      keywords: {
        ko: [
          "링크 지우기",
          "정션 삭제",
          "심볼릭 링크 삭제",
          "rd",
          "rmdir",
          "del",
          "robocopy /mir",
          "icacls /t",
          "attrib /s",
          "dir /al",
        ],
        en: [
          "delete a link",
          "remove a junction",
          "delete a symbolic link",
          "rd",
          "rmdir",
          "del",
          "robocopy /mir",
          "icacls /t",
          "attrib /s",
          "dir /al",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "windows-copying-links",
      title: {
        ko: "링크가 든 폴더 베끼기",
        en: "Copying a folder with links in it",
      },
      summary: {
        ko: "속까지 베끼기, 링크째 베끼기, 건너뛰기를 가르는 옵션, 탐색기가 남기는 빈 폴더, 제자리로 돌아오는 정션이 만드는 고리",
        en: "The options that decide between copying what is inside, copying the link and skipping it, the empty folder File Explorer leaves, and the loop made by a junction that leads back",
      },
      keywords: {
        ko: [
          "robocopy",
          "/sj",
          "/sl",
          "/xj",
          "xcopy",
          "copy /l",
          "폴더 복사",
          "백업",
          "Application Data",
          "무한 폴더",
        ],
        en: [
          "robocopy",
          "/sj",
          "/sl",
          "/xj",
          "xcopy",
          "copy /l",
          "copy a folder",
          "backup",
          "Application Data",
          "endless folders",
        ],
      },
      status: "published",
    }),
  ],
);
