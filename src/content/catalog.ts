// 레슨 목록의 SSOT. 왼쪽 목차, 검색, 홈 화면, 정적 경로 생성이 모두 이 목록만 읽는다.
// 구조: 주제(Topic) > 묶음(Group, 몇 단계든 중첩 가능) > 레슨. 자바로 치면 Composite 패턴의 트리다.
// 레슨 주소는 묶음과 상관없이 /learn/<주제 id>/<slug>/ 로 평평하다. 묶음을 옮겨도 레슨 주소가 바뀌지 않는다.
// 주제와 묶음에는 그 아래 레슨을 표로 보이는 페이지가 있다: /learn/<주제 id>/, /learn/<주제 id>/<묶음 id>/.../
// (피드백 2026-12-15: 갈피와 목차의 주제, 묶음 이름을 눌러 들어가기). 첫 단계 묶음 id 와 레슨 slug 는 주제 안에서 겹치지 않는다.
// 레슨 본문은 src/content/<주제 id>/<slug>.<언어>.mdx (catalog.test.ts 가 1:1 대응을 검사).
// keywords 는 검색 전용: 본문 제목(절)은 MDX 에서 자동으로 뽑으므로 여기에는 개념어, 약어, 다른 표기를 적는다.
import { withLocale, type Locale } from "@/lib/i18n/config";
import {
  group,
  lesson,
  type CatalogNode,
  type GroupEntry,
  type LessonEntry,
  type Topic,
} from "./catalog-model";

