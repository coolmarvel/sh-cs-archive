// 레슨 목록의 SSOT. 왼쪽 목차, 홈 화면, 정적 경로 생성이 모두 이 목록만 읽는다.
// 레슨 본문은 src/content/<주제 id>/<레슨 slug>.mdx 에 둔다 (catalog.test.ts 가 1:1 대응을 검사).

export type LessonStatus = "published" | "planned";

export interface LessonEntry {
  /** URL 과 파일 이름에 쓰는 영어 kebab-case */
  slug: string;
  title: string;
  summary: string;
  /** planned 는 목차에 회색으로만 보이고 페이지를 만들지 않는다 */
  status: LessonStatus;
}

export interface Topic {
  id: string;
  title: string;
  summary: string;
  lessons: LessonEntry[];
}

export const TOPICS: readonly Topic[] = [
  {
    id: "start",
    title: "시작하기",
    summary: "이 아카이브를 읽고 애니메이션을 다루는 법",
    lessons: [
      {
        slug: "how-to-read",
        title: "이 아카이브 읽는 법",
        summary: "레슨 구성과 단계 재생기 사용법",
        status: "published",
      },
    ],
  },
  {
    id: "os",
    title: "운영체제",
    summary: "프로세스, 스케줄링, 동기화, 메모리",
    lessons: [
      {
        slug: "process-states",
        title: "프로세스 상태 전이",
        summary: "New, Ready, Running, Waiting, Terminated 사이를 오가는 이유",
        status: "planned",
      },
    ],
  },
  {
    id: "network",
    title: "네트워크",
    summary: "TCP/IP, DNS, HTTP, 네트워크 장비",
    lessons: [
      {
        slug: "tcp-handshake",
        title: "TCP 3-way 핸드셰이크",
        summary: "SYN, SYN-ACK, ACK 와 순서 번호가 맞춰지는 과정",
        status: "planned",
      },
    ],
  },
  {
    id: "dsa",
    title: "자료구조와 알고리즘",
    summary: "탐색, 정렬, 그래프, 동적 계획법",
    lessons: [
      {
        slug: "bfs",
        title: "너비 우선 탐색(BFS)",
        summary: "큐로 한 단계씩 넓혀 가는 그래프 탐색",
        status: "planned",
      },
    ],
  },
  {
    id: "db",
    title: "데이터베이스",
    summary: "SQL 실행, 조인, 인덱스, 트랜잭션",
    lessons: [
      {
        slug: "sql-join",
        title: "SQL 조인 실행 과정",
        summary: "두 테이블의 행이 짝지어 결과가 쌓이는 순서",
        status: "planned",
      },
    ],
  },
];

export interface LessonRef {
  topic: Topic;
  lesson: LessonEntry;
}

export function lessonHref(topicId: string, slug: string): string {
  return `/learn/${topicId}/${slug}/`;
}

export function allLessons(): LessonRef[] {
  return TOPICS.flatMap((topic) => topic.lessons.map((lesson) => ({ topic, lesson })));
}

export function publishedLessons(): LessonRef[] {
  return allLessons().filter(({ lesson }) => lesson.status === "published");
}

export function findLesson(topicId: string, slug: string): LessonRef | undefined {
  return allLessons().find(({ topic, lesson }) => topic.id === topicId && lesson.slug === slug);
}
