// 레슨 목록의 SSOT. 왼쪽 목차, 검색, 홈 화면, 정적 경로 생성이 모두 이 목록만 읽는다.
// 구조: 주제(Topic) > 묶음(Group, 몇 단계든 중첩 가능) > 레슨. 자바로 치면 Composite 패턴의 트리다.
// 레슨 주소는 묶음과 상관없이 /learn/<주제 id>/<slug>/ 로 평평하다. 묶음을 옮겨도 레슨 주소가 바뀌지 않는다.
// 주제와 묶음에는 그 아래 레슨을 표로 보이는 페이지가 있다: /learn/<주제 id>/, /learn/<주제 id>/<묶음 id>/.../
// (피드백 2026-12-15: 갈피와 목차의 주제, 묶음 이름을 눌러 들어가기). 첫 단계 묶음 id 와 레슨 slug 는 주제 안에서 겹치지 않는다.
// 레슨 본문은 src/content/<주제 id>/<slug>.<언어>.mdx (catalog.test.ts 가 1:1 대응을 검사).
// keywords 는 검색 전용: 본문 제목(절)은 MDX 에서 자동으로 뽑으므로 여기에는 개념어, 약어, 다른 표기를 적는다.
import { withLocale, type Locale, type Localized } from "@/lib/i18n/config";

export type LessonStatus = "published" | "planned";

export interface LessonEntry {
  kind: "lesson";
  /** URL 과 파일 이름에 쓰는 영어 kebab-case. 주제 안에서 겹치지 않는다 */
  slug: string;
  title: Localized;
  summary: Localized;
  keywords: Localized<string[]>;
  /** planned 는 목차에 회색으로만 보이고 페이지를 만들지 않는다 */
  status: LessonStatus;
}

export interface GroupEntry {
  kind: "group";
  /** 같은 부모 안에서 겹치지 않는 영어 kebab-case (목차 펼침 상태의 열쇠) */
  id: string;
  title: Localized;
  children: CatalogNode[];
}

export type CatalogNode = LessonEntry | GroupEntry;

export interface Topic {
  id: string;
  title: Localized;
  summary: Localized;
  children: CatalogNode[];
}

const group = (id: string, title: Localized, children: CatalogNode[]): GroupEntry => ({
  kind: "group",
  id,
  title,
  children,
});

const lesson = (entry: Omit<LessonEntry, "kind">): LessonEntry => ({ kind: "lesson", ...entry });