import { ETHERNET_GROUP } from "./network/ethernet.group";
import { SPANNING_TREE_GROUP } from "./network/spanning-tree.group";
import { VLAN_GROUP } from "./network/vlan.group";
import { NAT_GROUP } from "./network/nat.group";
import { NAT_TRAVERSAL_GROUP } from "./network/nat-traversal.group";
import { OSI_GROUP } from "./network/osi.group";
import { SUBNET_GROUP } from "./network/subnet.group";
import { ROUTING_PROTOCOLS_GROUP } from "./network/routing-protocols.group";
import { MANY_PATHS_GROUP } from "./network/many-paths.group";
import { TCP_UDP_GROUP } from "./network/tcp-udp.group";
import { IP_GROUP } from "./network/ip.group";
import { TCP_CONNECTION_GROUP } from "./network/tcp-connection.group";
import { SOCKETS_GROUP } from "./network/sockets.group";
import { TCP_FLOW_GROUP } from "./network/tcp-flow.group";
import { LOAD_BALANCER_GROUP } from "./network/load-balancer.group";
import { CHOOSING_A_SERVER_GROUP } from "./network/choosing-a-server.group";
import { NUMBERING_LETTERS_GROUP } from "./network/numbering-letters.group";
import { NUMBERS_TO_BYTES_GROUP } from "./network/numbers-to-bytes.group";
import { STRUCTURES_TO_BYTES_GROUP } from "./network/structures-to-bytes.group";
import { DNS_GROUP } from "./network/dns.group";
import { DHCP_GROUP } from "./network/dhcp.group";
import { ICMP_GROUP } from "./network/icmp.group";
import { IP_FRAG_GROUP } from "./network/ip-frag.group";
import { HTTP_GROUP } from "./network/http.group";
import { TLS_GROUP } from "./network/tls.group";
import { RESPONSE_TO_SCREEN_GROUP } from "./network/response-to-screen.group";
import { URL_TO_REQUEST_GROUP } from "./network/url-to-request.group";
import { PROCESS_STATES_GROUP } from "./os/process-states.group";
import { FORK_GROUP } from "./os/fork.group";
import { SCHED_GROUP } from "./os/sched.group";
import { RACE_GROUP } from "./os/race.group";
import { DEADLOCK_GROUP } from "./os/deadlock.group";
import { SEMAPHORE_GROUP } from "./os/semaphore.group";
import { PAGING_GROUP } from "./os/paging.group";
import { PAGE_REPLACEMENT_GROUP } from "./os/page-replacement.group";
import { MMAP_GROUP } from "./os/mmap.group";
import { LINUX_DIRECTORIES_GROUP } from "./os/linux-directories.group";
import { LINUX_PERMISSIONS_GROUP } from "./os/linux-permissions.group";
import { LINUX_INODE_LINKS_GROUP } from "./os/linux-inode-links.group";
import { LINUX_FD_PIPES_GROUP } from "./os/linux-fd-pipes.group";
import { LINUX_SIGNALS_GROUP } from "./os/linux-signals.group";
import { LINUX_ENVIRONMENT_GROUP } from "./os/linux-environment.group";
import { LINUX_SHELL_LINE_GROUP } from "./os/linux-shell-line.group";
import { LINUX_USERS_GROUP } from "./os/linux-users.group";
import { LINUX_PACKAGES_GROUP } from "./os/linux-packages.group";
import { SYSTEMD_GROUP } from "./os/systemd.group";
import { CRON_GROUP } from "./os/cron.group";
import { WINDOWS_PATHS_GROUP } from "./os/windows-paths.group";
import { WINDOWS_ENV_GROUP } from "./os/windows-env.group";
import { WINDOWS_FILE_PERMISSIONS_GROUP } from "./os/windows-file-permissions.group";
import { WINDOWS_LINKS_GROUP } from "./os/windows-links.group";
import { WINDOWS_REGISTRY_GROUP } from "./os/windows-registry.group";
import { WINDOWS_SERVICES_GROUP } from "./os/windows-services.group";
import { TIME_COMPLEXITY_GROUP } from "./dsa/time-complexity.group";
import { ARRAYS_AND_LISTS_GROUP } from "./dsa/arrays-and-lists.group";
import { BINARY_SEARCH_GROUP } from "./dsa/binary-search.group";
import { BINARY_SEARCH_TREE_GROUP } from "./dsa/binary-search-tree.group";
import { HEAP_GROUP } from "./dsa/heap.group";
import { SHORTEST_PATHS_GROUP } from "./dsa/shortest-paths.group";
import { HASH_TABLE_GROUP } from "./dsa/hash-table.group";
import { SORTING_GROUP } from "./dsa/sorting.group";
import { BFS_GROUP } from "./dsa/bfs.group";
import { DFS_GROUP } from "./dsa/dfs.group";
import { DP_GROUP } from "./dsa/dp.group";
import { JOINS_GROUP } from "./db/joins.group";
import { GROUP_BY_GROUP } from "./db/group-by.group";
import { INDEXES_GROUP } from "./db/indexes.group";
import { QUERY_PLANS_GROUP } from "./db/query-plans.group";
import { ISOLATION_GROUP } from "./db/isolation.group";
import { MVCC_GROUP } from "./db/mvcc.group";
import { NORMALIZATION_GROUP } from "./db/normalization.group";
import { LOCKS_GROUP } from "./db/locks.group";
import { REPLICATION_GROUP } from "./db/replication.group";
import { WAL_GROUP } from "./db/wal.group";

