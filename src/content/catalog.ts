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
import { NAT_GROUP } from "./network/nat.group";
import { OSI_GROUP } from "./network/osi.group";
import { SUBNET_GROUP } from "./network/subnet.group";
import { TCP_UDP_GROUP } from "./network/tcp-udp.group";
import { IP_GROUP } from "./network/ip.group";
import { TCP_CONNECTION_GROUP } from "./network/tcp-connection.group";
import { SOCKETS_GROUP } from "./network/sockets.group";
import { TCP_FLOW_GROUP } from "./network/tcp-flow.group";
import { DNS_GROUP } from "./network/dns.group";
import { DHCP_GROUP } from "./network/dhcp.group";
import { ICMP_GROUP } from "./network/icmp.group";
import { IP_FRAG_GROUP } from "./network/ip-frag.group";
import { HTTP_GROUP } from "./network/http.group";
import { TLS_GROUP } from "./network/tls.group";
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
import { SYSTEMD_GROUP } from "./os/systemd.group";
import { CRON_GROUP } from "./os/cron.group";
import { WINDOWS_PATHS_GROUP } from "./os/windows-paths.group";
import { WINDOWS_ENV_GROUP } from "./os/windows-env.group";
import { WINDOWS_REGISTRY_GROUP } from "./os/windows-registry.group";
import { windowsServicesGroup } from "./os/windows-services.group";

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
          ko: "리눅스의 파일 시스템, 입출력, 프로세스, 서비스와 예약 작업",
          en: "Linux file systems, I/O, processes, services and scheduled jobs",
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
          ko: "윈도우의 드라이브와 경로, 환경 변수, 레지스트리와 서비스",
          en: "Windows drives and paths, environment variables, the registry and services",
        },
        [
          WINDOWS_PATHS_GROUP,
          WINDOWS_ENV_GROUP,
          group(
            "system",
            { ko: "시스템", en: "System" },
            {
              ko: "레지스트리의 구조와 서비스가 도는 방식",
              en: "How the registry is organized and how services run",
            },
            [
              WINDOWS_REGISTRY_GROUP,
              windowsServicesGroup(
                lesson({
                  slug: "windows-services",
                  title: { ko: "윈도우 서비스와 프로세스", en: "Windows services and processes" },
                  summary: {
                    ko: "서비스 제어 관리자 services.exe 가 띄우고 다스리는 서비스, 일곱 가지 상태와 제어 코드, 시작 유형과 지연 자동 시작, Services 키와 의존 관계, LocalSystem 과 NetworkService 같은 계정, 세션 0, svchost 의 호스트 그룹, 실패 때 복구 동작, 자바 애플리케이션을 서비스로",
                    en: "Services launched and governed by the Service Control Manager services.exe, the seven states and control codes, start types and delayed auto-start, the Services key and dependencies, accounts such as LocalSystem and NetworkService, session 0, svchost host groups, recovery actions on failure, and running a Java application as a service",
                  },
                  keywords: {
                    ko: [
                      "윈도우",
                      "서비스",
                      "서비스 제어 관리자",
                      "SCM",
                      "services.exe",
                      "services.msc",
                      "sc.exe",
                      "sc query",
                      "sc qc",
                      "Get-Service",
                      "Win32_Service",
                      "tasklist /svc",
                      "svchost",
                      "서비스 상태",
                      "SERVICE_RUNNING",
                      "제어 코드",
                      "시작 유형",
                      "자동 시작",
                      "지연된 자동 시작",
                      "수동 시작",
                      "의존 서비스",
                      "DependOnService",
                      "LocalSystem",
                      "LocalService",
                      "NetworkService",
                      "가상 계정",
                      "세션 0",
                      "복구 동작",
                      "ServiceMain",
                      "procrun",
                    ],
                    en: [
                      "Windows",
                      "service",
                      "Service Control Manager",
                      "SCM",
                      "services.exe",
                      "services.msc",
                      "sc.exe",
                      "sc query",
                      "sc qc",
                      "Get-Service",
                      "Win32_Service",
                      "tasklist /svc",
                      "svchost",
                      "service state",
                      "SERVICE_RUNNING",
                      "control code",
                      "start type",
                      "automatic start",
                      "delayed auto-start",
                      "manual start",
                      "dependent service",
                      "DependOnService",
                      "LocalSystem",
                      "LocalService",
                      "NetworkService",
                      "virtual account",
                      "session 0",
                      "recovery actions",
                      "ServiceMain",
                      "procrun",
                    ],
                  },
                  status: "published",
                }),
              ),
            ],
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
        [ETHERNET_GROUP],
      ),
      group(
        "internet",
        { ko: "인터넷 계층", en: "Internet layer" },
        {
          ko: "IP 주소로 네트워크를 건너는 법: 헤더, 라우팅, NAT, ICMP",
          en: "Crossing networks by IP address: the header, routing, NAT and ICMP",
        },
        [IP_GROUP, SUBNET_GROUP, NAT_GROUP, ICMP_GROUP, IP_FRAG_GROUP],
      ),
      group(
        "transport",
        { ko: "전송 계층", en: "Transport layer" },
        {
          ko: "포트로 프로그램을 찾고, TCP 가 연결과 순서를 지키는 법",
          en: "Reaching a program by port, and how TCP keeps a connection and its order",
        },
        [TCP_UDP_GROUP, TCP_CONNECTION_GROUP, SOCKETS_GROUP, TCP_FLOW_GROUP],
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
      group(
        "structures",
        { ko: "자료구조", en: "Data structures" },
        {
          ko: "데이터를 담는 모양과 연산의 비용",
          en: "Shapes for holding data and the cost of their operations",
        },
        [
          lesson({
            slug: "array-linked-list",
            title: { ko: "배열과 연결 리스트", en: "Arrays and linked lists" },
            summary: {
              ko: "인덱스로 계산하는 배열과 노드를 따라가는 연결 리스트, ArrayList 와 LinkedList 의 옮김과 걸음 세기, ListIterator 로 자리를 쥐고 넣기, 용량과 1.5배 늘리기와 분할 상환, 노드 24바이트와 캐시 줄, 원형 배열 ArrayDeque, 반복 중에 빼기와 removeIf, List.of 와 asList 와 subList 의 함정",
              en: "Arrays computed by index and linked lists followed node by node, counting moves and hops in ArrayList and LinkedList, inserting with a ListIterator that holds its place, capacity, 1.5x growth and amortized cost, 24-byte nodes and cache lines, the circular array of ArrayDeque, removing while iterating and removeIf, and traps of List.of, asList and subList",
            },
            keywords: {
              ko: [
                "배열",
                "연결 리스트",
                "이중 연결 리스트",
                "ArrayList",
                "LinkedList",
                "ArrayDeque",
                "노드",
                "인덱스",
                "참조",
                "용량",
                "capacity",
                "1.5배",
                "분할 상환",
                "ensureCapacity",
                "trimToSize",
                "ListIterator",
                "반복자",
                "원형 배열",
                "원형 버퍼",
                "큐",
                "스택",
                "ConcurrentModificationException",
                "modCount",
                "removeIf",
                "List.of",
                "Arrays.asList",
                "subList",
                "UnsupportedOperationException",
                "박싱",
                "Integer 캐시",
                "객체 헤더",
                "압축 참조",
                "JOL",
                "캐시 줄",
                "RandomAccess",
                "CopyOnWriteArrayList",
              ],
              en: [
                "array",
                "linked list",
                "doubly linked list",
                "ArrayList",
                "LinkedList",
                "ArrayDeque",
                "node",
                "index",
                "reference",
                "capacity",
                "growth factor",
                "amortized",
                "ensureCapacity",
                "trimToSize",
                "ListIterator",
                "iterator",
                "circular array",
                "ring buffer",
                "queue",
                "stack",
                "ConcurrentModificationException",
                "modCount",
                "removeIf",
                "List.of",
                "Arrays.asList",
                "subList",
                "UnsupportedOperationException",
                "boxing",
                "Integer cache",
                "object header",
                "compressed oops",
                "JOL",
                "cache line",
                "RandomAccess",
                "CopyOnWriteArrayList",
              ],
            },
            status: "published",
          }),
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
          lesson({
            slug: "hash-table",
            title: { ko: "해시 테이블과 충돌 처리", en: "Hash tables and collisions" },
            summary: {
              ko: "배열과 칸 번호, hashCode 와 equals 약속, HashMap 의 섞기와 (n - 1) & hash, 사슬, 부하율 0.75 와 lo, hi 로 가르는 늘리기, 한 칸 8개와 64칸 규칙의 트리, 열린 주소법과 묘비, 바뀌는 키와 순서의 함정",
              en: "An array and bucket indexes, the hashCode and equals contract, HashMap's spreading and (n - 1) & hash, chaining, load factor 0.75 and the lo and hi split on resize, trees at 8 per bin and 64 buckets, open addressing and tombstones, mutable keys and iteration order",
            },
            keywords: {
              ko: [
                "해시 테이블",
                "해시",
                "HashMap",
                "HashSet",
                "hashCode",
                "equals",
                "충돌",
                "사슬",
                "체이닝",
                "separate chaining",
                "버킷",
                "칸 번호",
                "섞기",
                "부하율",
                "load factor",
                "0.75",
                "resize",
                "늘리기",
                "재해싱",
                "트리화",
                "treeify",
                "TREEIFY_THRESHOLD",
                "MIN_TREEIFY_CAPACITY",
                "레드블랙 트리",
                "열린 주소법",
                "선형 탐사",
                "묘비",
                "LinkedHashMap",
                "IdentityHashMap",
                "ConcurrentHashMap",
                "record",
                "Comparable",
                "newHashMap",
                "O(1)",
              ],
              en: [
                "hash table",
                "hashing",
                "HashMap",
                "HashSet",
                "hashCode",
                "equals",
                "collision",
                "chaining",
                "separate chaining",
                "bucket",
                "bucket index",
                "spreading",
                "load factor",
                "0.75",
                "resize",
                "rehash",
                "treeify",
                "TREEIFY_THRESHOLD",
                "MIN_TREEIFY_CAPACITY",
                "red-black tree",
                "open addressing",
                "linear probing",
                "tombstone",
                "LinkedHashMap",
                "IdentityHashMap",
                "ConcurrentHashMap",
                "record",
                "Comparable",
                "newHashMap",
                "O(1)",
              ],
            },
            status: "published",
          }),
          lesson({
            slug: "binary-search-tree",
            title: { ko: "이진 탐색 트리와 균형", en: "Binary search trees and balance" },
            summary: {
              ko: "찾기와 넣기, 자식 수에 따른 지우기, 중위 순회, 정렬된 입력이 만드는 한 줄 나무, 회전과 레드블랙 트리, TreeMap 의 이웃 찾기와 구간, 비교가 0 이면 같은 키",
              en: "Finding and inserting, deletion by number of children, in-order walks, the chain that sorted input builds, rotations and red-black trees, neighbors and ranges in TreeMap, and why comparing to 0 means the same key",
            },
            keywords: {
              ko: [
                "이진 탐색 트리",
                "이진 검색 트리",
                "균형 트리",
                "레드블랙 트리",
                "회전",
                "중위 순회",
                "후속자",
                "트리맵",
                "트리셋",
              ],
              en: [
                "BST",
                "binary search tree",
                "red-black tree",
                "AVL tree",
                "rotation",
                "in-order traversal",
                "successor",
                "TreeMap",
                "TreeSet",
                "floorKey",
                "ceilingKey",
                "subMap",
                "NavigableMap",
              ],
            },
            status: "published",
          }),
        ],
      ),
      group(
        "sorting",
        { ko: "정렬", en: "Sorting" },
        { ko: "비교로 정렬하는 법과 그 비용", en: "Comparison sorting and what it costs" },
        [
          lesson({
            slug: "merge-quick-sort",
            title: { ko: "병합 정렬과 퀵 정렬", en: "Merge sort and quick sort" },
            summary: {
              ko: "분할 정복, 두 손가락 합치기와 안정성, 병합 정렬의 시간과 공간, Lomuto 와 양쪽에서 좁혀 오는 분할, 기준 고르기와 최악의 경우, 작은 쪽부터 재귀하기, 자바 Arrays.sort 의 Dual-Pivot Quicksort 와 TimSort, 비교자 계약",
              en: "Divide and conquer, the two-finger merge and stability, the time and space of merge sort, Lomuto and two-ended partitioning, choosing the pivot and the worst case, recursing into the smaller side first, Dual-Pivot Quicksort and TimSort in Java's Arrays.sort, and the comparator contract",
            },
            keywords: {
              ko: [
                "병합 정렬",
                "합병 정렬",
                "merge sort",
                "퀵 정렬",
                "quicksort",
                "분할 정복",
                "합치기",
                "분할",
                "기준",
                "피벗",
                "pivot",
                "Lomuto",
                "Hoare",
                "안정 정렬",
                "stable sort",
                "제자리 정렬",
                "최악의 경우",
                "O(n log n)",
                "O(n^2)",
                "셋의 중앙값",
                "재귀 깊이",
                "Arrays.sort",
                "Collections.sort",
                "List.sort",
                "TimSort",
                "Dual-Pivot Quicksort",
                "Comparator",
                "Comparison method violates its general contract",
                "힙 정렬",
              ],
              en: [
                "merge sort",
                "mergesort",
                "quick sort",
                "quicksort",
                "divide and conquer",
                "merge",
                "partition",
                "pivot",
                "Lomuto",
                "Hoare",
                "stable sort",
                "stability",
                "in-place sort",
                "worst case",
                "O(n log n)",
                "O(n^2)",
                "median of three",
                "recursion depth",
                "Arrays.sort",
                "Collections.sort",
                "List.sort",
                "TimSort",
                "Dual-Pivot Quicksort",
                "Comparator",
                "Comparison method violates its general contract",
                "heap sort",
              ],
            },
            status: "published",
          }),
        ],
      ),
      group(
        "searching",
        { ko: "탐색", en: "Searching" },
        { ko: "정렬된 데이터에서 반씩 줄여 찾기", en: "Finding things in sorted data by halving" },
        [
          lesson({
            slug: "binary-search",
            title: { ko: "이진 탐색", en: "Binary search" },
            summary: {
              ko: "정렬된 배열에서 반씩 버리며 찾기, lo, hi, mid 와 불변식, 닫힌 구간과 반열린 구간, (lo + hi) / 2 오버플로와 >>> 1, 없을 때 돌려주는 -(넣을 자리) - 1, 같은 값의 경계를 찾는 lowerBound 와 upperBound, 조건으로 찾는 정수 제곱근과 git bisect, Arrays.binarySearch 와 Collections.binarySearch 의 함정",
              en: "Finding by halving a sorted array, lo, hi, mid and the invariant, closed and half-open ranges, the (lo + hi) / 2 overflow and >>> 1, the -(insertion point) - 1 returned for a missing key, lowerBound and upperBound for the edges of repeated values, searching a condition with integer square root and git bisect, and the traps in Arrays.binarySearch and Collections.binarySearch",
            },
            keywords: {
              ko: [
                "이진 탐색",
                "이분 탐색",
                "binary search",
                "불변식",
                "반열린 구간",
                "닫힌 구간",
                "오버플로",
                "정수 넘침",
                "(lo + hi) >>> 1",
                "lower bound",
                "upper bound",
                "lowerBound",
                "upperBound",
                "하한",
                "상한",
                "넣을 자리",
                "insertion point",
                "Arrays.binarySearch",
                "Collections.binarySearch",
                "RandomAccess",
                "TreeSet",
                "ceiling",
                "floor",
                "bisect",
                "git bisect",
                "정수 제곱근",
                "O(log n)",
              ],
              en: [
                "binary search",
                "bisection",
                "invariant",
                "half-open range",
                "closed range",
                "integer overflow",
                "(lo + hi) >>> 1",
                "lower bound",
                "upper bound",
                "lowerBound",
                "upperBound",
                "insertion point",
                "Arrays.binarySearch",
                "Collections.binarySearch",
                "RandomAccess",
                "TreeSet",
                "ceiling",
                "floor",
                "bisect",
                "git bisect",
                "integer square root",
                "O(log n)",
              ],
            },
            status: "published",
          }),
        ],
      ),
      group(
        "graph",
        { ko: "그래프", en: "Graphs" },
        {
          ko: "정점과 간선을 따라가는 탐색과 최단 경로",
          en: "Searching along vertices and edges, and shortest paths",
        },
        [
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
        ],
      ),
      group(
        "dp",
        { ko: "동적 계획법", en: "Dynamic programming" },
        {
          ko: "겹치는 부분 문제를 한 번씩만 풀어 적어 두고 다시 쓰기",
          en: "Solving overlapping subproblems once, writing the answers down and reusing them",
        },
        [
          lesson({
            slug: "dynamic-programming",
            title: {
              ko: "동적 계획법: 메모와 표 채우기",
              en: "Dynamic programming: memos and filling tables",
            },
            summary: {
              ko: "겹치는 부분 문제와 최적 부분 구조, 피보나치의 부른 수와 메모, 아래에서 위로 채우는 표, 0/1 배낭 표와 거꾸로 따라가기, 1차원 배열에서 용량을 거꾸로 도는 까닭, computeIfAbsent 재귀 메모의 함정",
              en: "Overlapping subproblems and optimal substructure, Fibonacci call counts and memos, bottom-up tables, the 0/1 knapsack table and its walk back, why capacity runs downward in a 1D array, and the computeIfAbsent recursive memo trap",
            },
            keywords: {
              ko: [
                "동적 계획법",
                "DP",
                "메모",
                "메모이제이션",
                "겹치는 부분 문제",
                "최적 부분 구조",
                "피보나치",
                "위에서 아래로",
                "아래에서 위로",
                "표 채우기",
                "배낭 문제",
                "0/1 배낭",
                "개수 제한 없는 배낭",
                "거꾸로 따라가기",
                "의사 다항 시간",
                "분할 정복",
                "탐욕법",
                "computeIfAbsent",
                "ConcurrentModificationException",
                "StackOverflowError",
              ],
              en: [
                "dynamic programming",
                "DP",
                "memoization",
                "memo",
                "overlapping subproblems",
                "optimal substructure",
                "Fibonacci",
                "top-down",
                "bottom-up",
                "tabulation",
                "knapsack",
                "0/1 knapsack",
                "unbounded knapsack",
                "backtracking",
                "pseudo-polynomial",
                "divide and conquer",
                "greedy",
                "computeIfAbsent",
                "ConcurrentModificationException",
                "StackOverflowError",
              ],
            },
            status: "published",
          }),
        ],
      ),
    ],
  },
  {
    id: "db",
    title: { ko: "데이터베이스", en: "Databases" },
    summary: {
      ko: "SQL 실행, 조인, 인덱스, 설계, 트랜잭션",
      en: "SQL execution, joins, indexes, design, transactions",
    },
    children: [
      group(
        "sql",
        { ko: "SQL", en: "SQL" },
        {
          ko: "조인, 집계, 인덱스로 보는 질의의 동작",
          en: "How queries work: joins, aggregation and indexes",
        },
        [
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
        ],
      ),
      group(
        "design",
        { ko: "설계", en: "Design" },
        {
          ko: "사실 하나를 한 곳에만 적도록 표를 나누는 법",
          en: "Splitting tables so that each fact is written in one place",
        },
        [
          lesson({
            slug: "normalization",
            title: { ko: "정규화: 1NF, 2NF, 3NF", en: "Normalization: 1NF, 2NF and 3NF" },
            summary: {
              ko: "한 장에 다 적으면 생기는 세 이상 현상, 함수적 종속과 키, 1NF 에서 BCNF 까지, 무손실 분해, 외래 키, 사본을 일부러 남기는 반정규화와 이력",
              en: "Three anomalies of the all-in-one table, functional dependencies and keys, 1NF to BCNF, lossless splits, foreign keys, and denormalization versus history",
            },
            keywords: {
              ko: [
                "정규화",
                "정규형",
                "1NF",
                "2NF",
                "3NF",
                "BCNF",
                "4NF",
                "5NF",
                "제1정규형",
                "제2정규형",
                "제3정규형",
                "이상 현상",
                "갱신 이상",
                "삭제 이상",
                "삽입 이상",
                "함수적 종속",
                "함수 종속",
                "부분 종속",
                "이행 종속",
                "후보 키",
                "슈퍼키",
                "기본 키",
                "대리 키",
                "자연 키",
                "외래 키",
                "참조 무결성",
                "무손실 분해",
                "종속 보존",
                "반정규화",
                "역정규화",
                "jsonb",
                "배열",
                "구체화 뷰",
                "트리거",
                "ERD",
                "JPA",
                "ElementCollection",
              ],
              en: [
                "normalization",
                "normal form",
                "1NF",
                "2NF",
                "3NF",
                "BCNF",
                "4NF",
                "5NF",
                "anomaly",
                "update anomaly",
                "delete anomaly",
                "insert anomaly",
                "functional dependency",
                "partial dependency",
                "transitive dependency",
                "candidate key",
                "superkey",
                "primary key",
                "surrogate key",
                "natural key",
                "foreign key",
                "referential integrity",
                "lossless decomposition",
                "dependency preservation",
                "denormalization",
                "jsonb",
                "array",
                "materialized view",
                "trigger",
                "JPA",
                "ElementCollection",
              ],
            },
            status: "published",
          }),
        ],
      ),
      group(
        "transactions",
        { ko: "트랜잭션", en: "Transactions" },
        {
          ko: "동시에 도는 트랜잭션을 떼어 놓는 법: 격리 수준, MVCC, 잠금",
          en: "Keeping concurrent transactions apart: isolation levels, MVCC and locks",
        },
        [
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
          lesson({
            slug: "mvcc-snapshots",
            title: { ko: "MVCC 와 스냅숏", en: "MVCC and snapshots" },
            summary: {
              ko: "PostgreSQL 이 행을 제자리에서 고치지 않고 버전을 더 쓰는 방식, xmin 과 xmax, 스냅숏의 판정 규칙, VACUUM 과 긴 트랜잭션, HOT, 트랜잭션 ID 의 한 바퀴와 얼리기, 그리고 언두 로그를 쓰는 InnoDB 와의 차이",
              en: "How PostgreSQL writes new row versions instead of changing rows in place: xmin and xmax, the snapshot visibility rule, VACUUM and long transactions, HOT, transaction ID wraparound and freezing, and how InnoDB's undo logs differ",
            },
            keywords: {
              ko: [
                "MVCC",
                "다중 버전",
                "스냅숏",
                "xmin",
                "xmax",
                "ctid",
                "트랜잭션 ID",
                "VACUUM",
                "autovacuum",
                "죽은 튜플",
                "HOT",
                "얼리기",
                "wraparound",
                "pg_xact",
                "힌트 비트",
                "언두 로그",
              ],
              en: [
                "MVCC",
                "multiversion",
                "snapshot",
                "xmin",
                "xmax",
                "ctid",
                "transaction ID",
                "VACUUM",
                "autovacuum",
                "dead tuple",
                "HOT",
                "freeze",
                "wraparound",
                "pg_xact",
                "hint bits",
                "undo log",
              ],
            },
            status: "published",
          }),
          lesson({
            slug: "locks-deadlock",
            title: { ko: "잠금과 교착 상태", en: "Locks and deadlocks" },
            summary: {
              ko: "PostgreSQL 의 행 잠금 네 가지와 표 잠금, ALTER TABLE 이 줄을 세우는 까닭, pg_locks 와 pg_stat_activity 로 기다림 보기, lock_timeout, NOWAIT, SKIP LOCKED, 교착 상태를 1초 뒤에 찾아 40P01 로 푸는 과정과 같은 순서로 막기, 그리고 JDBC, 스프링, JPA 에서 다시 하기",
              en: "PostgreSQL's four row locks and table locks, why ALTER TABLE makes everyone queue, seeing waits in pg_locks and pg_stat_activity, lock_timeout, NOWAIT and SKIP LOCKED, how deadlocks are found after one second and broken with 40P01, preventing them with a consistent order, and retrying from JDBC, Spring and JPA",
            },
            keywords: {
              ko: [
                "잠금",
                "행 잠금",
                "표 잠금",
                "교착 상태",
                "데드락",
                "FOR UPDATE",
                "FOR NO KEY UPDATE",
                "FOR SHARE",
                "SKIP LOCKED",
                "NOWAIT",
                "lock_timeout",
                "deadlock_timeout",
                "40P01",
                "pg_locks",
                "대기 그래프",
                "비관적 잠금",
                "낙관적 잠금",
                "Retryable",
              ],
              en: [
                "lock",
                "row lock",
                "table lock",
                "deadlock",
                "FOR UPDATE",
                "FOR NO KEY UPDATE",
                "FOR SHARE",
                "SKIP LOCKED",
                "NOWAIT",
                "lock_timeout",
                "deadlock_timeout",
                "40P01",
                "pg_locks",
                "wait-for graph",
                "pessimistic locking",
                "optimistic locking",
                "Retryable",
              ],
            },
            status: "published",
          }),
        ],
      ),
      group(
        "recovery",
        { ko: "복구", en: "Recovery" },
        {
          ko: "커밋한 데이터가 장애 뒤에도 남는 까닭: WAL, 체크포인트, 다시 하기",
          en: "Why committed data survives a crash: WAL, checkpoints and redo",
        },
        [
          lesson({
            slug: "wal-crash-recovery",
            title: { ko: "WAL 과 장애 복구", en: "WAL and crash recovery" },
            summary: {
              ko: "커밋이 WAL 을 디스크에 내린 뒤에야 답하는 까닭, insert, write, flush 위치와 LSN, 나중에 쓰는 더러운 페이지와 체크포인트, kill -9 뒤 REDO 위치부터 다시 하기, 찢어진 페이지와 full_page_writes, 잃을 수 있지만 깨지지 않는 synchronous_commit = off, 위험한 fsync = off, 자바의 flush 와 force, InnoDB 의 리두 로그와 doublewrite",
              en: "Why a commit answers only after WAL reaches disk, insert, write and flush locations and LSNs, dirty pages written later and checkpoints, redo from the REDO point after kill -9, torn pages and full_page_writes, synchronous_commit = off which can lose but never corrupt, the danger of fsync = off, Java's flush and force, and InnoDB's redo log and doublewrite buffer",
            },
            keywords: {
              ko: [
                "WAL",
                "로그 선행 기록",
                "장애 복구",
                "지속성",
                "LSN",
                "fsync",
                "체크포인트",
                "REDO",
                "더러운 페이지",
                "공유 버퍼",
                "full_page_writes",
                "찢어진 페이지",
                "synchronous_commit",
                "비동기 커밋",
                "pg_waldump",
                "pg_controldata",
                "리두 로그",
                "doublewrite",
              ],
              en: [
                "WAL",
                "write-ahead log",
                "crash recovery",
                "durability",
                "LSN",
                "fsync",
                "checkpoint",
                "REDO",
                "dirty page",
                "shared buffers",
                "full_page_writes",
                "torn page",
                "synchronous_commit",
                "asynchronous commit",
                "pg_waldump",
                "pg_controldata",
                "redo log",
                "doublewrite",
              ],
            },
            status: "published",
          }),
          lesson({
            slug: "replication",
            title: { ko: "복제와 WAL 보내기", en: "Replication and WAL shipping" },
            summary: {
              ko: "대기 서버가 받은 WAL 을 계속 다시 하는 스트리밍 복제, walsender 와 walreceiver, pg_stat_replication 의 네 위치로 재는 지연, WAL 을 붙잡는 복제 슬롯, synchronous_commit 단계와 synchronous_standby_names, 대기 서버의 질의 충돌과 40001, 승격과 타임라인, pg_rewind, 자바의 25006 과 방금 쓴 값 읽기(remote_apply, WAIT FOR LSN), MySQL 반동기 복제",
              en: "Streaming replication where a standby keeps replaying received WAL, walsender and walreceiver, lag measured by the four positions in pg_stat_replication, replication slots that hold WAL, synchronous_commit levels and synchronous_standby_names, standby query conflicts and 40001, promotion and timelines, pg_rewind, 25006 and read-your-writes in Java (remote_apply, WAIT FOR LSN), and MySQL semisynchronous replication",
            },
            keywords: {
              ko: [
                "복제",
                "스트리밍 복제",
                "대기 서버",
                "주 서버",
                "hot standby",
                "walsender",
                "walreceiver",
                "pg_stat_replication",
                "복제 지연",
                "복제 슬롯",
                "동기 복제",
                "synchronous_commit",
                "synchronous_standby_names",
                "remote_apply",
                "질의 충돌",
                "hot_standby_feedback",
                "승격",
                "pg_promote",
                "타임라인",
                "pg_rewind",
                "WAIT FOR LSN",
                "read-your-writes",
                "targetServerType",
                "반동기 복제",
              ],
              en: [
                "replication",
                "streaming replication",
                "standby",
                "primary",
                "hot standby",
                "walsender",
                "walreceiver",
                "pg_stat_replication",
                "replication lag",
                "replication slot",
                "synchronous replication",
                "synchronous_commit",
                "synchronous_standby_names",
                "remote_apply",
                "query conflict",
                "hot_standby_feedback",
                "promotion",
                "pg_promote",
                "timeline",
                "pg_rewind",
                "WAIT FOR LSN",
                "read-your-writes",
                "targetServerType",
                "semisynchronous replication",
              ],
            },
            status: "published",
          }),
        ],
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