export const TOPICS: readonly Topic[] = [
  {
    id: "start",
    title: { ko: "시작하기", en: "Getting started" },
    summary: {
      ko: "이 아카이브를 읽고 애니메이션을 다루는 법",
      en: "How to read this archive and use the animations",
    },
    children: [
      lesson({
        slug: "how-to-read",
        title: { ko: "이 아카이브 읽는 법", en: "How to read this archive" },
        summary: { ko: "레슨 구성과 단계 재생기 사용법", en: "Lesson layout and the step player" },
        keywords: {
          ko: ["사용법", "단계 재생기", "애니메이션", "퀴즈", "키보드", "검색"],
          en: ["guide", "step player", "animation", "quiz", "keyboard", "search"],
        },
        status: "published",
      }),
    ],
  },
  {
    id: "os",
    title: { ko: "운영체제", en: "Operating systems" },
    summary: {
      ko: "프로세스, 스케줄링, 파일 시스템, 리눅스와 윈도우",
      en: "Processes, scheduling, file systems, Linux and Windows",
    },
    children: [
      group("process", { ko: "프로세스", en: "Processes" }, [
        lesson({
          slug: "process-states",
          title: { ko: "프로세스 상태 전이", en: "Process state transitions" },
          summary: {
            ko: "New, Ready, Running, Waiting, Terminated 사이를 오가는 이유",
            en: "Why a process moves between New, Ready, Running, Waiting and Terminated",
          },
          keywords: {
            ko: [
              "프로세스",
              "프로세스 상태",
              "상태 전이",
              "디스패치",
              "인터럽트",
              "시간 할당 만료",
              "입출력 대기",
              "Blocked",
              "스케줄러",
              "라운드 로빈",
              "문맥 교환",
              "PCB",
              "CPU",
              "Thread.State",
            ],
            en: [
              "process",
              "process state",
              "state transition",
              "dispatch",
              "interrupt",
              "time slice",
              "I/O wait",
              "blocked",
              "scheduler",
              "round robin",
              "context switch",
              "PCB",
              "CPU",
              "Thread.State",
            ],
          },
          status: "published",
        }),
      ]),
      group("linux", { ko: "리눅스", en: "Linux" }, [
        group("filesystem", { ko: "파일 시스템", en: "File system" }, [
          lesson({
            slug: "linux-directories",
            title: { ko: "리눅스 디렉터리 구조와 마운트", en: "Linux directories and mounts" },
            summary: {
              ko: "/, /etc, /home, /mnt, /proc, /sys, /dev 가 각각 무엇이고 경로가 어떻게 찾아지는지",
              en: "What /, /etc, /home, /mnt, /proc, /sys and /dev are, and how a path is looked up",
            },
            keywords: {
              ko: [
                "리눅스",
                "디렉터리",
                "파일 시스템",
                "FHS",
                "루트",
                "/",
                "/etc",
                "/home",
                "/mnt",
                "/media",
                "/proc",
                "/sys",
                "/dev",
                "/tmp",
                "/var",
                "/usr",
                "/boot",
                "마운트",
                "mount",
                "가상 파일 시스템",
                "procfs",
                "sysfs",
                "tmpfs",
                "경로 해석",
                "심볼릭 링크",
                "ENOENT",
              ],
              en: [
                "Linux",
                "directory",
                "file system",
                "FHS",
                "root",
                "/",
                "/etc",
                "/home",
                "/mnt",
                "/media",
                "/proc",
                "/sys",
                "/dev",
                "/tmp",
                "/var",
                "/usr",
                "/boot",
                "mount",
                "virtual file system",
                "procfs",
                "sysfs",
                "tmpfs",
                "path resolution",
                "symbolic link",
                "ENOENT",
              ],
            },
            status: "published",
          }),
          lesson({
            slug: "linux-permissions",
            title: { ko: "리눅스 파일 권한과 umask", en: "Linux file permissions and umask" },
            summary: {
              ko: "rwxr-x--- 를 읽는 법, 커널이 한 부류만 보는 검사 순서, chmod 숫자와 기호, umask 는 빼기가 아니라 비트 끄기",
              en: "Reading rwxr-x---, the kernel's one-class check, chmod numbers and symbols, and why umask turns bits off instead of subtracting",
            },
            keywords: {
              ko: [
                "리눅스",
                "권한",
                "퍼미션",
                "chmod",
                "umask",
                "rwx",
                "소유자",
                "그룹",
                "8진수",
                "EACCES",
                "Permission denied",
                "setuid",
                "setgid",
                "sticky",
                "AccessDeniedException",
                "PosixFilePermission",
              ],
              en: [
                "Linux",
                "permissions",
                "mode bits",
                "chmod",
                "umask",
                "rwx",
                "owner",
                "group",
                "octal",
                "EACCES",
                "Permission denied",
                "setuid",
                "setgid",
                "sticky",
                "AccessDeniedException",
                "PosixFilePermission",
              ],
            },
            status: "published",
          }),
        ]),
        group("io", { ko: "입출력", en: "Input and output" }, [
          lesson({
            slug: "linux-fd-pipes",
            title: {
              ko: "리눅스 파일 서술자와 파이프",
              en: "Linux file descriptors and pipes",
            },
            summary: {
              ko: "프로세스마다 가진 fd 표, 셸이 exec 전에 하는 open 과 dup2, > out 2>&1 과 2>&1 > out 의 차이, 파이프의 EOF 와 SIGPIPE",
              en: "The per-process fd table, the open and dup2 a shell does before exec, why > out 2>&1 differs from 2>&1 > out, and pipe EOF and SIGPIPE",
            },
            keywords: {
              ko: [
                "리눅스",
                "파일 서술자",
                "fd",
                "표준 입력",
                "표준 출력",
                "표준 오류",
                "stdin",
                "stdout",
                "stderr",
                "리다이렉션",
                "2>&1",
                "dup2",
                "파이프",
                "pipe",
                "EOF",
                "SIGPIPE",
                "PIPESTATUS",
                "/proc/self/fd",
                "close-on-exec",
                "/dev/null",
                "ProcessBuilder",
              ],
              en: [
                "Linux",
                "file descriptor",
                "fd",
                "stdin",
                "stdout",
                "stderr",
                "standard error",
                "redirection",
                "2>&1",
                "dup2",
                "pipe",
                "EOF",
                "SIGPIPE",
                "PIPESTATUS",
                "/proc/self/fd",
                "close-on-exec",
                "/dev/null",
                "ProcessBuilder",
              ],
            },
            status: "published",
          }),
        ]),
        group("process", { ko: "프로세스와 시그널", en: "Processes and signals" }, [
          lesson({
            slug: "linux-signals",
            title: {
              ko: "리눅스 프로세스와 시그널",
              en: "Linux processes and signals",
            },
            summary: {
              ko: "fork, exec, wait 로 만들고 거두기, 종료 상태와 128+N, 좀비와 고아, ps 상태 글자, SIGTERM 과 잡을 수 없는 SIGKILL, kill 과 작업 제어, 점잖게 끝내기",
              en: "Creating and reaping with fork, exec and wait, exit status and 128+N, zombies and orphans, ps state letters, SIGTERM and the uncatchable SIGKILL, kill and job control, and graceful shutdown",
            },
            keywords: {
              ko: [
                "리눅스",
                "프로세스",
                "PID",
                "PPID",
                "fork",
                "exec",
                "wait",
                "좀비",
                "고아",
                "subreaper",
                "종료 상태",
                "$?",
                "신호",
                "시그널",
                "SIGTERM",
                "SIGKILL",
                "SIGINT",
                "SIGCHLD",
                "kill",
                "kill -9",
                "trap",
                "Ctrl+C",
                "Ctrl+Z",
                "작업 제어",
                "ps",
                "pstree",
                "/proc/pid/status",
                "docker stop",
                "addShutdownHook",
              ],
              en: [
                "Linux",
                "process",
                "PID",
                "PPID",
                "fork",
                "exec",
                "wait",
                "zombie",
                "orphan",
                "subreaper",
                "exit status",
                "$?",
                "signal",
                "SIGTERM",
                "SIGKILL",
                "SIGINT",
                "SIGCHLD",
                "kill",
                "kill -9",
                "trap",
                "Ctrl+C",
                "Ctrl+Z",
                "job control",
                "ps",
                "pstree",
                "/proc/pid/status",
                "docker stop",
                "addShutdownHook",
              ],
            },
            status: "published",
          }),
        ]),
      ]),
      group("windows", { ko: "윈도우", en: "Windows" }, [
        group("filesystem", { ko: "파일 시스템", en: "File system" }, [
          lesson({
            slug: "windows-paths",
            title: { ko: "윈도우 드라이브와 경로", en: "Windows drives and paths" },
            summary: {
              ko: "드라이브 문자, 역슬래시 경로, 주요 폴더, 리눅스와 다른 점",
              en: "Drive letters, backslash paths, key folders, and how they differ from Linux",
            },
            keywords: {
              ko: [
                "윈도우",
                "드라이브",
                "드라이브 문자",
                "C:",
                "경로",
                "역슬래시",
                "UNC",
                "Program Files",
                "System32",
                "Users",
                "NTFS",
                "탑재된 폴더",
              ],
              en: [
                "Windows",
                "drive",
                "drive letter",
                "C:",
                "path",
                "backslash",
                "UNC",
                "Program Files",
                "System32",
                "Users",
                "NTFS",
                "mounted folder",
              ],
            },
            status: "published",
          }),
        ]),
        group("shell", { ko: "셸과 실행", en: "Shells and running programs" }, [
          lesson({
            slug: "windows-env-path",
            title: { ko: "윈도우 환경 변수와 PATH", en: "Windows environment variables and PATH" },
            summary: {
              ko: "프로세스마다 가진 환경 블록과 상속, 사용자와 시스템 변수, cmd, PowerShell, CreateProcess 가 실행 파일을 찾는 순서",
              en: "Per-process environment blocks and inheritance, user and system variables, and how cmd, PowerShell and CreateProcess find a program",
            },
            keywords: {
              ko: [
                "환경 변수",
                "PATH",
                "PATHEXT",
                "set",
                "setx",
                "where",
                "명령 프롬프트",
                "cmd",
                "PowerShell",
                "CreateProcess",
                "ProcessBuilder",
                "레지스트리",
                "환경 블록",
                "현재 디렉터리",
                "실행 파일 찾기",
                "Get-Command",
              ],
              en: [
                "environment variable",
                "PATH",
                "PATHEXT",
                "set",
                "setx",
                "where",
                "Command Prompt",
                "cmd",
                "PowerShell",
                "CreateProcess",
                "ProcessBuilder",
                "registry",
                "environment block",
                "current directory",
                "executable search",
                "Get-Command",
              ],
            },
            status: "published",
          }),
        ]),
        group("system", { ko: "시스템", en: "System" }, [
          lesson({
            slug: "windows-registry",
            title: { ko: "윈도우 레지스트리 구조", en: "Windows registry structure" },
            summary: {
              ko: "다섯 뿌리 키 가운데 진짜와 보기, 키와 값과 기본값, 값의 종류, 하이브 파일(NTUSER.DAT), HKCR 합친 보기와 32비트 프로그램의 WOW6432Node 리디렉션",
              en: "Which of the five root keys are real and which are views, keys, values and the default value, value types, hive files (NTUSER.DAT), the HKCR merged view and WOW6432Node redirection for 32-bit programs",
            },
            keywords: {
              ko: [
                "윈도우",
                "레지스트리",
                "regedit",
                "reg query",
                "reg add",
                "HKLM",
                "HKCU",
                "HKCR",
                "HKU",
                "HKCC",
                "HKEY_LOCAL_MACHINE",
                "HKEY_CURRENT_USER",
                "HKEY_CLASSES_ROOT",
                "HKEY_USERS",
                "키",
                "값",
                "기본값",
                "REG_SZ",
                "REG_EXPAND_SZ",
                "REG_MULTI_SZ",
                "REG_DWORD",
                "하이브",
                "NTUSER.DAT",
                "UsrClass.dat",
                "SID",
                "WOW6432Node",
                "WOW64",
                "리디렉션",
                "KEY_WOW64_64KEY",
                "VirtualStore",
                "Preferences",
              ],
              en: [
                "Windows",
                "registry",
                "regedit",
                "reg query",
                "reg add",
                "HKLM",
                "HKCU",
                "HKCR",
                "HKU",
                "HKCC",
                "HKEY_LOCAL_MACHINE",
                "HKEY_CURRENT_USER",
                "HKEY_CLASSES_ROOT",
                "HKEY_USERS",
                "key",
                "value",
                "default value",
                "REG_SZ",
                "REG_EXPAND_SZ",
                "REG_MULTI_SZ",
                "REG_DWORD",
                "hive",
                "NTUSER.DAT",
                "UsrClass.dat",
                "SID",
                "WOW6432Node",
                "WOW64",
                "redirection",
                "KEY_WOW64_64KEY",
                "VirtualStore",
                "Preferences",
              ],
            },
            status: "published",
          }),
        ]),
      ]),
    ],
  },
  {
    id: "network",
    title: { ko: "네트워크", en: "Networking" },
    summary: { ko: "OSI 7계층, TCP/IP, 네트워크 장비", en: "OSI layers, TCP/IP, network devices" },
    children: [
      group("models", { ko: "계층 모델", en: "Layer models" }, [
        lesson({
          slug: "osi-layers",
          title: { ko: "OSI 7계층과 캡슐화", en: "OSI 7 layers and encapsulation" },
          summary: {
            ko: "데이터가 계층을 내려가며 헤더가 붙고, 받는 쪽에서 떨어지는 과정",
            en: "How headers are added on the way down and removed on the way up",
          },
          keywords: {
            ko: [
              "OSI 7계층",
              "OSI",
              "7계층",
              "캡슐화",
              "역캡슐화",
              "PDU",
              "SDU",
              "헤더",
              "트레일러",
              "FCS",
              "물리 계층",
              "데이터 링크 계층",
              "네트워크 계층",
              "전송 계층",
              "세션 계층",
              "표현 계층",
              "응용 계층",
              "세그먼트",
              "패킷",
              "프레임",
              "비트",
              "TCP/IP",
              "L2",
              "L3",
              "L4",
            ],
            en: [
              "OSI 7 layers",
              "OSI",
              "seven layers",
              "encapsulation",
              "decapsulation",
              "PDU",
              "SDU",
              "header",
              "trailer",
              "FCS",
              "physical layer",
              "data link layer",
              "network layer",
              "transport layer",
              "session layer",
              "presentation layer",
              "application layer",
              "segment",
              "packet",
              "frame",
              "bit",
              "TCP/IP",
              "L2",
              "L3",
              "L4",
            ],
          },
          status: "published",
        }),
      ]),
      group("link", { ko: "데이터 링크 계층", en: "Data link layer" }, [
        lesson({
          slug: "ethernet-arp",
          title: { ko: "이더넷 프레임과 MAC, ARP", en: "Ethernet frames, MAC addresses and ARP" },
          summary: {
            ko: "이더넷 프레임 14바이트 헤더와 FCS, MAC 주소의 그룹 비트와 로컬 비트, ARP 요청 브로드캐스트와 응답 유니캐스트, 스위치의 MAC 표 배우기와 넘쳐 보내기, 다른 네트워크로 갈 때 게이트웨이의 MAC",
            en: "The 14-byte Ethernet header and FCS, the group and local bits of a MAC address, the broadcast ARP request and unicast reply, how a switch learns its MAC table and floods, and the gateway's MAC for other networks",
          },
          keywords: {
            ko: [
              "이더넷",
              "프레임",
              "MAC",
              "MAC 주소",
              "ARP",
              "ARP 캐시",
              "브로드캐스트",
              "유니캐스트",
              "멀티캐스트",
              "스위치",
              "MAC 표",
              "넘쳐 보내기",
              "EtherType",
              "FCS",
              "게이트웨이",
              "ip neigh",
              "arp -a",
              "데이터 링크 계층",
              "Gratuitous ARP",
              "ARP 스푸핑",
            ],
            en: [
              "Ethernet",
              "frame",
              "MAC",
              "MAC address",
              "ARP",
              "ARP cache",
              "broadcast",
              "unicast",
              "multicast",
              "switch",
              "MAC table",
              "flooding",
              "EtherType",
              "FCS",
              "gateway",
              "ip neigh",
              "arp -a",
              "data link layer",
              "gratuitous ARP",
              "ARP spoofing",
            ],
          },
          status: "published",
        }),
      ]),
      group("internet", { ko: "인터넷 계층", en: "Internet layer" }, [
        lesson({
          slug: "ip-header",
          title: { ko: "IP 헤더와 TTL", en: "The IP header and TTL" },
          summary: {
            ko: "IPv4 헤더 20바이트, 라우터마다 줄어드는 TTL 과 다시 계산하는 체크섬, TTL 0 과 ICMP Time Exceeded",
            en: "The 20-byte IPv4 header, TTL decremented and checksum recomputed at each router, TTL 0 and ICMP Time Exceeded",
          },
          keywords: {
            ko: [
              "IP",
              "IPv4",
              "IPv6",
              "IP 헤더",
              "TTL",
              "Hop Limit",
              "체크섬",
              "ICMP",
              "Time Exceeded",
              "tracert",
              "traceroute",
              "ping",
              "라우터",
              "프로토콜 번호",
              "인터넷 계층",
              "패킷",
            ],
            en: [
              "IP",
              "IPv4",
              "IPv6",
              "IP header",
              "TTL",
              "Hop Limit",
              "checksum",
              "ICMP",
              "Time Exceeded",
              "tracert",
              "traceroute",
              "ping",
              "router",
              "protocol number",
              "internet layer",
              "packet",
            ],
          },
          status: "published",
        }),
      ]),
      group("transport", { ko: "전송 계층", en: "Transport layer" }, [
        lesson({
          slug: "tcp-udp",
          title: {
            ko: "TCP 와 UDP: 세그먼트와 데이터그램",
            en: "TCP and UDP: segments and datagrams",
          },
          summary: {
            ko: "포트, 헤더, 순서 번호와 ACK, 손실과 재전송, 바이트 흐름과 메시지 경계",
            en: "Ports, headers, sequence numbers and ACKs, loss and retransmission, byte streams and message boundaries",
          },
          keywords: {
            ko: [
              "TCP",
              "UDP",
              "세그먼트",
              "데이터그램",
              "포트",
              "순서 번호",
              "ACK",
              "확인 응답",
              "재전송",
              "중복 ACK",
              "RTO",
              "전송 계층",
              "소켓",
              "DatagramSocket",
            ],
            en: [
              "TCP",
              "UDP",
              "segment",
              "datagram",
              "port",
              "sequence number",
              "ACK",
              "acknowledgment",
              "retransmission",
              "duplicate ACK",
              "RTO",
              "transport layer",
              "socket",
              "DatagramSocket",
            ],
          },
          status: "published",
        }),
        lesson({
          slug: "tcp-handshake",
          title: {
            ko: "TCP 3-way 핸드셰이크와 연결 종료",
            en: "TCP three-way handshake and connection close",
          },
          summary: {
            ko: "SYN, SYN-ACK, ACK 로 양쪽 순서 번호를 맞추는 과정, 데이터에 따라 움직이는 seq 와 ack, FIN 으로 끊기와 TIME-WAIT, CLOSE-WAIT",
            en: "How SYN, SYN-ACK and ACK line up both sequence numbers, how seq and ack move with data, and closing with FIN, TIME-WAIT and CLOSE-WAIT",
          },
          keywords: {
            ko: [
              "TCP",
              "3-way 핸드셰이크",
              "3웨이 핸드셰이크",
              "SYN",
              "SYN-ACK",
              "ACK",
              "FIN",
              "RST",
              "순서 번호",
              "확인 응답 번호",
              "seq",
              "ack",
              "ISN",
              "TCB",
              "LISTEN",
              "SYN-SENT",
              "ESTABLISHED",
              "TIME-WAIT",
              "CLOSE-WAIT",
              "FIN-WAIT",
              "4-way",
              "연결 종료",
              "반쪽 닫기",
              "MSL",
              "SYN 플러드",
              "SYN 쿠키",
              "MSS",
              "backlog",
              "ss",
              "RFC 9293",
            ],
            en: [
              "TCP",
              "three-way handshake",
              "3-way handshake",
              "SYN",
              "SYN-ACK",
              "ACK",
              "FIN",
              "RST",
              "sequence number",
              "acknowledgment number",
              "seq",
              "ack",
              "ISN",
              "TCB",
              "LISTEN",
              "SYN-SENT",
              "ESTABLISHED",
              "TIME-WAIT",
              "CLOSE-WAIT",
              "FIN-WAIT",
              "4-way",
              "connection close",
              "half-close",
              "MSL",
              "SYN flood",
              "SYN cookies",
              "MSS",
              "backlog",
              "ss",
              "RFC 9293",
            ],
          },
          status: "published",
        }),
      ]),
    ],
  },
  {
    id: "dsa",
    title: { ko: "자료구조와 알고리즘", en: "Data structures and algorithms" },
    summary: {
      ko: "탐색, 정렬, 그래프, 동적 계획법",
      en: "Search, sorting, graphs, dynamic programming",
    },
    children: [
      group("structures", { ko: "자료구조", en: "Data structures" }, [
        lesson({
          slug: "heap",
          title: { ko: "힙과 우선순위 큐", en: "Heaps and priority queues" },
          summary: {
            ko: "배열에 담은 완전 이진 트리와 인덱스 계산, 위로 올리기와 아래로 내리기, 선형 시간 힙 만들기, 자바 PriorityQueue 의 속과 함정, 힙 정렬과 가장 큰 k 개",
            en: "A complete binary tree in an array and its index arithmetic, sifting up and down, building a heap in linear time, what is inside Java's PriorityQueue and its traps, heap sort and the k largest",
          },
          keywords: {
            ko: [
              "힙",
              "이진 힙",
              "우선순위 큐",
              "PriorityQueue",
              "최소 힙",
              "최대 힙",
              "완전 이진 트리",
              "힙 조건",
              "siftUp",
              "siftDown",
              "위로 올리기",
              "아래로 내리기",
              "swim",
              "sink",
              "heapify",
              "힙 만들기",
              "힙 정렬",
              "heapsort",
              "top-k",
              "가장 큰 k 개",
              "Comparator",
              "reverseOrder",
              "O(log n)",
              "offer",
              "poll",
            ],
            en: [
              "heap",
              "binary heap",
              "priority queue",
              "PriorityQueue",
              "min-heap",
              "max-heap",
              "complete binary tree",
              "heap property",
              "siftUp",
              "siftDown",
              "sift up",
              "sift down",
              "swim",
              "sink",
              "heapify",
              "build heap",
              "heap sort",
              "heapsort",
              "top-k",
              "k largest",
              "Comparator",
              "reverseOrder",
              "O(log n)",
              "offer",
              "poll",
            ],
          },
          status: "published",
        }),
      ]),
      group("graph", { ko: "그래프", en: "Graphs" }, [
        lesson({
          slug: "bfs",
          title: { ko: "너비 우선 탐색(BFS)", en: "Breadth-first search (BFS)" },
          summary: {
            ko: "큐로 가까운 겹부터 넓혀 가는 그래프 탐색, 넣을 때 표시하는 이유, 가장 적은 간선 수의 길과 edgeTo",
            en: "Graph search that widens layer by layer with a queue, why to mark on enqueue, and fewest-edge paths with edgeTo",
          },
          keywords: {
            ko: [
              "BFS",
              "너비 우선 탐색",
              "그래프",
              "큐",
              "방문",
              "최단 경로",
              "인접 리스트",
              "레벨",
              "거리",
              "탐색",
              "인접 행렬",
              "edgeTo",
              "distTo",
              "미로",
              "격자",
              "DFS",
              "ArrayDeque",
            ],
            en: [
              "BFS",
              "breadth-first search",
              "graph",
              "queue",
              "visited",
              "shortest path",
              "adjacency list",
              "level",
              "distance",
              "traversal",
              "adjacency matrix",
              "edgeTo",
              "distTo",
              "maze",
              "grid",
              "DFS",
              "ArrayDeque",
            ],
          },
          status: "published",
        }),
        lesson({
          slug: "dfs",
          title: { ko: "깊이 우선 탐색(DFS)", en: "Depth-first search (DFS)" },
          summary: {
            ko: "한 갈래를 끝까지 파고드는 그래프 탐색, 호출 스택과 ArrayDeque 스택, 반복문의 순서와 표시 시점, 가장 짧지 않은 길, 연결 요소",
            en: "Graph search that follows one branch to the end: the call stack versus an ArrayDeque stack, order and marking in the loop version, paths that are not shortest, and connected components",
          },
          keywords: {
            ko: [
              "DFS",
              "깊이 우선 탐색",
              "그래프",
              "스택",
              "재귀",
              "호출 스택",
              "백트래킹",
              "방문",
              "edgeTo",
              "전위 순서",
              "후위 순서",
              "위상 정렬",
              "연결 요소",
              "StackOverflowError",
              "ArrayDeque",
              "BFS",
              "인접 리스트",
            ],
            en: [
              "DFS",
              "depth-first search",
              "graph",
              "stack",
              "recursion",
              "call stack",
              "backtracking",
              "visited",
              "edgeTo",
              "preorder",
              "postorder",
              "topological sort",
              "connected components",
              "StackOverflowError",
              "ArrayDeque",
              "BFS",
              "adjacency list",
            ],
          },
          status: "published",
        }),
        lesson({
          slug: "dijkstra",
          title: { ko: "다익스트라 최단 경로", en: "Dijkstra's shortest paths" },
          summary: {
            ko: "간선에 무게가 붙은 그래프의 최단 경로, 완화와 distTo, PriorityQueue 와 낡은 항목, 가장 가까운 정점부터 확정하는 이유, 음수 간선에서 틀리는 까닭",
            en: "Shortest paths when edges have weights: relaxation and distTo, PriorityQueue and stale entries, why the nearest vertex can be settled first, and why negative edges break it",
          },
          keywords: {
            ko: [
              "다익스트라",
              "Dijkstra",
              "최단 경로",
              "무게",
              "가중치",
              "완화",
              "distTo",
              "edgeTo",
              "우선순위 큐",
              "PriorityQueue",
              "힙",
              "낡은 항목",
              "음수 간선",
              "벨만-포드",
              "OSPF",
              "BFS",
              "그래프",
            ],
            en: [
              "Dijkstra",
              "shortest path",
              "weighted graph",
              "edge weight",
              "relaxation",
              "distTo",
              "edgeTo",
              "priority queue",
              "PriorityQueue",
              "heap",
              "stale entry",
              "lazy Dijkstra",
              "negative edge",
              "Bellman-Ford",
              "OSPF",
              "BFS",
              "graph",
            ],
          },
          status: "published",
        }),
      ]),
    ],
  },
  {
    id: "db",
    title: { ko: "데이터베이스", en: "Databases" },
    summary: {
      ko: "SQL 실행, 조인, 인덱스, 트랜잭션",
      en: "SQL execution, joins, indexes, transactions",
    },
    children: [
      group("sql", { ko: "SQL", en: "SQL" }, [
        lesson({
          slug: "sql-join",
          title: { ko: "SQL 조인: 행이 짝지어지는 방법", en: "SQL joins: how rows are paired" },
          summary: {
            ko: "두 테이블의 행을 조건으로 짝짓는 법, INNER 와 OUTER 의 차이, ON 과 WHERE 의 함정, NULL, 중첩 루프와 해시 조인",
            en: "Pairing rows of two tables by a condition: INNER vs OUTER, the ON versus WHERE trap, NULL, and nested loop and hash joins",
          },
          keywords: {
            ko: [
              "SQL",
              "조인",
              "JOIN",
              "INNER JOIN",
              "LEFT JOIN",
              "RIGHT JOIN",
              "FULL JOIN",
              "외부 조인",
              "내부 조인",
              "Nested Loop",
              "중첩 루프",
              "해시 조인",
              "병합 조인",
              "NULL",
              "실행 계획",
              "ON",
              "WHERE",
              "NATURAL JOIN",
              "USING",
              "count",
              "EXPLAIN",
              "JDBC",
            ],
            en: [
              "SQL",
              "join",
              "INNER JOIN",
              "LEFT JOIN",
              "RIGHT JOIN",
              "FULL JOIN",
              "outer join",
              "inner join",
              "nested loop",
              "hash join",
              "merge join",
              "NULL",
              "query plan",
              "ON",
              "WHERE",
              "NATURAL JOIN",
              "USING",
              "count",
              "EXPLAIN",
              "JDBC",
            ],
          },
          status: "published",
        }),
        lesson({
          slug: "sql-group-by",
          title: { ko: "SQL GROUP BY 와 집계", en: "SQL GROUP BY and aggregates" },
          summary: {
            ko: "집계 함수와 NULL, GROUP BY 가 행을 묶는 법, SELECT 에 쓸 수 있는 열, WHERE 와 HAVING 의 시점, 절의 처리 순서, 정렬과 해시로 묶기",
            en: "Aggregates and NULL, how GROUP BY groups rows, which columns SELECT may use, when WHERE and HAVING filter, clause order, and sort versus hash grouping",
          },
          keywords: {
            ko: [
              "SQL",
              "GROUP BY",
              "그룹화",
              "집계",
              "집계 함수",
              "count",
              "sum",
              "avg",
              "HAVING",
              "WHERE",
              "NULL",
              "DISTINCT",
              "FILTER",
              "실행 순서",
              "bare column",
              "함수적 종속",
              "해시 집계",
              "HashAggregate",
              "EXPLAIN",
              "JDBC",
            ],
            en: [
              "SQL",
              "GROUP BY",
              "grouping",
              "aggregate",
              "aggregate function",
              "count",
              "sum",
              "avg",
              "HAVING",
              "WHERE",
              "NULL",
              "DISTINCT",
              "FILTER",
              "logical order",
              "bare column",
              "functional dependency",
              "hash aggregate",
              "HashAggregate",
              "EXPLAIN",
              "JDBC",
            ],
          },
          status: "published",
        }),
        lesson({
          slug: "btree-index",
          title: { ko: "인덱스와 B-트리", en: "Indexes and B-trees" },
          summary: {
            ko: "페이지 단위 읽기와 전체 스캔, 인덱스가 담는 것, B+트리의 모양과 찾기, 범위 읽기, 쪼개기, 여러 열 인덱스의 왼쪽 열 규칙, 플래너가 인덱스를 쓰지 않는 경우와 실행 계획 읽기",
            en: "Page reads and full scans, what an index stores, the B+tree shape with search, range reads and splits, the leading-column rule of multicolumn indexes, when the planner skips an index, and reading query plans",
          },
          keywords: {
            ko: [
              "인덱스",
              "색인",
              "B-트리",
              "B+트리",
              "B트리",
              "페이지",
              "전체 스캔",
              "범위 검색",
              "노드 분할",
              "쪼개기",
              "팬아웃",
              "복합 인덱스",
              "여러 열 인덱스",
              "커버링 인덱스",
              "식 인덱스",
              "건너뛰기 스캔",
              "선택도",
              "LIKE",
              "EXPLAIN",
              "EXPLAIN QUERY PLAN",
              "실행 계획",
              "CREATE INDEX",
              "TreeMap",
              "JDBC",
            ],
            en: [
              "index",
              "B-tree",
              "B+tree",
              "btree",
              "page",
              "full table scan",
              "range scan",
              "node split",
              "fanout",
              "composite index",
              "multicolumn index",
              "covering index",
              "index-only scan",
              "expression index",
              "skip scan",
              "selectivity",
              "LIKE",
              "EXPLAIN",
              "EXPLAIN QUERY PLAN",
              "query plan",
              "CREATE INDEX",
              "TreeMap",
              "JDBC",
            ],
          },
          status: "published",
        }),
      ]),
      group("transactions", { ko: "트랜잭션", en: "Transactions" }, [
        lesson({
          slug: "isolation-levels",
          title: { ko: "격리 수준과 이상 현상", en: "Isolation levels and anomalies" },
          summary: {
            ko: "트랜잭션과 ACID 의 I, 더티 쓰기부터 쓰기 스큐까지 일곱 가지 이상 현상, SQL 표준의 네 수준과 1995년의 비판, PostgreSQL 의 스냅숏 격리와 SSI, MySQL InnoDB 의 잠그는 읽기, JDBC 에서 수준 고르기와 40001 다시 하기",
            en: "Transactions and the I in ACID, seven anomalies from dirty writes to write skew, the four levels of the SQL standard and the 1995 critique, snapshot isolation and SSI in PostgreSQL, locking reads in MySQL InnoDB, and choosing a level and retrying on 40001 in JDBC",
          },
          keywords: {
            ko: [
              "트랜잭션",
              "격리 수준",
              "고립 수준",
              "ACID",
              "격리성",
              "이상 현상",
              "더티 쓰기",
              "더티 읽기",
              "더티 리드",
              "반복 불가능한 읽기",
              "팬텀",
              "팬텀 읽기",
              "갱신 손실",
              "읽기 스큐",
              "쓰기 스큐",
              "스냅숏 격리",
              "MVCC",
              "SSI",
              "직렬화 가능",
              "READ UNCOMMITTED",
              "READ COMMITTED",
              "REPEATABLE READ",
              "SERIALIZABLE",
              "SELECT FOR UPDATE",
              "잠그는 읽기",
              "넥스트 키 잠금",
              "갭 잠금",
              "직렬화 실패",
              "40001",
              "교착 상태",
              "PostgreSQL",
              "MySQL",
              "InnoDB",
              "JDBC",
              "setTransactionIsolation",
              "Transactional",
            ],
            en: [
              "transaction",
              "isolation level",
              "ACID",
              "isolation",
              "anomaly",
              "dirty write",
              "dirty read",
              "non-repeatable read",
              "fuzzy read",
              "phantom",
              "phantom read",
              "lost update",
              "read skew",
              "write skew",
              "snapshot isolation",
              "MVCC",
              "SSI",
              "serializable",
              "READ UNCOMMITTED",
              "READ COMMITTED",
              "REPEATABLE READ",
              "SERIALIZABLE",
              "SELECT FOR UPDATE",
              "locking read",
              "next-key lock",
              "gap lock",
              "serialization failure",
              "40001",
              "deadlock",
              "PostgreSQL",
              "MySQL",
              "InnoDB",
              "JDBC",
              "setTransactionIsolation",
              "Transactional",
            ],
          },
          status: "published",
        }),
      ]),
    ],
  },
];