export type { CatalogNode, GroupEntry, LessonEntry, LessonStatus, Topic } from "./catalog-model";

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
          ko: [
            "사용법",
            "단계 재생기",
            "애니메이션 모음",
            "재생 목록",
            "직접 입력",
            "퀴즈",
            "키보드",
            "검색",
          ],
          en: [
            "guide",
            "step player",
            "animations",
            "playlist",
            "your values",
            "quiz",
            "keyboard",
            "search",
          ],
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
      group(
        "process",
        { ko: "프로세스", en: "Processes" },
        {
          ko: "프로세스의 상태, 그 사이를 오가게 하는 사건, CPU 를 나눠 주는 스케줄링",
          en: "Process states, the events that move a process between them, and how the CPU is shared out",
        },
        [PROCESS_STATES_GROUP, SCHED_GROUP],
      ),
      group(
        "sync",
        { ko: "동기화", en: "Synchronization" },
        {
          ko: "여러 스레드가 같은 데이터와 잠금을 나눠 쓸 때 생기는 문제와 막는 법",
          en: "What goes wrong when threads share data and locks, and how to prevent it",
        },
        [RACE_GROUP, DEADLOCK_GROUP, SEMAPHORE_GROUP],
      ),
      group(
        "memory",
        { ko: "메모리", en: "Memory" },
        {
          ko: "가상 주소가 물리 메모리에 닿기까지와 메모리가 모자랄 때: 페이지 표, TLB, 페이지 부재, 페이지 교체, 메모리 매핑",
          en: "How a virtual address reaches physical memory, and what happens when memory runs short: page tables, the TLB, page faults, page replacement and memory mapping",
        },
        [PAGING_GROUP, PAGE_REPLACEMENT_GROUP, MMAP_GROUP],
      ),
      group(
        "linux",
        { ko: "리눅스", en: "Linux" },
        {
          ko: "리눅스의 파일 시스템, 입출력, 프로세스, 셸과 환경 변수, 사용자와 sudo, 패키지, 서비스와 예약 작업",
          en: "Linux file systems, I/O, processes, the shell and environment variables, users and sudo, packages, services and scheduled jobs",
        },
        [
          group(
            "filesystem",
            { ko: "파일 시스템", en: "File system" },
            {
              ko: "디렉터리 트리와 마운트, 파일 권한, inode 와 링크",
              en: "The directory tree, mounts, file permissions, inodes and links",
            },
            [LINUX_DIRECTORIES_GROUP, LINUX_PERMISSIONS_GROUP, LINUX_INODE_LINKS_GROUP],
          ),
          group(
            "io",
            { ko: "입출력", en: "Input and output" },
            { ko: "파일 서술자, 리디렉션, 파이프", en: "File descriptors, redirection and pipes" },
            [LINUX_FD_PIPES_GROUP],
          ),
          group(
            "process",
            { ko: "프로세스와 시그널", en: "Processes and signals" },
            {
              ko: "프로세스를 만들고 멈추고 끝내는 법과 시그널",
              en: "Creating, stopping and ending processes, and signals",
            },
            [LINUX_SIGNALS_GROUP, FORK_GROUP],
          ),
          group(
            "shell",
            { ko: "셸", en: "The shell" },
            {
              ko: "셸이 친 줄을 읽고 명령을 찾아 띄우는 법과 프로그램에 건네는 환경 변수",
              en: "How the shell reads a line, finds and starts commands, and the environment variables it hands to programs",
            },
            [LINUX_ENVIRONMENT_GROUP, LINUX_SHELL_LINE_GROUP],
          ),
          group(
            "users",
            { ko: "사용자", en: "Users" },
            {
              ko: "사용자와 그룹의 번호, sudo, 서비스와 컨테이너의 계정, 나누어 주는 root 의 힘",
              en: "Numbers of users and groups, sudo, accounts for services and containers, and root's power in pieces",
            },
            [LINUX_USERS_GROUP],
          ),
          group(
            "packages",
            { ko: "패키지", en: "Packages" },
            {
              ko: "프로그램을 깔고 올리고 지울 때 apt 와 dpkg 가 하는 일",
              en: "What apt and dpkg do when you install, upgrade and remove programs",
            },
            [LINUX_PACKAGES_GROUP],
          ),
          group(
            "system",
            { ko: "시스템", en: "System" },
            {
              ko: "systemd 와 cron 으로 서비스와 예약 작업 돌리기",
              en: "Running services and scheduled jobs with systemd and cron",
            },
            [SYSTEMD_GROUP, CRON_GROUP],
          ),
        ],
      ),
      group(
        "windows",
        { ko: "윈도우", en: "Windows" },
        {
          ko: "윈도우의 드라이브와 경로, 파일 권한과 링크, 환경 변수, 레지스트리와 서비스",
          en: "Windows drives and paths, file permissions and links, environment variables, the registry and services",
        },
        [
          // 이 주소는 드라이브와 경로 묶음의 것이었다. 그 묶음은 이 층의 첫째로 들어왔다 (v2.8.0)
          group(
            "filesystem",
            { ko: "파일 시스템", en: "File system" },
            {
              ko: "드라이브와 경로, NTFS 가 파일마다 적어 두는 권한, 바로 가기와 링크",
              en: "Drives and paths, the permissions NTFS keeps for every file, shortcuts and links",
            },
            [WINDOWS_PATHS_GROUP, WINDOWS_FILE_PERMISSIONS_GROUP, WINDOWS_LINKS_GROUP],
          ),
          WINDOWS_ENV_GROUP,
          group(
            "system",
            { ko: "시스템", en: "System" },
            {
              ko: "레지스트리의 구조와 서비스가 도는 방식",
              en: "How the registry is organized and how services run",
            },
            [WINDOWS_REGISTRY_GROUP, WINDOWS_SERVICES_GROUP],
          ),
        ],
      ),
    ],
  },
  {
    id: "network",
    title: { ko: "네트워크", en: "Networking" },
    summary: { ko: "OSI 7계층, TCP/IP, 네트워크 장비", en: "OSI layers, TCP/IP, network devices" },
    children: [
      group(
        "models",
        { ko: "계층 모델", en: "Layer models" },
        {
          ko: "OSI 7계층과 TCP/IP 모델, 계층마다 붙는 헤더",
          en: "The OSI and TCP/IP models and the header each layer adds",
        },
        [OSI_GROUP],
      ),
      group(
        "link",
        { ko: "데이터 링크 계층", en: "Data link layer" },
        {
          ko: "같은 네트워크 안에서 프레임이 MAC 주소로 가는 길",
          en: "How frames reach a MAC address within one network",
        },
        [ETHERNET_GROUP, VLAN_GROUP, SPANNING_TREE_GROUP],
      ),
      group(
        "internet",
        { ko: "인터넷 계층", en: "Internet layer" },
        {
          ko: "IP 주소로 네트워크를 건너는 법: 헤더, 라우팅 표와 라우팅 프로토콜, 길이 여럿인 네트워크, NAT 와 그 너머의 상대, ICMP",
          en: "Crossing networks by IP address: the header, routing tables and routing protocols, networks with more than one path, NAT and reaching peers behind it, and ICMP",
        },
        [
          IP_GROUP,
          SUBNET_GROUP,
          ROUTING_PROTOCOLS_GROUP,
          MANY_PATHS_GROUP,
          NAT_GROUP,
          NAT_TRAVERSAL_GROUP,
          ICMP_GROUP,
          IP_FRAG_GROUP,
        ],
      ),
      group(
        "transport",
        { ko: "전송 계층", en: "Transport layer" },
        {
          ko: "포트로 프로그램을 찾고, TCP 가 연결과 순서를 지키고, 연결을 서버 여럿에 나누는 법",
          en: "Reaching a program by port, how TCP keeps a connection and its order, and sharing connections among servers",
        },
        [
          TCP_UDP_GROUP,
          TCP_CONNECTION_GROUP,
          SOCKETS_GROUP,
          TCP_FLOW_GROUP,
          LOAD_BALANCER_GROUP,
          CHOOSING_A_SERVER_GROUP,
        ],
      ),
      group(
        "representation",
        { ko: "자료의 표현", en: "Representing data" },
        {
          ko: "글자와 자료를 바이트로 적는 약속: 128글자의 ASCII, 세계의 글자를 한 표에 모은 유니코드, 그 번호를 적는 UTF-8 과 UTF-16, 구조를 적는 직렬화와 JSON, 글 속에 바이트를 넣는 Base64",
          en: "How text and data are written as bytes: ASCII and its 128 characters, Unicode, which gathers the world's scripts into one table, UTF-8 and UTF-16, which write its numbers, serialization and JSON for structures, and Base64 for bytes inside text",
        },
        [NUMBERING_LETTERS_GROUP, NUMBERS_TO_BYTES_GROUP, STRUCTURES_TO_BYTES_GROUP],
      ),
      group(
        "application",
        { ko: "응용 계층", en: "Application layer" },
        {
          ko: "주소 받기와 이름 풀이, 웹 요청: DHCP, DNS, HTTP, TLS",
          en: "Getting an address, name lookup and web requests: DHCP, DNS, HTTP and TLS",
        },
        [DHCP_GROUP, DNS_GROUP, HTTP_GROUP, TLS_GROUP],
      ),
      group(
        "address-to-screen",
        { ko: "주소창에서 화면까지", en: "From the address bar to the screen" },
        {
          ko: "주소를 치고 페이지가 뜨기까지, 앞에서 본 계층들이 함께 일하는 차례",
          en: "How all the layers work together from typing an address to seeing the page",
        },
        [URL_TO_REQUEST_GROUP, RESPONSE_TO_SCREEN_GROUP],
      ),
    ],
  },
  {
    id: "dsa",
    title: { ko: "자료구조와 알고리즘", en: "Data structures and algorithms" },
    summary: {
      ko: "시간 복잡도, 탐색, 정렬, 그래프, 동적 계획법",
      en: "Time complexity, search, sorting, graphs, dynamic programming",
    },
    children: [
      TIME_COMPLEXITY_GROUP,
      group(
        "structures",
        { ko: "자료구조", en: "Data structures" },
        {
          ko: "데이터를 담는 모양과 연산의 비용",
          en: "Shapes for holding data and the cost of their operations",
        },
        [ARRAYS_AND_LISTS_GROUP, HEAP_GROUP, HASH_TABLE_GROUP, BINARY_SEARCH_TREE_GROUP],
      ),
      SORTING_GROUP,
      group(
        "searching",
        { ko: "탐색", en: "Searching" },
        { ko: "정렬된 데이터에서 반씩 줄여 찾기", en: "Finding things in sorted data by halving" },
        [BINARY_SEARCH_GROUP],
      ),
      group(
        "graph",
        { ko: "그래프", en: "Graphs" },
        {
          ko: "점과 선으로 옮긴 관계를 따라가는 탐색과 가장 짧은 길",
          en: "Searching along relations drawn as dots and lines, and finding shortest paths",
        },
        [BFS_GROUP, DFS_GROUP, SHORTEST_PATHS_GROUP],
      ),
      DP_GROUP,
    ],
  },
  {
    id: "db",
    title: { ko: "데이터베이스", en: "Databases" },
    summary: {
      ko: "SQL 실행, 조인, 색인, 설계, 트랜잭션",
      en: "SQL execution, joins, indexes, design, transactions",
    },
    children: [
      group(
        "sql",
        { ko: "SQL", en: "SQL" },
        {
          ko: "조인, 집계, 색인, 실행 계획으로 보는 질의의 동작",
          en: "How queries work: joins, aggregation, indexes and query plans",
        },
        [JOINS_GROUP, GROUP_BY_GROUP, INDEXES_GROUP, QUERY_PLANS_GROUP],
      ),
      group(
        "design",
        { ko: "설계", en: "Design" },
        {
          ko: "표의 모양을 정하는 법: 무엇을 키로 삼고 어디서 나눌지",
          en: "Deciding the shape of tables: what to use as keys, and where to split",
        },
        [NORMALIZATION_GROUP],
      ),
      group(
        "transactions",
        { ko: "트랜잭션", en: "Transactions" },
        {
          ko: "동시에 도는 트랜잭션을 떼어 놓는 법: 격리 수준, MVCC, 잠금",
          en: "Keeping concurrent transactions apart: isolation levels, MVCC and locks",
        },
        [ISOLATION_GROUP, MVCC_GROUP, LOCKS_GROUP],
      ),
      group(
        "recovery",
        { ko: "복구", en: "Recovery" },
        {
          ko: "확정한 데이터가 장애 뒤에도 남는 까닭: 로그와 체크포인트로 되살리기, 다른 서버에 똑같이 두기",
          en: "Why committed data survives a failure: recovering with the log and checkpoints, and keeping the same data on another server",
        },
        [WAL_GROUP, REPLICATION_GROUP],
      ),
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

/** 나누기 전 레슨의 slug 로 그 묶음을 찾는다 (ADR-0016) */
export function findLegacySection(topicId: string, slug: string): SectionRef | undefined {
  return allSections().find(
    (s) => s.topic.id === topicId && (s.groups.at(-1)?.legacy ?? []).includes(slug),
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