export interface LessonRef {
  topic: Topic;
  lesson: LessonEntry;
  /** 주제 아래에서 레슨까지 거치는 묶음들 (바깥부터) */
  groups: readonly GroupEntry[];
}

export function lessonPath(topicId: string, slug: string): string {
  return `/learn/${topicId}/${slug}/`;
}

export function lessonHref(locale: Locale, topicId: string, slug: string): string {
  return withLocale(locale, lessonPath(topicId, slug));
}

function collect(topic: Topic, nodes: readonly CatalogNode[], groups: GroupEntry[]): LessonRef[] {
  return nodes.flatMap((node) =>
    node.kind === "lesson"
      ? [{ topic, lesson: node, groups: [...groups] }]
      : collect(topic, node.children, [...groups, node]),
  );
}

/** 목차 순서(깊이 우선)대로 모든 레슨 */
export function allLessons(): LessonRef[] {
  return TOPICS.flatMap((topic) => collect(topic, topic.children, []));
}

export function publishedLessons(): LessonRef[] {
  return allLessons().filter(({ lesson }) => lesson.status === "published");
}

export function findLesson(topicId: string, slug: string): LessonRef | undefined {
  return allLessons().find(({ topic, lesson }) => topic.id === topicId && lesson.slug === slug);
}

/** 갈피 글자: "운영체제 > 리눅스 > 파일 시스템" */
export function lessonTrail(ref: LessonRef, locale: Locale): string[] {
  return [ref.topic.title[locale], ...ref.groups.map((g) => g.title[locale])];
}

/** 주제 페이지(groups 가 비었을 때) 또는 묶음 페이지 */
export interface SectionRef {
  topic: Topic;
  /** 주제 아래에서 이 묶음까지 (바깥부터). 비어 있으면 주제 페이지 */
  groups: readonly GroupEntry[];
}

export function sectionPath(topicId: string, groupIds: readonly string[]): string {
  return `/learn/${topicId}/${groupIds.map((id) => `${id}/`).join("")}`;
}

export function sectionHref(locale: Locale, section: SectionRef): string {
  return withLocale(
    locale,
    sectionPath(
      section.topic.id,
      section.groups.map((g) => g.id),
    ),
  );
}

function collectSections(topic: Topic, nodes: readonly CatalogNode[], groups: GroupEntry[]) {
  return nodes.flatMap((node): SectionRef[] => {
    if (node.kind === "lesson") return [];
    const path = [...groups, node];
    return [{ topic, groups: path }, ...collectSections(topic, node.children, path)];
  });
}

/** 모든 주제와 묶음 (목차 순서) */
export function allSections(): SectionRef[] {
  return TOPICS.flatMap((topic) => [
    { topic, groups: [] },
    ...collectSections(topic, topic.children, []),
  ]);
}

export function findSection(topicId: string, groupIds: readonly string[]): SectionRef | undefined {
  return allSections().find(
    (s) =>
      s.topic.id === topicId &&
      s.groups.length === groupIds.length &&
      s.groups.every((g, i) => g.id === groupIds[i]),
  );
}

/** 이 주제(또는 묶음) 아래의 모든 레슨 (목차 순서) */
export function sectionLessons(section: SectionRef): LessonRef[] {
  return allLessons().filter(
    (ref) =>
      ref.topic.id === section.topic.id && section.groups.every((g, i) => ref.groups[i] === g),
  );
}

export interface Crumb {
  label: string;
  href: string;
}

/** 갈피 링크: 주제부터 이 묶음까지. 각 칸은 그 주제(묶음) 페이지로 간다 */
export function sectionCrumbs(section: SectionRef, locale: Locale): Crumb[] {
  const crumbs: Crumb[] = [
    {
      label: section.topic.title[locale],
      href: sectionHref(locale, { topic: section.topic, groups: [] }),
    },
  ];
  section.groups.forEach((g, i) =>
    crumbs.push({
      label: g.title[locale],
      href: sectionHref(locale, { topic: section.topic, groups: section.groups.slice(0, i + 1) }),
    }),
  );
  return crumbs;
}

/** 공개 레슨 순서에서 앞뒤 레슨 */
export function adjacentLessons(
  topicId: string,
  slug: string,
): { prev?: LessonRef; next?: LessonRef } {
  const list = publishedLessons();
  const i = list.findIndex(({ topic, lesson }) => topic.id === topicId && lesson.slug === slug);
  if (i < 0) return {};
  return { prev: list[i - 1], next: list[i + 1] };
}
