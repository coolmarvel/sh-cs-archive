---
title: 세션 로그
created: 2026-12-15
updated: 2026-12-28
domain: development
---

# 세션 로그 (최신이 위)

이 파일이 **"언제 무슨 일이 있었나"의 SSOT**다. 세션마다 최상단에 블록 추가.
(커밋은 성긴 단위라 git history 를 이력 SSOT 로 삼지 않는다.)

블록 형식: `## YYYY-MM-DD - 제목` 아래에 **요청/피드백, 수정, 검증, 다음** 순서로 간결하게.

## 2026-12-28 - 정렬의 첫 다섯 편: 삽입 정렬, 합치기, 병합 정렬, 안정 정렬, 견주는 규칙 (v1.54.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 4차 자료구조와 알고리즘의 여섯째 큰 레슨 `merge-quick-sort` 를 열두 편으로 나누기 시작한다. 편수가 많아 두 단계로 올린다(사용자 지시 2026-12-26). 큰 레슨은 아직 40/54.
- **나눈 레슨 5편 (`src/content/dsa/sorting.group.ts`)**: 삽입 정렬(`insertion-sort`), 합치기(`merge-two-runs`), 병합 정렬(`merge-sort`), 안정 정렬(`stable-sort`), 견주는 규칙(`comparison-rules`). 작은 레슨 301편, 공개 레슨 총 **316개**. 목록에 있던 `sorting` 묶음을 제 파일로 옮겼다. 옛 레슨은 나머지 주제를 나눌 때까지 묶음 끝에 두고 맨 앞에 새 레슨으로 가는 안내를 달았다. 힙 정렬 레슨의 링크는 새 병합 정렬과 안정 정렬로 고쳤다. `plans/0003` 의 "삽입 정렬과 TimSort 의 런" 도 이 묶음이 맡는다(런은 2단계).
- **새 장면 5개**: 카드 그리기(`insertion-sort/card-actors.tsx`)와 합치는 셈(`merge-two-runs/merge.ts`)을 함께 쓴다. 카드의 수는 모두 한 자리라 견준 횟수를 손으로 따라 셀 수 있다. 어긋난 규칙은 이웃한 짝의 답을 아래에, 양 끝의 답을 위에 적어 보인다.
- **잰 값**: 재는 스레드가 쓴 주기만 세고 여러 번 재어 가장 빠른 값을 적었다. 삽입 정렬은 256장까지 가장 단순한 병합 정렬보다 빨랐고 1,024장에서 뒤집혔다(76 대 45마이크로초).
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 다섯 편을 원문과 계산으로 다시 확인해 틀림 3, 부정확 18, 표현 7 을 찾음. 리드가 따로 세어 확인하고 모두 고침. 가장 큰 것은 답이 둘로 읽히는 퀴즈 넷(정렬하는 방향이나 방법이 빠진 문항), 짝이 없는 줄이 남는 조건을 카드의 수로 적은 문장, 스무 번만 재어 5,800 으로 적은 횟수(기댓값 5,971.5), 같은 둘에게도 답이 뒤집혀야 한다고 읽히던 첫 약속이다.
- **검증**(윈도우): 타입, 린트 경고와 오류 0, 서식, 훅 31건, Vitest 358파일 2,748건, 빌드 통과. `npm run e2e:changed` 142건(일꾼 3개)에서 통과 133, 건너뜀 9, 실패 0. 다섯 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 정렬 2단계 일곱 편(나누기, 퀵 정렬, 기준이 나쁠 때, 견주기의 한계, 세어서 정렬하기, 섞어 쓰는 정렬, 메모리보다 큰 줄)을 올리고 옛 레슨 `merge-quick-sort` 를 뺀다(v1.55.0).

## 2026-12-28 - 해시 테이블을 작은 레슨 여덟 편으로 나눔 (v1.53.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 4차 자료구조와 알고리즘의 다섯째 묶음이다. 이것으로 40/54.
- **나눈 레슨 8편 (`src/content/dsa/hash-table.group.ts`)**: 칸 번호(`hash-table-slots`), 충돌과 사슬(`hash-collisions`), 해시 함수(`hash-function`), 해시와 같음(`hash-and-equality`), 늘리기(`hash-resize`), 열린 주소법(`open-addressing`), 지우기(`hash-delete`), 일부러 만든 충돌(`hash-flooding`). 작은 레슨 296편, 공개 레슨 총 **311개**.
- **옛 것 정리**: `hash-table` 의 글, 퀴즈, 장면(`src/animations/hash-table/`)과 이 장면만 쓰던 CSS(`.stage-ht-*`, `.stage-pg-label`), `DESIGN.md` 17.4 의 규칙 한 줄, e2e 시험 둘을 뺐다. 묶음 이름이 옛 레슨과 같아 옛 주소는 묶음 쪽을 보여 준다. 이진 탐색, 이진 탐색 트리, 배열과 연결 리스트, 동적 계획법 레슨의 링크는 새 레슨으로 고쳤다. 옛 사례(CASE-150 ~ 152)는 새 장면의 시험이 잇는다.
- **새 장면 8개**: 여덟 편이 칸 모형(`hash-table-slots/hash.ts`)과 그리기(`hash-actors.tsx`)를 함께 쓰고, 다음 칸을 보는 두 편은 `open-addressing/flat.ts` 와 `flat-actors.tsx` 를 함께 쓴다. 해시는 글자 번호를 더한 수라 손으로 따라 셀 수 있다.
- **잰 값**: 찾는 시간은 사용자가 다른 프로그램을 쓰는 PC 에서 재므로, 벽시계 대신 재는 스레드가 쓴 주기만 세고 짧게 여러 번 재어 가장 빠른 값을 적었다. 없는 키를 찾는 시간은 처음에 지나치게 빠르게 나왔다(답을 쓰지 않으면 CPU 가 메모리를 기다리지 않고 앞서 간다). 읽은 값을 다음 일에 쓰게 고쳐 다시 쟀다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 여덟 편을 원문과 계산으로 다시 확인해 틀림 4, 부정확 15, 표현 4 를 찾음. 리드가 따로 세어 확인하고 모두 고침. 큰 것은 다섯 가지다. (1) 조건이 빠져 정답이 흔들리는 퀴즈 넷(당겨 메우기 문항은 4번 칸 키의 제 칸을 말하지 않아 27%에서 정답이 틀렸다). (2) "2011년 말 실제 공격이 잇달았다"는 위키백과의 말과 달리 그해 12월 28일에 나온 것은 취약점 발표였다(CERT/CC VU#903934, 마이크로소프트 MS11-100 은 공격 보고가 없다고 적음). (3) 비밀 수를 글자마다 섞어야 한다고 적었지만 SipHash 는 처음에만 넣는다. (4) PostgreSQL 의 simplehash 는 90%가 되기 전에도 늘린다(규칙을 옮겨 세어 보니 백만 칸이면 75%쯤). (5) 찾는 시간은 하나를 다 찾아야 다음을 찾게 하고 잰 값인데 그 조건을 적지 않았다. 상관없는 키를 잇달아 찾으면 노드에 둔 해시가 이진 탐색보다 네 배쯤 빨라 차례가 뒤집힌다.
- **함께 고친 것**: 남아 있던 린트 경고 둘(`tree-in-order` 장면의 쓰지 않는 번호, 시그널 모형의 쓰지 않는 인자).
- **검증**(윈도우): 타입, 린트 경고와 오류 0, 서식, 훅 31건, Vitest 353파일 2706건, 빌드 통과. `npm run e2e:changed` 160건(일꾼 3개)에서 통과 151, 건너뜀 9, 실패 0. 여덟 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 병합 정렬과 퀵 정렬(`merge-quick-sort`)을 언어 없는 작은 레슨으로 나눈다(v1.54.0).

## 2026-12-28 - 힙과 우선순위 큐를 작은 레슨 여덟 편으로 나눔 (v1.52.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 4차 자료구조와 알고리즘의 넷째 묶음이다. 이것으로 39/54.
- **나눈 레슨 8편 (`src/content/dsa/heap.group.ts`)**: 우선순위 큐(`priority-queue`), 배열에 담은 나무(`heap-in-an-array`), 넣기(`heap-push`), 꺼내기(`heap-pop`), 한꺼번에 만들기(`heapify`), 힙 정렬(`heap-sort`), 가장 큰 k 개(`top-k`), 순위 바꾸기(`priority-change`). 작은 레슨 288편, 공개 레슨 총 **304개**.
- **옛 것 정리**: `heap` 의 글, 퀴즈, 장면(`src/animations/heap/`)과 이 장면만 쓰던 CSS(`.stage-heap-*`), `DESIGN.md` 17.4 의 규칙 한 줄, e2e 시험 둘을 뺐다. 묶음 이름이 옛 레슨과 같아 옛 주소는 묶음 쪽을 보여 준다. 해시 테이블, 이웃과 구간, 병합 정렬과 퀵 정렬 레슨의 링크는 새 레슨으로 고쳤다. 옛 사례(CASE-069 ~ 071)는 새 장면의 시험이 잇는다.
- **새 장면 8개**: 여덟 편이 힙 모형(`heap-in-an-array/heap.ts`)과 그리기(`heap-actors.tsx`)를 함께 쓰고, 나무와 배열을 나란히 보인다. 나무의 강조 선은 실제로 지나온 선만 칠한다.
- **잰 값**: 이 PC 에서 넣기와 꺼내기와 만들기에서 견준 수, 큰 값부터 놓인 배열을 만들 때 옮긴 횟수(1,048,575개에서 1,048,555번과 18,874,370번), 세 정렬의 시간, 백만 개에서 가장 큰 것을 고르며 견준 수를 쟀다. 재대조한 에이전트가 따로 짠 프로그램으로 다시 쟀고, 수는 모두 같거나 나올 만한 범위였다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 여덟 편을 원문과 계산으로 다시 확인해 틀림 4, 부정확 14, 표현 6 를 찾음. 리드가 따로 세어 확인하고 모두 고침. 큰 것: 힙이 "맨 앞 하나만" 지킨다는 말, nice 가 작으면 먼저 돈다는 말(운영체제 레슨과 어긋남), 값의 절반이 맨 아래층에 있다는 말, 답이 둘로 읽히던 퀴즈 두 문항, 천 개에서 느린 까닭까지 캐시로 돌린 설명, 순위가 양쪽으로 바뀔 때의 버리는 기준. 버리는 기준과 백 개를 넣을 때의 견줌은 시험으로도 넣었다.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 347파일 2,728건, 빌드 통과. `npm run e2e:changed` 156건(일꾼 3개)에서 통과 149, 건너뜀 7, 실패 0. 여덟 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 해시 테이블(`hash-table`)을 언어 없는 작은 레슨으로 나눈다(v1.53.0).

## 2026-12-28 - 이진 탐색 트리를 작은 레슨 여덟 편으로 나눔 (v1.51.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 4차 자료구조와 알고리즘의 셋째 묶음이다. 이것으로 38/54.
- **나눈 레슨 8편 (`src/content/dsa/binary-search-tree.group.ts`)**: 찾기와 넣기(`bst-find-and-insert`), 차례로 돌기(`tree-in-order`), 이웃과 구간(`tree-neighbors-and-ranges`), 지우기(`bst-delete`), 높이(`tree-height`), 회전(`tree-rotation`), 레드블랙의 규칙(`red-black-rules`), 레드블랙에 넣기(`red-black-insert`). 작은 레슨 280편, 공개 레슨 총 **297개**.
- **옛 것 정리**: `binary-search-tree` 의 글, 퀴즈, 장면(`src/animations/binary-search-tree/`)과 이 장면만 쓰던 CSS(`.stage-ps-mono`), `DESIGN.md` 17.4 의 규칙 한 줄, e2e 시험 둘을 뺐다. 묶음 이름이 옛 레슨과 같아 옛 주소는 묶음 쪽을 보여 준다. B-트리 레슨의 링크는 레드블랙 트리로 고쳤다. 옛 사례(CASE-250 ~ 259)는 언어 없이 다시 써 새 장면의 시험이 잇는다.
- **새 장면 8개**: 여덟 편이 나무 모형(`bst-find-and-insert/tree.ts`)과 그리기(`tree-actors.tsx`)를 함께 쓰고, 노드의 가로 자리는 값의 차례라 회전하면 위아래로만 움직인다. 레드블랙 넣기의 빨간 선은 손으로 적지 않고 나무에서 계산한다(재대조에서 두 단계에 선이 빠진 것을 찾음).
- **잰 값**: 이 PC 에서 섞어 넣은 나무의 높이(천 개 22, 백만 개 51), 늘 오른쪽에서만 데려오며 넣고 빼기 백만 번(높이 21 에서 30, 95% 가 왼쪽), 레드블랙 트리의 높이(백만 개를 섞으면 24, 정렬된 차례면 37)를 쟀다. 재대조한 에이전트가 따로 짠 프로그램으로 다시 재어 거의 같은 값을 얻음.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 여덟 편을 원문과 계산으로 다시 확인해 틀림 5, 부정확 13, 표현 15 를 찾음. 리드가 따로 계산해 확인하고 고침. 틀림의 예: 작은 값을 셀 때 노드 하나를 더하지 않음(1 ~ 99 가운데 79개에서 틀린 답), 자식이 둘인 맨 위 노드를 뺄 때도 시작 주소를 고친다는 말, 층마다 거의 두 배라는 말(두 배보다 하나 더). 찾은 것마다 시험을 하나씩 더함.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 340파일 2,661건, 빌드 통과. `npm run e2e:changed` 158건(일꾼 3개)에서 통과 149, 건너뜀 9, 실패 0. 여덟 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 힙과 우선순위 큐(`heap`)를 작은 레슨 여덟 편으로 나눈다(v1.52.0).

## 2026-12-28 - 이진 탐색을 작은 레슨 다섯 편으로 나눔 (v1.50.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 4차 자료구조와 알고리즘의 둘째 묶음이다. 이것으로 37/54.
- **나눈 레슨 5편 (`src/content/dsa/binary-search.group.ts`)**: 절반 버리기(`binary-search-halving`), 불변식(`binary-search-invariant`), 경계 찾기(`lower-and-upper-bound`), 넘침(`midpoint-overflow`), 답을 이진 탐색(`search-on-the-answer`). 작은 레슨 272편, 공개 레슨 총 **290개**.
- **옛 것 정리**: `binary-search` 의 글, 퀴즈, 장면(`src/animations/binary-search/`)과 그 장면의 CSS(`.stage-bs-*`), `DESIGN.md` 17.4 의 규칙 한 줄, e2e 시험 둘을 뺐다. 묶음 이름이 옛 레슨과 같아 옛 주소는 묶음 쪽을 보여 준다. 다른 레슨 넷의 링크는 새 레슨의 주소로 고쳤다. 옛 사례(CASE-190 ~ 195)는 언어 없는 규칙으로 다시 써 새 장면의 시험이 잇는다.
- **새 장면 5개**: 반씩 흐려지는 칸, 약속의 구간을 두른 띠와 일부러 넣은 실수 둘, 아니오와 예가 만나는 자리, 끝에서 이어지는 수의 줄, 판과 트럭. 실수가 든 것까지 장면이 실제로 알고리즘을 돌린다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 다섯 편을 원문과 계산으로 다시 확인해 틀림 11, 부정확 12, 표현 9 를 찾음. 리드가 따로 짠 계산으로 다시 확인하고 고침. 틀림의 예: 부호 없는 수로 더하는 방법의 조건을 거꾸로 읽히게 적음, `lo + (hi - lo) / 2` 가 언제나 넘치지 않는다는 말(0 이상일 때만), 정렬되지 않은 배열에서는 늘 틀린 답이 나온다는 말.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 335파일 2,631건, 빌드 통과. `npm run e2e:changed` 162건(일꾼 3개)에서 통과 153, 건너뜀 9, 실패 0. 다섯 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 이진 탐색 트리(`binary-search-tree`)를 작은 레슨 여덟 편으로 나눈다(v1.51.0).

## 2026-12-28 - 배열과 연결 리스트를 작은 레슨 일곱 편으로 나눔 (v1.49.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 4차 자료구조와 알고리즘의 첫 묶음이다. 이것으로 36/54.
- **나눈 레슨 7편 (`src/content/dsa/arrays-and-lists.group.ts`)**: 배열(`array-index`), 연결 리스트(`linked-list-nodes`), 넣기와 빼기(`insert-and-delete`), 늘어나는 배열(`dynamic-array`), 캐시 줄(`cache-line-and-nodes`), 훑으면서 빼기(`remove-while-iterating`), 원형 버퍼(`circular-buffer`). 작은 레슨 267편, 공개 레슨 총 **286개**.
- **옛 것 정리**: `array-linked-list` 의 글, 퀴즈, 장면(`src/animations/array-linked-list/`)과 거기서만 쓰던 선과 화살촉의 CSS(`.stage-edge`, `.stage-arrowhead`), `DESIGN.md` 17.4 의 규칙 한 줄, e2e 시험을 빼고 옛 주소는 묶음 쪽이 받는다. 옛 사례(CASE-300 ~ 309)는 언어 없는 규칙으로 다시 써 새 장면의 시험이 잇는다.
- **새 장면 7개**: 번호로 주소를 계산하는 칸, 적힌 주소를 따라가는 노드, 미는 배열과 잇는 목록, 옮긴 수를 세는 기둥, 64바이트씩 오는 캐시 줄, 세 가지로 훑으며 빼기, 끝에서 0번으로 도는 칸. `@/components/stage` 만 쓴다. 본문의 표에 적은 수는 단위 시험이 다시 센다.
- **관찰**: 배열과 노드를 훑는 시간을 이 PC(i5-14400)에서 네 번 쟀다. 백만 개에서 흩어진 노드는 하나에 약 100나노초로 배열의 300배, 차례로 놓인 노드의 60배가 넘었다. 다른 프로그램이 코어 둘쯤을 쓰는 동안 쟀지만, 조용할 때 같은 크기의 노드로 잰 값과 10% 안에서 맞았다(DSA-010).
- **독립 재대조**: 레슨을 쓰지 않은 두 에이전트가 네 편과 세 편을 원문과 계산으로 다시 확인해 틀림 8, 부정확 20, 표현 33 를 찾음. 리드가 다시 확인하고 고침. 틀림의 예: 맨 뒤를 기억하는 목록이라도 맨 뒤를 빼는 일은 O(1) 이 아니다, 연결 리스트에서도 훑으며 빼면 하나를 지나칠 수 있다, 가득 찬 원형 버퍼에는 받지 않는 길도 있다.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 332파일 2,618건, 빌드 통과. `npm run e2e:changed` 156건(일꾼 3개)에서 통과 146, 건너뜀 10, 실패 0. 일곱 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 이진 탐색(`binary-search`)을 작은 레슨 다섯 편으로 나눈다(v1.50.0).

## 2026-12-28 - 윈도우 서비스의 나머지 네 편, 큰 레슨 윈도우 서비스 나누기 끝 (v1.48.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 3차 운영체제의 마지막 묶음을 마친다. 이것으로 35/54 이고 네트워크와 운영체제가 끝났다.
- **나눈 레슨 4편 (`src/content/os/windows-services.group.ts`)**: 계정(`windows-service-accounts`), 세션 0(`windows-session-0`), svchost(`windows-svchost`), 실패와 복구(`windows-service-recovery`). 작은 레슨 260편, 공개 레슨 총 **280개**.
- **옛 것 정리**: `windows-services` 의 글, 퀴즈, 장면(`src/animations/services/`)과 거기서만 쓰던 CSS, `DESIGN.md` 17.4 의 규칙 한 줄, e2e 시험을 빼고 옛 주소는 묶음 쪽이 받는다. 정규화 장면이 함께 쓰던 까닭 칸의 모양은 `.stage-join-cell--reason` 으로 이름을 바꿔 남겼다. 옛 사례(CASE-078 ~ 080)는 새 장면의 시험이 잇는다. 라우팅 표 레슨의 링크는 새 레슨으로 잇는다.
- **새 장면 4개**: 나와 서비스가 따로 가진 드라이브 문자의 표, 모니터에 나오지 않는 세션 0 의 창, 껍데기 안으로 들어가는 DLL 과 함께 죽는 서비스, 실패 횟수에 따라 보는 세 칸. `@/components/stage` 만 쓴다.
- **관찰**: 윈도우 10 Pro 22H2 에서 읽기 명령으로만 봤다. 서비스를 만들거나 시작하거나 멈추지 않았고 작업 관리자나 서비스 창도 띄우지 않았다(이름표는 파일의 문자열 자원에서 읽음).
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 네 편을 원문과 이 PC 의 기록으로 다시 확인해 틀림 1, 부정확 7, 표현 12 를 찾음. 리드가 다시 확인하고 모두 고침(OS-009). 틀림은 뜻이 거꾸로 읽히는 퀴즈 물음이다. 가장 큰 부정확은 드라이브 문자가 계정에 달렸다고 적은 곳이다. 실제로는 로그온 세션에 달려서 내 계정으로 돌려도 서비스에는 내 `Z:` 가 없다. 갑자기 사라진 서비스의 마지막 보고를 "없음" 으로 그린 것도 RUNNING 으로 고쳤다.
- **도구**: `scripts/preview-scene.mjs` 의 글자 폭 어림을 브라우저에서 잰 값(고정폭 0.586em)에 맞추고 넘침을 e2e 보다 조금 엄하게 본다. 좁은 화면의 영어 부제 셋이 상자를 넘는 것을 미리보기가 놓치고 e2e 가 잡은 뒤 고쳤다. 고친 어림은 셋을 모두 잡는다. `SCENE_DIR=<폴더>` 를 주면 저장소에 아직 넣지 않은 장면도 그린다.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 328파일 2,599건, 빌드 통과. CSS 를 고쳐 전체 `npm run e2e` 758건(일꾼 3개)을 돌려 통과 751, 건너뜀 7, 실패 0. 네 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 4차 자료구조와 알고리즘의 첫 큰 레슨 배열과 연결 리스트(`array-linked-list`)를 작은 레슨 일곱 편으로 나눈다(v1.49.0).

## 2026-12-28 - 윈도우 서비스의 첫 네 편: 서비스와 SCM, 상태, 시작 유형, 의존 관계 (v1.47.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 3차 운영체제의 마지막 큰 레슨을 여덟 편으로 나누기 시작한다. 단계마다 올린다(사용자 지시 2026-12-26). 큰 레슨은 아직 34/54.
- **나눈 레슨 4편 (`src/content/os/windows-services.group.ts`)**: 서비스와 SCM(`windows-service-and-scm`), 상태(`windows-service-states`), 시작 유형(`windows-service-start-types`), 의존 관계(`windows-service-dependencies`). 작은 레슨 256편, 공개 레슨 총 **277개**. 옛 레슨은 나머지 주제를 나눌 때까지 묶음 끝에 두고 맨 앞에 새 레슨으로 가는 안내를 달았다.
- **새 장면 4개**: 로그인 창 뒤에서 벌써 도는 서비스와 30초의 약속, 보고할 때만 바뀌는 SCM 의 표, 네 유형이 켠 뒤에 겪는 일, 아래부터 뜨고 위부터 멈추는 세 서비스. `@/components/stage` 만 쓴다.
- **관찰**: 윈도우 10 Pro 22H2 에서 읽기 명령으로만 봤다. 서비스를 만들거나 시작하거나 멈추지 않았다. 창을 띄우지 않고 코드 페이지 949 로 돌려 보니 `sc.exe` 의 이름표는 `상태`, `검사점` 처럼 일부만 한국어다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 네 편을 원문과 이 PC 의 기록으로 다시 확인해 틀림 3, 부정확 7, 표현 11 를 찾음. 리드가 다시 확인하고 모두 고침(OS-009). 가장 큰 것은 종료 코드 0 을 "할 일을 마쳤다" 로 읽은 곳이다. 이 PC 의 멈춘 자동 서비스 8개 가운데 하나는 30초 안에 연결하지 못한 것인데도 0 이었다. 시스템 종료는 빠른 시작 때문에 서비스를 멈추지 않는다는 것도 더했다. 시작하다 멎은 서비스를 SCM 이 끝낸다는 말은 문서에만 있고 확인하지 못해 장면에서 뺐다.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 325파일 2,581건, 빌드 통과. `npm run e2e:changed` 162건(일꾼 3개)을 돌려 통과 155, 건너뜀 7, 실패 0. 네 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 서비스 2단계(v1.48.0) 계정 / 세션 0 / svchost / 실패와 복구와 옛 레슨 빼기. 장면과 글의 초안은 써 두었고 재대조가 남았다.

## 2026-12-28 - 윈도우 레지스트리의 나머지 네 편, 큰 레슨 윈도우 레지스트리 나누기 끝 (v1.46.0, MINOR: 새 레슨 공개)

- **요청/피드백**: "계속 이어서 작업해줘". 끊긴 세션이 작업 트리에 남긴 둘째 단계의 초안을 이어받아 검사와 재대조를 마치고 올린다. 이것으로 34/54.
- **나눈 레슨 4편 (`src/content/os/windows-registry.group.ts`)**: HKEY_CLASSES_ROOT(`registry-classes-root`), 연결 프로그램(`file-associations`), 32비트와 64비트 보기(`registry-32-and-64-bit-views`), .reg 파일(`registry-reg-files`). 작은 레슨 252편, 공개 레슨 총 **273개**.
- **옛 것 정리**: `windows-registry` 의 글, 퀴즈, 장면(`src/animations/registry/`)과 거기서만 쓰던 CSS, `DESIGN.md` 17.4 의 규칙 한 줄, e2e 시험 두 개를 빼고 옛 주소는 묶음 쪽이 받는다. 옛 사례(CASE-063 ~ 065)는 새 장면의 시험이 잇는다.
- **새 장면 4개**: 두 곳의 값을 겹쳐 본 화면과 적히는 쪽, 확장자에서 명령 한 줄까지 가는 길과 이기는 차례, 같은 이름이 두 자리로 갈라지는 리디렉터, 가져와도 남는 값과 한 줄씩 읽는 파일. `@/components/stage` 만 쓴다.
- **실험**: 윈도우 10 Pro 22H2 에서 두 Classes 에 시험 키를 두고 `HKCR` 이 보여 주는 값과 적히는 쪽, 따옴표 없는 `%1`, 두 보기의 답, 손으로 고친 .reg 파일을 가져온 결과를 직접 봤다. 시험 키는 모두 지웠다. 시험 파일을 더블클릭처럼 열었을 때 윈도우가 `HKCU\Software\Microsoft\Windows\CurrentVersion\ApplicationAssociationToasts` 에 적은 값 하나(`ShLesson.Q_.shlsnq`)도 남아 있어 지웠다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 네 편을 원문과 실험으로 다시 확인해 틀림 3, 부정확 5, 표현 7 을 찾음. 리드가 다시 확인하고 모두 고침(OS-008). 가장 큰 것은 `HKCR` 의 "나" 를 화면 앞에 로그인한 사람으로 적은 곳이다. 실제로는 그 프로그램을 돌리는 계정이라 서비스에는 내 등록이 보이지 않는다. 고른 적이 없어도 처음 로그인할 때 윈도우가 `UserChoice` 를 채운다는 것도 바로잡았다.
- **도구**: `scripts/light.sh` 가 윈도우에서 진짜 코어 셋을 쓴다. 논리 프로세서 0, 1, 2번은 실제로는 코어 둘이었다. 전체 e2e 를 돌리는 도중에 바꿔, 그 뒤의 시험 495건을 지난 전체 실행의 같은 시험과 견주니 걸린 시간의 합이 1.16배(가운데 값으로는 1.28배) 빨랐다. E 코어를 하나 끼워 넣으면 윈도우 10 이 우선순위 낮은 일을 거기에 몰아넣어 세 배 느려지는 것도 직접 보고 뺐다(ADR-0018). `scripts/preview-scene.mjs` 는 두 언어를 나란히 그려도 서로의 임시 파일을 읽지 않는다.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 321파일 2,554건, 빌드 통과. CSS 를 고쳐 전체 `npm run e2e` 750건(일꾼 3개)을 돌려 통과 743, 건너뜀 7, 실패 0. 재대조로 글을 고친 뒤 다시 빌드해 바뀐 레슨의 시험 30건을 다시 돌려 통과 28, 건너뜀 2, 실패 0. 네 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 3차의 마지막 큰 레슨 윈도우 서비스(`windows-services`)를 여덟 편, 두 단계(v1.47.0, v1.48.0)로 나눈다.

## 2026-12-26 - 윈도우 레지스트리의 첫 네 편: 키와 값, 종류, 뿌리 키, 하이브 (v1.45.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 한 단계가 끝날 때마다 운영에 반영하라는 사용자 지시대로, 3차 운영체제 열아홉째 묶음 **윈도우 레지스트리**(`windows-registry`)를 두 단계로 나눠 올린다. 이번은 첫 단계다. `plans/0006` 4절대로 언어 없이 쓴다.
- **나눈 레슨 4편 (`src/content/os/windows-registry.group.ts`, id `registry`, `os > windows > system`)**: 키와 값(`registry-keys-and-values`), 값의 종류(`registry-value-types`), 뿌리 키 다섯(`registry-root-keys`), 하이브(`registry-hives`). 작은 레슨 248편, 공개 레슨 총 **270개**. 옛 레슨은 둘째 단계까지 그대로 두고 맨 앞에 새 레슨으로 가는 안내를 더했다. 그래서 완료 수는 33/54 그대로다. 서비스와 환경 변수 레슨의 링크를 새 레슨으로 잇는다.
- **새 장면 4개**: 키를 하나씩 열어 값에 닿는 길, 같은 글자를 읽는 쪽마다 다르게 펼치는 두 값, 다섯 이름과 두 나무, 디스크의 파일이 나무에 붙는 차례. `@/components/stage` 만 쓴다.
- **실험**: 윈도우 10 Pro 22H2 에서 시험 키를 만들어 이름의 한도와 겹치는 이름, 종류를 어긴 값, 도구마다 보여 주는 글자, `%` 를 글자 그대로 넣는 법, `HKCU` 가 정해지는 때, 붙은 하이브 파일을 여는 일을 직접 봤다. 시험 키는 모두 지웠다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 네 편의 초안을 원문과 실험으로 다시 확인해 틀림 2, 부정확 7, 표현 4 를 찾음. 리드가 다시 확인하고 모두 고침(OS-008). 큰 것: 한국어 창의 `reg query` 는 `(Default)` 가 아니라 `(기본값)` 을 보여 줌, 내가 고른 연결 프로그램은 `UsrClass.dat` 이 아니라 `NTUSER.DAT` 에 있음, `Path` 의 종류를 망가뜨려도 새 창이 바로가 아니라 다음 로그인부터 달라짐.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 318파일 2,534건(커밋할 상태만 따로 꺼내 돌림), 빌드 통과. `npm run e2e:changed` 174건(일꾼 3개)은 통과 166, 건너뜀 7. 실패는 뿌리 키 장면에서 `HKEY_CURRENT_CONFIG` 가 상자를 3.5 넘친 것뿐이라, 다섯에 똑같이 붙는 `HKEY_` 를 빼고 글에 그렇게 적은 뒤 다시 빌드해 네 편의 시험 12건을 다시 돌려 모두 통과. 네 편과 묶음 쪽을 데스크톱과 모바일로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 나머지 네 편(HKEY_CLASSES_ROOT, 연결 프로그램, WOW6432Node, .reg 파일)을 올리고 옛 레슨 `windows-registry` 를 뺀다(v1.46.0).

## 2026-12-26 - 윈도우 환경 변수의 나머지 세 편, 큰 레슨 윈도우 환경 변수와 PATH 나누기 끝 (v1.44.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 한 단계가 끝날 때마다 운영에 반영하라는 사용자 지시대로, 윈도우 환경 변수 묶음의 둘째 단계를 올린다. 이것으로 33/54.
- **나눈 레슨 3편 (`src/content/os/windows-env.group.ts`)**: PowerShell 이 찾는 차례(`powershell-command-lookup`), `CreateProcess` 가 찾는 여섯 곳과 App Paths(`createprocess-search-order`), 엉뚱한 프로그램(`windows-wrong-program`). 작은 레슨 244편, 공개 레슨 총 **266개**.
- **옛 것 정리**: `windows-env-path` 의 글, 퀴즈, 장면(`src/animations/windows-path-search/`)과 거기서만 쓰던 CSS 75줄, `DESIGN.md` 17.4 의 규칙 한 줄을 빼고 옛 주소는 묶음 쪽이 받는다. "장면은 줄어들지 않는다" 시험에서 이 장면만 재던 부분(폭 660)도 뺐다. 한 이름을 셋이 다르게 찾는 사례(CASE-037)는 새 장면의 시험이 잇는다.
- **새 장면 3개**: 별칭부터 바깥 프로그램까지 네 칸을 지나는 이름, 여섯 자리를 차례로 보는 `CreateProcess` 와 등록표를 아는 창, 이름이 같은 두 파일과 빈칸에서 끊기는 경로. `@/components/stage` 만 쓴다.
- **실험**: 윈도우 10 Pro 22H2 에서 종류마다 같은 이름을 두고 PowerShell 5.1 이 고른 것, 시험 프로그램이 `CreateProcess` 로 찾은 차례, App Paths 시험 항목을 세 가지로 연 결과, 지금 폴더를 빼는 변수, 따옴표 없는 빈칸, `C:\` 의 권한을 직접 봤다. 시험 항목과 폴더는 모두 지웠다. 실행 창은 같은 함수를 부르는 프로그램으로 대신 보았고 PowerShell 7 은 소스로만 확인했다(`todo.md` P4).
- **독립 재대조**: 첫째 단계와 함께 했다(틀림 3, 부정확 12, 표현 6, 모두 고침, OS-005). 이 세 편에서 큰 것: 실행 창이 쓰는 함수는 App Paths 를 폴더보다 먼저 보고 `start` 와 `Start-Process` 는 나중에 본다. 장면도 그 차례로 고쳤다.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 314파일 2,510건(커밋할 상태만 따로 꺼내 돌림), 빌드 통과. CSS 를 고쳐 전체 `npm run e2e` 742건(일꾼 3개)을 돌려 통과 735, 건너뜀 7, 실패 0. 퀴즈의 보기 하나를 다듬은 뒤 다시 빌드해 여섯 편의 시험 16건을 다시 돌려 모두 통과. 세 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 윈도우 레지스트리(`windows-registry`)를 여덟 편, 두 단계(v1.45.0, v1.46.0)로 나눈다. 첫 네 편의 장면은 만들어 두었다.

## 2026-12-26 - 윈도우 환경 변수의 첫 세 편: 목록, 저장된 변수, PATH (v1.43.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 한 단계가 끝날 때마다 운영에 반영하라는 사용자 지시대로, 3차 운영체제 열여덟째 묶음 **윈도우 환경 변수와 PATH**(`windows-env-path`)를 두 단계로 나눠 올린다. 이번은 첫 단계다. `plans/0006` 4절대로 언어 없이 쓴다.
- **나눈 레슨 3편 (`src/content/os/windows-env.group.ts`, id `shell`, `os > windows`)**: 프로세스마다 가진 목록(`windows-environment-block`), 저장된 두 목록(`windows-persistent-variables`), PATH 와 PATHEXT(`windows-path-and-pathext`). 작은 레슨 241편, 공개 레슨 총 **264개**. 옛 레슨은 둘째 단계까지 그대로 두고 맨 앞에 새 레슨으로 가는 안내를 더했다. 그래서 완료 수는 32/54 그대로다. 레지스트리와 서비스 레슨의 링크는 새 레슨으로 옮겼다.
- **새 장면 3개**: 목록을 베껴 받는 프로세스들과 배치 파일을 읽은 두 창, 새 값이 레지스트리에서 새 창까지 가는 길과 두 목록 합치기, 폴더와 확장자의 표를 위에서 아래로 훑는 찾기. `@/components/stage` 만 쓴다.
- **실험**: 윈도우 10 Pro 22H2 에서 배치 파일을 부르는 방법 다섯, 윈도우가 새로 만들어 준 목록, 레지스트리만 고쳤을 때와 알림을 보냈을 때 탐색기가 띄운 프로그램이 받는 값, `setx` 의 1,024자, 이름이 같은 파일을 두고 실행된 것과 `where` 의 차례를 직접 쟀다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 둘째 단계까지 여섯 편의 초안을 원문과 실험으로 다시 확인해 틀림 3, 부정확 12, 표현 6 을 찾음. 리드가 실험을 되풀이해 확인하고 모두 고침(OS-005). 큰 것: `where` 는 한 폴더 안에서 파일 이름의 차례로 보여 주어 첫 줄이 늘 실행되는 파일은 아님, `setx` 로 잘린 Path 도 열려 있는 창에는 남아 있음, 확장자까지 친 이름은 그것만이 아니라 그것부터 찾음.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 319파일 2,536건(다음 단계와 다음 묶음의 장면 시험 포함), 빌드 통과. `npm run e2e:changed` 176건(일꾼 3개)은 통과 169, 건너뜀 7, 실패 0. 세 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 나머지 세 편(PowerShell 이 찾는 차례, `CreateProcess` 가 찾는 여섯 곳, 엉뚱한 프로그램)을 올리고 옛 레슨 `windows-env-path` 를 뺀다(v1.44.0).

## 2026-12-26 - 윈도우 경로의 나머지 네 편, 큰 레슨 윈도우 드라이브와 경로 나누기 끝 (v1.42.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 한 단계가 끝날 때마다 운영에 반영하라는 사용자 지시대로, 윈도우 경로 묶음의 둘째 단계를 올린다. 이것으로 32/54.
- **나눈 레슨 4편 (`src/content/os/windows-paths.group.ts`)**: 긴 경로(`windows-long-paths`), 알려진 폴더(`windows-known-folders`), 두 시스템 폴더(`system32-and-syswow64`), WSL 의 두 파일 시스템(`wsl-file-systems`). 작은 레슨 238편, 공개 레슨 총 **261개**.
- **옛 것 정리**: `windows-paths` 의 글, 퀴즈, 장면(`src/animations/windows-paths/`)과 거기서만 쓰던 CSS 316줄을 빼고 옛 주소는 묶음 쪽이 받는다. 레지스트리 레슨의 링크는 새 레슨으로 옮겼다. 역슬래시 글꼴 검사(ADR-0006, CASE-023)는 경로의 종류 레슨을 보게 바꿨다.
- **새 장면 4개**: 한도 260 까지 차오르는 막대와 스위치 둘, 바탕 화면을 옮긴 뒤 갈라지는 두 프로그램, 리디렉터가 갈라 보내는 두 폴더, 두 파일 나무 사이의 문과 권한 칸. 장면의 답은 윈도우 10 에서 잰 값으로 시험한다. `@/components/stage` 만 쓴다.
- **실험**: 길이마다 만든 파일과 폴더, 293자 경로를 프로그램마다 열기, `xcopy` 와 `robocopy`, VirtualStore, 64비트와 32비트 창에서 본 `System32`, 이름이 겹치는 저장소 받기. WSL 은 이 컴퓨터에 없어 문서와 소스로만 확인했다(`todo.md` P4).
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 원문을 다시 받고 다시 실험해 틀림 1, 부정확 11, 표현 8 을 찾음. 리드가 실험과 원문으로 다시 확인하고 모두 고침(OS-003). 틀린 것은 폴더 한도의 까닭: 247자 폴더에 12자짜리 이름은 한 자 모자라 만들어지지 않는다. 큰 것: `xcopy` 는 받는 경로만 길면 메모리가 모자란다며 멈춤, 32비트 창에서 띄운 64비트 프로그램은 돌려지지 않음, WSL 의 파일 서버는 양쪽에 하나씩 있음.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 319파일 2,532건(다음 두 묶음의 장면 시험 포함), 빌드 통과. CSS 를 고쳐 전체 `npm run e2e` 738건(일꾼 3개)을 돌려 통과 731, 건너뜀 7, 실패 0. 재대조로 글을 고친 뒤 다시 빌드해 네 편의 시험 12건을 다시 돌려 모두 통과. 네 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 윈도우 환경 변수와 PATH(`windows-env-path`)를 여섯 편, 두 단계(v1.43.0, v1.44.0)로 나눈다. 장면 여섯은 만들어 두었다.

## 2026-12-26 - 윈도우 경로의 첫 네 편: 드라이브, 경로의 종류, 정규화, 이름 (v1.41.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 한 단계가 끝날 때마다 운영에 반영하라는 사용자 지시대로, 3차 운영체제 열일곱째 묶음 **윈도우 경로**(`windows-paths`)를 두 단계로 나눠 올린다. 이번은 첫 단계다. `plans/0006` 4절대로 언어 없이 쓴다.
- **나눈 레슨 4편 (`src/content/os/windows-paths.group.ts`, id `filesystem`, `os > windows`)**: 드라이브 문자와 볼륨(`drive-letters-and-volumes`), 경로의 종류(`windows-path-kinds`), 정규화(`windows-path-normalization`), 파일 이름(`windows-file-names`). 작은 레슨 234편, 공개 레슨 총 **258개**. 옛 레슨은 둘째 단계까지 그대로 두고 맨 앞에 새 레슨으로 가는 안내를 더했다. 그래서 완료 수는 31/54 그대로다. 다른 레슨이 옛 레슨의 절을 가리키던 링크는 새 레슨으로 옮겼다.
- **새 장면 4개**: 이름표와 볼륨 둘, 폴더에 붙인 볼륨. 경로 앞에 붙는 기준과 드라이브마다 기억하는 자리. 다섯 단계와 뿌리 위로 쌓는 조각, 검사와 다듬기의 차례. 이름이 지나는 관문 넷. 경로의 규칙은 `src/animations/windows-path-kinds/model.ts` 한 곳에 옮겨 두고 정규화 장면이 함께 쓴다. `@/components/stage` 만 쓴다.
- **실험**: 이 컴퓨터(윈도우 10 Pro 22H2)에서 `GetFullPathNameW` 의 답, 명령 프롬프트가 드라이브마다 기억하는 자리, `CreateFile` 로 만든 이름, 이어진 폴더를 지나는 `..`, Git for Windows 2.56.1 로 받은 이름을 직접 재고 모형의 시험에 그 답을 넣었다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 원문을 다시 받고 다시 실험해 틀림 5, 부정확 11, 표현 9 를 찾음. 리드가 실험과 원문으로 다시 확인하고 모두 고침(OS-003). 큰 것: 프로그램이 스스로 옮긴 자리가 기억에 남는지는 옮긴 방법에 따라 다름, `a:b.txt` 는 드라이브 A: 로 읽힘, 두 번 눌러 띄운 프로그램은 그 파일이 든 폴더에서 시작함.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 310파일 2,484건(다음 단계의 장면 시험 포함), 빌드 통과. `npm run e2e:changed` 184건은 통과 177, 건너뜀 7, 실패 0. 네 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 긴 경로, 알려진 폴더, System32 와 SysWOW64, WSL 네 편을 올리고 옛 레슨 `windows-paths` 를 뺀다(v1.42.0).

## 2026-12-26 - systemd timer 다섯 편, 큰 레슨 cron 과 systemd timer 나누기 끝 (v1.40.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 한 단계가 끝날 때마다 운영에 반영하라는 사용자 지시대로, cron 과 systemd timer 묶음의 셋째 단계를 올린다. 이것으로 31/54.
- **나눈 레슨 5편 (`src/content/os/cron.group.ts`)**: 두 파일의 짝(`systemd-timer-pair`), 달력 식(`systemd-calendar-events`), 놓친 실행(`timer-missed-runs`), 모으기와 흩기(`timer-accuracy-and-delay`), 지난 시간으로 재기와 고르는 표(`monotonic-timers`). 작은 레슨 230편, 공개 레슨 총 **254개**.
- **옛 것 정리**: `cron-timers` 의 글, 퀴즈, 장면(`src/animations/cron/`), 전용 CSS, e2e 시나리오를 빼고 옛 주소는 묶음 쪽이 받는다. 다른 레슨과 묶음이 옛 레슨의 절을 가리키던 링크를 새 레슨으로 옮겼다. 단계 링크 시험의 보기와 홈 표 시험도 남은 레슨으로 바꿨다.
- **새 장면 5개**: 두 파일과 유닛의 상태, crontab 줄을 달력 식으로 옮기기와 달력, 꺼진 동안과 잠든 동안의 시간 줄 셋, 한 서버의 timer 셋이 한 번에 깨어나는 자리와 서버 넷의 흩기, 재기 시작하는 곳이 옮겨 가는 화살표. 앞의 셋은 앞 단계의 달력 모형(`src/animations/crontab-five-fields/model.ts`)을 함께 쓴다.
- **사실 확인**: systemd 262 매뉴얼과 소스(`timer.c`, `calendarspec.c`, `sd-event.c`), 249 부터 262 까지의 `timer.c`, 이슈 31231, 우분투 24.04 와 데비안 12, 13 의 변경 기록을 읽고 맞춤.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트의 지적 24건을 소스에서 다시 확인하고 모두 고침. 큰 것: 멈췄다 켤 때의 동작은 판마다 다름, 데비안 cron 이 잠에서 깬 뒤 되살리는 것은 3시간까지의 정해진 작업뿐임, `AccuracySec=` 의 자리는 가장 늦은 때라 먼저 깨어나면 먼저 울림, 지난 시간으로 재는 timer 에도 1분의 여유가 걸림. 리눅스가 없어 새 실험은 하지 않음.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 301파일 2,373건, 빌드 통과. 전체 `npm run e2e` 728건(일꾼 3개, 37분)은 통과 721, 건너뜀 7, 실패 0. 다섯 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 윈도우 경로(`windows-paths`)를 언어 없는 작은 레슨으로 나눈다. 이어서 환경 변수, 레지스트리, 서비스.

## 2026-12-26 - cron 의 나머지 세 편: 출력, 겹침, 시간대 (v1.39.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 한 단계가 끝날 때마다 운영에 반영하라는 사용자 지시대로, cron 과 systemd timer 묶음의 둘째 단계를 올린다.
- **나눈 레슨 3편 (`src/content/os/cron.group.ts`)**: 출력이 가는 곳(`cron-job-output`), 겹쳐 도는 작업과 flock(`cron-overlap-and-flock`), 시간대와 서머타임(`cron-timezone-and-dst`). 작은 레슨 225편, 공개 레슨 총 **250개**. 옛 레슨은 셋째 단계까지 그대로 두고 맨 앞의 안내에 세 편을 더했다. 완료 수는 30/54 그대로다.
- **새 장면 3개**: 작업이 찍은 두 줄이 가는 자리, 5분마다 뜨는 7분짜리 작업의 겹침과 자물쇠, 두 시계와 시계가 바뀌는 밤. 시계 장면은 `cron.c` 의 깨어나는 차례를 1분씩 옮긴 모형으로 돌고, 옛 레슨의 2027년 3월 뉴욕 실험과 같은 결과를 내는지 시험한다.
- **사실 확인**: 데비안 cron 3.0pl1-197 의 `cron.c`, `do_command.c`, 설명서 cron(8), crontab(5), flock(1), 우분투의 꾸러미 판을 읽고 맞춤. 시간대를 바꾸면 cron 을 다시 시작해야 하는 것은 옛 판(3.0pl1-152 앞, 우분투 22.04)뿐이라는 것까지 적음.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트의 지적 11건(틀림 1, 나머지는 빠진 조건)을 소스에서 다시 확인하고 모두 고침. 리눅스가 없어 새 실험은 하지 않음.
- **검증**(윈도우): 타입, 린트 오류 0, 서식, 훅 31건, Vitest 303파일 2,411건(다음 단계의 timer 장면 시험 포함), 빌드 통과. `npm run e2e:changed` 182건은 통과 175, 건너뜀 7, 실패 0. 세 편과 묶음 쪽을 데스크톱과 모바일, 두 언어로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: systemd timer 다섯 편을 올리고 옛 레슨 `cron-timers` 를 뺀다(v1.40.0).

## 2026-12-26 - cron 의 첫 네 편: crontab 을 쓰고 돌리기 (v1.38.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 사용자 지시(2026-12-26, 한 단계가 끝날 때마다 운영에 반영)대로 3차 운영체제 열여섯째 묶음 **cron 과 systemd timer**(`cron-timers`)를 세 단계로 나눠 올린다. 이번은 첫 단계다. `plans/0006` 4절대로 언어 없이 쓴다.
- **나눈 레슨 4편 (`src/content/os/cron.group.ts`, id `cron`, `os > linux > system`)**: 다섯 칸(`crontab-five-fields`), 일 칸과 요일 칸(`cron-day-fields`), 표가 사는 세 곳과 사용자 칸(`crontab-files-and-users`), cron 이 주는 환경(`cron-job-environment`). 작은 레슨 222편, 공개 레슨 총 **247개**. 옛 레슨은 셋째 단계까지 그대로 두고 맨 앞에 새 레슨으로 가는 안내를 더했다. 그래서 완료 수는 30/54 그대로다.
- **새 장면 4개**: 데비안 cron 의 `entry.c`, `cron.c` 규칙을 옮긴 모형(`src/animations/crontab-five-fields/model.ts`)이 분마다 다섯 칸을 견주고 다음 때를 찾는다. 나머지는 달력에서 두 칸이 고른 날, 표 세 곳과 고친 표를 다시 읽는 때, 명령을 찾는 길과 `%`. `@/components/stage` 만 쓴다.
- **사실 확인**: 데비안 cron 3.0pl1-197 의 소스와 설명서, 우분투 꾸러미 목록을 새로 받아 읽고 맞춤. 옛 레슨의 문장도 고침: `/etc/cron.d` 에서 이름이 규칙에 어긋난 파일만 기록 없이 건너뛰고, 주인이나 권한이 틀리거나 한 줄이라도 잘못된 파일은 저널에 남기고 무시한다.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트가 출처를 다시 받아 대조. 지적 11건을 소스에서 다시 확인하고 모두 고침. 틀린 것은 둘: 칸이 하나 많은 줄이 늘 저장된다고 한 것(여섯째 칸이 `*` 로 시작하면 거절된다), 인자 없는 명령 한 낱말의 기록을 `bad username` 이라 한 것(`bad command`). 나머지는 빠진 조건과 출처.
- **검증**(윈도우): 바로 앞 단계(v1.37.2)와 한 번에 돌림. 타입, 린트, 서식, 훅 31건, Vitest 297파일 2,358건, 빌드 통과. 전체 `npm run e2e` 720건은 통과 713, 건너뜀 7, 실패 0. 새 레슨 네 편을 데스크톱과 모바일로 찍어 눈으로 확인, 콘솔 오류 0. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: cron 의 나머지 세 편(출력, 겹침과 flock, 시간대와 서머타임, v1.39.0). 이어서 systemd timer 다섯 편과 옛 레슨 빼기(v1.40.0).

## 2026-12-26 - 검색 색인을 쪽에서 빼 파일 하나로 받음 (v1.37.2, PATCH: 하는 일은 그대로, 쪽의 크기를 줄임)

- **요청/피드백**: `v1.37.1` 의 전체 e2e 에서 모든 쪽의 HTML 을 읽는 시험이 30초를 넘겨 재 보다가, 검색 색인 전체가 686쪽 모두에 통째로 실려 있는 것을 스스로 찾음. 레슨을 더할 때마다 모든 쪽이 함께 커지는 짜임이라 레슨을 더 올리기 전에 고침(ADR-0019).
- **수정**: 색인을 언어마다 파일 하나(`/search/ko.json`, `/search/en.json`, `src/app/search/[file]/route.ts`)로 빌드 때 내보내고, 검색칸에 처음 들어갈 때 받는다(`src/lib/search-docs.ts`). 받는 중과 못 받음을 결과 수 자리에 글로 알리고, 못 받으면 다음 입력 때 다시 받는다. 목록이 오기 전에 누른 아래 화살표와 Enter 는 결과가 나오면 듣는다. 목차 마디에서는 주소로 알 수 있는 `key`, `published` 를 뺐다.
- **잰 결과**: `/learn/os/systemd-targets/` 의 HTML 이 432KB 에서 163KB 로(gzip 127KB 에서 30KB 로), 모든 쪽의 합이 324MB 에서 99MB 로, `out/` 이 942MB 에서 204MB 로 줄었다. 새로 받는 색인은 gzip 으로 95KB(ko), 88KB(en)이고 검색하는 사람만 받는다.
- **검증**(윈도우): 타입, 린트, 서식, 훅 31건, Vitest 297파일 2,358건, 빌드 통과. 전체 `npm run e2e` 720건(일꾼 3개, 34.4분)은 통과 713, 건너뜀 7, 실패 0. 이 검사들은 다음 단계(v1.38.0)의 cron 레슨 네 편이 함께 든 상태에서 돌렸다. 새 시험은 색인이 쪽에 실리지 않는 것, 못 받을 때, 늦게 올 때를 본다. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: cron 과 systemd timer 의 첫 네 편(v1.38.0).

## 2026-12-26 - 모바일 갈피의 글자 줄을 맞추고 전체 화면 검사를 돌림 (v1.37.1, PATCH: 화면과 장면 글자 수정)

- **요청/피드백**: `v1.37.0` 화면을 확인하다가 모바일 갈피의 마지막 칸(지금 페이지 이름)이 다른 칸보다 위로 뜬 것을 스스로 찾음. 윈도우로 옮긴 뒤 전체 e2e 를 한 번도 돌리지 않아 이번에 함께 돌림.
- **수정**: 터치 화면에서 링크 칸만 높이 44px 이라 생긴 어긋남이라 `.crumbs__list` 에 `align-items: baseline` 을 둠(`globals.css`, `DESIGN.md` 17절). e2e 의 갈피 시험이 모든 칸의 글자 위치 차이를 1px 까지로 잰다. 전체 e2e 가 찾은 것도 고침: 모바일 `virtual-filesystems` 둘째 시나리오 3단계의 "빠른 임시 저장, 재부팅 삭제" 가 상자를 넘쳐 "빠르고, 재부팅하면 비워짐" 으로 줄임.
- **느려진 시험**: 전체 쪽의 HTML 을 읽는 시험(CASE-331, CASE-028)이 30초 제한을 넘김. 686쪽의 HTML 이 324MB 이고 그중 289MB 가 쪽마다 실린 스크립트 글이다. 재 보니 받는 데 시간의 대부분이 들고, 실패할 때를 위한 추적 기록이 그 시간을 두 배로 늘린다. 문서로 풀기 전에 스크립트를 덜어 내고 제한을 90초로 늘림(혼자 돌리면 22초). 뿌리는 검색 색인이 모든 쪽에 통째로 실리는 것이라 다음 단계에서 파일 하나로 뺀다.
- **검증**(윈도우): 전체 `npm run e2e` 710건(일꾼 3개, 35.9분)은 통과 701, 건너뜀 7, 실패 2(위의 두 가지). 고친 뒤 타입, 린트 오류 0, 서식, 훅 31건, Vitest 296파일 2,352건(다음 단계의 cron 장면 시험 포함), 빌드 통과. 실패했던 두 시험과 갈피 시험만 데스크톱과 모바일에서 다시 돌려 통과. `serve:out`(8084)으로 돌렸고 Docker 는 돌리지 않음(ADR-0018).
- **다음**: 검색 색인을 쪽에서 빼기(v1.37.2), cron 과 systemd timer 의 첫 네 편(v1.38.0).

## 2026-12-26 - systemd 와 유닛을 언어 없는 작은 레슨 열한 편으로 나눔 (v1.37.0, MINOR: 새 레슨 공개)

- **요청/피드백**: PC 를 포맷하고 개발 환경을 WSL 에서 윈도우(`D:\develop`, Git Bash)로 옮긴 뒤 첫 작업이다. 사용자 지시(2026-12-26): 작은 레슨 나누기를 목표로 잡고 계속 진행, `npm install` 도 에이전트가 하기, WSL 에서 돌던 것을 윈도우에서도 돌게 하되 서버가 우분투(Lightsail)인 것을 고려하기, 한 단계가 끝날 때마다 커밋과 푸시로 운영에 반영하기. 3차 운영체제 열다섯째 묶음 **systemd 와 유닛**(`systemd-units`)을 `plans/0006` 4절대로 자바와 스프링 없이 나눔.
- **나눈 레슨 11편 (`src/content/os/systemd.group.ts`, id `systemd`, 옛 slug `systemd-units`, `os > linux > system`)**: 유닛 파일의 세 칸(`systemd-and-unit-files`), 드롭인(`systemd-drop-ins`), ACTIVE 와 SUB(`systemd-unit-states`), Type=(`systemd-service-type`), 부르기와 순서(`systemd-wants-and-after`), enable 과 start(`systemd-enable-and-start`), target(`systemd-targets`), 다시 띄우기와 횟수 제한(`systemd-restart-limits`), 멈추기(`systemd-stopping-services`), 서비스로 도는 프로그램(`systemd-service-programs`), 저널(`systemd-journal`). **30/54 완료**(작은 레슨 218편, 공개 레슨 총 **243개**). 옛 주소 `/learn/os/systemd-units/` 는 묶음 쪽(`/learn/os/linux/system/systemd/`)을 보여 준다.
- **새 장면 11개**: `src/animations/systemd-*/{frames.ts,scene.tsx,frames.test.ts}`. 장면마다 규칙을 작은 모형으로 돌린다(유닛 파일 읽기, 본 파일과 드롭인 합치기, SUB 에서 ACTIVE 로 옮기는 표, 시작 횟수 창 `ratelimit_below`, 늘어나는 쉬는 시간, KillMode 별로 시그널을 받는 쪽, 끝난 모습의 판정, 저널 조건). `@/components/stage` 만 쓴다.
- **사실 확인**: systemd 262 의 매뉴얼과 소스(`service.c`, `unit.c`, `job.c`, `ratelimit.c`)를 받아 읽고 맞춤. 옛 레슨의 틀린 문장 하나를 고침: `systemctl cat` 은 systemd 가 읽어 쥔 내용이 아니라 디스크의 파일이다(쥔 값은 `systemctl show`). 이 PC 에는 리눅스가 없어 새 실험은 하지 않았고, 옛 레슨 때의 관찰 기록(systemd 259)을 다시 읽어 옮김.
- **독립 재대조**: 레슨을 쓰지 않은 에이전트 둘이 1~6편, 7~11편을 나눠 출처를 다시 받아 대조. 지적 20건을 원문에서 다시 확인하고 모두 고침. 틀린 것은 넷: 스스로 끝난 서비스는 남은 프로세스가 없으면 `deactivating` 을 거치지 않고 바로 `failed` 나 `inactive` 로 간다(`service.c` 의 `service_enter_signal`, 장면의 길도 새로 그림), 255 판부터 새 프로세스는 준비 프로그램을 거친다, `critical-chain` 의 `@` 는 `+` 가 있으면 뜨기 시작한 시각이다, `basic.target` 은 타이머를 기다리지 않는다(장면의 타이머를 소켓으로 바꿈). 나머지는 빠진 조건(`nofail`, `KillMode=mixed`, `NotifyAccess=all`, 우분투 서버의 `graphical.target` 등)과 출처.
- **옛 파일 정리**: `src/animations/systemd/`, `src/content/os/systemd-units.{ko.mdx,en.mdx,quiz.ts}`, `globals.css` 의 `.stage-sd-*` 규칙(134줄), `DESIGN.md` 의 옛 장면 줄 삭제. `cron-timers`, `windows-services`, `double-fork-and-process-tree`, `graceful-shutdown-and-pid1`, `signal-exit-status-128` 의 링크를 새 레슨으로 바꿈. 긴 쪽 목차 시험(CASE-330)은 `/learn/db/replication/`(제목 72개, 끝 무렵에 나눔)으로, 목차 트리 시험은 `systemd-drop-ins` 로 옮기고, 옛 주소 시험에 `/learn/os/systemd-units/` 추가. `links.test.ts` 의 단계 링크 시험은 레슨마다 장면을 하나씩 읽어 느린 PC 에서 5초를 넘겨 제한을 30초로 늘림.
- **윈도우에서 검사하기 (ADR-0018)**: `scripts/light.sh` 에 윈도우 갈래(코어 3개, 유휴 우선순위, npm 의 셸을 bash 로)를 더하고 리눅스 쪽은 그대로 둠. `scripts/serve-out.mjs`(`npm run serve:out`)가 `deploy/nginx.conf` 와 같은 규칙으로 `out/` 을 http://localhost:8084 에 띄움. 첫 e2e 에서 미리 읽기 파일의 404 로 화면 시험 66건이 실패해, 윈도우 빌드가 하위 폴더로 나눠 쓴 이름도 찾아 주게 고침(Next 16.5 의 내보내기가 역슬래시를 바꾸지 못함, 운영은 리눅스 빌드라 상관없음). `e2e/scope.ts` 는 도구 스크립트, 단위 시험, README 가 바뀐 것을 공용 화면 변경으로 치지 않음. `scripts/preview-scene.mjs` 는 장면의 모든 단계를 브라우저 없이 그림으로 그려 크기와 겹침을 어림함.
- **검증**(윈도우에서 처음): `npm run verify` 통과(타입, 린트 오류 0, 서식, Vitest 289파일 2,296건, 훅 31건, 빌드). `npm run e2e:changed` 198건은 통과 190, 건너뜀 7, 실패 1(모바일에서 `systemd-unit-states` 의 `(stop-sigterm)` 이 상자를 넘침). 상자를 넓히고 다시 빌드해 두 장면의 `stage.spec.ts` 4건 통과. e2e 는 `serve:out`(8084)과 Playwright Chromium 으로 돌렸고 **Docker 는 돌리지 않았다**(엔진이 꺼짐, ADR-0018). 새 레슨 11편과 묶음 쪽을 데스크톱과 모바일로 찍어 눈으로 확인, 콘솔 오류 0. 이때 모바일 갈피의 마지막 칸이 위로 뜬 것을 찾아 다음 단계로 남김.
- **다음**: 모바일 갈피 줄 맞춤과 전체 e2e(v1.37.1). 이어서 3차 운영체제 열여섯째 묶음 **cron 과 systemd timer**(`cron-timers`, 언어 없이 설계)를 서너 편씩 세 단계로 올림(v1.38.0 부터).

## 2026-12-24 - 리눅스 프로세스와 시그널을 언어 없는 작은 레슨 여섯 편으로 나눔 (v1.36.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.35.0` 리눅스 파일 권한과 umask 뒤를 이어 3차 운영체제 열넷째 묶음 **리눅스 프로세스와 시그널**(`linux-signals`)을 `plans/0006` 4절 규칙대로 자바(`Runtime.addShutdownHook`, `Process.destroy`/`destroyForcibly`, `-Xrs`, `Terminator`)와 파이썬 없이 개념 중심 작은 레슨으로 나눔(`fork`/`exec`/`wait`/좀비/고아는 기존 `FORK_GROUP` 과 연결).
- **나눈 레슨 6편 (`src/content/os/linux-signals.group.ts`, id `signals`, 옛 slug `linux-signals`, `os > linux > process`)**: 시그널과 기본 동작: 잡을 수 없는 SIGKILL 과 SIGSTOP(`linux-signals-and-defaults`), kill 명령과 시그널 전달 권한: PID, -PGID, kill -0(`kill-targets-and-permissions`), 작업 제어와 프로세스 그룹: Ctrl+C, Ctrl+Z, bg/fg, ps 상태(`job-control-and-process-groups`), 시그널 처리기와 안전성: async-signal-safe, 차단 합쳐짐, fork/exec(`signal-handlers-and-safety`), 점잖게 끝내기: SIGTERM, 유예, SIGKILL 과 컨테이너 PID 1(`graceful-shutdown-and-pid1`), 종료 상태와 128+N: 130, 137, 143 과 WIFSIGNALED 대 WIFEXITED(`signal-exit-status-128`). **29/54 완료**(작은 레슨 207편, 공개 레슨 총 **233개**). 옛 주소 `/learn/os/linux-signals/` 는 묶음 쪽(`/learn/os/linux/process/signals/`)을 보여 준다. 자바, 파이썬, 특정 언어 이름 0건(C 와 셸은 POSIX 시스템 호출 예시와 출처 실측 환경 줄에만 기록).
- **공용 모형과 장면 6개**: `src/animations/linux-signals-and-defaults/{model.ts,model.test.ts}` 공용 `SignalKernel` 모형(`canSetDisposition`, `deliverSignal`, `resolveKillTargets`, `canSendSignal`, `shellExitCode`, `applyForkExec`, `formatSigMask`)으로 `SIGKILL`/`SIGSTOP` `EINVAL`, 무시/차단/`D`/`T`/`Z`/`PID 1` 전달 판정, `kill(2)` `pid` 4가지(`>0`, `0`, `-1`, `<-1`), 권한 3조건(`CAP_KILL`, UID 일치, 같은 세션 `SIGCONT`), 8비트 절단과 `128+N`, `fork`/`execve` 상속과 비트마스크를 단위 시험 5건으로 검증. `@/components/stage` 만 써서 장면 6개(시나리오 각 2개, 두 언어, 두 캔버스 960x540, 400x460)를 새로 그림.
- **호스트 실측 (Linux 6.18.58.1-WSL2, Ubuntu 24.04.4 LTS, GNU bash 5.2.21, gcc 13.3, glibc 2.39)**: `kill -l` (`130=INT`, `137=KILL`, `141=PIPE`, `143=TERM`), `exit 300 -> 44`, `126`/`127`/`130`/`137`/`143`, `bash trap 'echo caught' KILL` (`rc=0`, `SigCgt` 9번 비트 `0`), 비대화형 `&` 작업의 `SigIgn: 0000000000000007` (상속 `SIGHUP 0x1` + `SIGINT 0x2` + `SIGQUIT 0x4`)과 `kill -INT` 생존 및 `kill -TERM` `143`, `SIGSTOP`/`SIGCONT` 의 `S -> T -> S`, `set -m` 그룹 `kill -TERM -- -PGID`, `kill -0 $$` (`0`) 대 `9999999` (`ESRCH`), `trap` 일꾼의 `kill -TERM`(`CLEANED`, `0`, 임시 파일 삭제) 대 `kill -KILL`(`137`, 임시 파일 잔류), C 프로그램의 `sigaction(SIGKILL/SIGSTOP) -> EINVAL(22)`, `sigprocmask` 차단 중 3회 전송 -> 해제 시 1회 전달(`count=0 -> 1`), `fork`+`execl("/bin/sh")` 뒤 `SigIgn 0x801`(`SIGUSR2` 유지)과 `SigCgt 0x10002`(`SIGUSR1` `0x200` 초기화), `WIFEXITED=1 code=0` 대 `WIFSIGNALED=1 sig=15` 를 직접 확인.
- **독립 사실 재대조**: 별도 `research` 에이전트가 37개 파일과 1차 출처(`man7.org` 14쪽, GNU Bash Manual, `systemd.kill(5)` v262, Docker/Kubernetes 공식 문서) 및 호스트 실측을 교차 감사. 필수 수정(모형 `canSetDisposition` `SIGKILL`/`SIGSTOP` 기본 동작 지정 포함 거부 및 `deliverSignal` 무시-차단 순서/`T` 상태 분기, 장면 화살표/톤/열 정렬 정교화, `docker stop -s`/`--signal` 대 `docker run --stop-signal` 구분, `SigIgn 0x7` 상속 `SIGHUP` 및 `execve` `/bin/sh` `0x801`/`0x10002` 설명 보강, 조사 정정)과 다듬기(퀴즈 정답 분포 균등화, `pause()` 경합 주석, `exec ./app` 처리기 주의, 규칙 6 범례 알약/예시 보강)를 모두 반영.
- **옛 파일 및 CSS 정리**: `src/animations/signals/`, `src/content/os/linux-signals.{ko.mdx,en.mdx,quiz.ts}`, `src/app/globals.css` 의 미사용 `.stage-sig-edge` ~ `.stage-sig-cell--zombie` 규칙(84줄, `registry-demo.tsx` 가 쓰는 `.stage-sig-term*` 은 유지), `DESIGN.md` 의 옛 시그널 장면 줄 삭제. `src/content/os/{page-faults-and-demand-paging,thrashing-and-oom}.{ko,en}.mdx` 링크를 새 레슨 주소로 갱신. `src/content/catalog.test.ts`, `src/lib/home-table.test.ts`, `e2e/smoke.spec.ts` 를 갱신해 목차 트리 시험을 `systemd-units` 로 옮기고(`"시스템 펼치기"` `exact: true`), 옛 주소 시험에 `/learn/os/linux-signals/` 추가. `domain-contract.md` 의 `OS-007` 과 `CASE-060 ~ 062` 갱신.
- **검증**: `npm run format` 뒤 최종 `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 280파일 2,253건, 훅 31건, 정적 빌드 665쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 건너뛰고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 검증: (1) 새 장면 6개 `e2e/stage.spec.ts` **12/12 통과(13.4초)**, (2) 첫 `e2e:changed` 에서 잡힌 목차 트리 `"시스템 펼치기"` strict mode 중복과 모바일 `signal-exit-status-128` `/` 연속 인라인 코드 줄바꿈(`CASE-025`)을 고쳐 재빌드 뒤 `E2E_WORKERS=3 E2E_SLUGS="os/linux-signals-and-defaults,os/kill-targets-and-permissions,os/job-control-and-process-groups,os/signal-handlers-and-safety,os/graceful-shutdown-and-pid1,os/signal-exit-status-128,os/page-faults-and-demand-paging,os/thrashing-and-oom" scripts/light.sh npm run e2e:changed` **172 통과, 10 건너뜀, 실패 0(3.3분)** 통과. (3) `/learn/os/linux-signals/` 묶음 쪽(하단 `레슨 233개`)과 새 장면 6개 데스크톱/모바일/영문 스크린샷 21장을 육안 검수해 발견한 `signal-handlers-and-safety` 교착 단계 대기 흐름 화살표 색(`done` -> `idle`)을 보정, 재빌드(`verify` 통과) 뒤 `stage.spec.ts` **2/2 통과(2.7초)** 및 재촬영 2장을 육안 확인.
- **다음**: 3차 운영체제 열다섯째 묶음 **systemd 와 유닛**(`systemd-units`, v1.37.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-24 - 리눅스 파일 권한과 umask 를 언어 없는 작은 레슨 여섯 편으로 나눔 (v1.35.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.34.0` inode 와 링크 뒤를 이어 3차 운영체제 열셋째 묶음 **리눅스 파일 권한과 umask**(`linux-permissions`)를 `plans/0006` 4절 규칙대로 자바(`PosixFilePermission`, `PosixFilePermissions`, `AccessDeniedException`, `Files.get/setPosixFilePermissions`)와 특정 언어 없이 개념 중심 작은 레슨으로 나눔.
- **나눈 레슨 6편 (`src/content/os/linux-permissions.group.ts`, id `permissions`, 옛 slug `linux-permissions`, `os > linux > filesystem`)**: ls -l 읽기와 9개 권한 비트(`ls-and-mode-bits`), 한 부류만 본다: 커널의 권한 검사 순서(`permission-check-order`), 디렉터리의 r, w, x 와 파일 삭제 권한(`directory-rwx-and-delete`), 8진수 권한 계산과 기호 모드 chmod(`numeric-and-symbolic-chmod`), umask: 빼기가 아니라 비트를 끄는 마스크(`umask-bit-masking`), 특수 비트: setuid, setgid, sticky 와 해제 함정(`special-bits-suid-sgid-sticky`). **28/54 완료**(작은 레슨 201편, 공개 레슨 총 **228개**). 옛 주소 `/learn/os/linux-permissions/` 는 묶음 쪽(`/learn/os/linux/filesystem/permissions/`)을 보여 준다. 자바, 파이썬, 특정 언어 이름 0건(bash 와 coreutils 는 출처 실측 환경 줄에만 기록).
- **공용 모형과 장면 6개**: `src/animations/ls-and-mode-bits/{model.ts,model.test.ts}` 공용 권한 시뮬레이션 모형(`formatMode`, `formatOctal`, `decodeNineBits`, `checkAccess`, `walkPath`, `canDeleteInDir`, `applyUmask`, `applySymbolic`, `applyNumericChmod`)으로 `ls -l` 10글자와 `s`/`S`/`t`/`T`, `root`(`CAP_DAC_OVERRIDE`) 실행 비트 예외, 단일 부류 검사(내려감 없음), 경로 길목별 `x` 검사, 디렉터리 삭제와 `sticky` `EPERM`, `umask` 비트 마스킹 대 잘못된 빼기, 기호 모드 대상 생략 `umask` 적용, GNU `chmod` 디렉터리 3~4자리 `setuid`/`setgid` 보존을 단위 시험 5건으로 검증. `@/components/stage` 만 써서 장면 6개(시나리오 각 2개, 두 언어, 두 캔버스 960x540, 400x460)를 새로 그림.
- **호스트 실측 (Linux 6.18.58.1-WSL2, Ubuntu 24.04.4 LTS, GNU coreutils 9.4, bash 5.2.21)**: `chmod 0060 own` 소유자 읽기 거부(`Permission denied`), `rdir(0400)` `ls` 이름 출력 대 `ls -l` `-?????????` 및 `cat` 거부, `xdir(0100)` `ls` 거부 대 `cat` 성공, `wdir(0600)` `touch`/`rm` 모두 거부, `rodir(0555)+f(0666)` 내용 덧붙이기 성공 대 `rm` 거부, `okdir(0700)+f(0000)` `cat` 거부 대 `rm -f` 성공, 기호 모드(`u+x`, `g-w`, `o=`, `u=rw,g=r,o=`)와 `(umask 022; chmod 444 sm; chmod +w sm) -> 644`, `umask 022/027/033` 별 파일(`644/640/644`)과 디렉터리(`755/750/744`) 및 `(umask 027; bash -c "umask") -> 0027`, `/usr/bin/passwd(4755)`/`/tmp(1777)`/`/etc/shadow(640)`, `4644(-rwSr--r--)`/`1776(drwxrwxrwT)`, `sgdir(2755) -> chmod 1777 -> 3777(drwxrwsrwt) -> chmod 00755 -> 755(drwxr-xr-x)`, 심볼릭 링크 `chmod 644 slink` 의 `target` 변경을 직접 확인.
- **독립 사실 재대조**: 별도 `research` 에이전트가 35개 파일(한영 본문 12편, 퀴즈 24문항, 장면 6개, 공용 `model.ts`, `linux-permissions.group.ts`, `linux-path-resolution` 갱신 링크)과 20개 1차 출처(`man7.org` 15쪽, GNU Coreutils Manual 5쪽)를 원문 대조. 필수 수정 5건(영문 `special-bits-suid-sgid-sticky` 미번역 라벨 5곳 번역, GNU `chmod` `=755` 를 앞 등호 숫자 모드로 정정 및 `3777` 에서 `g-s` 한계 구분, `permission-check-order` 범례 파란색/화살표/`alice` 보강, `directory-rwx-and-delete` 미실행/거부 화살표와 `umask-bit-masking` 부모/자식 화살표 흐름 수정, 좁은 화면 화살표 간격 및 텍스트 축약)과 다듬기 4건(조사 `rdir 을`/`mkdir(1) 은`/`newdir 을`, `그 밖`/`others` 용어 통일, `ls -l` ASCII 정렬, `newgrp dev` 주 그룹 설명) 모두 반영.
- **옛 파일 및 CSS 정리**: `src/animations/linux-permissions/`, `src/content/os/linux-permissions.{ko.mdx,en.mdx,quiz.ts}`, `src/app/globals.css` 의 미사용 `.stage-perm-*` 와 `.stage-bit*` 규칙(150줄), `DESIGN.md` 의 옛 리눅스 권한 장면 줄 삭제. `src/content/os/linux-path-resolution.{ko,en}.mdx` 링크를 `/learn/os/linux/filesystem/permissions/` 로 갱신. `src/content/catalog.test.ts`, `src/lib/home-table.test.ts`, `e2e/smoke.spec.ts` 를 새 묶음 구조에 맞게 갱신하고 `#anim-2` 주소 시험을 `windows-paths` 로, 목차 트리 시험을 `linux-signals` 로 옮겼으며 옛 주소 시험에 `/learn/os/linux-permissions/` 추가. `domain-contract.md` 의 `OS-004`, `CASE-030`, `CASE-031` 갱신.
- **검증**: `npm run format` 뒤 `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 274파일 2,217건, 훅 31건, 정적 빌드 651쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 건너뛰고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 검증: (1) 새 장면 6개 `e2e/stage.spec.ts` **12/12 통과(11.3초)**, (2) 첫 `e2e:changed` 에서 4단계 갈피의 `리눅스` 링크 strict mode 중복 1건(`e2e/smoke.spec.ts:2953`)을 `exact: true` 로 고치고 포맷/린트 확인 뒤 최종 `E2E_WORKERS=3 E2E_SLUGS="os/ls-and-mode-bits,os/permission-check-order,os/directory-rwx-and-delete,os/numeric-and-symbolic-chmod,os/umask-bit-masking,os/special-bits-suid-sgid-sticky,os/linux-path-resolution,os/windows-paths" scripts/light.sh npm run e2e:changed` **181 통과, 7 건너뜀, 실패 0(3.4분)** (새 6편과 이웃 2편 `stage.spec.ts`, 651쪽 전체 HTML 정적 검사, 홈/탐색/옛 주소/스모크 포함). `/learn/os/linux-permissions/` 묶음 쪽(하단 `레슨 228개`)과 새 장면 6개 데스크톱/모바일 스크린샷(영문 포함)을 육안 확인.
- **다음**: 3차 운영체제 열넷째 묶음 **리눅스 프로세스와 시그널**(`linux-signals`, v1.36.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-24 - inode 와 링크를 언어 없는 작은 레슨 다섯 편으로 나눔 (v1.34.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.33.0` 파일 서술자와 파이프 뒤를 이어 3차 운영체제 열둘째 묶음 **inode 와 링크**(`linux-inode-links`)를 `plans/0006` 4절 규칙대로 자바(`Files.createLink`, `createSymbolicLink`, `isSameFile`, `NOFOLLOW_LINKS`, `fileKey`, `ATOMIC_MOVE`, `Map<String, Long>`, GC 비유)와 특정 언어 없이 개념 중심 작은 레슨으로 나눔.
- **나눈 레슨 5편 (`src/content/os/linux-inode-links.group.ts`, id `inode-links`, 옛 slug `linux-inode-links`, `os > linux > filesystem`)**: 이름은 파일 밖에: 디렉터리 표와 inode(`inode-and-directory-table`), 하드 링크: 같은 inode 에 이름 하나 더(`hard-links-and-link-count`), rm 이 지우는 것: unlink 와 열린 채 지운 파일(`unlink-and-deleted-open-files`), 심볼릭 링크: 경로 파일, 매달린 링크, 끝 슬래시 함정(`symbolic-links-and-traps`), 이름 바꾸기와 바꿔치기: rename, current 배포, 로그 교체(`rename-atomic-replace-and-logrotate`). **27/54 완료**(작은 레슨 195편, 공개 레슨 총 **223개**). 옛 주소 `/learn/os/linux-inode-links/` 는 묶음 쪽(`/learn/os/linux/filesystem/inode-links/`)을 보여 준다. 자바, 파이썬, 특정 언어 이름 0건(C 와 셸은 출처 실험 환경 줄에만 기록).
- **공용 모형과 장면 5개**: `src/animations/inode-and-directory-table/{model.ts,model.test.ts}` 공용 `MiniFs` 엔진으로 이름표·inode·블록 분리와 삭제 뒤 번호 재사용, 고정 inode 한도 `ENOSPC`, 하드 링크 링크 수·디렉터리 `2+N`·`EPERM`/`EEXIST`/`EXDEV`, 열린 채 `unlink` 의 `df`/`du` 불일치와 `truncate`, 심볼릭 링크 별도 inode·매달린 링크 `O_CREAT`·상대 경로 기준·40회 초과 `ELOOP`, `rename` 원자 교체와 같은 inode 무동작을 단위 시험 6건으로 검증. `@/components/stage` 만 써서 장면 5개(시나리오 각 2개, 두 언어, 두 캔버스 960x540, 400x460)를 새로 그림.
- **호스트 실측 (Linux 6.18.58.1-WSL2, Ubuntu 24.04.4 LTS, GNU coreutils 9.4, GNU sed 4.9, bash 5.2.21, glibc 2.39, gcc 13.3)**: `ls -li`/`stat -c` 및 `f1` 삭제 뒤 `f2` 동일 inode(`2112958`) 재사용, `/etc/mke2fs.conf` `inode_ratio=16384` 와 `dir_nlink`, `du --inodes`, `ln a.txt b.txt` 뒤 `du -k -c` 4 KiB 1회 계산과 `ctime` 만 갱신·`mtime` 유지, 디렉터리 링크 수 `2 -> 5`, 디렉터리 `ln` 거절·`EEXIST`·`/tmp`(ext4) 대 `/dev/shm`(tmpfs) `EXDEV(18)`·`protected_hardlinks=1`·`protected_symlinks=1`, `exec 7>>app.log` + `rm app.log` 뒤 `/proc/$$/fd/7 (deleted)` `links=0 size=4096`·`cp` 복구·`: >` `size=0` 즉시 회수, ext4 심볼릭 링크 `59B blocks=0` 대 `60B blocks=8`, 상대 경로 실패와 `ln -srf`, 매달린 링크 `>` 새 파일 생성 대 GNU `cp` 거절, 40회 통과 대 41회 `ELOOP(40)`, GNU `rm` 끝 슬래시 5종(`rm -rf dl/` 종료 코드 `0` 무오류 삭제), `sed -i` 새 inode 교체·하드 링크 보존 및 `--follow-symlinks`, `mv --no-copy` `EXDEV`, 같은 inode 두 이름 `rename` 무동작, 배포 `current` `-n` 누락(`rel/1/2`) 대 `ln -sfn` 과 `mv -T`, `copytruncate` 에서 `O_APPEND` 없음(`00 00 00 00 00 72 65 71 32 0a`, 10B) 대 있음(`72 65 71 32 0a`, 5B)을 직접 확인.
- **독립 사실 재대조**: 별도 `research` 에이전트가 34개 파일(한영 본문 10편, 퀴즈 20문항, 장면 5개, `MiniFs`, `linux-inode-links.group.ts`, `linux-path-resolution` 갱신 링크)과 38건 이상 1차 출처(man7.org 26쪽, Linux Kernel v6.12 문서 `ext4/{directory,inodes,ifork}.html`·소스 `fs/d_path.c`·`fs/overlayfs/inode.c`, GNU coreutils v9.7 `force-link.c`, Vim `options.txt`, Microsoft Learn 7쪽)를 원문 대조. 필수 수정 5건(Vim 태그 404 `v9.1.0` -> `v9.1.0000`, `fs.protected_symlinks=1` 디렉터리 주인 예외와 한영 일치, 좁은 화면 `Pill`/`Block` 폭 단축, `열므로` -> `여므로`, `rename(2) 으로`·`/proc/.../fd/3 으로`·`dl/` 받침 조사 통일)과 정밀도 다듬기 6건(`fs.protected_hardlinks=1` 비일반·setgid 실행 보강, GNU `grep -r` 인자 예외, NTFS 추가 1,023개/총 1,024항목, 장면 1 `B500`~`B503`·여유 줄 범례, `MiniFs` `#13`/`#14` 연동 및 `wire0Broken`·`Cross` 정리, `20 GiB`·`0 blk`·`copytruncate` 16진 바이트 한영 일치)을 모두 반영. 스크린샷 육안 검수에서 잡은 모바일 두 장면(`hard-links-and-link-count`, `symbolic-links-and-traps`) 화살표-라벨 스침을 직선 화살표와 하단 라벨로 다듬고 재촬영해 확인.
- **옛 파일 정리**: `src/animations/inode-links/`, `src/content/os/linux-inode-links.{ko.mdx,en.mdx,quiz.ts}`, `DESIGN.md` 의 옛 `OS-020` 장면 줄 삭제. 이웃 레슨 `src/content/os/linux-path-resolution.{ko,en}.mdx` 링크를 `/learn/os/linux/filesystem/inode-links/` 로 갱신. `src/content/catalog.test.ts`, `src/lib/home-table.test.ts`, `e2e/smoke.spec.ts` 를 새 묶음 구조에 맞게 갱신하고 옛 주소 시험에 `/learn/os/linux-inode-links/` 추가. `domain-contract.md` 의 `OS-020` 과 `CASE-280 ~ 284` 갱신.
- **검증**: `npm run format` 뒤 최종 `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 268파일 2,187건, 훅 31건, 정적 빌드 637쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 건너뛰고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 검증: (1) 새 장면 5개 `e2e/stage.spec.ts` **10/10 통과(10.3초)** 및 모바일 수정 2장면 재검증 **4/4 통과(5.8초)**, (2) 최종 `E2E_WORKERS=3 E2E_SLUGS="os/inode-and-directory-table,os/hard-links-and-link-count,os/unlink-and-deleted-open-files,os/symbolic-links-and-traps,os/rename-atomic-replace-and-logrotate,os/linux-path-resolution" scripts/light.sh npm run e2e:changed` **176 통과, 10 건너뜀, 실패 0(2.9분)** (새 5편과 이웃 1편 `stage.spec.ts` 12/12, 637쪽 전체 HTML 정적 검사, 홈/탐색/옛 주소/스모크 포함). `test-results/screens/{desktop,mobile}-home.png`(`레슨 223개`), `/learn/os/linux-inode-links/` 묶음 쪽, 새 장면 5개 데스크톱/모바일 스크린샷과 재촬영 4장을 육안 확인.
- **다음**: 3차 운영체제 열셋째 묶음 **리눅스 권한**(`linux-permissions`, v1.35.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-23 - 파일 서술자와 파이프를 언어 없는 작은 레슨 다섯 편으로 나눔 (v1.33.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.32.0` 리눅스 디렉터리와 마운트 뒤를 이어 3차 운영체제 열한째 묶음 **파일 서술자와 파이프**(`linux-fd-pipes`)를 `plans/0006` 4절 규칙대로 자바(`ProcessBuilder`, `ProcessBuilder.Redirect`, `redirectErrorStream`, `startPipeline`), 파이썬, 특정 언어 없이 개념 중심 작은 레슨으로 나눔.
- **나눈 레슨 5편 (`src/content/os/linux-fd-pipes.group.ts`, id `fd-pipes`, 옛 slug `linux-fd-pipes`, `os > linux > io`)**: 파일 서술자: 번호표와 열린 파일 설명(`file-descriptors-and-open-table`), 리다이렉션: 셸이 실행 전에 fd 표를 고치는 법(`shell-redirection-and-dup2`), 순서가 중요하다: `> out 2>&1` 대 `2>&1 > out`(`redirection-order-and-2-to-1`), 파이프: 셸의 연결, EOF, SIGPIPE, 버퍼 막힘(`unix-pipes-eof-and-sigpipe`), fork, exec 와 close-on-exec: fd 가 살아남을 때와 닫힐 때(`fork-exec-and-close-on-exec`). **26/54 완료**(작은 레슨 190편, 공개 레슨 총 **219개**). 옛 주소 `/learn/os/linux-fd-pipes/` 는 묶음 쪽(`/learn/os/linux/io/fd-pipes/`)을 보여 준다. 자바, 파이썬, 특정 언어 이름 0건(C 와 셸은 출처 실험 환경 줄에만 기록).
- **공용 모형과 장면 5개**: `src/animations/file-descriptors-and-open-table/{model.ts,model.test.ts}` 공용 `FdKernel` 엔진으로 최소 빈 번호 할당과 `RLIMIT_NOFILE` `EMFILE`, 3계층 열린 파일 설명(OFD) 오프셋 공유(`open` 두 번 `"BBAA"` 대 `dup` `"AAAABB"` 와 `fork` `"child parent"`), `dup2` 의 `FD_CLOEXEC` 해제 및 `oldfd == newfd` 무동작, `dup3` 의 `O_CLOEXEC` 설정과 `oldfd == newfd` `EINVAL`, 파이프 읽는 끝/쓰는 끝 참조 카운트(`EOF`, `BLOCKED`, `EBADF`, `SIGPIPE`, `EAGAIN`), `fork` 상속과 `execve` 의 `FD_CLOEXEC` 자동 닫기를 단위 시험 6건으로 검증. `@/components/stage` 만 써서 장면 5개(시나리오 각 2개, 두 언어, 두 캔버스 960x540, 400x460)를 새로 그림.
- **호스트 실측 (Linux 6.18.58.1-WSL2, Ubuntu 24.04.4 LTS, bash 5.2.21, dash, glibc 2.39, gcc 13.3)**: `close(0)` 뒤 `open("/dev/null")` -> `0`; `open` 두 번 `"BBAA"`(4B) 대 `dup` `"AAAABB"`(6B) 대 `fork` `"child parent"`(12B); 호스트 기본 `RLIMIT_NOFILE` `10240 / 1048576`, 한도 `8` 에서 `errno=24` (`EMFILE`); `> out1.txt 2>&1` 대 `2>&1 > out2.txt`; `/bin/sh` (`dash`) 의 `&>` 백그라운드 실행과 `0`바이트 파일; `sort f > f` `0`바이트 대 `sort -o f f`; `chmod 0400` 파일에 `touch ran.flag > ro.txt` 실행 전 `Permission denied` (`ran.flag` 미생성); `exec 3> log.txt` 의 `/proc/$$/fd/3` 확인; `pipe()` `(3, 4)`, `F_GETPIPE_SZ = 65536`, 비차단 채우기 `65,536`B 뒤 `errno=11` (`EAGAIN`); `readlink /proc/self/fd/1` 과 `/proc/self/fd/0` 의 같은 `pipe:[173630]`; `yes | head -n 1` 의 `PIPESTATUS=141 0`, `pipefail` `141`, `SIGPIPE` 무시 시 `errno=32` (`EPIPE`); 자식의 파이프 쓰는 끝 누수로 200ms `poll` 시간 초과 뒤 닫으면 즉시 `read=0` (`EOF`); `O_CLOEXEC` (`c3=3 cloexec=1`, `c4=4 cloexec=0`), `dup2(c3, 5)` 의 `cloexec=0` 해제, `fork + execl` 뒤 `fd 3` `EBADF(9)` 대 `fd 4` 유지(`0`)를 직접 확인.
- **독립 사실 재대조**: 별도 `research` 에이전트가 37개 파일(한영 본문 10편, 퀴즈 20문항, 장면 5개, `FdKernel`, `linux-fd-pipes.group.ts`)과 1차 출처(`open(2)`, `dup(2)`, `pipe(2)`, `pipe(7)`, `fork(2)`, `execve(2)`, `fcntl(2)`, `close(2)`, `getrlimit(2)`, `proc_pid_fd(5)`, `signal(7)`, `bash(1)`, POSIX Shell Command Language 2.7/2.9.2)를 원문 대조. 필수 수정 5건(`redirection-order-and-2-to-1` 1단계 `fd 2` 미사용 선 숨김, `fork-exec-and-close-on-exec` 0단계 두 자식 모두 공유 OFD 연결, `unix-pipes-eof-and-sigpipe` `CASE-028` 단계 링크 시나리오 일치 `W=2 로 남습니다([1단계])`, 한국어 받침 조사 7곳, `dup2(oldfd, oldfd)` 무동작과 `dup3` `EINVAL` 조건 명시)과 정밀도 다듬기 10건(`FdKernel.dup3()` 메서드 추가, `EMFILE` 단계 `log.txt` 중립톤 및 `open("more.txt")` 표기, `w-trap` 화살표 출발지 분기, `fork 직후` 표기, 보라색 `ls` 범례 추가, 묶음 명령 `/bin/echo` 명시, `dup3 는 켬` 정리, `redirection-order` 와 `buildLeakSigpipe` 의 `FdKernel` 구동 전환, `pipefail` 가장 오른쪽 비0 종료 상태 명시, 모바일 `Pill` 길이 다듬기)을 모두 반영.
- **옛 파일 및 CSS 정리**: `src/animations/linux-fd/`, `src/content/os/linux-fd-pipes.{ko.mdx,en.mdx,quiz.ts}`, `src/app/globals.css` 의 미사용 `.stage-fd-*` 규칙(76줄), `DESIGN.md` 의 옛 서술자 표 장면 줄 삭제. 이웃 레슨 `src/content/network/{socket-descriptor,close-wait}.{ko,en}.mdx` 링크를 `/learn/os/file-descriptors-and-open-table/` 로 갱신. `src/content/catalog.test.ts`, `src/lib/home-table.test.ts`, `e2e/smoke.spec.ts` 를 새 묶음 구조에 맞게 갱신하고 옛 주소 시험에 `/learn/os/linux-fd-pipes/` 추가. `domain-contract.md` 의 `OS-006`, `CASE-041 ~ 043` 갱신 및 `CASE-494 ~ 495` 추가.
- **검증**: `npm run format` 뒤 `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 265파일 2,192건, 훅 31건, 정적 빌드 625쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 건너뛰고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 검증: (1) 새 장면 5개 `e2e/stage.spec.ts` **10/10 통과(11.1초)**, (2) `E2E_WORKERS=3 E2E_SLUGS="os/file-descriptors-and-open-table,os/shell-redirection-and-dup2,os/redirection-order-and-2-to-1,os/unix-pipes-eof-and-sigpipe,os/fork-exec-and-close-on-exec,network/socket-descriptor,network/close-wait" scripts/light.sh npm run e2e:changed` **186 통과, 10 건너뜀, 실패 0(3.2분)** (새 5편과 이웃 2편 `stage.spec.ts` 14/14, 625쪽 전체 HTML 정적 검사, 홈/탐색/옛 주소/스모크 포함). `test-results/screens/{desktop,mobile}-home.png`(`레슨 219개`), `/learn/os/linux-fd-pipes/` 묶음 쪽, 새 장면 5개 데스크톱/모바일 스크린샷 **26장**을 육안 확인.
- **다음**: 3차 운영체제 열둘째 묶음 **inode 와 링크**(`linux-inode-links`, v1.34.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-23 - 리눅스 디렉터리와 마운트를 언어 없는 작은 레슨 다섯 편으로 나눔 (v1.32.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.31.0` 메모리 매핑과 mmap 뒤를 이어 3차 운영체제 열째 묶음 **리눅스 디렉터리와 마운트**(`linux-directories`)를 `plans/0006` 4절 규칙대로 자바(`File.listRoots`, `java.io.tmpdir`, `Map<String, FileSystem>`, `Path.normalize`, `toRealPath`)와 특정 언어를 빼고 개념 중심 작은 레슨으로 나눔.
- **나눈 레슨 5편 (`src/content/os/linux-directories.group.ts`, id `directories`, 옛 slug `linux-directories`, `os > linux > filesystem`)**: 나무 하나: 왜 리눅스에는 C: 드라이브가 없나(`single-root-tree`), 주요 디렉터리: /, /etc, /usr, /var, /home, /run(`fhs-key-directories`), 디스크가 아닌 곳: /proc, /sys, /dev, tmpfs(`virtual-filesystems`), 마운트: 파일 시스템을 붙이고 떼기(`mount-and-mount-points`), 경로 해석: 커널이 이름을 한 조각씩 따라가는 법(`linux-path-resolution`). **25/54 완료**(작은 레슨 185편, 공개 레슨 총 **215개**). 옛 주소 `/learn/os/linux-directories/` 는 묶음 쪽(`/learn/os/linux/filesystem/directories/`)을 보여 준다. 자바, 파이썬, 특정 언어 이름 0건.
- **공용 모형과 장면 5개**: `src/animations/mount-and-mount-points/{model.ts,model.test.ts}` 공용 `VfsModel` 엔진으로 단일 루트 마운트 표(최장 접두사 매칭), 비어 있지 않은 마운트 지점 가림과 `umount` 복원, 하위 경로 포함 사용 중 `EBUSY`, 절대/상대 경로 해석, 마운트 지점 건너기, `/.. == /`, 상대/절대 심볼릭 링크 확장과 `/a/link/.. -> /x/y`, `stat` 대 `lstat`(`followFinal`), `ENOENT`/`ENOTDIR`/`EACCES`, 40회 통과 대 41회 `ELOOP` 경계를 단위 시험 4건으로 검증. `@/components/stage` 만 써서 장면 5개(시나리오 각 2개, 두 언어, 두 캔버스 960x540, 400x460)를 새로 그림. 첫 `stage.spec.ts` 실행에서 잡힌 1건(`virtual-filesystems` 모바일 영어 `live process/kernel info` 상자 넘침)을 `live proc/kernel info` 로 줄여 10/10 통과.
- **호스트 관찰 (Linux 6.18.58.1-WSL2, Ubuntu 24.04.4 LTS, glibc 2.39)**: `findmnt` 계층(`/dev/sdd` `ext4`, `devtmpfs`, `proc`, `sysfs`, `tmpfs`), usrmerge(`/bin`, `/sbin`, `/lib` 심볼릭 링크 통합), `stat -c "size=%s" /proc/self/status` = `0`, `cat /proc/self/status` (`Name: cat`) 대 `head /proc/self/status` (`Name: head`), `/sys/class/net/lo -> ../../devices/virtual/net/lo`, `/dev/null`(`1, 3`, 쓰기 버림, 읽기 `0`B EOF)과 `/dev/zero`(`1, 5`), `/proc/mounts`, `/..` 와 `/` 의 동일 inode, `realpath a/link/..` -> `.../x/y`, `ENOENT(2)`/`ENOTDIR(20)`/`EACCES(13)`/`ELOOP(40)`, `stat -L` 심볼릭 링크 사슬 40회 성공 대 41회 `Too many levels of symbolic links` (`ELOOP`)를 직접 확인.
- **독립 사실 재대조**: 별도 `research` 에이전트가 33개 파일(한영 본문 10편, 퀴즈 20문항, 장면 5개, `VfsModel`, `linux-directories.group.ts`)과 1차 출처(`hier(7)`, FHS 3.0, `mount(8)`, `umount(8)`, `umount(2)`, `fstab(5)`, `findmnt(8)`, `path_resolution(7)`, `stat(2)`, `realpath(3)`, `proc(5)`, `tmpfs(5)`, `null(4)`, Linux Kernel v6.12 `proc.html`, `sysfs.html`, `vfs.html`, `drivers/base/Kconfig`)를 원문 대조. 필수 수정 6건(`/proc/self` 의 `"매직 심볼릭 링크"` -> `"동적 심볼릭 링크"` 정정, 퀴즈 영어 오타 `unmounts succeeds` -> `umount succeeds`, 경로 해석 표에 `/` 절대 심볼릭 링크 대상 규칙 추가, `TMPDIR` 미설정 기본 `/tmp` 설명 정정, `linux-path-resolution` 시나리오 1 `ENOENT` 와 `ENOTDIR` 단계 분리 및 `ELOOP` 입력 정렬, `proc 으로` 와 `..` 받침 통일)과 정밀도 다듬기 8건(`fhs-key-directories` 0단계 `/var/tmp` `draft.tmp`, `../../../etc/hostname` 으로 실제 `/..` 경유, `/etc` 실행 바이너리 표기, `mount-and-mount-points` 어두운 회색 범례 추가, Q3 `디렉터리 /x/y/z` 명시, 조사 붙임과 모바일 `Pill` 여백, `VfsModel` 미사용 필드 삭제와 하위 경로 `EBUSY` 및 `EACCES` 추적 기록)을 모두 반영.
- **옛 파일 정리**: `src/animations/linux-paths/` 와 `src/content/os/linux-directories.{ko.mdx,en.mdx,quiz.ts}` 삭제, `DESIGN.md` 의 옛 리눅스 경로 장면 줄 제거, `domain-contract.md` 의 `OS-002`, `CASE-020`, `CASE-021` 갱신 및 `CASE-491 ~ 493` 추가, `src/content/catalog.test.ts` 와 `src/lib/home-table.test.ts` 를 새 묶음 구조에 맞게 갱신, `e2e/smoke.spec.ts` 에서 옛 `linux-directories` 재생기 시험과 목록 제거, `#anim-2`/목차/갈피 시험을 `linux-permissions` 로 옮기고 옛 주소 시험에 `/learn/os/linux-directories/` 추가. 아직 나누지 않은 옛 레슨(`linux-inode-links`, `linux-permissions`, `windows-paths`)의 `/learn/os/linux-directories/` 링크는 묶음 쪽으로 이어지게 유지.
- **검증**: `npm run format` 뒤 `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 260파일 2,168건, 훅 31건, 정적 빌드 613쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 건너뛰고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 검증: (1) 새 장면 5개 `e2e/stage.spec.ts` **10/10 통과(10.6초)**, (2) `E2E_WORKERS=3 npm run e2e:changed`(`e2e/smoke.spec.ts` 변경으로 전체 684건 스윕 실행) **674 통과, 7 건너뜀(32.1분)** 중 새 묶음 구조로 실패한 2개 테스트(홈 표 갈피 `파일 시스템 > 리눅스 디렉터리와 마운트`, `CASE-024` 링크 `exact: true`)만 수정한 뒤 해당 4개 데스크톱/모바일 스펙 **4/4 통과(7.3초)**. `test-results/screens/{desktop,mobile}-home.png`(`레슨 215개`), `/learn/os/linux-directories/` 묶음 쪽, 새 장면 5개 데스크톱/모바일 스크린샷 26장을 육안 확인.
- **다음**: 3차 운영체제 열한째 묶음 **파일 서술자와 파이프**(`linux-fd-pipes`, v1.33.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-23 - 메모리 매핑과 mmap 을 언어 없는 작은 레슨 여섯 편으로 나눔 (v1.31.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.30.0` 페이지 교체 뒤를 이어 3차 운영체제 아홉째 묶음 **메모리 매핑과 mmap**(`mmap`)을 `plans/0006` 4절 규칙대로 자바(`FileChannel.map`, `MappedByteBuffer`, `Arena`)와 특정 언어를 빼고 개념 중심 작은 레슨으로 나눔.
- **나눈 레슨 6편 (`src/content/os/mmap.group.ts`, id `mmap`, 옛 slug `mmap`)**: read 와 mmap: 복사하느냐, 붙이느냐(`read-vs-mmap`), MAP_SHARED 와 MAP_PRIVATE: 공유와 개인(`shared-and-private-mappings`), 페이지 캐시와 첫 접근 부재: 작은 부재, 큰 부재, 쓰기 알림(`page-cache-and-mmap-faults`), 쓰기 시 복사, 0 페이지, 그리고 fork(`copy-on-write-and-fork`), maps, smaps, 그리고 RSS 대 PSS 읽기(`maps-smaps-and-pss`), msync, munmap, 그리고 윈도우의 파일 매핑(`msync-munmap-and-windows`). **24/54 완료**(작은 레슨 180편, 공개 레슨 총 **211개**). 옛 주소 `/learn/os/mmap/` 는 묶음 쪽(`/learn/os/memory/mmap/`)을 보여 준다. 자바·파이썬·특정 언어 이름 0건(C 와 셸은 출처의 실험 환경 줄에만 기록).
- **공용 모형과 장면 6개**: `src/animations/read-vs-mmap/{model.ts,model.test.ts}` 공용 `MmapKernel` 및 `computePssComparison` 엔진으로 `MAP_SHARED` 큰 부재/쓰기 알림(`write-notify`)/`pread`/`msync(MS_ASYNC, MS_SYNC)`/`munmap` 캐시 유지, `MAP_PRIVATE` COW 익명 사본과 외부 `pwrite` 노출, 익명 0 페이지와 `fork` COW 및 단독 소유자 재사용(`wp_page_reuse`), 파일 축소 `SIGBUS` 와 `PROT_READ` 쓰기 `SIGSEGV`, `smaps` 1-PTE `Private_Clean` -> 2-PTE `Shared_Clean`(`Pss` 절반) 및 4프로세스 `RSS 64 kB` 대 `PSS 28 kB` 를 단위 시험 5건으로 검증. `@/components/stage` 만 써서 장면 6개(시나리오 각 2개, 두 언어, 두 캔버스 960x540, 400x460)를 새로 그림. `e2e/stage.spec.ts` 첫 실행에서 12/12 전부 통과했고, 데스크톱·모바일 스크린샷 30장 육안 검수에서 발견한 모바일 `read-vs-mmap` 의 닫힌 `fd` X 표시 글자 스침과 `page-cache-and-mmap-faults` 모바일 시나리오 단추 2줄 줄바꿈을 다듬고 재촬영해 확인.
- **실험(저장소 밖 C 프로그램 7종, Linux 6.18.58.1-WSL2, Ubuntu 24.04, ext4 `/tmp`, glibc 2.39, gcc 13.3)**: (1) `close(fd)` 뒤 `p[0]='K'` 정상 반영, 100B 파일 꼬리 쓰기 뒤 `size=100` 및 `tail100=0` 유지, `ftruncate(4096)` 뒤 `p[4096]` 접근 `SIGBUS(7)`, `PROT_READ` 쓰기 `SIGSEGV(11)`. (2) 따뜻한 캐시 속도 각 3회: 열린 16 KiB 1회 읽기 x 20,000번 `pread 7.39 / 7.16 / 7.33 ms` 대 `mmap+munmap 85.97 / 113.42 / 106.02 ms`(`pread` 약 12 ~ 16배 빠름), 32 MiB 4바이트 무작위 읽기 x 500,000번(PTE 예열 뒤) `pread 164.59 / 204.34 / 217.47 ms` 대 `mmap 5.28 / 5.75 / 6.54 ms`(`mmap` 약 31 ~ 36배 빠름). (3) 같은 8 KiB 파일 `rw-s` / `rw-p` 동시 매핑: `s[0]='X'` 는 `msync` 전 `pread` 에 `'X'`, `p[0]='Y'` 는 파일 유지, 외부 `pwrite(4096,'Z')` 가 미수정 `p[4096]` 에 `'Z'` 로 노출, 익명 `MAP_SHARED` `fork` 뒤 부모가 `'M'` 수신. (4) 8 KiB 냉각 파일 부재 3/3 동일: `before mincore=[0,0] Rss=0 kB` -> 첫 읽기 `maj+1` 뒤 `mincore=[1,1] Rss=8 kB`(readahead + `do_fault_around`) -> `p[4096]` 부재 `0` -> 첫 쓰기 `min+1`(쓰기 알림) -> 개인 첫 읽기 `min+1` -> 개인 쓰기 `min+1`. (5) 일반 권한 `/proc/self/pagemap` `fork` COW 3/3 동일: 익명 읽기 `present=1 excl=0 pfn=0x0` -> `'P'` `excl=1` -> `fork` `excl=0` -> 자식 `'C'` `min+1 excl=1` -> 부모 쓰기 전 `excl=1`, `'Q'` `min+1`(재사용); 부모 먼저 `'R'` 시 자식이 원본 유지 후 재사용. (6) `/proc/self/smaps` 3조건: 혼자 `rw-s`(`Rss 8 / Pss 8 / Shared_Clean 0 / Private_Clean 8`), 부모+자식 `rw-s`(`Rss 8 / Pss 4 / Shared_Clean 8 / Private_Clean 0`), 혼자 `rw-p` P0 쓰기(`Rss 8 / Pss 8 / Private_Clean 4 / Private_Dirty 4 / Anonymous 4`). (7) 32 MiB 더티 3회: `msync(MS_ASYNC)` `0.002 / 0.002 / 0.003 ms` 대 `msync(MS_SYNC)` `21.34 / 24.94 / 30.44 ms`, `munmap` 뒤 `mincore` `8,192 / 8,192` 전부 캐시 유지, 해제 주소 접근 `SIGSEGV(11)`.
- **독립 사실 재대조**: 별도 `research` 에이전트가 6편의 한영 본문, 24개 퀴즈, 6개 장면, 공용 모형, 원시 실험 출력, 1차 출처(Linux man-pages 12쪽, Linux Kernel v6.12 문서 3쪽 및 소스 `mm/memory.c`, `mm/vma.c`, OSTEP v1.10 23장, Microsoft Learn 3쪽)와 74개 단계 링크를 대조. 필수 수정 6건(32 MiB 배수 `31 ~ 35배` -> `31 ~ 36배`, 16 KiB 표 실행 순서 1:1 복원, 1편 Q4 의 루프 안 `close` 서술 정정, 1편 장면 0 4단계 미설명 `'K'`/`rw-` 변화 제거 및 한영 `pread` 일치, 5편 `smaps` `(+ Anonymous)` 중복 합산 오해 및 파일 `Private_Clean` 캐시 잔류 정정, 2·6편 장면 약어 `m2`/`m0` -> `map=2`/`map=0` 및 안내 보강)과 정밀도 다듬기 8건(`wp_page_shared` -> `wp_page_reuse` 일치, `vma_wants_writenotify` v6.12 `mm/vma.c` 원문 추가 확인, 32 MiB PTE 예열 및 `MAP_ANONYMOUS` 이식성 명시, 2편 스냅숏 대안·`/dev/zero (deleted)`·영문 서브라벨 정렬, 4편 OSTEP 일반 수요 0 채우기 대 리눅스 0 페이지 구분 및 `map=`/`e=` 안내, 5편 `maps` 6칸 표 분리 및 영문 범례 불릿 통일, 6편 `unlink(2)` 본문/출처 보강·`f1Tone` `"danger"` 정리·`0.002 ~ 0.003 ms`·양쪽 VMA `<Cross>`·윈도우 정리 화살표 제거, `mmap.group.ts` 한영 키워드 일치)을 모두 반영.
- **옛 파일 정리**: `src/animations/mmap/` 와 `src/content/os/mmap.*` 삭제, `DESIGN.md` 의 옛 메모리 매핑 장면 줄 제거, `fork-returns-twice`(`/learn/os/copy-on-write-and-fork/`)와 `lock-owner-death`(`/learn/os/shared-and-private-mappings/`) 링크 갱신, `domain-contract.md` 의 `OS-017` 과 `CASE-180 ~ 184`, `CASE-490` 갱신, `e2e/smoke.spec.ts` 옛 시험·목록 제거 및 옛 주소 시험에 `/learn/os/mmap/` 추가. 아직 나누지 않은 `linux-inode-links` 의 `/learn/os/mmap/` 링크는 묶음 쪽으로 이어지게 유지.
- **검증**: 첫 `e2e:changed` 에서 1건(`CASE-331` `maps-smaps-and-pss` 절 제목 `&lt;pid&gt;` 앵커 불일치)이 걸려 `` `/proc/pid/maps` `` 로 고치고 재빌드. 최종 `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 255파일 2,152건, 훅 31건, 정적 빌드 601쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 `E2E_WORKERS=3 npm run e2e:changed` 통과(**192 통과, 10 건너뜀, 실패 0, 3.8분**, 새 장면 6개와 이웃 2개 `stage.spec.ts` 16건, 601쪽 전체 HTML 정적 검사, 32쪽 OS 단일 스윕 포함). `test-results/screens/desktop-home.png`, `mobile-home.png` 의 `레슨 211개` 와 옛 묶음 쪽 및 장면 스크린샷 30장을 육안 확인.
- **다음**: 3차 운영체제 열째 묶음 **리눅스 디렉터리와 마운트**(`linux-directories`, v1.32.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-22 - 페이지 교체를 언어 없는 작은 레슨 일곱 편으로 나눔 (v1.30.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.29.0` 페이징과 주소 변환 뒤를 이어 3차 운영체제 여덟째 묶음 **페이지 교체**(`page-replacement`)를 `plans/0006` 규칙대로 언어와 프레임워크 없이 작은 레슨으로 나눔.
- **나눈 레슨 7편 (`src/content/os/page-replacement.group.ts`, id `replacement`, 옛 slug `page-replacement`)**: 빈 프레임이 없을 때: 참조열과 부재 세기(`page-fault-counting`), OPT: 미래를 아는 최적의 잣대(`opt-page-replacement`), FIFO 와 Belady 의 이상 현상(`fifo-and-belady-anomaly`), LRU: 최근을 보고 미래를 짐작하기(`lru-and-locality`), 시계 알고리즘과 리눅스 활성/비활성 목록(`clock-and-two-lists`), 더티 페이지, 워터마크, 회수와 swappiness(`dirty-pages-and-reclaim`), 작업 집합, 스래싱, 그리고 OOM killer(`thrashing-and-oom`). **23/54 완료**(작은 레슨 174편, 공개 레슨 총 **206개**). 옛 주소 `/learn/os/page-replacement/` 는 묶음 쪽을 보여 준다. 자바와 파이썬, 특정 언어 이름 0건(C 와 셸은 출처의 실험 환경 줄에만 기록).
- **공용 교체 모형과 장면 7개**: `src/animations/opt-page-replacement/{model.ts,model.test.ts}` 공용 정책 시뮬레이션 엔진으로 Belady 참조열(3/4/5칸 OPT `7/6/5`, FIFO `9/10/5`, LRU `10/8/5`, Clock `9/10/5`), 시계 참조열 `2 1 2 3w 1w 4 1 2 1 5`(OPT `5`, Clock `6` / `1` 되쓰기, LRU `6`, FIFO `7` / `2` 되쓰기), 50쪽/49칸 5회 순차 반복(LRU/FIFO `250` 부재 `0%` 대 OPT `54` 부재 `78.4%`), LCG 무작위 20,000건 중 FIFO 이상 현상 `21`건(`0.105%`), LCG 무작위 300건 LRU 스택 성질 위반 `0`건을 단위 시험 5건으로 검증. `@/components/stage` 만 써서 장면 7개(시나리오 각 2개, 두 언어, 두 캔버스 960x540, 400x460)를 새로 그림. `stage.spec.ts` 첫 실행에서 잡힌 모바일 상자 넘침 4곳(`fifo-and-belady-anomaly`, `lru-and-locality`, `thrashing-and-oom` 라벨 단축)을 수정해 14/14 통과했고, 7개 장면과 옛 묶음 쪽 스크린샷 30장(데스크톱 15장, 모바일 15장)을 육안 검수해 겹침과 잘림이 없음을 확인.
- **실험과 호스트 관찰(저장소 밖 C 프로그램 2종과 `/proc` 관찰, Linux 6.18.58.1-WSL2, Ubuntu 24.04, glibc 2.39, gcc 13.3)**: (1) 호스트 `/proc/meminfo` 와 `/proc/sys/vm/*` 실측(`MemTotal 12,248,948 kB`, `MemFree 4,920,744 kB`, `MemAvailable 8,279,928 kB`, `Cached 3,283,424 kB`, `Active(file) 2,230,360 kB`, `Inactive(file) 1,202,124 kB`, `SwapTotal 12,582,912 kB`, `swappiness=60`, `watermark_scale_factor=10`, `min_free_kbytes=45056`, `page-cluster=3`, `/sys/kernel/mm/lru_gen` 미노출). (2) 64 MiB(16,384쪽) 파일 페이지 캐시 깨끗한 페이지 대 더티 페이지 회수 각 3회(`unmap` 뒤 `POSIX_FADV_DONTNEED`): 깨끗한 페이지 버림 `0.97 / 1.39 / 1.98 ms`(`mincore` 상주 `16,384 -> 0`), `fsync` 없는 더티 `POSIX_FADV_DONTNEED` 는 `16,384`쪽 그대로 상주(`0`쪽 해제), `fsync` + `POSIX_FADV_DONTNEED` `39.05 / 39.61 / 44.16 ms`(약 20 ~ 40배, 상주 `16,384 -> 0`). (3) 64 MiB 냉각 무작위 재부재(`MADV_RANDOM`, `res0=0`) 대 상주 접근 각 3회: 냉각 재부재 `2,293.00 / 2,467.47 / 2,484.54 ms`(`minflt 0`, `majflt 16,384`) 대 상주 `0.39 / 0.41 / 0.42 ms`(`minflt 0`, `majflt 0`, 약 5,500 ~ 6,400배). (4) `setrlimit(RLIMIT_AS, 64 MiB)` 뒤 `mmap(128 MiB)` -> `MAP_FAILED`, `errno=12`(`ENOMEM`), `process_alive=1`.
- **독립 사실 재대조**: 별도 `research` 에이전트가 7편의 한영 본문, 28개 퀴즈, 7개 장면, 공용 엔진, 1차 출처(OSTEP v1.10 21, 22장, Linux Kernel v6.12 문서와 `mm/workingset.c`, Linux man-pages 8쪽)를 원문 대조. 필수 수정 6건(1편 장면 더티 파일 표기 `rw-p` -> `rw-s`, 5편 Belady 참조열에서 시계가 FIFO 와 같아지는 조건 정밀화, 5편 장면 영문 한글 잔존 2곳 번역, 5편 장면 마지막 바늘 위치 `handIdx 0 -> 1` 모형 일치, 2편 장면 3단계 라벨과 `5` 부재/`4` 적중 일치, 7편 장면 2단계 F0 슬롯과 `7` 부재 일치)과 정밀도 다듬기 5건(`watermark_scale_factor` 의 `min <-> low` 와 `low <-> high` 간격 및 예시 막대 비율 명시, 묶음 요약 `⊆`, 6편 장면 색 일관성과 7편 전체 중립 회색 범례 보강, 3편 `0.105%` 와 12번째 참조 교체 및 7편 `5,500 ~ 6,400배` 통일, 1편 한영 `/proc/meminfo` 줄 수 및 Q4 영문 `Unwritten`·7편 출처 `madvise(2)`/`posix_fadvise(2)`/`mincore(2)`·5편 제목 흐름 정리)을 모두 반영.
- **옛 파일 정리**: `src/animations/page-replacement/` 와 `src/content/os/page-replacement.*` 삭제, `DESIGN.md` 의 옛 페이지 교체 장면 줄 제거, `domain-contract.md` 의 `OS-016` 와 `CASE-160 ~ 164`, `CASE-488 ~ 489` 갱신, `e2e/smoke.spec.ts` 옛 페이지 교체 시험 제거 및 옛 주소 시험에 `/learn/os/page-replacement/` 추가. `src/app/globals.css` 와 아직 나누지 않은 옛 레슨(`mmap`, `array-linked-list`)은 그대로 두어 기존 `/learn/os/page-replacement/` 링크가 묶음 쪽으로 이어지게 유지.
- **검증**: `npm run format` 뒤 `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 250파일 2,201건, 훅 31건, 정적 빌드 587쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 `E2E_WORKERS=3 npm run e2e:changed` 통과(**194 통과, 10 건너뜀, 실패 0, 3.0분**, 새 장면 7개 `stage.spec.ts` 14건, 587쪽 전체 HTML 정적 검사, 22쪽 단일 스윕 포함). `test-results/screens/desktop-home.png`, `mobile-home.png` 의 `레슨 206개` 와 옛 묶음 쪽 및 장면 스크린샷 30장을 육안 확인.
- **다음**: 3차 운영체제 아홉째 묶음 **메모리 매핑**(`mmap`, v1.31.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-22 - 페이징과 주소 변환을 언어 없는 작은 레슨 여섯 편으로 나눔 (v1.29.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.28.0` 교착 상태 뒤를 이어 3차 운영체제 일곱째 묶음 **페이징과 주소 변환**(`paging-address-translation`)을 `plans/0006` 규칙대로 언어와 프레임워크 없이 작은 레슨으로 나눔.
- **나눈 레슨 6편 (`src/content/os/paging.group.ts`, id `paging`, 옛 slug `paging-address-translation`)**: 가상 주소와 페이지 표: 왜 한 단계를 거치나(`virtual-address-and-page-table`), 페이지 크기와 주소 나누기: 위치는 번역하지 않는다(`page-size-and-address-split`), 4단계 페이지 표와 표 칸 비트(`multi-level-page-tables`), 페이지 부재, 요구 페이징과 SIGSEGV(`page-faults-and-demand-paging`), TLB 와 문맥 교환: PCID 가 지키는 캐시(`tlb-and-pcid`), 큰 페이지(2 MiB, 1 GiB)와 THP(`huge-pages-and-thp`). **22/54 완료**(작은 레슨 167편, 공개 레슨 총 **200개**). 옛 주소 `/learn/os/paging-address-translation/` 는 묶음 쪽을 보여 준다. 자바와 파이썬, 특정 언어 이름 0건(C 와 셸은 출처의 실험 환경 줄에만 기록).
- **장면 6개**: `@/components/stage` 만 써서 새로 그림(시나리오 2 ~ 3개, 두 언어, 두 캔버스 960x540, 400x460). `stage.spec.ts` 첫 실행에서 잡힌 모바일 영문 글자 넘침 2곳(`page-size-and-address-split` `Offset (12b)` / `Same (12b)`, `page-faults-and-demand-paging` `Alloc frame` / `Retry ok` / `Prot. fault`)을 수정해 12/12 통과. 28장 스크린샷 육안 검수에서 발견한 `virtual-address-and-page-table` 공유 화살표·구역 제목 겹침(RAM 구역 제목을 아래쪽 `<Say>` 로 이동), `page-size-and-address-split` 물리 주소 구역 제목 및 모바일 `그대로 통과`/`unchanged` 직통 화살표 겹침(아래쪽 `<Say>` 와 오프셋 선 바깥 배치), `page-faults-and-demand-paging` 모바일 3칸 화살표 과밀(모바일 2줄 배치로 여백 확보)을 다듬고 12장 재촬영 및 `stage.spec.ts` 6/6 재통과로 확인.
- **실험(저장소 밖 C 프로그램 4종, Linux 6.18.58.1-WSL2, Ubuntu 24.04, glibc 2.39, gcc 13.3, `PAGESIZE=4096`, THP=`madvise`, CPU `pcid`, `invpcid`, `pse`, `pdpe1gb`, `nx`)**: 자바와 파이썬을 뺀 새 C 실험 실측값을 실음. (1) 1 GiB `PROT_NONE` 예약(`VmSize` 2,692 -> 1,051,268 kB, `RssAnon` 104 kB, `minflt` 418 불변) -> 64 MiB `mprotect(rw-p)`(`/proc/self/maps` `rw-p` 64 MiB + `---p` 960 MiB, `RssAnon`/`minflt` 불변) -> 64 MiB 쓰기(`VmRSS` 67,216 kB, `RssAnon` 65,640 kB, `minflt` 16,803, `majflt` 0). (2) `getconf PAGESIZE` 와 `sysconf(_SC_PAGESIZE)` = `4096`, `mmap` 주소 `+0x678`/`+0xfff`/`+0x1000` 시프트·마스크 경계 확인. (3) 256 MiB 익명 `mmap` 4조건 각 3회: 미접근 `0.00 ms` `minflt 2` `VmRSS 1,484 ~ 1,488 kB`; 절반 128 MiB 쓰기 `34.81 ~ 53.73 ms` `minflt 32,776` `132,816 kB`; 전체 256 MiB 쓰기 `66.13 ~ 108.93 ms` `minflt 65,544` `263,888 kB`; `MAP_POPULATE` `mmap 38.62 ~ 42.45 ms`(`minflt 65,538`) 뒤 쓰기 `1.29 ~ 1.33 ms`(`minflt 8`); 별도 `PROT_READ` 쓰기 자식 `WIFSIGNALED=1`, `WTERMSIG=11`(`SIGSEGV`). (4) 4,096B 간격 무작위 포인터 체인(`MADV_NOHUGEPAGE`, 각 3회): 16p `1.11 ~ 1.14`, 64p `1.11 ~ 1.14`, 512p `2.79 ~ 2.83`, 2,048p `7.09 ~ 16.87`, 8,192p `20.68 ~ 34.48`, 65,536p `136.79 ~ 152.97 ns/hop`; 같은 512 MiB 버퍼 4 KiB 대 2 MiB THP(`AnonHugePages 0` 대 `524,288 kB`, 각 3회): 포인터 체인 500만 홉 `189.45/190.05/209.63`(평균 `196.4 ns/hop`) 대 `127.73/138.23/145.90`(평균 `137.3 ns/hop`, 약 59 ns/약 30% 단축), 64비트 배열 2,000만 무작위 읽기 `239.3/241.5/264.7`(평균 `248.5 ms`) 대 `180.7/209.8/211.6`(평균 `200.7 ms`, 약 19% 단축).
- **독립 사실 재대조**: 별도 `research` 에이전트가 6편의 한영 본문, 24개 퀴즈, 6개 장면, 모든 1차 출처(OSTEP v1.10 18 ~ 21장, Linux Kernel v6.12 문서 8쪽과 소스 5파일, Linux man-pages 9쪽), 산술·실험 수치, 35개 단계 링크를 원문 대조. 필수 수정 3건(4편 실험 조건 수 5 -> 4 정정, 4편 부재 조건에 `NX=1` 명령 가져오기 추가, 4편 장면 시나리오 0 `minflt` 증가 시점을 1단계 트랩에서 3단계 프레임 연결로 이동)과 정밀도 다듬기 10건(1편 `CR3` 실행 중 프로세스 한정과 본문 `C` 제거, 2편 점선 회색 범례 추가와 본문 `C` 제거, 3편 표 7장 = PGD 1장 + 하위 3장 x 2·위치 표 라벨·`P`/`U/S` 와 `R/W`/`NX` 구분, 4편 예시 초기값 RSS 5/`minflt` 0 명시, 5편 EN `around 140 ns`·KO `512 MiB` 일치·`CR3`/`PCID` 예시 단축 ID 명시, 6편 64바이트 캐시 줄 8 MiB·L2 TLB 수용·`transhuge` 귀속과 COW 분할/복사·2단계 `step4k: 2` 일치)을 모두 반영.
- **옛 파일 정리**: `src/animations/paging/` 와 `src/content/os/paging-address-translation.*` 삭제, `DESIGN.md` 의 옛 페이징 장면 줄 제거, `pcb-and-context-switch` 링크를 `/learn/os/tlb-and-pcid/` 로 갱신, `domain-contract.md` 의 `OS-015` 와 `CASE-126 ~ 129`, `CASE-486 ~ 487` 갱신, `e2e/smoke.spec.ts` 옛 페이징 시험 제거 및 옛 주소 시험에 `/learn/os/paging-address-translation/` 추가. `src/app/globals.css` 의 `.stage-pg-*` 는 아직 나누지 않은 장면 7개가 쓰므로 유지.
- **검증**: 첫 `e2e:changed` 에서 1건(`CASE-360` 1280px `page-faults-and-demand-paging` 7열 실험 표 가로 넘침)이 걸려 5열(`minflt` 통합, `majflt=0` 불릿 명시)로 정리한 뒤 재검증. 최종 `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 244파일 2,246건, 훅 31건, 정적 빌드 571쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 `E2E_WORKERS=3 npm run e2e:changed` 통과(**198 통과, 10 건너뜀, 실패 0, 3.1분**, 새 장면 6개와 이웃 1개 `stage.spec.ts`, 571쪽 전체 HTML 정적 검사, 26쪽 단일 스윕 포함). `test-results/screens/desktop-home.png`, `mobile-home.png` 의 `레슨 200개` 와 옛 묶음 쪽 및 장면 스크린샷 28장을 육안 확인.
- **다음**: 3차 운영체제 여덟째 묶음 **페이지 교체**(`page-replacement`, v1.30.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-22 - 교착 상태를 언어 없는 작은 레슨 여섯 편으로 나눔 (v1.28.0, MINOR: 새 레슨 공개)

- **요청/피드백**: `v1.27.0` 세마포어와 생산자 소비자 뒤를 이어 3차 운영체제 여섯째 묶음 **교착 상태**(`deadlock-lock-order`)를 `plans/0006` 규칙대로 언어와 프레임워크 없이 작은 레슨으로 나누던 세션이 중단되어 이어받아 마무리함.
- **나눈 레슨 6편 (`src/content/os/deadlock.group.ts`, id `deadlock`, 옛 slug `deadlock-lock-order`)**: 반대 순서로 잠그면 왜 영원히 멈추나(`opposite-lock-order`), 교착 상태의 네 조건(`four-deadlock-conditions`), 자원 할당 그래프와 기다림 그래프(`wait-for-graph`), 기다림 그래프로 찾기: 탐지, lockdep, 복구(`deadlock-detection-and-recovery`), 잠금 순서로 순환 대기 깨기(`lock-ordering`), trylock 물러서기와 라이브락(`trylock-and-livelock`). **21/54 완료**(작은 레슨 161편, 공개 레슨 총 **195개**). 옛 주소 `/learn/os/deadlock-lock-order/` 는 묶음 쪽을 보여 준다. 자바와 특정 언어 이름 0건(C 와 셸은 출처의 실험 환경 줄에만 기록).
- **장면 6개**: `@/components/stage` 만 써서 새로 그림(시나리오 2 ~ 3개, 두 언어, 두 캔버스 960x540, 400x460). 중단 직전 초안의 장면 API 불일치(`Scenario` 의 `id` 제거, `Tone` `"ok"` -> `"done"`, `Cross` 의 `r`, `Wire` 의 `broken` 과 `<Say>` 라벨 배치)와 `lock-ordering` 순환 대기 방향 문구(`작은 ID -> 큰 ID`)를 고쳤고, `stage.spec.ts` 첫 실행에서 잡힌 모바일 카드 넘침(`opposite-lock-order`, `trylock-and-livelock`)과 사슬 라벨 겹침(`wait-for-graph`)을 수정해 12/12 통과. 36장 스크린샷 육안 검수에서 발견한 `deadlock-detection-and-recovery` 모바일 시나리오 단추 두 줄 줄바꿈(`DFS 복구` / `fcntl EDEADLK` / `lockdep 경고` 로 1줄화)과 `deadlock-detection-and-recovery`·`wait-for-graph` 모바일 3노드 간격을 넓혀 재촬영으로 확인.
- **실험(저장소 밖 C 프로그램, Linux 6.18.54.1-WSL2, Ubuntu 24.04, glibc 2.39, gcc 13.3, 논리 CPU 3개 제한)**: 6종 실험의 실측값을 실음. (1) 반대 순서 백만 번 이체 5회: 5/5 멈춤(스레드별 완료 0/18, 496/0, 1,090/3, 1,477/0, 1,276/2), `/proc/<pid>/task/<tid>/stat` 와 `wchan` 은 `state=S`, `wchan=futex_do_wait`. (2) 겹치지 않는 3쌍 각 20만 회 3회: 굵은 잠금 하나 402.0 ~ 409.8 ms 대 계좌별 순서 잠금 77.6 ~ 78.2 ms(약 5.2배). (3) 세마포어 R1=2, R2=1, T3 40 ms 뒤 해제: 3/3 모두 40.3 ~ 40.4 ms 만에 정상 종료. (4) `PTHREAD_MUTEX_ERRORCHECK` 자기 재잠금 `0`/`35`(`EDEADLK`), 두 프로세스 `fcntl(F_SETLKW)` 3/3 고리 닫은 쪽 `-1` `errno=35` 반대쪽 `0`, `SIGUSR1` 전달 시 처리기 실행(`1`) 뒤 대기 지속(`0`) 및 `unlock` 뒤 획득(`1`). (5) 반대 방향 백만 번 이체 정렬 3회: 계좌 ID 153.3 ~ 156.9 ms, 메모리 주소 153.8 ~ 161.4 ms, 잔액 보존. (6) 고정 대 무작위 백오프 각 3회: `clocklock` 고정 10 ms(시간 초과 35, 44, 43회, 1,116.0 ~ 1,296.2 ms) 대 무작위 1 ~ 49 ms(15, 15, 13회, 671.5 ~ 756.5 ms, 시간 초과 약 2.8배 적고 약 1.7배 빠름); `trylock` 고정 500 us(재시도 183, 185, 172회, 117.9 ~ 121.6 ms) 대 무작위 100 ~ 2,000 us(77, 85, 94회, 107.3 ~ 114.0 ms, 재시도 약 2.1배 적음).
- **독립 사실 재대조**: 별도 `research` 에이전트가 6편의 한영 본문, 24개 퀴즈, 6개 장면, 27개 1차 출처 주장(OSTEP v1.10 32장, Coffman 등 1971, POSIX.1-2024, Linux man-pages, Linux v6.12 `lockdep-design.html`·`mm/rmap.c`, PostgreSQL 17), 49개 단계 링크를 원문 대조. 필수 수정 6건(OSTEP 그림 32.7 의존 그래프 화살표 방향 정정과 고전 RAG 구분, `ERRORCHECK` 사용자 공간 스레드 라이브러리 감지 정정, POSIX `sem_init.html` 링크 분리, PostgreSQL 17 `40P01`/`lock_timeout` 출처 페이지 분리, `wait-for-graph` `r1Free` 모형 일치, `lock-ordering` 한영 실험 범위 `153 ~ 162 ms` 통일)과 정밀도 다듬기 7건(x86-64 리눅스 errno 한정, `fcntl` `EDEADLK` 선택·예외, `pthread_mutex_clocklock` 시계 일반화, `약 1.7배` 수치, 스레드별 완료 횟수 명확화, `(uintptr_t)` 표기, 장면 범례·색상·예시 시각 일치)을 모두 반영.
- **옛 파일 정리**: `src/animations/deadlock/` 와 `src/content/os/deadlock-lock-order.*` 삭제, `src/app/globals.css` 의 미사용 `.stage-dl-*` 58줄 제거, `DESIGN.md` 의 옛 교착 상태 장면 줄 제거, `mutex-basics` 와 `check-then-act` 링크를 `/learn/os/sync/deadlock/` 로 갱신, `domain-contract.md` 의 `OS-013` 와 `CASE-114 ~ 116`, `CASE-483 ~ 485` 갱신, `todo.md` 의 옛 자바 교착 상태 P3 항목 제거, `e2e/smoke.spec.ts` 옛 시험 제거 및 옛 주소 시험에 `/learn/os/deadlock-lock-order/` 추가.
- **검증**: `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 240파일 2,254건, 훅 31건, 정적 빌드 557쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 `E2E_WORKERS=3 npm run e2e:changed` 통과(**204 통과, 10 건너뜀, 실패 0, 3.5분**, 새 장면 6개와 이웃 2개 `stage.spec.ts`, 557쪽 전체 HTML 정적 검사, 26쪽 단일 스윕 포함). `test-results/screens/desktop-home.png`, `mobile-home.png` 의 `레슨 195개` 와 수정된 모바일 장면 2장을 육안 확인.
- **다음**: 3차 운영체제 일곱째 묶음 **페이징과 주소 변환**(`paging-address-translation`, v1.29.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-22 - 세마포어와 생산자 소비자를 작은 레슨 일곱 편으로 나누고 e2e 와 TS 메모리 최적화 (v1.27.0, MINOR: 새 레슨 공개)

- **요청/피드백**: (1) `v1.26.0` 경쟁 상태와 뮤텍스 뒤를 이어 3차 운영체제 다섯째 묶음 **세마포어와 생산자 소비자**를 `plans/0006` 규칙대로 언어와 프레임워크 없이 작은 레슨으로 나눔. (2) 작업 중 사용자가 JS/TS 언어 서버 메모리 이슈와 1시간 가까이 걸리는 e2e 실행 시간을 지적해, 제안한 세 가지 최적화(단일 스윕과 정적 검사 이관, 변경분 e2e 분리, TS/VS Code 메모리 설정과 캐시 정리)를 모두 적용하고 검증.
- **나눈 레슨 7편 (`src/content/os/semaphore.group.ts`, id `semaphore`, 옛 slug `semaphore-producer-consumer`)**: 세마포어: 정수와 두 동작(`semaphore-basics`), 이진 세마포어와 뮤텍스의 차이(`binary-semaphore-vs-mutex`), 세마포어로 만든 유한 버퍼(`semaphore-bounded-buffer`), 조건 변수: 잠금을 놓고 잠들기(`condition-variable-basics`), 조건 변수는 왜 if 가 아니라 while 인가(`mesa-semantics-and-while`), 조건 변수 둘: 맞는 쪽만 깨우기(`two-condition-variables`), 막는 유한 큐: 용량, 배압, 종료(`blocking-bounded-queue`). **20/54 완료**(작은 레슨 155편, 공개 레슨 총 **190개**). 옛 주소 `/learn/os/semaphore-producer-consumer/` 는 묶음 쪽을 보여 준다. 자바와 특정 언어 이름 0건(C 와 셸은 출처의 실험 환경 줄에만 기록).
- **장면 7개**: `@/components/stage` 만 써서 새로 그림(시나리오 2 ~ 3개, 두 언어, 두 캔버스 960x540, 400x460). `stage.spec.ts` 첫 실행에서 걸린 `sub` 폭 넘침 3곳(`saw empty` -> `empty?`, `200ms 대기` -> `200ms`, 상자 폭 확대)을 고쳐 14/14 통과했고, 9장 스크린샷 육안 검수에서 좁은 화면 상단 구역 제목 닿음, 데스크톱 3생산자 배치, `mesa-semantics-and-while` 의 빨간 Cross 뒤 `-` 겹침을 다듬고 재촬영해 확인.
- **실험(저장소 밖 C 프로그램, `scripts/light.sh` 논리 CPU 0 ~ 2, Linux 6.18.54.1-WSL2, Ubuntu 24.04, glibc 2.39, gcc 13.3)**: 7개 실험과 추가 확인을 직접 돌려 실측값을 실음. (1) 10스레드 동시 3개 제한(100 ms): 400.5 ~ 400.6 ms(3/3), `max_active=3`, 50 ms 시점 `sem_getvalue=0`, 끝 값 3. (2) `sem_init(1)` 뒤 `sem_post` 2회 -> 값 3, 다른 스레드 `sem_post` -> `rc=0` 값 1, `PTHREAD_MUTEX_ERRORCHECK` 비소유자 `unlock` -> `EPERM`(1), 순서 맞춤(초기값 0) -> 30.1 ms 대기 뒤 `data=42`. (3) 용량 2, 2P/2C, 20만 건: 바른 순서 886.3 ~ 936.3 ms(3/3, 합 `20000100000` 일치), 잠금 바깥 소비자 먼저 3/3 멈춤(`empty=2, full=0, mutex=0`), 생산자 먼저 3/3 멈춤(`empty=0, full=2, mutex=0`). (4) `pthread_cond_signal` 먼저 뒤 200 ms `CLOCK_MONOTONIC` 대기 -> 200.1 ms 뒤 `ETIMEDOUT`(110), `sem_post` 먼저 -> 0.000 ms, `sem_trywait` 값 0 -> `-1` `EAGAIN`, `pthread_cond_clockwait(CLOCK_MONOTONIC)` -> `ETIMEDOUT`. (5) 용량 2, 1P/2C, 10만 건: `if+broadcast` 5/5 언더플로(10 ~ 90건), `if+signal` 5/5 언더플로(5 ~ 94건), `while+broadcast` 5/5 통과. (6) 6만 건 각 5회: `1cv+signal` 5/5 멈춤(용량 1 1P/2C 2 ~ 6건, 2P/2C 1 ~ 14건, 용량 2 3P/3C 4 ~ 2,019건), `1cv+broadcast` 0/5 멈춤(헛깨어남 1P/2C 4,621 ~ 5,607, 3P/3C 12,504 ~ 12,973), `2cv+signal` 0/5 멈춤(헛깨어남 1P/2C 302 ~ 595, 3P/3C 7,885 ~ 8,304). (7) 1P/1C, 50만 건 각 3회: 용량 2 6,836.3 ~ 7,471.1 ms(잠듦 222,550 ~ 227,970 / 222,660 ~ 227,711), 용량 64 256.3 ~ 268.9 ms(7,781 ~ 7,898 / 7,954 ~ 8,017), 용량 1024 96.7 ~ 99.6 ms(138 ~ 478 / 1,911 ~ 2,458), 가득 찬 용량 2 의 200 ms 시간 제한 넣기 -> 200.1 ms `ETIMEDOUT`.
- **독립 사실 재대조**: 쓰지 않은 `research` 에이전트가 52개 1차 출처 주장(OSTEP v1.10 30, 31장, POSIX.1-2024 XBD 4.15.2 및 각 함수 명세, Linux man-pages 6.x), 7개 실험, 28개 퀴즈, 35개 단계 링크를 원문 대조. 잡아서 고친 4건(OSTEP 31장 절 번호 31.2/31.3/31.4/31.7 정정, POSIX 기본 뮤텍스 표기 `PTHREAD_MUTEX_DEFAULT` 또는 `PTHREAD_MUTEX_NORMAL` 로 보강, 퀴즈 한 곳에 남은 `"C "` 단어 제거, 두 퀴즈 한영 보기 일치)과 다듬기 6건(30장 Fig 30.2 인용, 표의 `(1)/(0)` 반전 제거, 30.12/30.14 절 표시, 단계 링크 문구, focus 주황색 설명, `pthread_cond_clockwait.html` 과 `#tag_04_15_02` 앵커 보강) 반영.
- **옛 파일 정리**: `src/animations/semaphore/` 와 `src/content/os/semaphore-producer-consumer.*` 삭제, `src/app/globals.css` 의 미사용 `.stage-dl-state--blocked`, `.stage-sem-*` 33줄 제거, `DESIGN.md` 의 옛 세마포어 장면 줄 제거, `race-condition` 의 옛 링크를 `/learn/os/sync/semaphore/` 로 갱신, `domain-contract.md` 의 `OS-014` 와 `CASE-117 ~ 119`, `CASE-479 ~ 482` 갱신, `e2e/smoke.spec.ts` 옛 시험 제거 및 옛 주소 시험에 `/learn/os/semaphore-producer-consumer/` 추가.
- **e2e 및 TS 메모리 최적화 (`ADR-0017`)**: (1) 장면 도구 레슨 155편의 단계 링크 범위 검사를 `src/content/links.test.ts`(Vitest)로 이관, `CASE-331` 과 `CASE-028` 을 병렬 `fetch` + `DOMParser`(동시 16건, 543쪽 전체 24.7초)로 통합, 중복 방문하던 4개 `ALL_PAGES` 레이아웃 검사를 페이지 1회 방문 단일 스윕으로 통합. (2) `e2e/scope.ts`, `npm run e2e:changed`, `npm run verify:changed` 추가(공용 코드·CSS 변경 시 자동 `full` 전환, `globals.css` 의 옛 `.stage-*` 순수 삭제는 예외). (3) `.vscode/settings.json`(`maxTsServerMemory: 3072`, `enableProjectDiagnostics: false`, 산출물 감시 제외)과 `tsconfig.json`(`test-results`, `playwright-report` 제외) 추가, 낡은 `.next/dev` 953 MB 삭제.
- **검증**: `scripts/light.sh npm run verify` 통과(typecheck, lint, format:check, Vitest 236파일 2,265건, 훅 31건, 정적 빌드 543쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 `deploy/nginx.conf` 규칙의 로컬 정적 서버로 띄워 두 가지 Playwright 검증을 모두 통과함: (1) 변경분 `npm run e2e:changed` **208 통과, 10 건너뜀, 실패 0 (3.5분)**, (2) 최적화된 전체 `npm run e2e` **657 통과, 7 건너뜀, 실패 0 (33.1분, 기존 60분 대비 약 45% 단축, 변경분은 17배 단축)**. `test-results/screens/desktop-home.png`, `mobile-home.png` 에서 `레슨 190개` 육안 확인.
- **다음**: 3차 운영체제 여섯째 묶음 **교착 상태**(`deadlock-lock-order`, v1.28.0, `plans/0006` 4절대로 처음부터 언어 없이 설계).

## 2026-12-21 - 경쟁 상태와 뮤텍스를 작은 레슨 열두 편으로 나눔 (v1.26.0, MINOR: 새 레슨 공개)

- **요청**: 사용자 지시(2026-12-21): 자바 빼기를 마친 뒤 작은 레슨 묶음 하나만 더 하고 커밋, 푸시한 다음 잠시 쉰다. `plans/0005` 3차 운영체제 넷째 묶음이고, `plans/0006` 4절대로 처음부터 언어 없이 다시 설계했다(장면과 실험 설계는 아래 줄들에 요약).
- **나눈 레슨 12편**: 경쟁 상태와 임계 구역 / 더하기 한 줄도 세 걸음 / 두 스레드가 백만 번씩: 얼마나 잃나 / 뮤텍스: 열쇠가 하나뿐인 방 / 같은 스레드가 두 번 잠그면: 뮤텍스의 종류 / 잠금을 쥔 채 사라지면 / 쓴 차례와 보이는 차례 / 보이는 것과 끼어들지 못하는 것 / CAS: 잠그지 않고 바꾸기 / 스핀락: 기다리며 도는 잠금 / 다툴 때만 커널로: futex / 확인하고 행동하기: 두 걸음 사이의 틈. 자바로 쓴 옛 레슨 `race-mutex` 의 글, 퀴즈, 장면(`src/animations/race/`)을 지우고(사본은 다른 자바 레슨처럼 저장소 밖 `drafts/java/race-mutex/` 에 둠) 개념, 의사 코드, POSIX 함수, 리눅스 시스템 호출과 오류 이름, x86 명령으로만 설명한다. 옛 주소 /learn/os/race-mutex/ 는 묶음 쪽을 보여 준다(옛 주소 e2e 시험에 한 줄 추가).
- **장면 12개, 시나리오 35개**: 장면 도구만 써서 새로 그림. 계획과 달라진 것: 메모리 순서는 x86 이 쓰기끼리, 읽기끼리 차례를 바꾸지 않아 잴 수 없는 "잠금 없음" 대신 저장 버퍼, 울타리, 잠금 셋. 보이기와 원자성은 원자적 읽기 깃발 시나리오를 더해 셋.
- **실험(저장소 밖 gcc:14 컨테이너, 네트워크 끔, nice, 한 번에 하나)**: 두 스레드가 백만 번씩 더하기 다섯 방법(세 명령은 논리 CPU 하나에서 25판 가운데 21판, 넷에서 8판만 맞음, lock 명령과 뮤텍스는 늘 맞음), 확인하고 만들기(access 뒤 open 은 CPU 넷에서 천 판 가운데 987 ~ 999 판에 둘 이상이 주인이라 믿음, O_EXCL 과 mkdir 는 늘 하나), 뮤텍스 종류별 다시 잠그기, 쥔 채 끝난 스레드와 시간 제한 잠그기, 튼튼한 뮤텍스, futex 호출 수(strace), 저장 버퍼 시험(CPU 둘 백만 판에 0, 0 이 4.6 ~ 5.3 %, mfence 면 0), 깃발(평범한 변수는 1 초 뒤에도 돎), CAS 실패율(CPU 넷 23.4 ~ 34.2 %), 스핀락과 양보와 뮤텍스의 시간. 실험의 CPU 는 논리 CPU 이고 CPU 넷은 물리 코어 둘의 하이퍼스레드 넷이라고 레슨마다 밝힘.
- **정리**: `domain-contract.md` 의 OS-011 을 작은 레슨 12편으로 다시 쓰고 장면 사례를 CASE-099 ~ 101, CASE-447 ~ 478 로 바꿈. 옛 장면 CSS 165줄, `DESIGN.md` 의 옛 장면 줄, e2e 의 옛 재생기 시험 둘과 장면 목록 두 곳의 옛 주소를 지움. 옛 레슨을 가리키던 링크(교착 상태, 세마포어 두 곳, 우선순위 역전, 데이터베이스 잠금과 교착 상태)를 새 레슨과 묶음으로 옮기고, 데이터베이스 잠금 레슨의 자바 비유 한 문장도 이때 뺌.
- **작성과 확인**: 작성 에이전트 셋이 넷씩 쓰고, 쓰지 않은 확인 에이전트 셋이 원문(OSTEP v1.10, POSIX.1-2024, man-pages 6.20, Intel SDM 093US, Drepper, glibc 2.41, 커널 v6.18)을 다시 받아 대조함. 계획의 "POSIX XBD 4.12" 는 2017 판 번호라 2024 판의 4.15 로 고침. 틀려서 고친 것: 세 줄을 줄마다 잠가도 결과 2 는 막지 못함(한 잠금으로 감싸야 함), CPU 가 여럿이면 "정말로 같은 때에 돈다"(실험에서 같은 CPU 에서 차례로 돈 판이 있어 "돌 수 있다"로), 스핀락 실험의 자발적 문맥 교환 수로는 양보 횟수를 말할 수 없음(리눅스는 sched_yield 교환을 비자발적으로 셈), -O2 로 컴파일한 평범한 변수 더하기를 세 명령이라 한 문장(실제로는 addl 한 명령이라 뺌), 튼튼한 뮤텍스는 주인이 쥔 채 끝날 때만 `EOWNERDEAD` 를 돌려줌(살아 있는 주인이 풀기를 잊으면 알리지 않음), 풀기가 부르는 깨우는 함수에도 `FUTEX_WAKE` 시스템 호출이 있음. 그 밖에 "논리 CPU 하나에서 addl 한 명령", "glibc 의 기본 뮤텍스에서 기다리는 스레드는 잠듦" 처럼 범위를 좁히고, 주인 죽음 장면의 한도 있는 기다림을 실험대로 `clocklock` 으로 맞추고, 장면에 보이는데 글에 설명이 없던 색과 표시를 채움.
- **검증**: `E2E_WORKERS=3 scripts/light.sh npm run verify:full` 통과: typecheck, lint, format:check, Vitest 231파일 2276건, 훅 31건, build(527쪽), Docker 갱신, Playwright desktop + mobile 648건 통과(8건 건너뜀, 실패 0, 1.0시간, 새 장면 12개의 `stage.spec.ts` 포함). desktop, mobile 홈의 `레슨 184개` 를 스크린샷으로 확인하고, http://localhost:8084 에서 옛 주소 /learn/os/race-mutex/ 가 묶음 쪽(12편)을 보여 주는 것, `lost-update-experiment` CPU 둘 2단계(빨간 count), `compare-and-swap` 1단계(읽기 화살표, 모바일 폭), `lock-owner-death` 4단계(clocklock, 모바일 폭)를 찍어 확인. 저장소에 합치기 전 저장소 밖 사본에서 단위 시험 2276건, eslint, prettier, tsc 를 먼저 돌림.
- **다음**: 사용자 지시(2026-12-21)로 여기서 잠시 쉰다. 다시 시작하면 3차 운영체제 다섯째 묶음 세마포어와 생산자 소비자(v1.27.0, 처음부터 언어 없이).

## 2026-12-21 - 작은 레슨 94편에서 자바 빼기 (v1.25.2, PATCH: 공개한 레슨 수정)

- **요청**: 사용자 피드백(2026-12-21, 요약): 레슨 중간중간 자바가 끼어 있으니 빼고 개념으로 설명해 달라, 언어와 프레임워크는 나중에 따로 넣겠다. `plans/0006-no-language-lessons.md` 3절.
- **고친 레슨 95편**: 이미 나눈 작은 레슨 가운데 자바가 남아 있던 94편 전부(네트워크 15묶음, 운영체제 프로세스 상태 전이와 fork 묶음)와 실험을 다시 돌린 `port-forwarding`. 자바 절, 코드, 비유, 자바 문서 출처와 실험 환경 문장을 지우고, 개념이 원래 쓰는 인터페이스(시스템 호출과 errno, 소켓 옵션, 셸 도구, 프로토콜 바이트)와 의사 코드로 다시 씀. 퀴즈 29개의 자바 문항을 개념 문항으로 바꿈. 묶음 파일의 요약과 검색 낱말에서도 자바 이름을 뺌.
- **실험(저장소 밖 컨테이너, 네트워크 끔, nice)**: 자바 프로그램으로 보던 관찰을 C 와 셸로 다시 잼. 소켓 묶음의 관찰 전부, TCP 의 listen 대기열과 SYN 쿠키, 반쪽 닫기, CLOSE-WAIT 와 EMFILE, 버퍼 시점과 창 배율(속도 셋은 새로 잰 값), 0 창의 시간 한도(SO_SNDTIMEO, TCP_USER_TIMEOUT), Nagle 과 지연 ACK(tc netem), NAT 실습 서버를 busybox httpd 로(바뀐 것은 매번 달라지는 포트 셋), CRC-32(`cksum`, gzip), ALPN(`openssl s_client`), 스레드 수(aio).
- **장면 16개**: 글자만 바꿈(단계 수와 단계 링크는 그대로): `address-in-use`, `bind-address`, `ephemeral-ports`, `http-caching-etag`, `http-content-type`, `http-host-header`, `http-message-format`, `http-methods`, `http-persistent-connections`, `http-redirects`, `http-status-codes`, `ip-reassembly-and-loss`, `reading-ss`, `reuse-address`, `tcp-close`, `transport-layer`. `http-status-codes` 의 제목은 "상태 코드와 404 다루기".
- **규칙**: `domain-contract.md` 의 NET-001 ~ NET-015 전부와 OS-001, OS-019 에서 자바 문장과 출처를 빼고 새 규칙과 출처를 적음. 장면 사례 CASE-068, 093 ~ 095, 434, 436 ~ 439 를 새 장면 글자에 맞춤.
- **작성과 확인**: 포크 에이전트 여섯이 저장소 밖 작업본에서 묶음별로 고치고, 쓰지 않은 확인 에이전트 다섯이 원문을 다시 받아 대조함. 틀린 것: IP 재조립 표의 줄을 만드는 조각(오프셋 0 이 아니라 그 열쇠로 처음 도착한 조각, RFC 791 3.2), `WNOHANG` 도 이미 끝난 자식은 거둔다(wait(2)), HTTP 장면 하나에 남은 자바 형 이름, curl 의 `-L` 과 다른 호스트로 넘기지 않는 자격 증명의 범위, 0 창 실험에서 빠진 한 단계, "메시지라는 말은 어디에도 없다"(socket(2) 의 SOCK_DGRAM 설명에 있음), 포트 번호 레슨의 실험 출처. 그 밖의 정밀도와 문구도 고침. 저장소 밖 검사기가 자바 형 이름(InputStream, TreeMap 등)을 놓치던 것을 고쳐 작은 레슨 136편 전체를 다시 훑음: 글, 퀴즈, 장면 문자열에 자바와 다른 언어 이름 0.
- **검증**: `E2E_WORKERS=3 scripts/light.sh npm run verify:full` 통과: typecheck, lint, format:check, Vitest 221파일 2188건, 훅 31건, build(501쪽), Docker 갱신, Playwright desktop + mobile 632건 통과(8건 건너뜀, 실패 0, 50.5분, 글자를 바꾼 장면 16개의 `stage.spec.ts` 포함). 글자가 가장 늘어난 `http-redirects` 영어 장면(curl 줄과 알약)을 http://localhost:8084 에서 데스크톱 폭으로 찍어 확인. 저장소 밖 검사기로 작은 레슨 136편을 다시 훑어 글, 퀴즈에 언어 이름이 든 줄 821줄이 0줄, 장면 문자열 7곳이 0곳이 됨을 확인.
- **다음**: 3차 운영체제 넷째 묶음 경쟁 상태와 뮤텍스(v1.26.0, 언어 없이 12편). 작성 에이전트 셋이 저장소 밖에서 쓰는 중. 사용자 지시(2026-12-21): 이 묶음까지 커밋, 푸시하고 잠시 쉰다.

## 2026-12-21 - 자바 전용 레슨 일곱 편 빼기 (v1.25.1, PATCH: 공개한 레슨 수정)

- **요청**: 사용자 피드백(2026-12-21) "레슨 중간중간 자바가 끼어 있다. 언어와 프레임워크는 나중에 따로 넣을 테니 빼고 개념으로 설명해 달라". `plans/0006-no-language-lessons.md` 2절.
- **뺀 레슨 7편**: 네트워크 `java-dns-cache`(DNS), `java-icmp-reachable`(ICMP), `java-udp-and-df`(IP 조각화), `http2-http3-and-java`(HTTP), `java-tls-truststore`(TLS), 운영체제 `java-thread-states`(프로세스 상태 전이), `java-processbuilder`(fork, exec, wait). 글, 퀴즈, 장면을 지우고 사본은 나중의 언어 주제를 위해 저장소 밖 `drafts/java/` 에 둠. 공개 레슨 180 -> 173.
- **옛 주소**: 묶음의 `legacy` 가 slug 여럿을 받게 고침(`catalog-model.ts`, `catalog.ts` 의 `findLegacySection`, `learn-page.tsx` 의 정적 경로). 뺀 레슨의 주소는 그 레슨이 있던 묶음 쪽을 보여 주고 원본 주소(canonical)는 묶음 주소라 걸어 둔 링크가 깨지지 않는다(ADR-0016 보충). 시험: `catalog.test.ts` 에 뺀 일곱 주소가 묶음을 가리키는지, e2e 에 "옛 레슨 주소" 시나리오 하나.
- **이웃 레슨**: 뺀 레슨으로 이끌던 안내 문단을 두 언어에서 지움(`os-stub-resolver`, `icmp-blackhole-and-v6`, `http-redirects`, `tls-session-tickets-0rtt`, `pcb-and-context-switch`). `http-persistent-connections` 의 "뒤 편에서 볼 HTTP/2" 는 RFC 9113 1, 2절(요청과 응답마다 스트림 하나, 한 연결에서 섞어 보냄, TCP 의 머리 막힘은 그대로)로 고쳐 쓰고 출처를 더함. 묶음 요약 일곱에서 자바 항목을 뺌.
- **규칙**: `domain-contract.md` 의 OS-001, OS-019(10편 -> 9편), NET-007, NET-009, NET-010, NET-011, NET-012 에서 뺀 레슨의 규칙을 지우고 확인 기록에 남김. 장면 사례 CASE-239, 425, 429, 433, 440, 444, 446 삭제.
- **함께 고침**: `verify:full` 도중 레슨 파일을 지우면 `e2e/stage.spec.ts` 의 시험 목록이 어긋난다는 함정을 CLAUDE.md 에 적음(v1.25.0 첫 실행에서 겪음).
- **검증**: `E2E_WORKERS=3 scripts/light.sh npm run verify:full` 통과: typecheck, lint, format:check, Vitest 221파일 2186건, 훅 31건, build(501쪽), Docker 갱신, Playwright desktop + mobile 632건 통과(8건 건너뜀, 실패 0, 58.9분). desktop, mobile 홈의 `레슨 173개` 와 프로세스 상태 전이 묶음이 세 편으로 준 것을 스크린샷으로 확인.
- **다음**: 이미 나눈 작은 레슨 94편의 자바 절 고치기(v1.25.2). 포크 에이전트 여섯이 저장소 밖 작업본에서 묶음별로 고쳤고, 따로 띄운 확인 에이전트가 출처를 다시 대조한 뒤 리드가 합친다.

## 2026-12-21 - CPU 스케줄링을 작은 레슨으로 (v1.25.0, MINOR: 새 레슨)

- **요청**: 묶음마다 검증, 커밋, 푸시하고 멈추지 않고 다음 묶음으로(사용자 2026-12-21). 사용자가 지금 하는 일이 같은 작은 레슨 작업인지 물어 그렇다고 답함. 나누기를 마치면 로드맵의 아직 만들지 않은 항목도 같은 방식으로 만든다(사용자 2026-12-21, plans/0005, todo P2 에 기록).
- **피드백(사용자 2026-12-21)**: 레슨 중간중간에 자바가 끼어 있다. 언어와 프레임워크는 나중에 따로 넣을 것이니(inpa dev 블로그처럼) 빼도 되면 빼고, 자바 대신 개념 자체를 다뤄 달라. 규칙으로 남김: `docs/writing-guide.md` 레슨 글 9, CLAUDE.md 협업 규칙, 메모리. 이 묶음부터 적용하고, 이미 공개한 레슨은 다음 묶음들에서 고친다(`plans/0006-no-language-lessons.md`).
- **CPU 스케줄링 11편 (3차 운영체제 셋째 묶음)**: 묶음 `src/content/os/sched.group.ts`(id `sched`, 옛 slug `cpu-scheduling`, 주소 `/learn/os/process/sched/`). 스케줄링: 언제 고르고 무엇으로 재나(`scheduling-metrics`), FCFS 와 호위 효과(`fcfs-and-convoy`), SJF 와 SRTF: 짧은 일 먼저(`sjf-and-srtf`), 다음 CPU 버스트 짐작하기: 지수 평균(`burst-prediction`), 라운드 로빈과 퀀텀 크기(`round-robin-and-quantum`), 우선순위 스케줄링, 기아와 에이징(`priority-and-aging`), 우선순위 역전과 우선순위 상속(`priority-inversion`), MLFQ: 지난 모습으로 짐작하는 큐(`mlfq`), 리눅스 CFS, EEVDF 와 nice(`linux-cfs-and-nice`), 리눅스 실시간 정책: FIFO 와 RR(`linux-realtime-policies`), 윈도우 스레드 우선순위와 부스트(`windows-thread-priority`). 레슨마다 새 장면, 퀴즈 4문항.
- **장면과 모형**: 간트 장면 다섯이 `scheduling-metrics/model.ts` 엔진 하나를 함께 쓴다(FCFS, SJF, SRTF, RR, 우선순위, 에이징, 입출력. OSTEP, UIC 예제와 무작위 300벌 불변식으로 검사, CASE-269, 270). MLFQ, CFS(커널 v6.18 무게 표, CFS 와 EEVDF 가 같은 순서), 실시간(칸 50 ms, fair 서버), 윈도우(부스트 +2 는 예, AutoBoost) 모형은 `model.ts` 와 시험을 따로 둔다. 다음 버스트 장면의 식은 `a` 와 `1 - a` 를 7/8 같은 분수로 보인다. MLFQ 의 끌어올리기 예(A 가 12 칸을 놓치고, 8 마다 끌어올리면 9 와 17 부터 3 칸씩)를 엔진 시험에 박음.
- **실험(모두 다시 돌림, 저장소 밖)**: 네트워크를 끈 Ubuntu 26.04 바탕 컨테이너(`eclipse-temurin:21-jdk` 이미지)와 `gcc:14`, 루프는 CPU 0, 권한 실험만 SYS_NICE. nice 몫(0 대 5 가 75.3 ~ 75.4 %), `se.slice` 2.8 ms(CPU 16 이라 0.7 ms x 4), FIFO 와 RR 둘의 50 ms 칸 관찰, 실시간 루프 옆 보통 루프 4.7 ~ 4.9 %, cgroup 그룹 몫 49.6 ~ 49.8 % 대 12.5 ~ 12.7 %, PTHREAD_PRIO_NONE 과 INHERIT 의 우선순위 역전(H 가 340.4 ms 와 40.4 ms 기다림). 이 VM 은 CPU 시간이 sleep 의 시계보다 약 6 % 빨리 세어져(루프 하나만 5초에 532 틱) 몫은 합에 대한 비율로 적고 까닭은 적지 않음. 처음 잰 FIFO 둘의 269 대 48 틱은 chrt 가 보통 태스크로 기다린 실험 잘못이라 쓰지 않음.
- **작성 방식**: Claude Code 가 장면 12개와 엔진, 모형을 쓰고, 레슨 글은 포크 에이전트 넷이 세 편씩 나눠 쓴 뒤 리드가 전부 읽고 고침(장면 설명과 코드 대조, 숫자 재계산, 링크와 문단 기계 검사). 고친 곳: SJF 의 같은 값 차례 문장, `submit` 의 실제 예외, CFS 그룹 실험의 이미지 이름, 다음 버스트 식의 분수.
- **독립 사실 재대조**: 쓰지 않은 에이전트 셋이 레슨 넷씩 원문을 다시 받아 대조(137건, 약 152건, 약 162건, 퀴즈 포함). 틀린 것 셋: FCFS 의 '6.25 에서 2.5 까지'(네 작업 24 차례의 최댓값은 6.5), 6.18 커널에 맞지 않는 'vruntime 차례의 레드블랙 트리'(6.8 부터 가상 마감 차례, `fair.c` v6.7 과 v6.8 의 `entity_before` 대조), FIFO 퀴즈 정답의 '더 높은 스레드에 밀려 비킬 때'(밀린 FIFO 는 줄 맨 앞에 남는다, sched(7)). 빠진 조건과 넘친 표현 35건을 두 언어 본문, 퀴즈, 출처에 고침(SJF 최적의 조건과 OSTEP 의 likely, long-term 을 오래 도는 작업으로 읽은 것, most common, vruntime 의 정의와 시제, RFC 6298 의 첫 RTT, 상속 규칙의 자기 우선순위, ReentrantLock 의 favor, AutoBoost 의 범위, 규칙 5 를 넣은 까닭, 위층 퀀텀 10 ms 이하, EEVDF 조각과 nice, RLIMIT_RTPRIO 한도, SCHED_EXT, `sched_runtime` 의 6.12, ilog2 의 내림, HRTICK 과 틱 단위, 사건에 따른 부스트, RR 의 같은 시각 약속 등). 에이전트가 든 원문 문장은 리드가 내려받은 사본과 POSIX 원문에서 다시 찾았고, RR 의 두 약속(7.5, 4.5, 1.75 와 8, 5, 2.25)은 손으로 다시 셈. 실험 컨테이너를 다시 띄워 `RLIMIT_RTPRIO` 소프트와 하드 한도 0, CAP_SYS_NICE 없음을 확인해 레슨에 적음. FreeBSD 4.3 은 OSTEP 본문 표기를 그대로 따른 것이라 둠. 라운드 로빈 레슨의 긴 문단 하나를 나눔.
- **자바 빼기**: 12편째였던 `java-thread-priority`(자바 우선순위와 가상 스레드) 레슨과 장면을 뺌. 초안은 나중의 자바 주제를 위해 저장소 밖 `drafts/java/` 에 둠. FCFS 와 SJF 의 자바 실행기 절과 실험을 '줄 하나, 일꾼 하나도 FCFS 다', '준비 큐는 우선순위 큐'(의사 코드) 절로, 다음 버스트의 자바 코드를 의사 코드로 바꿈. 우선순위, 역전, 윈도우, CFS, 지표 레슨의 자바 문장, 표 줄, 출처와 실험 환경의 자바 이미지 이름을 지움(CFS 의 TreeMap 비유는 커널 문서의 '시간표'로). FCFS, SJF 퀴즈 한 문항씩을 언어 없는 작업 큐 문항으로 바꿈. 묶음과 레슨 요약, 검색 키워드의 자바 낱말도 바꿈.
- **정리**: 옛 `src/content/os/cpu-scheduling.*` 와 `src/animations/cpu-scheduling/`(장면, 배치와 그 시험) 삭제. `e2e/smoke.spec.ts` 의 옛 CPU 스케줄링 재생기 시험 둘과 장면 목록의 옛 주소를 지우고, `five-process-states` 의 링크를 묶음 쪽으로 바꿈. DESIGN.md 의 옛 CPU 스케줄링 장면 줄을 지움(공용 CSS 는 다른 옛 장면이 써서 남김). OS-018 을 12편 기준으로 다시 쓰고 CASE-240 ~ 246 을 새 장면 사례 CASE-240 ~ 249, 267 ~ 270 으로 바꿈.
- **검증**: `npm run verify:full` 통과: typecheck, lint, format:check, Vitest 228파일 2230건, 훅 합성 검사, build, Docker 갱신, Playwright desktop + mobile 644건 통과(8건 건너뜀, 1.0시간). 첫 실행에서 데스크톱 장면 7곳이 표 글자 14px 로 '작은 글자'에 걸려 표 글자를 15px 로 올렸고(`scheduling-metrics/parts.tsx`, `linux-cfs-and-nice`, `linux-realtime-policies`), 다시 잰 간트 장면 둘(`round-robin-and-quantum`, `priority-and-aging`)이 가장자리 여백 25px 로 걸려 간트 띠 높이 110 -> 106, 띠 사이 22 -> 18 로 줄인 뒤 간트 장면 다섯 10건 통과. 그 실행 도중 MDX 를 지워 장면 시험 목록이 어긋난 일은 CLAUDE.md 함정으로 적음. 홈의 '레슨 180개'와 desktop, mobile 스크린샷 확인.
- **다음**: `plans/0006-no-language-lessons.md` 의 자바 빼기(자바 전용 레슨 일곱 편 빼기 v1.25.1, 작은 레슨 94편 고치기 v1.25.2). 그 뒤 3차 운영체제 넷째 묶음 **경쟁 상태와 뮤텍스**(`race-mutex`, 언어 없이 다시 설계, v1.26.0).

## 2026-12-21 - fork, exec, wait 를 작은 레슨으로 (v1.24.0, MINOR: 새 레슨)

- **요청**: Antigravity 가 v1.23.0 까지 한 나누기를 Claude Code 가 이어받음. 묶음마다 검증, 커밋, 푸시하고 멈추지 않고 다음 묶음으로(사용자 2026-12-21). 사용자가 Docker Desktop 을 켜서 v1.12.0 부터 미뤄 둔 `npm run docker:up` 과 `verify:full` 을 이번 묶음에서 돌림. 사용자 확인: 나누기를 모두 마친 뒤 `plans/0003-content-roadmap.md` 의 아직 만들지 않은 항목도 같은 작은 레슨 방식으로 만든다(`plans/0005`, `todo.md` P2 에 적음).
- **fork, exec, wait 10편 (3차 운영체제 둘째 묶음)**: 묶음 `src/content/os/fork.group.ts`(id `fork`, 옛 slug `fork-exec-wait`). fork: 한 번 부르고 두 번 돌아온다(`fork-returns-twice`), 출력이 두 번 나오는 까닭: 버퍼도 복사된다(`fork-and-stdio-buffers`), exec: 프로그램만 갈아 끼운다(`exec-replaces-program`), wait 와 상태 값(`wait-and-exit-status`), 좀비와 고아, 그리고 입양(`zombies-and-orphans`), 이중 fork 와 프로세스 나무(`double-fork-and-process-tree`), 셸이 명령 한 줄을 돌리는 순서(`shell-runs-a-command`), 스레드가 여럿일 때 fork 는 위험하다(`fork-in-threaded-programs`), vfork, posix_spawn, clone(`vfork-posix-spawn-clone`), 자바 ProcessBuilder 가 프로세스를 띄우는 법(`java-processbuilder`). 장면 10개는 모두 장면 도구로 새로 그림(시나리오 1 ~ 3개, 4 ~ 12단계). **17/54 완료**, 공개 레슨 총 **170개**.
- **실험(모두 다시 돌림)**: 네트워크를 끈 `gcc:14`(Debian 13, glibc 2.41)와 `eclipse-temurin:21-jdk`(Ubuntu 26.04, OpenJDK 21.0.13.1), strace 를 더한 두 이미지(저장소 밖, 로컬만). 잠금을 쥔 채 복사된 fork(부모는 얻고 자식은 시간 초과), open 과 fcntl 사이 서술자 새기와 O_CLOEXEC, 놀고 있는 JVM 의 스레드 13개, strace 로 본 clone 플래그(fork, vfork, posix_spawn 의 clone3 CLONE_VM, CLONE_VFORK, CLONE_CLEAR_SIGHAND, pthread_create), 메모리 0, 32, 128, 512 MiB 의 fork 0.1, 0.3, 1.2, 4.3 ms 대 posix_spawn 0.2 ms(CPU 1개, 세 번의 가운데 값), JDK 의 jspawnhelper 와 3번 파이프, process reaper, destroy 143 과 destroyForcibly 137, descendants 와 PID 1 로 간 손자. Docker 기본 seccomp 는 clone3 에 ENOSYS 를 돌려 glibc 가 clone 으로 물러나므로 clone3 관찰만 `--security-opt seccomp=unconfined`.
- **독립 사실 재대조**: 다른 에이전트가 약 70건을 원문과 대조(나머지는 일치). 출처와 말이 어긋난 3건(pthread_atfork 인용은 리눅스 설명서 문장이고 POSIX.1-2024 는 폐지 예정 표시, posix_spawn 의 exec 실패는 glibc 2.24 부터 errno 반환이지만 posix_spawn(3) 설명서는 127 로 적음, SIGHUP 출처는 exit(3))과 다듬을 곳 15건(O_CLOEXEC 는 일부 여러 스레드 프로그램, JDK 의 살아 있음 신호 65535 와 `9:10:12` 의 뜻, Debian dash 패치 0004, 대화형 bash 의 SIGINT 처리, 좀비를 거두는 새 부모, execveat, setvbuf 시점, PID 2 kthreadd 등)을 두 언어 본문, 퀴즈, 출처에 고침. 살아 있음 신호(JDK `ProcessImpl_md.c`, `childproc.c`), glibc `spawni.c` 의 `args.err`, Debian 패치는 쓴 에이전트가 원문으로 다시 확인. bash `evalstring.c` 링크는 새 주소 `cgit.git.savannah.gnu.org` 의 tree 보기로 바꿈(옛 주소는 301, plain 은 자동 요청에 502)
- **정리**: 옛 `src/content/os/fork-exec-wait.*` 와 `src/animations/fork-exec/`(장면, 커널 모형, 배치와 그 시험) 삭제. 옛 장면이 쓰던 CSS(`stage-dl-*`, `stage-pg-*` 등)는 시그널, 메모리 매핑 같은 다른 옛 장면이 아직 써서 남김. `e2e/smoke.spec.ts` 의 옛 fork 시험 둘과 목록 항목 제거. `domain-contract.md` OS-019 를 10편 기준으로 다시 쓰고 CASE-230 ~ 239 를 새 장면으로 바꿈. `DESIGN.md` 의 옛 장면 설명 제거. 바깥 링크를 판으로 고정(OpenJDK `jdk21u` 태그 `jdk-21.0.13.1+2`, glibc 설명서 2.41).
- **검증**: `E2E_WORKERS=3 scripts/light.sh npm run verify:full` 통과. verify(typecheck, lint, format:check, Vitest 214파일 2,198개, 훅 31건, 정적 빌드 477쪽), `npm run docker:up` 으로 http://localhost:8084 갱신(v1.12.0 부터 미뤄 둔 Docker 갱신을 이번에 함), Playwright desktop, mobile **630 통과, 8 건너뜀(기기 전용), 실패 0** (49.7분, 새 장면 10개의 `stage.spec.ts` 포함). desktop, mobile 홈(`레슨 170개`), 리눅스 묶음 쪽(`레슨 17개`), 운영체제 재생기 스크린샷 확인.
- **다음**: 3차 운영체제 셋째 묶음 **CPU 스케줄링**(`cpu-scheduling` -> v1.25.0).

## 2026-12-21 - 프로세스 상태 전이를 작은 레슨으로 (v1.23.0, MINOR: 새 레슨)

- **프로세스 상태 전이 4편 (3차 운영체제 첫 묶음)**: 묶음 `src/content/os/process-states.group.ts`(id `states`, 옛 slug `process-states`). 다섯 상태와 여섯 전이(`five-process-states`), 입출력 완료 뒤 왜 Ready 인가(`waiting-to-ready`), PCB 와 문맥 교환(`pcb-and-context-switch`), 자바 Thread.State 와 OS 상태(`java-thread-states`). 공개 레슨 54편 중 **16/54 완료**(네트워크 15묶음 + 운영체제 1묶음, 작은 레슨 122편), 현재 공개 레슨 총 **161개**.
- **독립 사실 재대조**: OSTEP 4장(`struct proc`, Running/Ready/Blocked), OSTEP 6장(Limited Direct Execution: 타이머 인터럽트의 커널 스택 암묵 저장, `switch()` 의 PCB 명시 저장과 커널 스택 교체, `return-from-trap` 2단계 문맥 교환), Silberschatz 3장(5상태 6전이 표기), Java SE 21 `Thread.State` API 문서(6가지 열거형, `RUNNABLE` 이 OS Ready 와 Running 을 합친 JVM 상태이며 블로킹 소켓 입출력 대기 중에도 `RUNNABLE` 로 보이는 함정)를 원문과 독립 대조해 일치 확인(`docs/domain-contract.md` OS-001 기록 갱신).
- **화면 확인과 다듬기**: 4개 장면(두 언어, 두 폭 1440x900, 390x800)의 모든 단계(`stage.spec.ts` 8/8)와 10개 쪽 렌더(4편 + 옛 `process-states` 묶음 쪽, 가로 넘침 0, 사이드바 제목 잘림 없음)를 확인. 1차 검수에서 `five-process-states`, `pcb-and-context-switch`, `java-thread-states` 의 좁은 배치 여백과 문구를 다듬고 재촬영(`stage.spec.ts` 4/4)으로 확인.
- **옛 자산, CSS, 시험, 문서 정리**: `src/animations/process-states/` 와 `src/content/os/process-states.*` 삭제. `src/app/globals.css` 에서 `grep` 으로 잔여 사용 0건인 `.stage-state-name`, `.stage-edge-label*`, `.stage-token*` 28줄만 제거(`.stage-arrowhead*` 와 `.stage-edge*` 는 `array-linked-list` 장면이 사용 중이라 유지). `src/content/catalog.test.ts` 의 고정 운영체제 개수 20을 동적 계산으로 전환. `e2e/smoke.spec.ts` 의 `CASE-013`, 영어 운영체제, 외부 출처 링크, 목차 분할선, `CASE-026` 화살표 정렬 시험을 `/learn/os/five-process-states/` 로 이관하고 옛 목록 항목 및 `.stage-token-label` 제거. `domain-contract.md`(CASE-009, 012, 013, 445, 446 갱신), `DESIGN.md`, `plans/0005-small-lessons.md`, `todo.md`, `changelog.md` 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint 오류/경고 0건, format:check, Vitest 207파일 2,203개, 훅 31건, 정적 빌드 455쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: 첫 실행 616 통과, 8 건너뜀, `CASE-013` 2건(desktop, mobile) 실패(`keepText` 가 `Running` 뒤 조사 앞 공백을 `U+00A0` 로 바꾸어 정규식 일반 공백이 불일치) -> `e2e/smoke.spec.ts` 를 `Running\s+이` 와 단계 카운터 확인으로 수정하고 `npm run verify` 재통과 및 해당 시험과 홈 화면 시험(4/4, 8.8초) 재통과, desktop/mobile 홈(`레슨 161개`)과 `os-player` 스크린샷 확인.
- **다음**: 3차 운영체제 두 번째 묶음 **fork, exec, wait**(`fork-exec-wait` -> `v1.24.0`) 진행.

## 2026-12-20 - HTTPS 와 TLS 를 작은 레슨으로, RFC 9846 개정 (v1.22.0, MINOR: 새 레슨)

- **HTTPS 와 TLS 7편 (2차 네트워크 15묶음 전체 완료)**: 묶음 `src/content/network/tls.group.ts`(옛 slug `https-tls`). HTTPS 와 TLS 레코드, TLS 1.3 핸드셰이크와 1-RTT, 인증서 검사: 이름, 기간, 사슬, SNI, ALPN 과 줄 위 평문, TLS 1.2 비교: 2-RTT 와 평문, 세션 티켓, 0-RTT, 양자 내성, 자바 PKIX 오류와 신뢰 저장소. 이로써 **네트워크 15묶음 전체**가 작은 레슨으로 완료됐으며, 공개 레슨 54편 중 **15/54 완료**(작은 레슨 118편), 현재 공개 레슨 총 **158개**.
- **독립 사실 재대조 및 RFC 9846 개정(`todo.md` P3 해소)**: RFC 8446 을 대체한 **RFC 9846**(2026년 7월) 원문과 대조해 바뀐 절 번호(4.1 Transcript Hash 이동에 따른 4.2.1~4.2.4, 4.4.1, 4.5.1~4.5.3, 4.7.1, 부록 E.4), 4.7.1절 `NewSessionTicket` 발급 조건(`psk_key_exchange_modes` 확장 필수 추가), 2.3절 0-RTT 전방 보안 문구(클라이언트가 서버의 일회용 티켓 폐기를 대역 밖에서 알지 않는 한 전방 보안을 가정할 수 없음과 되풀이 위험)를 정확히 반영. RFC 9525(2절 CN 금지, 6.3절 단일 레이블 와일드카드), OpenSSL 3.5 `X25519MLKEM768`(IANA 4588), JDK 21 JSSE `trustStore -> jssecacerts -> cacerts`(`changeit`) 탐색 순서도 독립 웹 대조로 일치 확인.
- **화면 확인과 다듬기**: 7개 장면(두 언어, 두 폭 1440x900, 390x800)의 모든 단계(`stage.spec.ts` 14/14)와 16개 쪽 렌더(7편 + 옛 `https-tls` 묶음 쪽, 가로 넘침 0, 사이드바 제목 잘림 없음)를 확인. 1차 검수에서 3개 장면의 모바일 영문 카드 문자열 넘침을 줄여 14/14 통과했고, 2차 시각 검수로 `tls-sni-alpn-wire` 불일치 단계 라벨, `java-tls-truststore` 좁은 화면 하단 알약과 결과 여백, `tls-12-comparison` 과 `tls-session-tickets-0rtt` 한국어 카드 문구 통일을 보정해 재촬영으로 확인.
- **옛 자산, CSS, 링크, 시험 정리**: `src/animations/https/` 와 `src/content/network/https-tls.*` 삭제. `src/app/globals.css` 에서 옛 HTTPS 장면의 `.stage-https-*` 규칙 181줄을 완전히 제거(`grep` 으로 잔여 사용 0건 확인). `layer-protocols.{ko,en}.mdx`(RFC 8446 -> RFC 9846 및 링크 갱신)와 `arp-spoofing.{ko,en}.mdx` 의 옛 `https-tls` 링크를 `/learn/network/https-and-tls-records/` 로 갱신. `e2e/smoke.spec.ts` 의 옛 전용 시험, 목록 항목, `.stage-https-*` 선택자 제거. `domain-contract.md`(NET-002 와 NET-011 RFC 9846 개정 및 재대조 기록, 수용 사례 CASE-108 ~ 110, CASE-441 ~ 444 갱신), `DESIGN.md`, `plans/0005-small-lessons.md`, `todo.md`(P3 RFC 9846 과 옛 HTTPS 장면 항목 완료 제거) 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint 오류/경고 0건, format:check, Vitest 204파일 2,194개, 훅 31건, 정적 빌드 445쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: **614 통과, 8 건너뜀(기기 전용 시험), 실패 0** (43.0분). desktop, mobile 홈(`레슨 158개`), 새 7편과 옛 `https-tls` 묶음 쪽 스크린샷 확인.
- **다음**: **3차 운영체제(20편)** 첫 묶음 **프로세스 상태 전이**(`process-states` -> `v1.23.0`)로 진입.

## 2026-12-19 - HTTP 요청과 응답을 작은 레슨으로 (v1.21.0, MINOR: 새 레슨)

- **HTTP 요청과 응답 10편**: 묶음 `src/content/network/http.group.ts`(옛 slug `http-messages`). 메시지 한 통: 시작 줄과 헤더, Host 헤더와 가상 호스트, 메서드: 안전함과 멱등성, 상태 코드와 자바의 404, Content-Length 와 chunked, Content-Type, charset, MIME, 지속 연결, 파이프라이닝, 쿠키, 캐시와 조건부 요청: ETag, 304, 리다이렉트: 301, 302, 307, 308, HTTP/2, HTTP/3 과 HttpClient. 공개 레슨 54편 중 **14/54 완료**(네트워크 14묶음, 작은 레슨 111편), 현재 공개 레슨 총 **152개**.
- **독립 사실 재대조**: RFC 9112(2.1~2.2절 바이트 파싱과 CRLF, 3.2절 Host 필수와 400, 5.1절 콜론 앞 공백 400, 6.3절 본문 길이 8규칙과 규칙 3 중계자 CL 제거, 7.1절 chunked, 9.3절 지속 연결과 파이프라이닝 순서), RFC 9110(5.3절 Set-Cookie 예외, 8.8.3.2/13.1.2절 If-None-Match 약한 비교와 304/412, 15.4.5절 304 필수 헤더 6종, 15.4절 리다이렉트 301/302/303/307/308, 15절 471 -> 400), RFC 9111(4.2.1~4.2.2절 신선 기간 우선순위와 10% 짐작, 5.2.2.4~5.2.2.5절 no-cache 대 no-store), RFC 9113(3.1절 h2c 폐기, 8.2.1~8.2.2절 소문자와 연결 헤더 금지), RFC 9114(4.3절 이유 문구 없음), RFC 8259(8.1/11절 JSON UTF-8 필수와 charset 없음), nginx `absolute_redirect`/`charset` 기본값, 자바 21 `HttpClient` 제한 헤더 5종과 `Redirect.NORMAL`, `BodyHandlers.ofString` UTF-8 기본값, `HttpURLConnection.getErrorStream` 원문으로 독립 웹 재대조해 일치 확인.
- **화면 확인과 다듬기**: 10개 장면(두 언어, 두 폭 1440x900, 390x800)의 모든 단계(`stage.spec.ts` 20/20)와 22개 쪽 렌더(10편 + 옛 `http-messages` 묶음 쪽, 가로 넘침 0)를 확인. 1차 스크린샷 검수로 모바일 카드/상자 좁은 폭 문구 정리, 모바일 제목과 시나리오 라디오 버튼 1줄 맞춤, `http-body-length` 0단계 알약 구분, `http-redirects` 중복 부제 정리, 데스크톱 사이드바 제목 잘림(`Content-Length 와 chunked` 등 3편) 수정을 적용하고 재촬영으로 확인.
- **옛 자산, CSS, 링크, 시험 정리**: `src/animations/http/` 와 `src/content/network/http-messages.*` 삭제. `src/app/globals.css` 에서 옛 HTTP 장면의 `.stage-http-*` 규칙 89줄을 완전히 제거(`grep` 으로 잔여 사용 0건 확인). 이미 나눈 레슨 3편(`bytes-on-the-wire`, `time-wait`, `layer-protocols`)의 옛 `http-messages` 링크를 각 새 작은 레슨으로 갱신(`https-tls` 는 전체 묶음 안내로 `http-messages` 유지). `e2e/smoke.spec.ts` 의 옛 전용 시험과 목록 항목 제거. `domain-contract.md`(NET-009 재대조 기록, 수용 사례 CASE-093 ~ 095, CASE-434 ~ 440 갱신), `DESIGN.md`, `plans/0005-small-lessons.md`, `todo.md` 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint 오류/경고 0건, format:check, Vitest 199파일 2,210개, 훅 31건, 정적 빌드 429쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: 첫 실행 607 통과, 8 건너뜀, `CASE-360` 1건 실패(`/en/learn/network/http-redirects/` 표의 67자 인라인 코드 가로 넘침) -> `http-redirects.{ko,en}.mdx` 표 셀을 축약해 `npm run verify` 재통과 후 `CASE-360`(전체 페이지, 1/1 통과), `http-redirects` 장면(2/2), 홈 화면(2/2) 재통과 및 desktop, mobile 홈(`레슨 152개`) 스크린샷 확인.
- **다음**: 2차 네트워크 마지막 1편(**HTTPS 와 TLS** `https-tls`, `todo.md` P3 의 **RFC 9846 개정** 함께 반영) 진행 후 3차 운영체제(20편)로 진입.

## 2026-12-19 - IP 조각화와 MTU 를 작은 레슨으로 (v1.20.0, MINOR: 새 레슨)

- **IP 조각화와 MTU 7편**: 묶음 `src/content/network/ip-frag.group.ts`(옛 slug `ip-fragmentation-mtu`). MTU 와 터널 오버헤드, 조각 나누기와 8바이트 오프셋, 재조립, 구멍, 조각 손실, 16비트 ID 고갈과 조각화의 약점, TCP MSS, 경로 MTU, MSS 고정, IPv6 조각화: 출발지만 쪼갠다, 자바 DatagramSocket 과 큰 UDP. 이로써 네트워크의 **인터넷 계층 5묶음 전체**가 작은 레슨으로 완료됐으며, 공개 레슨 54편 중 **13/54 완료**(네트워크 13묶음, 작은 레슨 101편), 현재 공개 레슨 총 **143개**.
- **독립 사실 재대조**: RFC 791(68B=60+8 전달 바닥, 576B 수신 바닥, 8바이트 오프셋 단위), RFC 1122 3.3.2절(60 ~ 120초 시한, 만료 폐기 MUST, 첫 조각 유무), RFC 2516(PPPoE 1492), RFC 2784(GRE 4B), RFC 7348(VXLAN 8B), RFC 4963(16비트 ID 26 Mbps 한계와 오결합), RFC 6864(원자 데이터그램 ID 규칙), RFC 8900(3.4 상태 없는 방화벽, 3.5 ECMP 해시, 6.1 개발자 권고), RFC 9293(MSS 기본 536 MUST-15) 및 `iptables-extensions(8)` TCPMSS(-40/-60), RFC 8200 4.5/5절 및 RFC 8201(IPv6 출발지 전용, Next Header 44, 최소 MTU 1280, 60초 시한), 리눅스 커널 `ipfrag_time`(30), `ipfrag_max_dist`(64), `min_pmtu`(552), `INET_FRAG_FIRST_IN`, 자바 21 `ExtendedSocketOptions.IP_DONTFRAGMENT`(침묵 손실 경고) 원문으로 독립 웹 재대조해 일치 확인.
- **화면 확인과 다듬기**: 7개 장면(두 언어·두 폭 1440x900, 390x800)의 모든 단계(`stage.spec.ts` 14/14)와 16개 쪽 렌더(7편 + 옛 `ip-fragmentation-mtu` 묶음 쪽, 가로 넘침 0, 사이드바 제목 잘림 없음)를 확인. 1차·2차 스크린샷 검수로 최소 글꼴 크기(넓은 배치 15px, 좁은 배치 12px)와 4개 장면의 좁은 화면 세로 가운데 정렬, `ip-id-and-fragility` 및 `ipv6-fragmentation` 영문 문구 넘침, `tcp-mss-and-clamping` 시나리오 라디오 버튼 1줄 맞춤, `java-udp-and-df` 카드 마지막 행 이름표 단계별 일치를 수정하고 재촬영으로 확인. `icmp-messages/scene.tsx` 의 미사용 변수 경고 1건도 함께 정리해 lint 경고 0건 달성.
- **옛 자산·CSS·링크·시험 정리**: `src/animations/ipfrag/` 와 `src/content/network/ip-fragmentation-mtu.*` 삭제. `src/app/globals.css` 에서 옛 IP 조각화 장면의 `.stage-ipf-*` 규칙 41줄을 완전히 제거(`grep` 으로 잔여 사용 0건 확인). 이미 나눈 레슨 4편(`what-ip-does`, `ipv4-header`, `ipv6-header`, `three-way-handshake`)의 옛 `ip-fragmentation-mtu` 링크를 각 새 작은 레슨으로 갱신. `e2e/smoke.spec.ts` 의 옛 전용 시험과 목록 항목을 정리하고 공용 단계 링크(ADR-0010)와 목차 트리 시험을 새 작은 레슨(`ip-reassembly-and-loss`, `mtu-and-tunnels`)으로 이관. `domain-contract.md`(NET-012 재대조 기록, 수용 사례 CASE-120 ~ 122, CASE-430 ~ 433 갱신), `DESIGN.md`, `plans/0005-small-lessons.md`, `todo.md` 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint 경고 0건, format:check, Vitest 191파일 2,179개, 훅 31건, 정적 빌드 407쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: **596 통과, 8 건너뜀(기기 전용 시험), 실패 0** (44.1분). desktop, mobile 홈(`레슨 143개`), `mtu-and-tunnels`, `java-udp-and-df`, 옛 `ip-fragmentation-mtu` 묶음 쪽과 새 장면 7개 스크린샷 확인.
- **다음**: 2차 네트워크 마지막 2편(**HTTP 메시지** `http-messages` -> HTTPS 와 TLS `https-tls` + RFC 9846) 이어서 진행 후 3차 운영체제(20편)로 진입.

## 2026-12-19 - ICMP 와 ping, traceroute 를 작은 레슨으로 (v1.19.0, MINOR: 새 레슨)

- **ICMP 와 ping, traceroute 7편**: 묶음 `src/content/network/icmp.group.ts`(옛 slug `icmp-ping`, 자식 slug 충돌 방지를 위해 ping 편은 `icmp-echo-and-ping` 으로 명명). ICMP 메시지와 오류 규칙, ping: Echo 와 핑 소켓, traceroute 와 Port Unreachable, ICMP 오류 속도 제한, 경로 MTU 와 Frag Needed, PMTUD 블랙홀과 ICMPv6, 자바 InetAddress.isReachable. 공개 레슨 54편 중 **12/54 완료**(네트워크 12묶음, 작은 레슨 94편), 현재 공개 레슨 총 **137개**.
- **독립 사실 재대조**: RFC 1122 3.2.2절(오류 회신 금지 5원칙: ICMP 오류, IP 브로드캐스트/멀티캐스트, 링크 브로드캐스트, 둘째 이후 조각, 비단일 출발지 및 브로드캐스트 폭풍 방지), RFC 1191 3~4절(다음 홉 MTU 하위 16비트, 68바이트 하한, 5분 이후/10분 권장 증가), 리눅스 커널 소스(`icmp_ratemask` 6168 = `0x1818` 으로 유형 3, 4, 11, 12 제한 및 Echo Reply 제외, `XRLIM_BURST_FACTOR` 6, `inet_peer_xrlim_allow`, `icmpv4_mask_allow` 의 Frag Needed 예외), RFC 4443/4890/4861(ICMPv6 Next Header 58, Type 2 Packet Too Big MUST, NDP 133~137), OpenJDK 21 `Inet4AddressImpl.c`(`isReachable0` 의 원시 소켓 우선·TCP 미폴백, `tcp_ping4` 포트 7 의 `0` 또는 `ECONNREFUSED` true 반환) 원문으로 독립 웹 재대조해 일치 확인.
- **화면 확인과 다듬기**: 7개 장면(두 언어·두 폭 1440x900, 390x800)의 모든 단계(`stage.spec.ts` 14/14)와 16개 쪽 렌더(7편 + 옛 `icmp-ping` 묶음 쪽, 가로 넘침 0, 사이드바 제목 잘림 없음)를 확인. 1차·2차 스크린샷 검수로 `icmp-pmtud`(좁은 배치 영어 카드 줄 길이), `java-icmp-reachable`(좁은 배치 한국어 카드 줄 길이, 2번 시나리오 2단계 알약 문구 보정), `icmp-messages`(좁은 배치 `바깥 IP` 여백), `icmp-echo-and-ping`(좁은 배치 `ICMP` 와 `유지` 줄 여백), `icmp-rate-limit`(좁은 배치 `3, 11` 과 `3 / 4` 줄 여백 및 영어 좁은 배치 제목)를 수정하고 재촬영으로 확인.
- **옛 자산·CSS·링크·시험 정리**: `src/animations/icmp/` 와 `src/content/network/icmp-ping.*` 삭제. `src/app/globals.css` 에서 옛 ICMP 장면의 `.stage-icmp-*` 와 더 이상 쓰지 않는 `.stage-route`, `.stage-node*`, `.stage-chip-pkt*` 규칙 143줄을 완전히 제거(`grep` 으로 잔여 사용 0건 확인). 이미 나눈 레슨(`longest-prefix-match`, `protocol-field`, `tracert-with-ttl`)의 옛 `icmp-ping` 링크를 각각 `icmp-messages`, `icmp-traceroute` 로 갱신. `e2e/smoke.spec.ts` 의 옛 `icmp-ping` 전용 시험과 목록 항목 제거. `domain-contract.md`(NET-010 재대조 기록, 수용 사례 CASE-102 ~ 104, CASE-426 ~ 429 갱신), `DESIGN.md`, `plans/0005-small-lessons.md`, `todo.md` 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint, format:check, Vitest 186파일 2,171개, 훅 31건, 정적 빌드 391쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: **590 통과, 8 건너뜀(기기 전용 시험), 실패 0** (41.0분). desktop, mobile 홈(`레슨 137개`), `icmp-messages`, `java-icmp-reachable`, 옛 `icmp-ping` 묶음 쪽과 새 장면 7개 스크린샷 확인.
- **다음**: 2차 네트워크 나머지 3편(**IP 조각화와 MTU** `ip-fragmentation-mtu` -> HTTP 메시지 -> HTTPS 와 TLS + RFC 9846) 이어서 진행.

## 2026-12-19 - DHCP 로 주소 받기를 작은 레슨으로 (v1.18.0, MINOR: 새 레슨)

- **DHCP 로 주소 받기 7편**: 묶음 `src/content/network/dhcp.group.ts`(옛 slug `dhcp-lease`). 네 메시지: 주소 받기, DHCP 메시지와 옵션, 임대와 타이머: T1, T2, 두 서버, 옛 주소, NAK, 충돌, 반납, 예약과 가짜 서버, 다른 서브넷의 서버: 릴레이, 서버가 없을 때: 169.254 와 DHCPv6. 공개 레슨 54편 중 **11/54 완료**(네트워크 11묶음, 작은 레슨 87편), 현재 공개 레슨 총 **131개**.
- **독립 사실 재대조**: RFC 2131 표 4(4.3.6절 SELECTING, INIT-REBOOT, RENEWING, REBINDING 별 `ciaddr` 와 옵션 50, 54 규칙, T1 0.5 와 T2 0.875, DECLINE 뒤 10초 이상 대기), RFC 1542 4.1절(`giaddr` 비0 불변과 `hops` 최대 16/기본 4), RFC 5227 2.1.1절(ARP Probe 보낸 IP `0.0.0.0` 으로 이웃 캐시 오염 방지), RFC 3927(`169.254.0.0/16` 앞뒤 256개 예약, 선택 범위 `169.254.1.0` ~ `169.254.254.255`, 비라우팅), RFC 9915(STD 102, 2026년 1월 RFC 8415 대체, DHCPv6 멀티캐스트, UDP 546/547, Solicit/Advertise/Request/Reply) 원문으로 독립 웹 재대조해 일치 확인.
- **화면 확인과 다듬기**: 7개 장면(두 언어·두 폭 1440x900, 390x800)의 모든 단계(`stage.spec.ts` 14/14)와 16개 쪽 렌더(7편 + 옛 `dhcp-lease` 묶음 쪽, 가로 넘침 0)를 확인. 1차·2차 스크린샷 검수로 `dhcp-message-and-options`(고정 칸 부제 넘침), `dhcp-link-local-and-v6`(좁은 배치 패킷 가장자리, 영문 알약 폭, DHCPv6 메시지 줄 폭), `dhcp-relay-agent`(좁은 배치 패킷 가장자리, 전송 줄 길이, 출처 이름표), `dhcp-lease-and-timers`(카드 이름표 간격, 만료 DISCOVER 가운데 정렬), `dhcp-two-servers-and-nak`(DISCOVER 가운데 정렬), `dhcp-decline-and-release`(신뢰/비신뢰 이름표 간격)를 수정하고 재촬영으로 확인.
- **옛 자산·CSS·시험 정리**: `src/animations/dhcp/` 와 `src/content/network/dhcp-lease.*` 삭제. `src/app/globals.css` 에서 옛 DNS 와 DHCP 가 함께 쓰던 `.stage-dns-*` CSS 규칙 59줄을 완전히 제거(`grep` 으로 잔여 사용 0건 확인). `e2e/smoke.spec.ts` 의 옛 `dhcp-lease` 전용 시험과 목록 항목 제거. `domain-contract.md`(NET-015 재대조 기록, 수용 사례 CASE-260 ~ 266 갱신), `DESIGN.md`, `plans/0005-small-lessons.md`, `todo.md` 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint, format:check, Vitest 181파일 2,157개, 훅 31건, 정적 빌드 375쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: **584 통과, 8 건너뜀(기기 전용 시험), 실패 0** (39.5분). desktop, mobile 홈(`레슨 131개`), `dhcp-dora`, 옛 `dhcp-lease` 묶음 쪽과 새 장면 7개 스크린샷 확인.
- **다음**: 2차 네트워크 나머지 4편(**ICMP 와 ping** `icmp-ping` -> IP 조각화와 MTU -> HTTP 메시지 -> HTTPS 와 TLS + RFC 9846) 이어서 진행.

## 2026-12-18 - DNS 이름 풀이를 작은 레슨으로 (v1.17.0, MINOR: 새 레슨)

- **DNS 이름 풀이 8편**: 묶음 `src/content/network/dns.group.ts`(옛 slug `dns-resolution`). 이름 나무와 위임, 누가 누구에게 묻나, DNS 메시지와 레코드, TTL 과 캐시, 없다는 답도 캐시한다, UDP 53·EDNS·TCP, 운영체제의 이름 풀이, 자바와 JVM DNS 캐시. 공개 레슨 54편 중 **10/54 완료**(네트워크 10묶음, 작은 레슨 80편), 현재 공개 레슨 총 **125개**.
- **독립 사실 재대조**: IANA 루트 서버(13개 이름, 12개 운영 기관, a/j Verisign), RFC 2181 10.1절(CNAME 단독 규칙과 DNSSEC 예외, 영역 꼭대기 제한), RFC 2308(3절 `min(SOA TTL, MINIMUM)`, 5절 NXDOMAIN `(이름, 클래스)` 와 NODATA `(이름, 종류, 클래스)` 캐시 열쇠), RFC 6891(OPT 종류 41, Additional 구역, 클래스 칸 UDP 크기, 512 미만은 512, 캐시 금지), `resolv.conf(5)`(`nameserver` 최대 3개, `search`, `ndots:1`), OpenJDK 21 `InetAddressCachePolicy.java`(30/10/0초, 보안 속성) 원문으로 독립 재대조해 일치 확인.
- **화면 확인과 다듬기**: 두 언어·두 폭(1440x900, 390x800)의 모든 단계(`stage.spec.ts` 16/16)와 16개 쪽 렌더(가로 넘침 0)를 확인. 1차·2차 스크린샷 검수로 `dns-tree-and-zones`(영역 경계선과 제목 겹침, 좁은 배치 가운데 맞춤), `recursive-and-iterative`(좁은 배치 화살표 끝 여백), `dns-ttl-and-cache`(장치 이름표 겹침, 좁은 배치 부제), `dns-negative-caching`(장치 이름표 겹침, `SOA MIN` 간격), `os-stub-resolver`(좁은 배치 부제 넘침, Zone 상단 여백), `java-dns-cache`(좁은 배치 Zone 상단 여백) 6건을 수정하고 재촬영으로 확인.
- **옛 자산·CSS·시험 정리**: `src/animations/dns/` 와 `src/content/network/dns-resolution.*` 삭제. `src/app/globals.css` 에서 DNS 전용 `.stage-dns-*` 7개 규칙만 제거하고 DHCP 가 함께 쓰는 규칙은 유지해 `e2e/smoke.spec.ts` DHCP 시험 8/8 통과로 회귀 없음 확인. `e2e/smoke.spec.ts` 의 옛 DNS 시험을 제거하고 688장면 크기 시험을 `windows-env-path`(660장면)로 옮김. `domain-contract.md`(NET-007 재대조 기록, 수용 사례 CASE-081 ~ 083, CASE-421 ~ 425), `DESIGN.md`, `plans/0005-small-lessons.md`, `todo.md` 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint, format:check, Vitest 176파일 2,140개, 훅 31건, 정적 빌드 359쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: 1차 실행 575 통과, 8 건너뜀, 3 실패(단일 시나리오 `recursive-and-iterative` 의 `?s=0` 단계 링크 1건과 본문·요약 가운뎃점 `·` 줄바꿈 2건) -> 모두 수정 후 `npm run verify` 재통과, 실패 3건과 홈 화면 2건 재실행 모두 통과(합계 578 통과, 8 건너뜀, 실패 0). desktop, mobile 홈(`레슨 125개`)과 새 장면 8개 스크린샷 확인.
- **다음**: 2차 네트워크 나머지 5편(**DHCP** `dhcp-lease` -> ICMP 와 ping -> IP 조각화와 MTU -> HTTP 메시지 -> HTTPS 와 TLS + RFC 9846) 이어서 진행.

## 2026-12-18 - TCP 흐름 제어를 작은 레슨으로, 5묶음 마무리와 인수인계 (v1.16.0, MINOR: 새 레슨)

- **TCP 흐름 제어 10편**: 묶음 `src/content/network/tcp-flow.group.ts`(옛 slug `tcp-flow-control`). 받는 창과 혼잡 창, 받는 창과 슬라이딩 윈도우, 64 KiB 를 넘는 창, 창 0 과 창 탐색, 네이글과 지연 ACK, 느린 시작과 혼잡 회피, 빠른 재전송과 빠른 회복, 시간 초과와 혼잡 창, CUBIC 과 BBR, ss 로 병목 찾기.
- **독립 사실 재대조**: RFC 9293, 9438, 9937, `draft-ietf-ccwg-bbr-06`, Linux v6.12(`tcp_output.c`, `tcp_bbr.c`, `ip-sysctl`), OpenJDK 21 원문으로 대조. 중심 주장에 틀림 없음을 확인하고 `fast-recovery`, `timeout-cwnd` 의 옛 `/learn/network/tcp-udp/` 링크를 `retransmission` 으로 갱신.
- **화면 확인과 정리**: 두 언어와 두 폭(1440x900, 390x800)의 모든 단계와 쪽을 확인(`stage.spec.ts` 20/20 통과, 가로 넘침 0). Prettier 로 포맷을 맞추고, 안 쓰는 `.stage-tf-*` 와 남은 `.stage-tcp-lane`, `.stage-tcp-dot`, `.stage-tcp-dot--now` CSS 규칙을 모두 제거. 이미 나눈 네 레슨(`retransmission`, `tcp-header`, `three-way-handshake`, `seq-and-ack-flow`)의 옛 `/learn/network/tcp-flow-control/` 링크를 각 새 레슨으로 갱신. `domain-contract.md` 의 NET-014 에 재대조 기록과 새 장면 10개 수용 사례를 갱신(옛 사례 15건 정리)하고, `todo.md` P3 퀴즈 백틱 항목을 완료 처리해 제거.
- **오늘 세션 전체 요약 (v1.12.0 ~ v1.16.0)**: Claude 가 넘겨 둔 대기 초안 5묶음(TCP 와 UDP 7편, IP 헤더와 TTL 7편, TCP 연결 10편, 포트와 소켓 10편, TCP 흐름 제어 10편 = 총 44편)의 사실 재대조, 두 언어·두 폭 화면 검수 및 결함 수정(`Block` 두 줄 간격, `udp-header`, `udp-delivery`, `retransmission`, `byte-stream-and-messages`, `reuse-address`), 전체 검증, 커밋·푸시까지 모두 완료. 공개 레슨 54편 중 **9편(네트워크 9묶음, 작은 레슨 72편)** 완료, 현재 공개 레슨 총 **118개**.
- **사용자 지시와 다음 에이전트 인수인계**: 2026-12-18 사용자 지시에 따라 남은 순서를 **2차 네트워크 나머지(6편: DNS, DHCP, ICMP 와 ping, IP 조각화와 MTU, HTTP 메시지, HTTPS 와 TLS) -> 3차 운영체제(20편) -> 4차 자료구조와 알고리즘(10편) -> 5차 데이터베이스(9편) -> 마무리(옛 방식 초안 3편 전환 + 옛 코드 정리) -> `plans/0003-content-roadmap.md` 새 주제**로 확정해 `plans/0005-small-lessons.md` 와 `current-state.md` 에 반영하고, 묶음 분할 7단계 절차를 `plans/0005-small-lessons.md` 하단에 문서화.
- **검증**: `npm run verify` 통과(typecheck, lint, format:check, Vitest 169파일 2,095개, 훅 31건, 정적 빌드 341쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: 570 통과, 8 건너뜀(기기 전용 시험), 실패 0 (36.6분). desktop, mobile 홈과 새 장면 10개 스크린샷 확인.
- **다음**: 다음 에이전트가 **DNS**(`src/content/network/dns-resolution.*`)부터 `plans/0005-small-lessons.md` 의 차례와 인수인계 절차를 따라 한 묶음씩 나누고 검증·공개.

## 2026-12-18 - 포트와 소켓을 작은 레슨으로 (v1.15.0, MINOR: 새 레슨)

- **포트와 소켓 10편**: 묶음 `src/content/network/sockets.group.ts`(옛 slug `ports-sockets`). 포트 번호, 소켓과 파일 디스크립터, 듣는 소켓과 연결 소켓, 연결을 가르는 네 값, 임시 포트와 고갈, 0.0.0.0 과 127.0.0.1, Address already in use, SO_REUSEADDR: 다시 켜기, UDP 소켓, ss 와 netstat 읽기.
- **독립 사실 재대조**: Linux v6.12(`inet_connection_sock.c`, `tcp_diag.c`, `inet_hashtables.c`), `socket(7)`, RFC 1122, Microsoft Winsock 문서, OpenJDK 21(`NioSocketImpl.java`, `Net.java`) 원문으로 대조. `reuse-address.{ko,en}.mdx` 출처에서 TIME-WAIT 위 `SO_REUSEADDR` 양쪽 설정 조건의 근거를 `socket(7)` 에서 `inet_connection_sock.c` 의 `inet_bind_conflict` 로 바로잡음.
- **화면 확인과 다듬기**: 두 언어와 두 폭(1440x900, 390x800)의 모든 단계와 쪽을 확인. 좁은 화면 `reuse-address` 에서 아래 "손님" 과 좌우 `Zone` 이 가장자리에 닿던 것(`10,38 ~ 390,454`)을 안쪽으로 옮겨 `stage.spec.ts` 20/20 통과와 2차 스크린샷 확인.
- **링크와 규칙**: `listening-socket`, `reuse-address`, `ephemeral-ports` 의 옛 `/learn/network/tcp-handshake/` 링크를 `listen-backlog`, `time-wait` 로, 이미 나눈 `layer-protocols`, `transport-layer` 의 옛 `/learn/network/ports-sockets/` 링크를 `port-numbers` 로 갱신. `domain-contract.md` 의 NET-013 에 재대조 기록과 새 장면 10개 수용 사례를 갱신하고, `todo.md` P3 퀴즈 백틱 목록에서 `ports-sockets` 를 뺌.
- **검증**: `npm run verify` 통과(typecheck, lint, format:check, Vitest 161파일 2,189개, 훅 31건, 정적 빌드 319쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: 558 통과, 8 건너뜀(기기 전용 시험), 실패 0 (37.4분). desktop, mobile 홈과 새 장면 10개 스크린샷 확인.
- **다음**: TCP 흐름 제어(10편) 화면 확인, 검증, 공개 후 다음 에이전트용 인수인계 문서 정리.

## 2026-12-18 - TCP 연결을 작은 레슨으로 (v1.14.0, MINOR: 새 레슨)

- **TCP 연결 10편**: 묶음 `src/content/network/tcp-connection.group.ts`(옛 slug `tcp-handshake`), 공용 상태 모델 `src/lib/tcp-endpoint.ts`. 연결은 양쪽의 기록, 3-way 핸드셰이크, ISN: 시작 번호 고르기, 연결이 안 될 때, accept 를 기다리는 줄, seq 와 ack 따라가기, FIN: 연결 끊기, TIME-WAIT: 먼저 닫은 쪽, CLOSE-WAIT 가 쌓일 때, TCP 상태 열한 가지.
- **화면 확인과 정리**: 두 언어와 두 폭(1440x900, 390x800)의 모든 단계와 쪽(가로 넘침, 표, 코드, 퀴즈)을 확인. 겹침이나 잘림 없음. 옛 TCP 연결 CSS 를 지우고 `tcp-flow-control` 이 쓰는 `.stage-tcp-lane`, `.stage-tcp-dot`, `.stage-tcp-dot--now` 셋을 남긴 뒤 `tcp-flow-control` 화면과 e2e(4/4)로 회귀 없음을 확인.
- **링크와 규칙**: 이미 나눈 두 레슨(`private-addresses`, `sequence-and-ack`)의 옛 주소 링크를 `three-way-handshake` 로 갱신. `domain-contract.md` 의 NET-001 에 재대조 기록을 더하고 새 장면 10개의 수용 사례를 갱신. `e2e/smoke.spec.ts` 목차 트리 시험의 옛 제목(`TCP 3-way 핸드셰이크와 연결 종료`)을 묶음 제목(`TCP 연결`)으로 고침.
- **검증**: `npm run verify` 통과(typecheck, lint, format:check, Vitest 153파일 2,160개, 훅 31건, 정적 빌드 297쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: 첫 실행 544 통과, 8 건너뜀, 2 실패(목차 트리 시험의 옛 제목) -> 시험 제목을 고친 뒤 `typecheck`, `lint`, `format:check` 와 `목차 트리` 시험 2 통과 확인(합계 546 통과, 8 건너뜀, 실패 0). desktop, mobile 홈과 새 장면 10개 스크린샷 확인.
- **다음**: 포트와 소켓(10편), TCP 흐름 제어(10편) 차례로 화면 확인, 검증, 공개.

## 2026-12-18 - IP 헤더와 TTL 을 작은 레슨으로 (v1.13.0, MINOR: 새 레슨)

- **IP 헤더 7편**: 묶음 `src/content/network/ip.group.ts`(옛 slug `ip-header`). IP 가 하는 일, IPv4 헤더 읽기, Protocol: 다음에 넘길 곳, TTL: 패킷의 남은 수명, TTL 로 길 찾기, IP 헤더 체크섬, IPv6 헤더와 비교.
- **화면 확인**: 두 언어와 두 폭(1440x900, 390x800)의 모든 단계와 쪽(가로 넘침, 표, 코드, 퀴즈)을 확인. 겹침이나 잘림 없음. 옛 장면 CSS(`.stage-ruler` .. `.stage-hex--changed`)를 지우고 `e2e/smoke.spec.ts` 의 688장면 크기 시험 대상을 `dns-resolution` 으로 옮김.
- **링크와 규칙**: 이미 나눈 두 레슨(`nat-checksum`, `why-two-addresses`)의 옛 주소 링크를 새 `ttl` 레슨으로. `domain-contract.md` 의 NET-004 에 재대조 기록을 더하고 새 장면 7개의 수용 사례를 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint, format:check, Vitest 143파일 2,094개, 훅 31건, 정적 빌드 275쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: 534 통과, 8 건너뜀(기기 전용 시험), 실패 0 (31.1분). desktop, mobile 홈과 새 장면 7개 스크린샷 확인.
- **다음**: TCP 연결(10편), 포트와 소켓(10편), TCP 흐름 제어(10편) 차례로 화면 확인, 검증, 공개.

## 2026-12-18 - TCP 와 UDP 를 작은 레슨으로 (v1.12.0, MINOR: 새 레슨)

- **TCP 와 UDP 7편**: 묶음 `src/content/network/tcp-udp.group.ts`(옛 slug `tcp-udp`). 전송 계층이 하는 일, UDP 헤더: 8바이트, UDP: 보내면 그것으로 끝, TCP 헤더: 20바이트, 순서 번호와 확인 응답, 잃은 조각 다시 보내기, 바이트 흐름과 메시지.
- **화면 확인과 다듬기**: 두 언어와 두 폭(1440x900, 390x800)의 모든 단계를 눈으로 보고 고침. `Block` 의 두 줄 글자 세로 간격(`-small * 0.56`, `main * 0.66`)을 조정해 좁은 화면의 `tcp-header` 와 `udp-header` 7단계 겹침을 없앰. `udp-header` 가짜 헤더 넷의 간격을 넓히고 좁은 화면은 2x2 배치로, `udp-delivery` 3단계 구름 안 두 블록 간격을 넓힘, `retransmission` 의 도착 -> ACK -> 재전송 움직임 차례를 맞춤, 좁은 `byte-stream-and-messages` 의 "읽기" 이름표를 위로 띄움.
- **링크와 규칙**: 이미 나눈 두 레슨(`ethernet-frame`, `layer-protocols`)의 옛 주소 링크를 새 레슨으로. `domain-contract.md` 의 NET-003 에 재대조 기록을 더하고 새 장면 7개의 수용 사례를 갱신.
- **검증**: `npm run verify` 통과(typecheck, lint, format:check, Vitest 137파일 2,049개, 훅 31건, 정적 빌드 259쪽). WSL 의 Docker Desktop 이 꺼져 있어 `npm run docker:up`(http://localhost:8084)은 실행하지 못했고, 빌드된 `out/` 을 정적 서버로 띄워 Playwright 전체 e2e 를 돌림: 528 통과, 8 건너뜀(기기 전용 시험), 실패 0 (32.0분). desktop, mobile 홈과 새 장면 스크린샷 확인.
- **다음**: IP 헤더(7편), TCP 연결(10편), 포트와 소켓(10편), TCP 흐름 제어(10편) 차례로 화면 확인, 검증, 공개.

## 2026-12-17 - 서브넷과 라우팅을 작은 레슨으로 (v1.11.0, MINOR: 새 레슨)

- **서브넷 7편**: 묶음 `src/content/network/subnet.group.ts`(옛 slug `subnet-routing`), 셈은 `src/lib/ipv4.ts`. 장면마다 보이는 것을 모두 설명하고 마지막 단계에서 정리(`writing-guide.md` "장면" 6, 7).
- **독립 재대조**: 다른 에이전트가 출처를 다시 받아 대조해 열 곳을 고침(틀림 3, 오해를 부르는 것 4, 작은 것 3). 목록은 NET-006 행.
- **링크**: 이미 나눈 두 레슨(사설 주소, 장비와 계층)의 옛 주소 링크를 새 레슨으로.
- **사용자 지시로 쉼**: 지금 하는 것까지 끝내고 이어서 할 수 있게 정리. 공개하지 않은 초안 5묶음(44편)의 상태는 `current-state.md`.
- **검증**: `npm run verify` 통과(Vitest 131파일 2002개, 빌드), Docker 갱신. e2e 전체는 사용자 지시로 도중에 멈춤: 530개 가운데 288 통과, 실패 0, 건너뜀 3, 나머지는 돌리지 않음(데스크톱 쪽은 새 장면 7개까지 통과, 모바일 쪽은 일부만). 새 장면의 좁은 화면 검사는 합치기 전 작업 나무에서 통과(14 통과). 다음 공개 때 e2e 전체를 돌릴 것
- **다음**: TCP 와 UDP, IP 헤더, TCP 연결의 화면 확인과 공개.

## 2026-12-17 - OSI 와 이더넷을 작은 레슨으로 (v1.10.0, MINOR: 새 레슨)

- **OSI 7편**: 묶음 `src/content/network/osi.group.ts`(옛 slug `osi-layers`). 데이터는 "Hello World" 대신 짧은 `Hello`. "OSI 모델 그대로" 시나리오는 캡슐화 레슨의 표로 바꿈. 장면 도구에 허브와 부하 분산 장비 그림을 더함.
- **이더넷 7편**: 묶음 `src/content/network/ethernet.group.ts`(옛 slug `ethernet-arp`). 로드맵의 여섯 편에 "ARP 캐시의 수명" 을 더하고 "다른 네트워크로" 는 ARP 레슨의 둘째 시나리오로 합침. 옛 레슨에서 뺀 것: SLAP 의 네 갈래 표(있다는 것만 한 문장으로), RFC 894 의 고정 표, `/proc` 의 설정 파일 이름, 802.2 헤더. 장면 도구의 `Block` 에 이름을 위쪽에 적는 `labelAt` 을 더함.
- **대조**: 새로 들어간 사실은 쓴 에이전트가 아닌 리드가 원문을 받아 대조함(NET-002, NET-005 행에 목록). 새 자바 조각은 실행하지 않음.
- **피드백(공개 전)**: "MAC 주소 읽기" 가 여덟 비트 가운데 둘만 설명하고 끊김, 블록마다 설명이 없음. NAT 와 사설 주소도 점검하고 앞으로 단계를 생략하지 말 것. 네 묶음의 단계 설명을 모두 뽑아 읽고 NAT 7편, 이더넷 3편, OSI 3편의 빠진 설명을 채움. 규칙은 `writing-guide.md` "장면" 6, 7, 기록은 `docs/feedback-archive/2026-12-17-explain-everything-shown/`.
- **독립 재대조(피드백 뒤)**: 다른 에이전트가 바뀐 장면 설명 62개와 MAC 레슨을 출처와 대조. 틀림 4(ARP 캐시의 실패 뒤 순서, 멀티캐스트 예시 주소, NAT 가 줄을 지운 뒤, OUI 와 CID), 빠진 조건 1, 설명이 모자란 곳 6을 찾아 모두 고침. ARP 캐시의 틀린 설명은 2026-12-15 에 공개한 옛 레슨 "이더넷 프레임과 MAC, ARP" 부터 있던 것(출처로 쓴 arp(7) 매뉴얼이 지금의 커널과 다름)
- **재생기**: 좁은 영어 화면에서 키 안내가 길어 단계 수가 "0 / 1" 로 잘리던 것을 고침. 좁은 재생기에서는 키 안내를 숨기고 단계 수는 줄이지 않음.
- **시험**: 옛 장면의 e2e 를 지우고, 영어 쪽의 갈피와 재생기와 퀴즈를 보는 시험 하나를 더함(CASE-014).
- **검증**: 설명을 채우기 전 상태에서 `npm run verify:full` 통과(Vitest 1956, e2e 516 통과, 실패 0, 건너뜀 8). 설명을 채운 뒤 `npm run verify` 통과(Vitest 124파일 1957개), Docker 갱신, `e2e/stage.spec.ts` 42 통과, `e2e/smoke.spec.ts` 가운데 관련 시험 15 통과, 건너뜀 3(네트워크의 모든 단계와 퀴즈, 단계 링크, 출처 링크, 쪽 목차, 표, 조사 줄바꿈, 작은 레슨 영어 쪽). 채운 뒤의 e2e 전체는 다시 돌리지 않음. 바뀐 장면은 브라우저에서 두 폭과 두 언어로 골라 봄
- **다음**: 서브넷과 라우팅(글과 장면 초안 끝, 화면 다듬기), TCP 와 UDP(쓰는 중).

## 2026-12-17 - 크기가 같은 무대, 장면 도구, NAT 나누기 (v1.9.0, MINOR: 새 레슨과 새 장면 도구)

- **피드백**: 애니메이션이 레슨마다 크기가 다르고 너무 커서 위가 잘림, 그림이 낡음, 단계가 끊김, 1배속이 빠름, 모퉁이까지 쓰지 말고 가운데에 단순하게, NAT 레슨이 너무 방대함. 이어서 단원 이름의 줄바꿈과 PC 부하(사진 셋, `docs/feedback-archive/2026-12-17-same-stage-small-lessons/`). NAT 만이 아니라 공개한 레슨 54편을 모두 나누는 것으로 확인받음.
- **무대**: 재생기 높이가 386 ~ 1088px 로 제각각이던 것을 같은 높이로 고정(ADR-0015). 단계 시간은 1.2초에서 설명 길이에 따른 2.4 ~ 5.5초로.
- **장면 도구**: `src/components/stage/`. 캔버스 둘(960 x 540, 400 x 460), 입체 상자, 장치 그림 17가지, 선, 눈금, 표. 옛 장면 55개 가운데 움직임이 이어지는 것은 20개뿐이었음. 새 장면은 같은 key 로 이어서 움직임.
- **나누기**: 큰 레슨은 묶음이 되고 옛 주소는 그 묶음의 쪽을 보여 줌(ADR-0016). NAT 를 일곱 편으로 나눔. 옛 레슨에서 뺀 것은 겹치는 요약 표, 큰 용어 표, 잘 쓰지 않는 용어 둘(UNSAF, stub domain). 새로 들어간 사실(RFC 1918, 9293, 768, 6888)은 쓴 에이전트가 아닌 리드가 원문을 받아 대조함.
- **표**: 짧은 이름이 두 줄로 갈라지던 268곳(두 언어, 1440 폭)을 규칙으로 고침. 1912 폭에서는 규칙보다 긴 글 4곳만 남음.
- **시험**: `e2e/stage.spec.ts` 와 `scenes.test.ts` 가 새 장면을 저절로 찾아 크기, 겹침, 넘침, 가운데, 설명 길이를 잼. 일부러 글자를 키우고 장치를 옮겨 실패하는 것을 확인. 시계 바늘이 시계 밖에서 돌던 것은 이 검사가 아니라 화면을 눈으로 보고 찾음.
- **PC 부하**: 시험 브라우저 6개와 개발 서버 둘이 함께 돌아 부하 47, 남은 메모리 1GB. `scripts/light.sh`(코어 3개, 메모리 3GB, 낮은 우선순위)와 브라우저 3개로 바꿈.
- **검증**: `npm run verify` 통과(Vitest 112파일 1,874개, 훅 31건). 전체 e2e 491 통과, 8 건너뜀, 3 실패. 실패는 첫 화면 표의 단원 경로에서 조사가 떨어지는 결함(CASE-028, 두 화면)과 모든 단계를 넘겨 보는 시험의 시간 초과(CASE-025, desktop). 경로도 `keepText` 를 거치게 하고, 그 시험을 주제마다 하나로 나누고 쪽을 한 번만 열게 고친 뒤 CASE-024, 025, 028, 360 과 홈, 목차 시험을 다시 돌려 21 통과, 1 건너뜀, 실패 0. 고친 뒤 전체 e2e 를 다시 돌리지는 않음
- **다음**: `docs/plans/0005-small-lessons.md` 차례. OSI 부터.

## 2026-12-16 - 배열과 연결 리스트 레슨 (v1.8.0, MINOR: 새 레슨)

- **새 레슨**: 자료구조와 알고리즘 > 자료구조 > 배열과 연결 리스트(DSA-010, CASE-300 ~ 309). 인덱스로 셈하는 자리와 노드 따라가기, 같은 일을 `ArrayList` 와 `LinkedList` 에 시켜 옮김과 걸음 세기, `ListIterator`, 용량과 1.5배와 분할 상환, 노드 24바이트와 박싱, 캐시 줄과 시간, `ArrayDeque` 의 원형 배열, 반복 중 빼기와 뷰의 함정.
- **장면**: 가운데 넣기, 가운데 빼기, 가까운 끝부터, 배열 늘리기, 원형 배열 다섯 시나리오. 모형은 세는 줄을 더한 JDK 21 클래스와 무작위 연산 30,400번에서 값과 수가 같았음.
- **독립 재대조**: 인용은 모두 원문과 같았고, 틀린 곳 5개와 빠진 조건 6개를 공개 전에 고침. 가장 큰 것은 시간을 잰 판마다 `LinkedList` 큐의 차례가 달랐는데 같았다고 적은 문장. 재대조에서 자바 코드는 다시 돌리지 않았고(권한 검사에서 막힘), 실행 결과와 시간은 처음 쓴 에이전트의 기록에 기댐.
- **검증**: `npm run verify:full` 통과. Vitest 104 파일 1837 시험, Playwright 487 통과 7 건너뜀(기기 전용 시험), 17.3분. 새 레슨을 1440, 412 폭 화면으로 봄.
- **쉬어 감**: 사용자 요청으로 여기서 멈춤. 공개를 기다리는 초안은 위상 정렬, 스위치의 VLAN 과 스패닝 트리, 주소창에 URL 을 치면 일어나는 일 셋(`docs/current-state.md` 다음 행동).

## 2026-12-16 - 정규화 레슨 (v1.7.0, MINOR: 새 레슨)

- **새 레슨**: 데이터베이스 > 설계(새 묶음) > 정규화: 1NF, 2NF, 3NF(DB-009, CASE-290 ~ 299). 주문 장부 한 장의 갱신, 삭제, 삽입 이상, 함수적 종속과 SQL, 자바로 어긋난 곳 찾기, 키, 1NF 와 배열과 jsonb, 2NF, 3NF, BCNF 와 종속 보존, 무손실 분해, 외래 키, 반정규화와 합계 트리거, 이력, JPA 와 JDBC.
- **장면**: 이상 현상, 표 나누기, 종속 검사, 잘못 나누기 네 시나리오. 사본, 후보 키, 정규형, 조인 결과를 작은 관계 모형이 실제로 셈함.
- **독립 재대조**: 인용은 모두 원문과 같았고, 틀린 곳 4개와 빠진 조건 18개를 공개 전에 고침. 가장 큰 것은 지연 로딩 프록시의 필드를 바로 읽어 주문 값이 0 으로 저장되는 JPA 예제. 합계 트리거를 `FOR UPDATE` 로 잠그면 외래 키의 잠금과 부딪쳐 교착 상태가 나는 것도 실행해 확인하고 `FOR NO KEY UPDATE` 로 바꿈.
- **검증**: `npm run verify:full` 통과. Vitest 101 파일 1801 시험, Playwright 479 통과 7 건너뜀(기기 전용 시험), 17.6분. 새 레슨을 1440, 412 폭 화면으로 봄.
- **다음**: 배열과 연결 리스트, 스위치의 VLAN 과 스패닝 트리, 위상 정렬 초안.

## 2026-12-16 - 쪽 목차 스스로 스크롤 (v1.6.1, PATCH: 피드백 반영)

- **피드백**: 왼쪽 목차는 길어지면 스크롤이 생기는데 오른쪽 쪽 목차는 아래로 넘쳐도 스크롤이 없어 불편함(사진 셋, `docs/feedback-archive/2026-12-16-toc-scroll/`).
- **까닭**: 절이 25개 안팎이라 화면에 들어간다고 보고 스크롤을 뺐는데(ADR-0007), 레슨을 잘게 나누면서 그 전제가 틀려짐. 지금은 레슨 53편 가운데 49편이 25개를 넘고, 38편은 높이 900px 화면에 들어가는 42개를 넘음(가장 많은 것은 잠금과 교착 상태 80개).
- **고침**: 제목은 두고 목록만 화면 높이 안에서 스크롤. 본문을 읽으면 목록이 지금 절을 따라감. 줄인 제목의 말풍선은 목록 밖에 하나만 그려 잘리지 않음. 말풍선은 가리킬 때만 재므로 폭을 지켜보던 코드는 뺌. ADR-0007 에 바뀐 결정을 더함.
- **찾은 흠**: 쪽 목차와 검색 결과의 절 이름에서 이름 속 밑줄과 별표가 빠져 있었음(pg_stat_activity 가 pgstatactivity 로, `count(*)` 가 `count()` 로). `headingText` 가 기호를 모두 지우던 탓. 코드 표시와 강조 짝만 지우게 고침. 앵커 id 는 그대로.
- **시험**: CASE-330(단위 시험 3개, e2e 1개), CASE-331(단위 시험 3개, 모든 레슨의 절 제목과 쪽 목차를 견주는 e2e 1개). CASE-045 의 말풍선 찾기를 새 구조에 맞춤.
- **검증**: `npm run verify:full` 통과. Vitest 98 파일 1717 시험, Playwright 471 통과 7 건너뜀(기기 전용 시험), 19.1분. 스크롤 막대를 켠 브라우저로 긴 레슨, 영어, 짧은 레슨의 쪽 목차를 눈으로 봄.

## 2026-12-16 - DHCP 레슨 (v1.6.0, MINOR: 새 레슨)

- **새 레슨**: 네트워크 > 응용 계층 > DHCP 로 주소 받기(NET-015, CASE-260 ~ 269). 주소 없이 말을 거는 법, 네 메시지, 헤더와 옵션, 임대와 T1, T2, 두 서버, NAK 와 침묵, DECLINE 과 RELEASE, 릴레이, 169.254, 예약, 가짜 서버, 윈도우와 리눅스에서 보기, 자바로 메시지 만들기.
- **장면**: 메시지 화살표, 지금 메시지의 칸, PC 의 상태와 임대 막대, 서버의 임대 기록. 처음 받기, 갱신과 재바인딩, 두 서버, 옛 주소와 NAK 네 시나리오.
- **실험**: 모든 DHCP 는 컨테이너 안의 이름공간끼리만 오갔고 호스트 망에는 보내거나 답하지 않음.
- **독립 재대조**: 인용은 모두 원문과 같았고, 틀린 곳 9개와 빠진 조건 14개를 공개 전에 고침. DHCPv6 의 출처를 2026년 1월에 나온 RFC 9915 로 바꿈(RFC 8415 를 대신함).
- **시험 고침**: 첫 전체 검증에서 손대지 않은 cron 영어 시험이 한 번 실패함. 시험이 React 가 붙기 전에 진행 막대를 움직여 입력이 사라진 것(자바스크립트를 1.5초 늦추면 언제나 재현). 시험 133개 가운데 99개가 쪽을 열자마자 조작하고 있어, 공용 `page` 의 `goto` 와 `reload` 가 조작 요소에 React 가 붙을 때까지 기다리게 함. 쪽 자체는 바꾸지 않음.
- **검증**: `npm run verify:full` 통과. Vitest 97 파일 1711 시험, Playwright 469 통과 5 건너뜀(기기 전용 시험), 18.6분. 새 레슨을 1440, 412 폭 화면으로 봄.
- **다음**: 정규화, 배열과 연결 리스트 초안.

## 2026-12-16 - inode 와 링크 레슨 (v1.5.0, MINOR: 새 레슨)

- **새 레슨**: 운영체제 > 리눅스 > 파일 시스템 > inode 와 하드 링크, 심볼릭 링크(OS-020, CASE-280 ~ 289). 이름과 번호의 표인 디렉터리, 링크 수, `rm` 이 지우는 것, 열린 채 지운 파일과 df, du, 심볼릭 링크의 상대 경로와 ELOOP, 끝 슬래시, rename 바꿔치기와 로그 교체, inode 부족, 자바의 `ATOMIC_MOVE`, 윈도우의 링크.
- **장면**: 이름표, inode, 데이터 블록을 이은 선과 fd 3. 하드 링크, 심볼릭 링크, 열린 채 지우기, 로그 교체 네 시나리오. 작은 파일 시스템 모형을 실제로 돌리고, 같은 명령을 컨테이너의 ext4 와 tmpfs 에서 쳐서 견줌.
- **독립 재대조**: 인용 109개는 모두 원문과 같았고, 틀린 문장 6곳과 빠진 조건 12곳을 공개 전에 고침. 가장 큰 것은 `rm -rf 링크/` 가 오류도 없이 대상 디렉터리를 비운다는 사실(coreutils 9.7 에서 다시 확인).
- **시험 코드 정리**: 금지 글자를 검사하는 시험 다섯 개에 글자가 그대로 적혀 있던 것을 `\u` 표기로 바꿈.
- **검증**: `npm run verify:full` 통과. Vitest 95 파일 1686 시험, Playwright 461 통과 5 건너뜀(기기 전용 시험), 15.8분. 새 레슨을 1440, 412 폭 화면으로 봄.
- **다음**: DHCP 로 주소 받기, 정규화, 배열과 연결 리스트 초안.

## 2026-12-16 - fork, exec, wait 레슨, 기존 레슨 34편 다듬기 (v1.4.0, MINOR: 새 레슨)

- **새 레슨**: 운영체제 > 리눅스 > 프로세스와 시그널 > fork, exec, wait 와 프로세스 나무(OS-019, CASE-230 ~ 239). 두 번 돌아오는 fork, 복사된 stdio 버퍼, exec 가 남기는 것과 바꾸는 것, 상태 값과 매크로, 좀비와 입양, 이중 fork, 셸이 명령 하나를 돌리는 순서, `posix_spawn` 과 자바의 `jspawnhelper`.
- **독립 재대조**: 인용 78개는 모두 원문과 같았고, 초안의 틀린 문장 5곳(상태 값 하위 7비트와 0x7f, fork 의 플래그, `ForkJoinTask.fork`, `posix_spawn` 을 쓰는 까닭, PPID 0 인 프로세스)과 빠진 조건들을 공개 전에 고침.
- **다듬은 레슨 34편**: 데이터베이스(MVCC, 격리 수준, 인덱스와 B-트리, 조인, GROUP BY), 자료구조와 알고리즘(해시 테이블, 이진 탐색, 다익스트라, DFS, BFS, 힙, 병합 정렬과 퀵 정렬), 네트워크(TCP 흐름 제어, TCP 핸드셰이크, TCP 와 UDP, HTTPS, DNS, 서브넷과 라우팅, OSI 7계층, 이더넷과 ARP, IP 헤더, 포트와 소켓), 운영체제(페이징, 경쟁 상태와 뮤텍스, 세마포어, 교착 상태, 프로세스와 시그널, 파일 서술자와 파이프, 디렉터리 구조, 권한, 윈도우 레지스트리, 서비스, 경로, 환경 변수). 방법은 v1.3.0 과 같음. 이것으로 기존 레슨 45편을 모두 다듬었고 `readability.test.ts` 의 남은 목록을 없앰.
- **고침**: 인덱스와 B-트리 퀴즈 해설의 이진 트리 높이를 본문과 맞춤(빈틈없이 펼쳐도 20단). 시그널 레슨에 SIGKILL 이 늦게 듣는 D 상태의 예외를 더함(커널 문서 Driver Basics). 뮤텍스 레슨의 `incrementAndGet` 설명을 소스대로(CAS 반복문, x86-64 에서는 더하기 명령 하나로 바뀔 수 있음). 세마포어 표의 반올림. 닫지 않은 자바 소켓은 가비지 컬렉션 때 닫힘(JDK 21 `NioSocketImpl`). umask 의 0002(pam_umask).
- **정지 장면 폭**: 688 장면(DNS, TCP 와 UDP, OSI, ARP, IP 헤더)이 0.93배로 줄던 것을 폭 688 까지 넓혀 고침. 장면 크기 시험은 맨 앞 장면만 재서 재생기를 놓칠 수 있었으므로 쪽의 모든 장면을 재게 함.
- **줄바꿈**: 긴 인라인 코드 뒤에 붙인 조사가 휴대폰 폭에서 "입니 / 다." 처럼 갈라짐(레지스트리 레슨, 360 폭에서는 세 곳 더). `keepText` 가 앞 조각이 20단위보다 길면 조사도 `span.nobr` 로 묶게 하고, 갈라진 낱말 시험의 휴대폰 쪽에 360 폭을 더함.
- **검증**: `npm run verify:full` 한 번은 Vitest 1645개 통과, Playwright 452개 통과, 1개 실패, 5개 건너뜀. 실패는 데스크톱 줄바꿈 시험이 고정 5분 제한을 넘긴 것으로, 제한을 쪽 수와 폭 수에 맞춰 늘린 뒤 `npm run verify` 와 그 시험(desktop, mobile)이 통과함. 나머지 브라우저 시험은 다시 돌리지 않음. 화면은 fork 레슨과 다듬은 레슨 일부를 눈으로 보고 나머지는 자동 검사.
- **다음**: inode 와 링크, DHCP 초안. 데이터베이스 정규화, 연결 리스트와 배열.

## 2026-12-16 - 이진 탐색 트리 레슨, 기존 레슨 11편 다듬기 (v1.3.0, MINOR: 새 레슨)

- **새 레슨**: 자료구조와 알고리즘 > 자료구조 > 이진 탐색 트리와 균형(DSA-009, CASE-250 ~ 259). 찾기, 넣기, 지우기(후속자), 중위 순회, 정렬된 입력이 만드는 한 줄 나무, 회전, 레드블랙과 AVL, `TreeMap` 의 이웃과 구간, 비교가 0 이면 같은 키가 되는 함정.
- **다듬은 레슨 11편**: 복제, WAL 과 장애 복구, 잠금과 교착 상태, IP 조각화, HTTP, ICMP, NAT, 페이지 교체, mmap, systemd, cron. 긴 문단을 한눈에 보기, 용어 표, 짧은 문단, 표로 나누고 정지 장면을 넷씩 넣음. 숫자, 인라인 코드, 링크, 코드 블록은 원본과 기계로 대조해 빠진 것이 없음.
- **다듬다가 찾아 고친 사실**: 새 타임라인은 아카이브 복구가 끝날 때(복제, PostgreSQL 19 문서 25.3.6). 윈도우 파일 매핑을 닫는 두 호출은 순서가 상관없음(mmap, CreateFileMappingW). cron 의 `@reboot` 는 설명서와 실험이 어떻게 다른지 밝힘. `list-timers` 의 LAST 설명. 키 100만 개 `TreeMap` 의 높이는 20 남짓이 아니라 24 ~ 25층(인덱스와 B-트리).
- **장면**: 모든 장면이 `useStillChoice` 로 첫 시나리오를 읽어 정지 장면에서 원하는 시나리오를 그릴 수 있음.
- **검증**: `npm run verify:full` 통과. Vitest 89 파일 1505 시험, Playwright 445 통과 5 건너뜀(기기 전용 시험), 14.2분. 새 레슨과 다듬은 레슨 둘(HTTP, systemd)을 1440, 412 폭 화면으로 봄. 나머지 다듬은 레슨은 자동 검사로만 확인.
- **다음**: fork, exec, wait 레슨, 기존 레슨 다듬기 다음 묶음.

## 2026-12-16 - 동적 계획법 레슨 (v1.2.0, MINOR: 새 레슨)

- **새 레슨**: 자료구조와 알고리즘 > 동적 계획법(새 묶음 `dp`) > 동적 계획법: 메모와 표 채우기(DSA-008, CASE-220 ~ 229). 겹치는 부분 문제와 최적 부분 구조, 메모와 표, 재귀 깊이, `long` 넘침, 0/1 배낭과 고른 물건 되살리기, 배열 한 줄에서 용량을 거꾸로 도는 까닭, `computeIfAbsent` 재귀 메모가 깨지는 까닭.
- **글**: 먼저 쓴 초안을 새 레슨 글 규칙으로 다시 썼다. 긴 문단을 표, 번호 목록, 나무 그림, 정지 장면 셋으로 나눔. 사실은 그대로이고, 배낭 문제의 연대와 이름 유래의 둘째 일화 같은 곁가지만 뺌.
- **정지 장면**: 코드 패널 옆에 놓던 장면(400 단위)은 480 까지만 키우고 휴대폰에서 가로로 스크롤하지 않게 함. 재생기 링크가 두 줄로 갈라지지 않게 함. CPU 레슨의 그림 설명 둘에 끝난 때를 더함.
- **검증**: `npm run verify:full` 에서 Playwright 436 통과, 1 실패, 5 건너뜀. 실패는 코드 패널이 붙은 한 배치 장면을 두 배치 목록에 넣은 시험 쪽 잘못이라 목록에서 뺐다. 그 뒤 `npm run verify` 통과(Vitest 86 파일 1460 시험), 실패한 시험과 이 레슨 시험을 desktop, mobile 로 다시 돌려 6 통과. 화면 코드는 바뀌지 않아 전체를 다시 돌리지는 않음. 레슨 전체를 1440 과 412 폭 화면으로 봄.
- **다음**: 이진 탐색 트리와 균형, 기존 레슨 다듬기.

## 2026-12-16 - CPU 스케줄링 레슨과 읽기 쉬운 레슨 글 (v1.1.0, MINOR: 새 레슨과 정지 장면)

- **요청**: "https://inpa.tistory.com/ 이 사람 블로그도 되게 좋네. 저기서 차용할 수 있는 것도 차용하자 ... 결국 사람 눈에 가독성이 좋아야 하기 때문에", "너무 거창할 필요 없는 거 같아. 하면서 이전에 했던 것들도 한 번 다듬으면 좋을 거 같아", "조금 더 세분화 하는 거지 ... 핵심 키워드나 이론 개념들을 다루고 예제도 보여주고 애니메이션도 보여주고".
- **가독성**: 블로그 글 네 편과 우리 레슨 여덟 편을 재니 문장 길이는 비슷하고 문단이 두세 배 길었다. 글 규칙을 writing-guide "레슨 글" 에, 본 것과 다듬기 차례를 계획 0004 에 적음. 문단 길이 검사 `readability.test.ts` 를 더하고 기존 레슨 45개를 남은 목록으로 둠. 글과 그림은 가져오지 않음.
- **정지 장면**(ADR-0014): `StepStill` 이 재생기의 한 단계를 글 옆에 그림으로 그리고 그 단계로 가는 링크를 단다. 같은 장면 부품을 쓰므로 재생기와 어긋나지 않는다.
- **새 레슨**: 운영체제 > 프로세스 > CPU 스케줄링 비교(OS-018, CASE-240 ~ 246). 한눈에 보기, 용어 표, 정책마다 간트와 계산, 정지 장면 셋, 재생기(정책 넷), 리눅스 CFS 와 EEVDF 와 nice, 윈도우 부스트, 자바 우선순위와 가상 스레드, 퀴즈 여섯.
- **공개 전에 잡은 잘못**: 초안은 SCHED_FIFO 루프 옆 보통 루프가 0틱이라고 적었다. 실시간 쪽이 95% 만 쓴 값과 맞지 않아 다시 보니 감싼 프로세스의 PID 를 쟀다. 보통 루프의 PID 로 5초씩 세 번 다시 재 4.6 ~ 5.2% 가 나왔고, 문서의 95% 한도와 맞는다.
- **검증**: `npm run verify:full` 통과. Vitest 84 파일 1423 시험, Playwright 429 통과 5 건너뜀(기기 전용 시험), 12.8분. 정지 장면 mobile 과 재생기 desktop 스크린샷을 직접 봄.
- **다음**: 동적 계획법 레슨, 긴 문단이 많은 레슨부터 다듬기.

## 2026-12-16 - 초기 레슨 규칙 재대조와 confirmed (v1.0.2, PATCH: 레슨 고침)

- **요청**: "confirmed도 너가 해주면 좋겠어." 그대로 상태만 바꾸지 않고, 재대조 기록이 없던 초기 규칙 24개(OS-001 ~ 009, NET-001 ~ 007, DSA-001 ~ 004, DB-001 ~ 004)를 먼저 레슨을 쓰지 않은 에이전트 여섯에게 맡겨 출처를 다시 받아 대조했다. 그 뒤 규칙(OS-010 ~, NET-008 ~, DSA-005 ~, DB-005 ~)은 레슨을 공개할 때 web-fetch 재대조를 마친 기록이 있어 다시 하지 않았다.
- **결과**: 규칙마다 맞음과 고침 수는 domain-contract 의 확인자 칸. DSA-002(DFS) 한 곳만 고칠 것이 없었다.
- **틀렸던 것**: BFS 에서 꺼낼 때 표시하면 순서는 맞아도 `distTo` 가 틀릴 수 있음, 미로 거리는 6 이 아니라 7. 다익스트라 레슨과 퀴즈의 DFS 순서가 예시 그래프(B-C 간선)와 다름. 힙 레슨이 `Queue` 를 `ArrayList` 와 짝지음. SQL 조인의 해시 찾기는 4 가 아니라 3(NULL 키 건너뜀). TCP 의 창은 흐름 제어이지 신뢰성의 근거가 아님. 두 레슨의 RFC 절 번호. DNS 에서 NS 만 있으면 위임, SOA 와 NS 가 함께면 NODATA, 영역 파일과 메시지의 칸 순서. 마스크가 다른 두 기계는 서로 다르게 판단할 수 있음, 서브넷은 RFC 917 이 먼저. 로컬 비트가 1 인 MAC 이 모두 회사 밖은 아님, 리눅스의 IPv4 와 IPv6 이웃 표는 따로. 레지스트리의 `%` 는 cmd 에서 캐럿으로도 지킴, `Get-Service` 는 PowerShell 6 부터 계정과 경로도 보여 줌, `THREAD_PRIORITY_LOWEST` 는 가장 낮지 않음.
- **빠졌던 조건**: HTTP 글자는 1.1 까지, PDU 가 그대로인 것은 라우터가 없을 때, 1518 은 VLAN 태그와 점보 프레임이 없을 때, 01-00-5E 는 앞 절반만 멀티캐스트, 드라이브별 현재 디렉터리는 명령 셸이 정한 것, 윈도우 11 의 장치 이름, MSRC 가 권하지 않는 `cmd.exe /c`(MS14-019), CLSID 같은 키는 하위 키를 합침, `NoInteractiveServices` 의 윈도우 7 기본값 따위.
- **규칙 표**: 레슨 규칙 46개와 UI-010 을 confirmed 로. NET-012 줄은 칸이 하나 어긋나 있어 맞춤. "JDK 가 없어 실행 못 함" 이라는 묵은 메모를 그 뒤 OpenJDK 21.0.13.1 에서 실행한 것으로 고침. 확정 절차(다른 에이전트의 재대조와 고침 뒤 에이전트가 confirmed)를 domain-contract, CLAUDE.md, 계획 0001 과 0003 에 적음.
- **확인하지 못한 것**: gnu.org 의 coreutils 설명서 두 쪽은 재대조 때 시간 초과로 열리지 않았다(오늘 다시 해도 같음). 네 문장은 첫 대조 때의 기록과 설치된 coreutils 9.4 info 설명서로 맞췄다. 윈도우 화면 출력은 다시 관찰하지 않았다.
- **검증**: `npm run verify:full` 통과. Vitest 81 파일 1315 시험, Playwright 421 통과 5 건너뜀(기기 전용 시험), 12.6분. BFS desktop 과 DNS mobile 스크린샷을 직접 봄.

## 2026-12-16 - 탭 아이콘과 사용자 도메인 (v1.0.1, PATCH: 화면 틀 다듬기)

- **요청**: "sh-web-editor, sh-cs-archive는 지금 lightsail쪽 dns에서 cname을 묶어서 sh-cs-archive.coolmarvel.com으로 접속이 가능해. 한 번 확인해줄래?", "sh-design-system도 cname으로 물려놨어. 일단 favicon도 하나 생성해줄래? ... 그리고 나서 이제 다시 작업을 이어 나가줘".
- **도메인 확인**: 세 도메인(sh-cs-archive, sh-web-editor, sh-design-system 의 coolmarvel.com 하위) 모두 CNAME 이 `vercel-dns-017.com` 아래로 풀리고 HTTPS 200, 인증서 주체가 도메인과 같음. sh-cs-archive 는 vercel.app 주소와 같은 배포를 가리키고 레슨 200, `/learn/os` 308, 없는 주소 404 도 같음. 운영 주소 표기를 사용자 도메인으로 바꿈(CLAUDE.md, README, 배포 가이드, ADR-0013 결과, current-state).
- **탭 아이콘**: 그동안 아이콘이 없어 운영의 `/favicon.ico` 가 404 였다. 시안 셋을 16px 로 그려(칸 셋과 포인터, 막대 셋과 포인터, 쌓인 층과 재생 표시) 밝은 탭과 어두운 탭에서 비교해 셋째를 골랐다. 첫째는 16px 에서 흐리고 둘째는 통계 차트로 보임. 색은 sh-classic 토큰 값, 규칙은 DESIGN.md 17.11.
- **파일**: `src/app/icon.svg` 가 원본, 16, 32, 48 을 담은 `favicon.ico` 와 180 크기 `apple-icon.png` 는 `scripts/make-icons.mjs` 가 만든다. Next 파일 규칙이라 두 언어 루트 레이아웃과 `global-not-found` 에 링크가 모두 들어감.
- **막힌 곳**: 첫 빌드가 "The PNG is not in RGBA format" 으로 실패. Playwright 화면 캡처는 투명 배경을 켜도 불투명한 그림을 RGB 로 저장한다. canvas 픽셀을 읽어 Node `zlib` 로 RGBA PNG 를 직접 쓰게 바꿈.
- **시험**: e2e "탭 아이콘" 이 홈, 영어 홈, 레슨, 404 의 링크 셋과 파일이 200, image/* 로 열리는지 검사.
- **검증**: `npm run verify:full` 통과. Vitest 81 파일 1315 시험, Playwright 421 통과 5 건너뜀(기기 전용 시험), 11.4분. 홈 화면 desktop 과 mobile 스크린샷을 직접 봄.

## 2026-12-16 - Vercel 운영 배포와 1.0.0 (v1.0.0, MAJOR: 사용자 선언)

- **요청**: "vercel에 배포해줄래? 배포하면서 1.0.0으로 버저닝을 올리고 다시 1.x.x로 마이너랑 패치 버전을 너가 갱신해줘. ... 다음부터는 일단 커밋이랑 푸시만 하면 좋겠는데, 뭔가 vercel에서 자동으로 github actions처럼 ci/cd가 되는 기능도 있나?" 이어서 "다른 프로젝트들에서 vercel에 배포한 것들이 몇 개 있어. sh-design-system이나 sh-web-editor등".
- **따른 틀**: 두 프로젝트의 `vercel.json`(`framework: null`, 빌드, 출력 폴더, nosniff, Referrer-Policy), 루트 기준 `.vercelignore`, `deploy:site` 스크립트, 이미 로그인된 CLI 에서 `vercel link --yes --project <이름>`.
- **설정**: `vercel.json`(npm ci, `npm run build`, 출력 `out`, `trailingSlash: true`, 보안 머리글, `/_next/static/` 1년 immutable), `.vercelignore`(`.dockerignore` 와 같은 범위, 모두 `/` 루트 기준), `.gitignore` 에 `/.vercel/`, `package.json` 버전 1.0.0, `engines.node` 를 `>=24` 에서 `24.x` 로(Vercel 은 `>=24` 를 26.x 로 빌드해 Docker 의 Node 24 와 달라짐), `deploy:site` 스크립트.
- **연결과 배포**: `npx -y vercel@latest whoami` 로 로그인 확인, `link --yes --project sh-cs-archive` 가 프로젝트를 만들고 GitHub 저장소도 함께 연결(main 푸시마다 운영 배포). `link` 가 `.gitignore` 끝에 덧붙인 `.vercel`, `.env*` 는 되돌림(이 저장소의 `.env.*`, `/.vercel/` 로 이미 빠짐). `link` 가 만든 `.env.local` 은 git 과 업로드 양쪽에서 빠짐. `npm run deploy:site` 로 첫 운영 배포, 원격 빌드 성공.
- **운영 확인**: 홈, `/en/`, 두 언어 레슨 200, `/learn/os` 308 로 `/learn/os/`, 없는 주소 404 와 `404 | sh-cs-archive`, `server: Vercel`, nosniff, Referrer-Policy, HSTS, 정적 js 의 immutable 캐시. `E2E_BASE_URL` 을 운영 주소로 두고 TCP 와 복제 재생기, 두 언어, 모든 페이지 스크롤 검사를 돌려 8 통과.
- **버전**: 사용자 지시로 1.0.0. 계획의 v1.0 기준 가운데 레슨 수는 채웠고 레슨 규칙 confirmed 는 아직 사용자 확인 대기라 todo 와 계획에 그대로 남김. 이후는 1.x.x 에서 새 레슨과 새 화면 기능은 MINOR, 수정은 PATCH 로 에이전트가 올린다.
- **문서**: ADR-0013, `docs/guides/deploy.md`(평소는 푸시, 예비 CLI, 되돌리기, 운영 확인, 처음 한 번), CLAUDE.md(배포 규칙, 버전 정책, 소개, 명령, 문서 목록), current-state(동적 계획법 초안이 끝났다고 바로잡음), todo(사용자 도메인, 푸시 때 시험), 계획 0001.
- **검증**: `npm run verify` 통과(Vitest 81 파일 1315 시험). 화면, 경로, 레슨은 바뀌지 않아 `verify:full` 은 돌리지 않음(v0.50.0 에서 통과). 이 커밋의 푸시가 Git 연동의 첫 자동 운영 배포다.

## 2026-12-16 - 네트워크 레슨 "TCP 흐름 제어와 혼잡 제어" (v0.50.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" (포트와 소켓 다음).
- **초안과 실험(포크, 스크래치)**: 레슨 두 언어, 퀴즈 6문항, 엔진(RFC 5681 Reno 와 RFC 3042 한정 전송, 지연 ACK 없음), 두 배치 장면(새 CSS 둘 `stage-tf-line`, `stage-tf-rtx`), Vitest 161건(엔진 16, 배치 145). 실험은 Docker `--network none` 안 127.0.0.1 과 netem: 느린 읽기에서 창 탐색 간격 두 배와 받는 큐 8264바이트, CUBIC 과 Reno 의 첫 손실 뒤 ssthresh 57 과 41, 받는 버퍼를 listen 전에 정해야 창 크기 조절이 듣는 것, 자바 네이글 켬 122.0 ms 와 끔 40.4 ms.
- **결정**: 커널 문서는 저장소 규칙대로 v7.3(tcp_rmem 최댓값 32MB 가 실험 컨테이너와 맞음), 커널 소스 링크는 v6.12. 장면의 RTO 는 RFC 6298 의 1초 하한, 리눅스 200 ms 는 본문에.
- **문서 주장 재대조**: 인용 93건을 세 묶음으로 web-fetch 에이전트 셋에게 맡김. 31건씩 모두 원문과 같음(RFC 5681, 6298, 9293, 1122, 896, 3042, 6582, 6928, 6937, 7323, 9438, 커널 v7.3 ip-sysctl, 리눅스 v6.12 와 OpenJDK jdk-21-ga 소스, man7 의 tcp(7), socket(7), ss(8), 자바 21 API). 재대조가 짚은 한정어를 리드가 더함: 한정 전송은 보낼 새 데이터가 있을 때, BBR 은 트래픽 폴리서를 어림하면 보내는 속도도 조절, `TCP_NODELAY` 는 `TCP_CORK` 에 눌림, 권한 없는 프로세스는 `tcp_allowed_congestion_control` 안에서만 고름. 본문에 없던 `TCP_QUICKACK` 문장을 영구적이지 않다는 단서와 함께 더하고, 출처 목록에 RFC 896 이 Historic, RFC 6937 이 RFC 9937 로 대체됨을 적음.
- **계약**: NET-014, CASE-200 ~ 215. CPU 스케줄링 초안의 사례 번호는 겹치지 않게 CASE-240 부터로 옮김.
- **결과**: 네트워크 레슨 14개. 전송 계층 묶음에서 포트와 소켓 다음. TCP 와 UDP 레슨에서 링크. e2e 두 개, 겹침 검사와 장면 크기 목록.
- **검증**: `npm run verify:full` 통과(Vitest 81 파일 1315 시험, Playwright 419 통과, 5 건너뜀, 11.9분). desktop, mobile `tcp-flow-control-player` 스크린샷 확인. 넓은 화면 중복 ACK 10 단계, 좁은 화면 창 0 3 단계 장면도 따로 찍어 확인.
- **쉼**: 사용자 요청("지금 하는 거 까지 하고 커밋이랑 푸시까지 하고 쉬었다 하자")으로 이 커밋과 푸시 뒤 멈춤. 그때 CPU 스케줄링 초안은 끝나 재대조 중, 동적 계획법 초안은 포크가 쓰던 중이었고 둘 다 스크래치에만 있다.

## 2026-12-16 - 데이터베이스 레슨 "복제와 WAL 보내기" (v0.49.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" (WAL 다음).
- **초안과 실험(포크, 스크래치)**: 레슨 두 언어, 퀴즈 6문항, 엔진(`replicationFrames`, 실험 12 와 13 의 한 번 실행에서 옮긴 LSN), 배치와 장면(새 CSS 하나 `.stage-repl-link--dashed`), Vitest 51건(엔진 30, 배치 21). 실험은 Docker `--internal` 네트워크의 PostgreSQL 19.0 두 대와 OpenJDK 21.0.13.1 + pgJDBC 42.7.15 로 16개: 다시 하기를 멈춘 대기 서버의 224바이트 지연, 단계별 커밋 기다림, 멈춘 동기 대기 서버와 취소 WARNING(JDBC 는 예외 없이 1 과 경고 01000), 40001 질의 충돌과 hot_standby_feedback, 승격과 갈라진 타임라인, pg_rewind, WAIT FOR LSN 으로 놓침 0. 포크가 턴 한도에 걸려 한 번 이어 받아 마무리.
- **문서 주장 재대조**: 인용 126건을 세 묶음으로 web-fetch 에이전트 셋에게 맡김. 42건씩 모두 원문과 같음(PostgreSQL 19 문서의 복제, 설정, 통계, 함수, 복제 프로토콜, 연속 아카이브 쪽, pgJDBC, MySQL 8.4 두 쪽). MySQL 13건은 dev.mysql.com 이 curl 을 막아 WebFetch 로 두 번 읽어 맞춤.
- **고친 것(리드)**: 재대조가 짚은 한정어 셋을 두 언어에 더함: 주 서버가 죽은 순간 모든 대기 서버가 남은 WAL 을 받았는지 확실히 알 방법은 없음, WAL 페이지 경계를 넘은 기록은 그 경계에서 나뉠 수 있음, `unreserved` 는 다시 돌아올 수 있음. WAL 레슨의 LSN 문단에서 이 레슨으로 링크.
- **계약**: DB-008, CASE-170 ~ 179. 검증자 칸에 web-fetch 재대조와 리드 수정.
- **결과**: 데이터베이스 레슨 8개. 복구 묶음에서 WAL 다음. e2e 두 개, 겹침 검사와 장면 크기 목록.
- **로드맵**: "다음 차례" 에 3 동적 계획법(자료구조와 알고리즘 레슨이 7개로 가장 적음), 4 fork, exec, wait 를 더함. 동적 계획법 초안을 포크에 맡김(DSA-008, CASE-220 ~ 229).
- **시험 시간 한도(리드)**: 첫 `verify:full` 에서 장면과 무관한 두 시험이 시간 한도로 실패: desktop 의 단계 링크 시험은 고정 300초인데 지난번에 4.7분, mobile 의 굵게 없음 시험은 `test.slow()` 90초인데 지난번에 1.3분이었다. 모든 페이지 스크롤 시험도 1.3분으로 한도에 가까웠다. 모든 페이지를 도는 시험 셋, 곧 굵게, 스크롤, CASE-028 은 쪽 수에 맞춘 한도 `ALL_PAGES_TIMEOUT` 으로(30초 + 쪽당 1.5초), 단계 링크 시험은 같은 재생기와 시나리오를 한 번만 눌러 마지막 단계를 기억하고 한도를 레슨 수에 맞춤. 단계 링크 시험이 5분 넘게에서 2.1분으로 줄었다.
- **검증**: `npm run verify:full` 에서 409 통과, 5 건너뜀(12.3분), 위의 시간 한도 둘만 실패(새 복제 시험 넷 포함 나머지 모두 통과). 고친 뒤 단계 링크, 굵게, 스크롤, CASE-028 시험 넷을 두 뷰포트로 다시 돌려 7 통과 1 건너뜀, `npm run verify` 통과(Vitest 79 파일 1154 시험), 복제 시험 넷을 다시 돌려 스크린샷을 만들고 desktop, mobile `replication-player` 확인. 넓은 화면 동기 1 단계, 승격 5 단계, 좁은 화면 멈춤 4 단계 장면도 따로 찍어 확인.

## 2026-12-16 - 자료구조와 알고리즘 레슨 "이진 탐색" (v0.48.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" (자료구조와 알고리즘이 가장 적어서 앞당김).
- **초안과 실험(포크, 스크래치)**: 레슨 두 언어, 퀴즈 7문항, 엔진(`searchFrames`, 다섯 시나리오의 mid 순서와 돌려준 값을 자바 실행과 대조), 배치와 장면(코드 패널 옆 400 x 281 한 배치, 새 CSS `stage-bs-*` 9개), Vitest 28건(엔진 21, 배치 7). 실험은 Docker `--network none` 의 OpenJDK 21.0.13.1: 11억 칸 byte 배열에서 `(lo + hi) / 2` 판이 음수 mid 로 ArrayIndexOutOfBoundsException, `Arrays.binarySearch` 는 바른 값, LinkedList 백만 개에서 비교 17번과 반복자 이동 999,996번, 내림차순 리스트를 자연 순서로 찾으면 틀린 값, double 의 -0.0, 0.0, NaN, 정수 제곱근과 `Math.sqrt`.
- **문서 주장 재대조**: 인용 52건을 세 묶음으로 web-fetch 에이전트 셋에게 맡김. 21, 18, 13건 모두 원문과 같음(자바 21 API 여섯 쪽, JLS SE 21 4장과 15장, 블로크 글, algs4 3.1, OpenJDK jdk-21+35 소스 둘, 파이썬 3.12 bisect, git 2.56.0 git-bisect, cppreference). 블로크 글의 2^31 과 2^30 은 위첨자가 글자로 풀린 것이고 레슨 본문은 2^31 로 씀.
- **리드가 정한 것**: 새 묶음 `searching`(탐색, 정렬과 그래프 사이), 퀴즈는 7문항 그대로. cppreference 는 위키라 판 주소가 없어 기존 위키백과 링크처럼 고정하지 않음(이 기계에서 고정 판 주소를 받아 확인할 수 없었음). 병합 정렬 레슨의 넘침 함정 줄에서 이 레슨으로 링크. 장면은 코드 패널이 있는 한 배치라 "장면은 줄어들지 않는다" 목록(코드 패널 없는 두 배치 장면용)에는 넣지 않고 겹침 검사 목록과 상자 안 글자 검사(`.stage-bs-value`)에만.
- **계약**: DSA-007, CASE-190 ~ 195. 검증자 칸에 web-fetch 재대조.
- **결과**: 자료구조와 알고리즘 레슨 7개. e2e 두 개.
- **검증 중 고친 것**: 첫 `verify:full` 에서 새 e2e 넷이 실패(두 언어 x 두 뷰포트). 모두 시험의 기대값 탓이었다: 돌려준 값 칩 글자는 숫자만이 아니라 "돌려줌 12" / "returns -10", 범례의 "찾음" 견본도 `stage-bs-cell--found` 라 찾은 칸이 둘로 셈(값 글자가 붙은 칸만 세도록), 경계 세로선은 폭이 0 이라 `:visible` 로 잡히지 않음(한 배치 장면이라 `line.stage-sort-boundary` 로 셈). 장면 코드는 바꾸지 않음.
- **검증**: `npm run verify:full` 에서 나머지 399 통과, 5 건너뜀(11.8분), 새 e2e 넷만 위의 기대값으로 실패. 기대값을 고친 뒤 그 넷을 다시 돌려 4 통과, `npm run verify` 통과(Vitest 77 파일 1103 시험). desktop, mobile `binary-search-player` 스크린샷 확인.

## 2026-12-16 - 운영체제 레슨 "메모리 매핑과 mmap" (v0.47.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" (페이지 교체 다음).
- **초안과 실험(포크, 스크래치)**: 레슨 두 언어, 퀴즈 6문항, 엔진(`mmapFrames`, 표 칸과 페이지 캐시, 익명 프레임, 0 페이지, 더러움, 쓰기 시 복사를 모형으로 돌림, 시나리오 셋 모두 8 프레임), 배치와 장면(`layout.ts`, `mmap-demo.tsx`, 새 CSS 없음), Vitest 83건(엔진 20, 배치 63). 실험은 Docker `--network none` 에서 gcc 14.4.0, glibc 2.41, OpenJDK 21.0.13.1: 공유 매핑 첫 읽기 큰 부재 1, 첫 쓰기 작은 부재 1, msync 전 pread 가 새 값, 개인 매핑 첫 쓰기 복사, readahead 와 fault-around, smaps 의 Private_Dirty 와 Anonymous, pagemap 으로 본 fork 뒤 복사 순서, 자바 매핑이 GC 까지 남음.
- **문서 주장 재대조**: 인용 78건을 세 묶음으로 web-fetch 에이전트 셋에게 맡김. 25, 26, 27건 모두 원문과 같음(man7 여섯, 커널 문서와 소스 v6.12, OSTEP 23장 PDF, 자바 21 FileChannel 과 MappedByteBuffer, Microsoft Learn 셋).
- **고친 것(리드)**: 재대조가 짚은 한정어를 더함: 위치는 `sysconf(_SC_PAGE_SIZE)` 의 페이지 크기 배수, `force()` 는 로컬 저장 장치에서만 보장, `isLoaded()` 는 힌트. 두 자바 문장은 받은 쪽에서 확인. 페이지 교체를 이름만 쓴 네 곳에 레슨 링크를 걺(두 언어 둘씩).
- **계약**: OS-017, CASE-180 ~ 184. 검증자 칸에 web-fetch 재대조와 리드 수정.
- **결과**: 운영체제 레슨 17개. 메모리 묶음에서 페이지 교체 다음, 묶음 설명에 메모리 매핑. e2e 두 개, 겹침 검사와 장면 크기 목록.
- **화면 확인에서 고친 것**: 좁은 배치의 디스크 칸 줄이 머리 아랫줄인데도 오른쪽으로 150 밀려 왼쪽 절반이 비었음. 왼쪽부터 놓고 배치 시험도 그에 맞춤.
- **검증**: `npm run verify:full` 통과(Vitest 75 파일 1075 시험, Playwright 395 통과, 5 건너뜀, 11.0분). desktop, mobile `mmap-player` 스크린샷 확인.

## 2026-12-16 - 커널 문서 링크를 7.3 판으로 고정 (v0.46.1, PATCH: 공개한 레슨의 출처 수정)

- **요청/피드백**: todo P3 "docs.kernel.org 링크 고정".
- **조사(에이전트)**: docs.kernel.org 는 7.4.0-rc7 빌드(`/doc/html/latest/` 와 같음)이고 13쪽 모두 2026-12-13 에 바뀌어, 레슨을 쓴 12-15, 12-16 에 읽은 글이 이 빌드다. rc 빌드는 판 주소가 없고 v7.4 는 404. v7.3 과 v7.2 를 본문 글자만 뽑아 줄 단위로 비교: 9쪽은 7.3 과 같고, 나머지 넷은 레슨이 인용하지 않은 문단만 다름: ip-sysctl 약 34줄, proc 13줄, nf_conntrack-sysctl 1줄, bridge 11줄(예: `tcp_synack_retries` 상한, `nf_conntrack_expect_max` 기본값, proc 의 오타 수정). 레슨이 인용한 `ip_local_port_range` 32768 60999, `ipfrag_*`, `min_pmtu`, `ping_group_range`, conntrack 시간 432000, 120, 30, 120, 브리지 학습과 플러딩과 `300 * USER_HZ`, proc 의 `clear_refs`, `smaps_rollup`, `AnonHugePages` 는 7.3 에서도 같다. 7.2 는 transhuge 까지 달라 7.3 보다 가깝지 않음. 리드가 레슨과 계약에서 다른 문단의 낱말을 grep 해 인용 없음을 확인.
- **수정**: 18개 MDX 의 `https://docs.kernel.org/` 34개를 `https://www.kernel.org/doc/html/v7.3/` 으로. 링크 글자에는 판 이름이 없어 그대로. 사이트 칩은 `kernel.org` 가 된다. `links.test.ts` 의 고정 검사에 "커널 문서 판 없음" 규칙을 더함: docs.kernel.org, `/doc/html/latest/`, `/doc/html/next/`. 자체 검사도 셋 더함.
- **결과**: 바깥 문서 링크는 모두 읽은 판으로 고정. todo P3 항목 닫음. 7.4 가 나오면 7.4 판과 다시 비교해 더 가까우면 옮길 수 있다.
- **검증**: `npm run verify:full` 통과(Vitest 73 파일 992 시험, Playwright 387 통과, 5 건너뜀, 9.8분).

## 2026-12-16 - 운영체제 레슨 "페이지 교체" (v0.46.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" (페이징 다음).
- **초안과 실험(포크, 스크래치)**: 레슨 두 언어, 퀴즈 6문항, 엔진(`replacementFrames`, 정책 넷을 실제로 돌림, 시나리오 다섯 18, 20, 20, 21, 22 프레임), Vitest 27건(부재 수 OPT 7, FIFO 9 와 10, LRU 10, 시계 6 과 되쓰기 1, 무작위 참조열 300개에서 LRU 스택 성질과 OPT 가 가장 적음, 고정 씨앗 20000개에서 FIFO 이상 현상 21번). 실험은 `eclipse-temurin:21-jdk` 컨테이너에서 네트워크 없이: 128m 한도와 스왑에서 256 MiB 배열 반복, 160m 한도의 GC 와 큰 부재, OOM killer 와 종료 코드 137, 컨테이너 한도별 기본 힙, AlwaysPreTouch 로 시작 전에 죽는 JVM, LinkedHashMap 의 LRU 캐시.
- **문서 주장 재대조**: 인용 74건을 세 묶음으로 web-fetch 에이전트 셋에게 맡김. 23, 33, 18건 모두 원문과 같음(OSTEP 21장과 22장 PDF, 커널 문서 v6.12 다섯 쪽과 `mm/workingset.c`, man7 넷, 자바 21 java 명령과 LinkedHashMap).
- **고친 것(리드)**: 포크가 근거 없이 쓴 세 문장은 web-fetch 로 받은 자바 21 HotSpot GC 튜닝 안내서 두 쪽의 문장에 이어 고치고 출처에 더함: 전체 GC 가 오래 안 쓴 페이지도 읽음, `-Xms` 와 `-Xmx` 를 같게, AlwaysPreTouch 가 부재를 시작으로 옮김. `memory.high` 문장에는 재대조 에이전트가 짚은 원문의 다음 구절, 아주 심한 경우 한도를 넘을 수 있다는 말을 더함. 장면 문단을 그린 장면대로(참조 순번, F 와 H 칩, 막대, 규칙 줄) 두 언어 모두 고침.
- **장면(리드)**: `layout.ts`, `layout.test.ts`(참조열, 프레임 줄의 칸과 칩, 규칙 줄, 누적 수와 범례가 두 배치, 두 언어, 모든 단계에서 제자리에 드는지, 62건), `page-replacement-demo.tsx`. 참조 칸 위에 순번 1 ~ 12 를 둠(정책 값이 순번을 쓴다). 규칙은 짧은 한 줄, 좁으면 낱말 단위로 접음.
- **계약**: OS-016, CASE-160 ~ 164. 검증자 칸에 web-fetch 재대조와 리드 수정.
- **결과**: 운영체제 레슨 16개. 메모리 묶음에서 페이징 다음, 묶음 설명에 페이지 교체. e2e 두 개, 겹침 검사와 장면 크기 목록, 상자 안 글자 검사에 `.stage-pr-bit`.
- **검증 중 고친 것**: 누적 띠의 이름과 숫자 사이를 5 에서 8 로 ("부재4" 처럼 붙어 보임). 시험 안 금지 글리프를 `\u` 탈출로.
- **검증**: `npm run verify:full` 통과(Vitest 73 파일 992 시험, Playwright 387 통과, 5 건너뜀, 10.1분). desktop, mobile `page-replacement-player` 스크린샷 확인.

## 2026-12-16 - 자료구조 레슨 "해시 테이블과 충돌 처리" (v0.45.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" 1번(자료구조 레슨이 5개로 가장 적었다).
- **초안과 실험(포크, 스크래치)**: 레슨 두 언어, 퀴즈 6문항, 엔진(`hashFrames`, OpenJDK 21 `HashMap.java` 의 hash, putVal, resize, treeifyBin, treeify, getNode 를 순서대로 옮김, 시나리오 셋 17, 12, 13 프레임), Vitest 39건. 엔진의 배열 길이, 문턱, 사슬, 트리 모양과 빨강 검정을 실제 `HashMap` 을 리플렉션으로 읽은 값과 대조(실험 전용, 레슨 프로그램은 리플렉션 없음). 자바 실험 다섯은 모두 `--network none` 컨테이너에서 돌림: `Spread`, `ResizeOrder`, `Treeify`, `Pitfalls`, `MiniHashMap` 과 `HashMap` 견주기.
- **문서 주장 재대조**: 인용 107건을 세 묶음으로 web-fetch 에이전트 셋에게 맡김. 31, 32, 44건 모두 원문과 같음(자바 21 API 문서 열한 쪽, OpenJDK jdk-21+35 `HashMap.java`, `IdentityHashMap.java`, CPython v3.12.3 `dictobject.c`, algs4 3.4).
- **장면(리드)**: `layout.ts`, `layout.test.ts`(셈 띠, 배열 이름과 칩, 매단 사슬, 칸 상자의 사슬과 트리가 두 배치, 두 언어, 모든 단계에서 제자리에 드는지, 49건), `hash-table-demo.tsx`. 시나리오마다 줄별로 매달 사슬 깊이를 모든 프레임의 최댓값으로 고정, 아직 없거나 버린 배열의 칸은 점선, resize() 를 부른 단계는 배열 이름 옆 경고 칩. 트리 시나리오의 좁은 배치는 16칸씩(칸 21px)이고 트리 칩에 넣은 차례 번호, 상자 아래에 지금 노드의 키. 빨강 노드는 흰 점선 테두리(`stage-ht-node--red`, DESIGN 17.4). 장면 문단을 그린 대로 두 언어 모두 고침(좁은 화면은 첫 두 시나리오만 8칸씩, 점선 칸, resize() 칩, 좁은 트리 번호).
- **고친 것(리드)**: 영어판의 안쪽 링크 일곱 개가 `/en/` 없이 한국어 레슨을 가리킴(`links.test.ts` CASE-046 이 잡음). 셈 띠의 이름표와 값 사이가 좁아 "크기3" 처럼 붙어 보여 4px 에서 7px 로.
- **계약**: DSA-006, CASE-150 ~ 152. 검증자 칸에 web-fetch 재대조 결과.
- **결과**: 자료구조 레슨 6개. 카탈로그 자료구조 묶음에서 힙 다음. e2e 두 개, 겹침 검사와 장면 크기 목록, 상자 안 글자 검사에 `.stage-ht-key`.
- **검증 중 고친 것**: 첫 `verify:full` 에서 "장면은 줄어들지 않는다" 가 기본 30초를 넘김(쪽 34개). 시험 시간을 120초로. 같은 실행에서 일곱 시험이 `browserContext.close: ENOENT` 로 실패한 것은 실행 중에 한 시험만 따로 돌린 내 탓(새 실행이 `test-results/` 를 비움). CLAUDE.md 함정 목록에 적음.
- **검증**: 다시 돌린 `npm run verify:full` 통과(Vitest 71 파일 903 시험, Playwright 379 통과, 5 건너뜀, 9.7분). desktop, mobile `hash-player` 스크린샷 확인.

## 2026-12-16 - 단계 링크 검사 (v0.44.1, PATCH: 시험만 더함)

- **요청/피드백**: v0.44.0 에서 포크의 바로 가기 링크 12개가 1부터 세어 한 칸씩 밀린 것을 손으로 잡았다. 같은 실수를 검사가 잡도록 함(스스로 찾은 일).
- **수정**: `src/content/links.test.ts` 에 "단계 링크 (ADR-0010)": 한 레슨의 두 언어 글이 같은 재생기, 시나리오, 단계를 같은 차례로 가리키는지. e2e 에 데스크톱 한 번만 도는 시험: 모든 공개 레슨의 두 언어 글에서 `a[data-step-link]` 마다 `#anim-k` 의 재생기가 있는지, `s` 의 칸 번호가 시나리오 단추 수보다 작은지(단추를 눌러 고른 뒤), `step` 이 진행 막대 최댓값 이하인지. 검사한 링크가 600개를 넘어야 통과.
- **CLAUDE.md**: "어기면 재발하는 함정" 에 단계 링크의 번호 규칙과 포크 프레임 기록의 1부터 번호를 적음.
- **확인**: 지금 글 41개 레슨 모두 두 언어의 링크 차례가 같음. 새 e2e 를 v0.44.0 컨테이너에 단독으로 돌려 통과(1.2분).
- **검증**: `npm run verify:full` 통과(Vitest 69 파일 815 시험, Playwright 371 통과, 5 건너뜀(새 시험은 모바일에서 건너뜀), 8.7분).

## 2026-12-16 - 네트워크 레슨 "포트와 소켓" (v0.44.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" 1번(페이징 다음).
- **초안과 실험(포크, 스크래치)**: 레슨 두 언어, 퀴즈 6문항, 엔진(`portsFrames`, 시나리오 넷 11, 7, 10, 8 프레임, bind 규칙 `bindError` 는 실험 결과 표로 시험)과 Vitest 32건. 실험은 `--network none` 컨테이너의 127.0.0.1 에서만(자바 `PortsLab`, `ss`), 윈도우 11 `netstat` 은 127.0.0.1 줄만. 문서가 아닌 관찰(자바 ServerSocket 의 SO_REUSEADDR 기본값, TIME-WAIT 뒤 두 소켓 모두 켜야 bind, 나가는 연결의 임시 포트는 옵션을 켜도 bind 를 막음)은 본문에 실험 결과로 적힘.
- **문서 주장 재대조**: 인용 78건을 세 묶음으로 web-fetch 에이전트 셋에게 맡김. 26, 26, 26건 모두 원문과 같음(RFC 6335, 9293, 5737, IANA 포트 표, man7 socket.2, bind.2, listen.2, accept.2, connect.2, ip.7, socket.7, udp.7, ss.8, 커널 ip-sysctl, 자바 21 javadoc, 마이크로소프트 netstat 과 동적 포트 범위).
- **장면(리드)**: `layout.ts`, `layout.test.ts`(칸과 상자 안에 글자가 드는지, 두 배치 7건씩과 칸 사이 1건, 15건), `ports-sockets-demo.tsx` 를 새로 짬. 컴퓨터 상자 셋은 가장 많은 소켓 수(4, 2, 1)로 높이를 고정, 넓은 배치는 소켓 줄 한 줄, 좁은 배치는 두 줄(아랫줄에 로컬과 상대). 영어 칸 머리 "proto" 가 상태 칸에 1px 닿아 상태 칸을 4px 옮김. 첫 스크린샷에서 (1) 새 소켓과 UNCONN 칩이 상자와 같은 바탕이라 보이지 않아 한 단 밝은 바탕과 테두리(`stage-ps-chip--plain`), (2) 프로세스 목록의 두 칸 띄움이 SVG 에서 하나로 줄어 쉼표로 이음.
- **고친 것(리드)**: 포크의 바로 가기 링크 12개가 시나리오 번호(`s`)와 단계(`step`) 모두 1부터 세어 한 칸씩 밀려 있었다(`s` 는 0부터, `step` 은 진행 막대 값, ADR-0010). 포크의 프레임 기록도 1부터 번호를 매겨 내 e2e 초안도 한 칸 밀렸다. 둘 다 고치고, 링크마다 그 단계 설명이 글머리의 말과 맞는지 대조. 장면 설명 문단을 실제 그림에 맞춰 다시 씀(칸, 칩 색, 큐 점선, reuse, 남은 초, 두 띠, 바깥 막대, 좁은 배치).
- **계약**: NET-013, CASE-140 ~ 145. 검증자 칸에 web-fetch 재대조 결과.
- **결과**: 네트워크 레슨 13개. 카탈로그 전송 계층에서 TCP 핸드셰이크 다음. e2e 두 개, 겹침 검사와 장면 크기 목록. 로드맵 "다음 차례" 에서 v0.43.0 때 4번 복제의 괄호 설명이 새 5번 mmap 뒤로 밀려 붙은 것을 바로잡음.
- **검증**: `npm run verify:full` 통과(Vitest 69 파일 814 시험, Playwright 370 통과, 4 건너뜀, 8.6분). desktop, mobile `ports-player` 스크린샷 확인.

## 2026-12-16 - 바깥 출처 링크 판 고정 (v0.43.2, PATCH: 공개 레슨의 출처 링크 고침)

- **요청/피드백**: v0.43.1 을 하며 같은 위험이 있는 다른 주소를 조사(스스로 찾은 일).
- **조사**: 레슨의 바깥 링크에서 판이 바뀌는 주소를 찾음. GitHub 소스 `blob/master`, `blob/main` 28쪽(리눅스 8, OpenJDK jdk21u 14와 jdk 1, 스프링 4, nginx 1, 줄 번호 앵커는 없음), systemd 매뉴얼 `man/latest` 18쪽, 스프링 javadoc `docs/current` 7쪽, BIND 매뉴얼 `en/latest` 1쪽. 저장소 첫 커밋이 2026-12-15 이라 모든 레슨은 그 뒤에 읽었다.
- **판정 방법**: GitHub 은 `gh api` 로 가지 끝 커밋을 받고, 쪽마다 2026-12-14 이후 그 파일을 고친 커밋 수를 셌다. 28쪽 모두 0 이라 지금 커밋의 내용이 읽은 내용과 같다(자주 바뀌는 MAINTAINERS 로 같은 질의가 100 을 내는 것을 대조로 확인). systemd 는 latest 가 262(2026-09-22 공개, 263 은 아직 없음)이고 18쪽이 `man/262/` 와 바이트까지 같다. 스프링은 current 가 7.1.0(2026-11-19, 그 뒤 판 없음)이고 7쪽이 `docs/7.1.0/` 과 같다. BIND 의 latest 는 개발판 9.21.30-dev 라 안정판 9.20.31 로 고정했고, 레슨이 드는 dig 의 `/etc/resolv.conf`, `+norecurse`, `+trace`, `+tcp`, `+ignore`, `+bufsize` 가 그 판 dig 절에 모두 있음을 확인.
- **결과**: 30개 MDX 의 링크 118개(쪽 54개)를 바꿈. `links.test.ts` 의 검사를 규칙 표로 넓히고(PostgreSQL, GitHub 가지 이름, systemd latest, 스프링 current, Read the Docs latest), 잡는 경우와 넘기는 경우를 따로 시험.
- **남은 일**: `docs.kernel.org` 32개 링크는 메인라인 문서라 릴리스 판과 주장 대조가 필요해 todo P3 로.
- **검증**: `npm run verify:full` 통과: Vitest 67 파일 767 시험, Playwright 362 통과 4 건너뜀(8.3분). 컨테이너 HTML 에서 고정한 링크를 확인.

## 2026-12-16 - PostgreSQL 문서 링크 판 고정 (v0.43.1, PATCH: 공개 레슨의 출처 링크 고침)

- **요청/피드백**: todo P3 "격리 수준 레슨: 출처의 PostgreSQL 링크가 `/docs/current/`". 포크 둘(포트와 소켓, 해시 테이블)이 초안을 쓰는 동안 처리.
- **조사**: `/docs/current/` 를 쓰는 레슨은 넷(인덱스와 B-트리, SQL 조인, GROUP BY 와 집계, 격리 수준), 쪽은 29개, 링크는 66개. 뒤에 쓴 MVCC, 잠금, WAL 은 이미 `/docs/17/`. 29쪽을 current(19판)와 17판으로 받아 본문 글자만 줄 단위와 낱말 단위로 비교했다. 11쪽은 같고 18쪽이 달랐다. 대부분은 절, 표 번호(예: 64.1 -> 65.1, 9.21 -> 9.22)와 새 기능 추가였지만 레슨 주장에 걸리는 차이가 둘 있었다. (1) GROUP BY 레슨의 "GROUP BY 식에는 집계 함수를 넣을 수 없습니다(PostgreSQL 문서)" 는 19판에만 있는 문장(`sql-select`, `queries-table-expressions`)이다. (2) B-트리 레슨 출처의 11.3 설명 "skip scan" 은 19판에 새로 들어간 문단이다(본문의 건너뛰기 스캔은 SQLite 의 것). 그래서 todo 가 제안한 17판 고정은 출처 없는 주장을 만든다.
- **결정**: 네 레슨은 이 글을 쓸 때 current 였던 19판을 읽고 대조했으므로 19판 주소(`/docs/19/`)로 고정했다. 19판 쪽은 current 와 바이트까지 같음을 확인. 격리 수준 레슨은 이미 "읽을 때의 판은 PostgreSQL 19 문서" 를 적었고, 나머지 셋의 마지막 PostgreSQL 출처 줄에 같은 뜻의 문장을 더했다.
- **재발 방지**: `src/content/links.test.ts` 에 "PostgreSQL 문서 링크는 숫자 판으로 고정" 검사(current, devel 을 잡는 것을 따로 확인).
- **검증**: `npm run verify:full` 통과: Vitest 67 파일 766 시험, Playwright 362 통과 4 건너뜀(8.8분). 컨테이너의 GROUP BY 레슨 HTML 에서 PostgreSQL 링크가 모두 `/docs/19/` 임을 확인.

## 2026-12-16 - 운영체제 레슨 "페이징과 주소 변환" (v0.43.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" 1번(WAL 다음).
- **초안과 실험(포크, 스크래치)**: 레슨 두 언어, 퀴즈 6문항, 엔진(`pagingFrames`, 시나리오 넷 11, 13, 9, 12단계)과 Vitest 29건. 컨테이너에서 자바 프로그램 넷(닿을 때 느는 RSS, maps 에 보이는 힙 예약, 힙 위치, 4 KiB 와 THP 의 걷기 시간)과 `perf stat` 의 페이지 부재 수, `AlwaysPreTouch` 시작 시간을 돌려 숫자를 실음(WSL2 라 `dTLB-load-misses` 는 지원 안 됨, 레슨은 문서 문장만 인용). 근거 없는 CPU 플래그 둘(la57, pdpe1gb)은 뺌.
- **문서 주장 재대조**: 인용 98건을 세 묶음으로 web-fetch 에이전트 셋에게 맡김. 33, 32, 33건 모두 원문과 같음(커널 소스는 v6.12 원본을 받아 grep, OSTEP PDF 는 pdftotext 로). 에이전트가 짚은 대로 `PGDIR_SHIFT` 39 는 커널의 4단계 설정 쪽 값이라 표 아래에 한 문장을 더함(받은 원본 `pgtable_64_types.h` 에서 `CONFIG_X86_5LEVEL` 이 켜지면 `pgdir_shift` 변수임을 확인).
- **장면(리드)**: `layout.ts`, `layout.test.ts`(48건), `paging-demo.tsx` 를 새로 짬. 넓은 640 은 접근 줄 아래 세 열(CPU 와 TLB, 두 표, 메모리 영역과 페이지 부재), 좁은 400 은 두 상자씩 세 줄. 표는 차 있는 칸과 지금 읽는 칸만 줄로. 첫 배치 검사에서 표 머리 "프레임" 이 다음 열에 닿고 영어 오류 코드 칩이 좁은 상자를 넘어, 열을 넓히고 칩 글자를 "code 7" 로 줄임. 첫 스크린샷에서 지금 읽는 줄의 막대가 바뀐 줄의 테두리에 묻혀, 막대를 상자 왼쪽 바깥 틈으로 옮김.
- **글 고침(리드)**: 장면 설명 문단을 실제 장면과 좁은 배치에 맞춰 다시 씀(표는 차 있는 칸만, 단계 칩, 바깥 막대). 바로 가기 링크(표 걷기 1, 4, 5, 8, 부재 3, 4, 8, 12, PCID 2, 6, 8, 비우기 2, 8, 11단계, 단계 설명과 대조). 한국어 문장 둘의 괄호 뒤 조사를 고침.
- **계약**: OS-015, CASE-126 ~ 129. 검증자 칸에 web-fetch 재대조 결과.
- **결과**: 운영체제 레슨 15개(catalog.test 의 수 14 -> 15). 카탈로그 운영체제에 "메모리" 묶음(동기화 다음, 리눅스 앞). e2e 두 개, 겹침 검사와 장면 크기 목록, 상자 안 글자 목록에 `.stage-pg-cell`. 로드맵 다음 차례에 "메모리 매핑과 mmap" 을 더함.
- **검증**: `npm run verify:full` 통과: Vitest 67 파일 765 시험, Playwright 362 통과 4 건너뜀(8.4분). 컨테이너에서 1440 과 412 스크린샷 여섯 장(표 걷기 4, 8단계, 부재 3, 12단계, PCID 6단계, 영어 부재 12단계)과 e2e 스크린샷(desktop, mobile 부재 3단계)을 직접 확인.

## 2026-12-16 - 목차 기본 펼침 (v0.42.1, PATCH: 공개한 화면 기능 다듬기)

- **요청/피드백**: todo P2 "목차 기본 펼침", ADR-0009 결과에 적어 둔 후속 일. 레슨 39개, 묶음 20여 개를 모두 펼친 트리가 넓은 화면에서 두 화면 길이, 휴대폰 서랍(줄 44px)에서는 지금 레슨까지 한참 내려야 했다.
- **확인**: DESIGN 17 의 "기본 모두 펼침, 피드백 2026-12-15" 를 피드백 기록과 대조. 2026-12-15 피드백은 여러 단계로 접고 펼치기였고 기본값은 그때의 구현 선택이었다(UI-003 문구에는 기본값이 없어 고치지 않음).
- **수정**: `src/lib/nav-tree.ts`(새, `pathKeys`, `isExpanded`, `toggled`)와 Vitest 8건. 주제만 펼치고 지금 길을 펼친다. 사용자가 누른 상자는 누른 페이지와 함께 기억해, 길 밖 묶음은 페이지를 옮겨도 그대로, 지금 길을 접은 뜻은 그 페이지에서만 지킨다(effect 없이 계산). `site-nav.tsx` 는 접은 key 목록 대신 이 상태를 쓴다.
- **문서**: ADR-0012(새), DESIGN 17.2 목차 트리 문장, ADR-0009 결과, CLAUDE.md(ADR 목록, 코드 지도), todo P2 항목 지움.
- **e2e**: "목차 트리는 여러 단계로 접고 펼친다" 를 새 규칙으로 바꿈: 레슨 주소로 바로 열면 길만 펼침(윈도우 접힘, 프로세스 레슨 숨음), 홈은 묶음 이름까지, 리눅스 > 파일 시스템을 펼쳐 레슨, 리눅스를 접으면 숨음, 전송 계층과 인터넷 계층을 펼친 뒤 IP 조각화로 가면 전송 계층이 남고 지금 레슨이 강조되며 리눅스는 접힌 채.
- **검증**: `npm run verify:full` 통과: Vitest 65 파일 722 시험, Playwright 354 통과 4 건너뜀(8.1분). 목차 e2e 묶음 18건을 먼저 따로 돌려 통과. 1440 레슨 화면(WAL, 목차가 한 화면에 듦)과 Pixel 7 서랍(리눅스 디렉터리, 지금 레슨이 바로 보임) 스크린샷 확인.

## 2026-12-16 - 데이터베이스 레슨 "WAL 과 장애 복구" (v0.42.0, MINOR: 새 레슨)

- **요청/피드백**: 로드맵 "다음 차례" 1번. 잠금 레슨 다음으로 ACID 의 D.
- **초안과 실험(포크, 스크래치)**: 네트워크를 끊은 PostgreSQL 17.12 공식 Docker 이미지에서 빈 표에 두 행을 넣고 커밋, `CHECKPOINT`, SIGKILL 뒤 다시 켜기, `wal_writer_delay=10s` 와 `synchronous_commit = off` 뒤 SIGKILL 을 돌려 `pg_current_wal_insert_lsn`, `pg_waldump`, `pg_controldata`, 서버 로그를 모았다. 새 클러스터에 같은 스크립트를 다시 돌리면 위치 값이 그대로 되풀이된다. `pgbench` 와 자바(OpenJDK 21, JDBC 42.7)로 보통 커밋과 기다리지 않는 커밋의 시간과 WAL 내리기 횟수를 비교. 초안에서 원문이나 실험과 어긋난 16곳을 포크가 고침(예: 다시 할 때 비교하는 값은 기록의 끝 `EndRecPtr`, 일부 유틸리티 명령은 늘 동기, 설정은 커밋을 시작할 때의 값).
- **문서 주장 재대조**: 주장 100건을 세 묶음으로 나눠 web-fetch 에이전트 셋에게 맡김(쪽마다 한 번씩 받음). 44, 32, 24건 모두 원문과 같음. PostgreSQL README 의 긴 문장은 100자 안쪽 조각으로 나눠 확인, innodb-parameters 는 쪽 가운데부터 읽음.
- **장면(리드)**: `layout.ts` 를 새로 짬. 맨 위 트랜잭션 칩, 메모리 칸과 디스크 칸을 나란히(넓은 640, 좁은 400), 칸마다 페이지 상자, WAL 상자(기록 한 줄에 위치, 종류, 트랜잭션), 아래 상자(WAL 위치, pg_control), 맨 아래 서버 로그 띠(좁으면 ; 나 , 뒤에서 두 줄). WAL 파일은 마지막 체크포인트의 REDO 위치부터. 첫 스크린샷에서 3단계(커밋의 flush)에 디스크로 내려간 기록이 눈에 띄지 않아, 엔진이 메모리에서 디스크로 옮겨진 기록을 그 단계의 바뀐 것으로 치게 함. 빈 WAL 상자와 로그 없는 단계에는 그렇다고 적음. 서버가 접속을 받지 않는 동안(죽음, 복구 중) WAL 위치는 -(복구 중에는 `pg_current_wal_insert_lsn` 을 부를 수 없다). 영어 서버 칩은 "server running" 처럼 칸 이름과 헷갈리지 않게.
- **글 고침(리드)**: 장면 설명 문단을 실제 장면에 맞춰 다시 씀(칩 색, dirty 칩, 기록 줄 세 칸, REDO 위치부터 그리는 WAL 파일). 바로 가기 링크(체크포인트 1, 3, 8, 장애 7, 11, 12, 기다리지 않는 커밋 3, 4, 8단계, 단계 설명과 대조).
- **계약**: DB-007, CASE-123 ~ 125. 초안 행의 괄호 뒤 조사 셋을 고침. 검증자 칸에 web-fetch 재대조 결과.
- **결과**: 데이터베이스 레슨 7개. 카탈로그에 "복구" 묶음. e2e 두 개(한국어 시나리오 셋과 퀴즈, 영어), 겹침 검사와 장면 크기 검사 목록에 추가. 로드맵 다음 차례에 "복제와 WAL 보내기" 를 더함.
- **검증**: `npm run verify:full` 통과: Vitest 64 파일 714 시험, Playwright 354 통과 4 건너뜀(8.4분). 장면 스크린샷 1440(3단계, 8단계, 장애 7단계)과 412(기다리지 않는 커밋 3단계, 영어 장애 7단계), e2e 의 desktop, mobile 스크린샷 확인.

## 2026-12-16 - 장면 레슨 모두에 "바로 가기" 링크 (v0.41.1, PATCH: 공개한 레슨 다듬기)

- **요청/피드백**: v0.40.0 로드맵에 남긴 "다른 레슨의 시나리오 목록에도 바로 가기 링크".
- **방법**: 빌드한 사이트에서 Playwright 로 레슨 34개의 재생기, 시나리오 짝, 단계마다 단계 설명을 뽑아(단계 1013개, 스크래치) 에이전트에게 주고, 시나리오 글머리마다 그 글이 말하는 순간의 단계 1 ~ 3개를 고르게 했다(제안 파일과 검사 스크립트: 모든 s, step 이 실제로 있고 글머리 줄이 파일에 꼭 한 번). 리드가 무작위 6개 항목을 단계 설명과 대조해 모두 맞음을 확인하고 스크립트로 붙임(이어지는 줄이 있는 글머리, 이미 링크가 있는 글머리는 멈추게 함). 두 선택 줄 장면(격리 수준, MVCC 첫 항목)은 링크 글자에 수준 이름을 붙임. 리눅스 디렉터리는 둘째 재생기라 `#anim-2`.
- **뺀 것**: 목록이 없는 재생기 셋(리눅스 디렉터리의 마운트, 파일 권한의 umask, 윈도우 경로의 마운트 폴더), 한 시나리오를 가리키지 않는 항목 둘(OSI 1계층 비트, 파이프의 끝 단계 설명).
- **고친 글**: SQL 조인 해시 조인 "찾기 4번" 은 장면, 엔진 시험(찾기 3번)과 어긋나 "키가 있는 직원 행마다 ... 찾기 3번" 으로(두 언어). 프로세스 상태 "섞어서" 는 같은 시각 규칙만 적어 그런 일이 장면에 나오는 것처럼 읽혀, 이 시나리오에는 겹치는 사건이 없다고 밝힘.
- **결과**: 바로 가기 줄 112개(한국어, 영어 같음).
- **검증**: `npm run verify:full` 통과: Vitest 62 파일 682 시험, Playwright 346 통과 4 건너뜀(8.1분). 컨테이너에서 BFS 17단계, 리눅스 디렉터리 둘째 재생기(`#anim-2`), 영어 SQL 조인 링크를 눌러 시나리오와 진행 막대가 옮겨짐을 확인.

## 2026-12-16 - 화면 기능 "재생기 전체 화면" (v0.41.0, MINOR: 새 화면 기능 완성)

- **요청/피드백**: todo P1 "재생기 직접 입력, 전체 화면, 시나리오 프리셋" 가운데 전체 화면. 피드백 2026-12-15 "장면이 작고 흐리다" 의 연장(장면이 본문 폭에 묶임). WAL 포크와 바로 가기 제안 에이전트가 도는 동안 저장소에서 한 일.
- **변경** (ADR-0011): `StepPlayer` 조작 줄 끝에 전체 화면 단추(`IconFullscreen`, `IconExitFullscreen`: 2px 선 네 귀퉁이). `figure.anim` 에 `requestFullscreen()`, `fullscreenchange` 로 단추 이름과 `aria-pressed`, 들어간 뒤 재생기에 초점. 키 F(입력칸, 선택칸, 조합 키 제외). 지원 여부는 `useSyncExternalStore`(서버 false): 처음에 effect 안 setState 로 썼다가 react-hooks 규칙에 걸려 바꿈. 문구 4개(두 언어).
- **CSS**: `.anim:fullscreen` 에서 본문이 남는 높이를, 장면 칸(`position: relative`)이 그 나머지를 차지하고 SVG 는 `inset: 0` 으로 채워 비율 유지(장면 38개는 늘 SVG 하나만 보여 가능, 데모 파일로 확인). 터치 조작 줄: 진행 막대 `flex: 1` + 빈 `::after` 줄 나눔, 주소 복사와 전체 화면을 아랫줄로. 처음에는 전체 화면 단추만 아랫줄에 두었는데 360 폭에서 주소 복사가 홀로 한 줄이 되어(이전부터 그랬음) 둘 다 옮김. 412, 360 모두 두 줄을 좌표로 확인.
- **테스트**: e2e "재생기 전체 화면 ..."(단추, 장면 칸이 화면 높이 절반 넘음, SVG 가 칸 안, 화살표, F 로 나오고 들어가기, 단추로 나오기).
- **문서**: ADR-0011, ADR-0009 결정 4에 바뀐 점, DESIGN 17.4 재생기 구성과 17.10 터치 줄, CLAUDE.md(ADR 목록, 코드 지도), 사용법 레슨 조작 표, todo P1, 로드맵, changelog, current-state.
- **확인**: 1440 IP 조각화, BFS(코드 패널) 전체 화면, Pixel 7 교착 상태 전체 화면, 412와 360 조작 줄 스크린샷. 관련 e2e 8개 통과.
- **검증**: `npm run verify:full` 통과: Vitest 62 파일 682 시험, Playwright 346 통과 4 건너뜀(8.2분).

## 2026-12-16 - 화면 기능 "레슨 글 안의 단계 링크" (v0.40.0, MINOR: 새 화면 기능 완성)

- **요청/피드백**: 로드맵 "다음 차례" 5번(ADR-0010 결과 절에 남긴 일). WAL 레슨 포크가 스크래치에서 도는 동안 저장소에서 한 일.
- **변경**: `isStepHref`(`src/lib/player/step-link.ts`, 경로 없는 `?s=..&step=..#anim-k` 또는 `#anim-k` 만 참). `mdx-components.tsx` 의 `a` 가 이런 주소를 `StepLink`(`src/components/mdx/step-link.tsx`, class 없는 `a[data-step-link]`)로 그린다. 누르면 `followStepLink`: `history.pushState` 로 주소를 쌓고(Next 16 은 네이티브 pushState 를 라우터에 잇는다, context7 의 Next 문서로 확인) `applyStepLink(from, force)` 로 이미 적용한 주소도 다시 맞춘다. 가운데 단추와 조합 키는 브라우저에 맡김. `popstate` 듣기는 재생기가 처음 등록될 때 한 번 달고, 재생기가 떠 있는 쪽과 경로가 같을 때만 다시 맞춘다.
- **레슨**: 교착 상태, 세마포어, IP 조각화의 장면 아래 시나리오 목록 끝에 "바로 가기: n단계" (영어 "Jump to: step n") 링크 두세 개씩(고리가 생기는 단계, 판정 단계 같은 곳). 사용법 레슨 조작 표에 한 줄.
- **테스트**: `isStepHref` 시험 1, e2e "레슨 글의 바로 가기 링크 ..."(누르기, 슬라이더를 옮긴 뒤 다시 누르기, 다른 시나리오 링크, 뒤로 가기에 주소와 장면이 앞 단계로).
- **문서**: ADR-0010 결과 절(적용하는 때 셋, 링크 쓰는 법), DESIGN 17.4 재생기 구성 줄, CLAUDE.md 코드 지도, 로드맵(화면 목록에 [x], 남은 일 "다른 레슨에도 바로 가기", 다음 차례 5번은 페이지 교체), changelog, current-state.
- **확인**: 1440 교착 상태 목록, 412 영어 IP 조각화 목록 스크린샷(링크 모양은 다른 본문 링크와 같고 줄 끝에서 자연스럽게 꺾임). 관련 e2e 32개(바로 가기, 단계 주소, 세 레슨의 한국어와 영어, 두 뷰포트) 통과.
- **검증**: `npm run verify:full` 통과: Vitest 62 파일 682 시험, Playwright 344 통과 4 건너뜀(7.9분).

## 2026-12-16 - 네트워크 레슨 "IP 조각화와 MTU" (v0.39.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 1번. 포크가 `--network none` 컨테이너 안에 네트워크 네임스페이스로 만든 실험 망(A, 라우터 둘, B)에서 실험하고 본문, 퀴즈, 프레임 엔진(라우터가 쪼갬 7, 조각 잃음 10, DF 와 경로 MTU 10 단계)을 스크래치에 썼다. 실험: DF 를 끈 1500바이트가 MTU 576 링크에서 572, 572, 396 세 조각(같은 Identification, 오프셋 0, 69, 138), 가운데 조각을 버리면 약 32초 뒤 Time Exceeded 코드 1(첫 조각을 담음)과 `IpReasmTimeout`, `IpReasmFails`, DF 를 켠 TCP 는 Frag Needed mtu 576 을 받고 더 작은 세그먼트로 다시 보냄.
- **주장 재대조**: 포크가 받은 사본으로 주장 75건을 기계 대조하고 초안 문장 10곳을 고쳤다. 리드가 75건 모두를 원문 주소에서 web-fetch 로 다시 받아 대조해 모두 글자 그대로(RFC 791 ~ 1812 20건, RFC 2516 ~ 8900 32건, man7, 커널 문서, Oracle, GitHub 원본 23건).
- **장면** `src/animations/ipfrag/`: `layout.ts`(넓은 640 x 404, 좁은 400 x 602), `ipfrag-demo.tsx`. 노드 셋과 링크 둘(MTU 글자), 자리마다 패킷 칩(데이터 accent, ICMP 오류 danger, 잃은 조각 점선), 헤더 표(오프셋은 "8바이트 단위 (바이트)", 칸 x 는 세 시나리오 모든 단계를 함께 재 고정), A 상자(경로 MTU, MSS, 시각), B 의 다시 맞추기 막대(구멍 위 바이트 범위, 끝을 모르면 점선 테두리), 카운터 두 줄. 상자와 칩은 교착 상태 장면의 `stage-dl-*` 와 `stage-iso-chip` 을 쓰고 `globals.css` 에 `stage-ipf-*`(링크, 주소, 표 칸, 막대)만 더함. 표 머리 "오프셋(바이트)" 가 좁은 배치에서 넘쳐 "오프셋" 으로 줄이고 내용 칸의 ICMP 는 유형/코드만.
- **본문**: 장면 문단을 그림에 맞게 고쳐 씀(칩 색, 표, 오프셋 칸, 막대 점선). 시나리오 이름 "조각 하나 잃음" 을 "조각 잃음" 으로 줄임(엔진, 시험, 본문 목록, 계약 행 함께).
- **테스트**: 배치 시험 18(두 배치마다 상자 겹침, 노드 글자와 MTU 글자, 칩 자리, 표 칸, A 상자와 막대 글자, 카운터) + 엔진 15(포크). e2e 한국어(세 시나리오의 요약 글자, 칩 글자, 오프셋 칸, 구멍 범위, 퀴즈 1번)와 영어, 장면 겹침 목록, 두 배치 목록, 칸 안 검사에 `stage-ipf-cell`.
- **문서**: domain-contract NET-012(checked, 확인자 칸을 web-fetch 재대조와 장면과 실험의 차이로 고쳐 씀, 실험 메모 경로는 뺌), CASE-120 ~ 122, DESIGN 17.4 IP 조각화 장면, 로드맵("다음 차례" 4번에 해시 테이블), changelog, current-state. todo P3 의 틀린 항목("본문 칸 가로 넘침") 지움, v0.38.0 블록의 같은 문장 바로잡음.
- **확인**: 1440 조각 잃음 5, 6단계, DF 와 경로 MTU 4단계, 412 조각 잃음 5단계, DF 와 경로 MTU 6단계. e2e 스크린샷 두 뷰포트(상태 줄 레슨 38개).
- **검증**: `npm run verify:full`: verify 전부 통과(Vitest 62 파일 681 시험, build), Playwright 340 통과 4 건너뜀 2 실패(8.0분). 실패 둘은 새 한국어 시험의 퀴즈 보기 이름(보기 앞에 번호가 없고 `keepText` 가 "396 이고" 를 줄바꿈 없는 공백으로 붙임)을 잘못 쓴 것. 정규식을 `\s` 로 고치고 IP 조각화 시험 8개(두 뷰포트)를 다시 돌려 통과, 바뀐 spec 은 eslint, prettier, tsc 통과. 전체 e2e 는 다시 돌리지 않음(바뀐 것은 이 시험 하나).

## 2026-12-16 - 운영체제 레슨 "세마포어와 생산자 소비자" (v0.38.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 1번. 포크가 Temurin OpenJDK 21.0.13.1 컨테이너(`--network none`)에서 실험하고 본문, 퀴즈, 프레임 엔진(바른 순서 17, 뮤텍스 먼저 5, if 로 기다림 15 단계)을 스크래치에 썼다. 실험: 허가 3개에 100ms 작업 10개가 410ms, 주인 없는 `release` 두 번에 허가 3, 공정 모드는 비공정보다 얻은 횟수가 수백 배 적음, `mutex` 먼저인 버퍼는 세 번 모두 멈추는데 덤프에 교착 상태 보고가 없고 `findDeadlockedThreads` 는 null(Semaphore 의 Sync 는 `setExclusiveOwnerThread` 를 부르지 않음, `javap`), `if` 로 기다리면 5번 모두 `NoSuchElementException`, `while` 에 `notify` 는 칸 1에 셋 이상 또는 칸 2에 여섯이면 10번 모두 멈추고 `notifyAll` 과 Condition 둘은 모두 끝남, `ArrayBlockingQueue` 칸 2와 1024 의 100만 값 시간.
- **주장 재대조**: 주장 73개의 인용 102개를 원문 주소에서 받은 글자본과 기계 대조해 모두 그대로(공백, 합자, 굽은 따옴표만 맞춤, 바꾼 사본은 놓침으로 잡힘). 레슨의 실험 숫자를 lab 출력과 대조해 하나를 고침.
- **장면** `src/animations/semaphore/`: `layout.ts`(세마포어 시나리오 넓은 640 x 252, 좁은 400 x 548, if 로 기다림 넓은 640 x 298, 좁은 400 x 480), `semaphore-demo.tsx`. 스레드 칸, 상태 칩, 코드 줄, 상자는 교착 상태 장면의 `stage-dl-*` 를 함께 쓰고 `globals.css` 에 `stage-dl-state--blocked`(채우지 않은 warning 테두리)와 `stage-sem-*`(버퍼 칸, 값, 허가 숫자, 시각)만 더함. 포크 메모의 제안(WAITING 을 점선 칩으로)은 교착 상태 장면과 같은 색을 지키려고 따르지 않음.
- **본문**: 장면 문단에 쥔 것 칩, 다음 줄 막대, 실행한 줄 테두리, 판정 칩 설명을 더하고 "가운데 버퍼" 를 고침(if 로 기다림에서는 왼쪽 아래).
- **테스트**: 배치 시험 34(두 배치마다 칸 겹침, 코드와 예외 칩, 칸 머리, 버퍼, 세마포어 상자, 모니터 상자, 판정 칩) + 엔진 27(포크). e2e 한국어(세 시나리오의 요약 글자, 칩 글자, BLOCKED 칩 수, 예외 칩, 퀴즈 1번)와 영어, 장면 겹침 목록, 두 배치 목록, 칸 안 검사에 `stage-sem-value`. catalog 시험의 운영체제 레슨 수 14.
- **문서**: domain-contract OS-014(checked, 괄호 뒤 조사 셋 고쳐 씀), CASE-117 ~ 119, DESIGN 17.4 세마포어 장면, 로드맵, changelog, current-state.
- **확인**: 1440 뮤텍스 먼저 4단계, if 로 기다림 8, 14단계, 412 뮤텍스 먼저 4단계, if 로 기다림 8단계.
- **줄바꿈 사고**: 첫 `verify:full` 에서 CASE-025 가 모바일 본문의 "입니다." 를 갈라진 조각으로 잡았다. 원인은 점이 없는 긴 코드 `AbstractQueuedSynchronizer$ConditionObject`(42자) 로, `keepCode` 의 끊는 자리(점 뒤)가 없어 줄을 넘치고 뒤 마침표만 다음 줄로 밀렸다. 본문을 "`AbstractQueuedSynchronizer` 안의 클래스 `ConditionObject` (덤프에는 `$` 로 이어 붙여 나옴)" 로 고쳐 씀(두 언어). (v0.39.0 에서 바로잡음: 이때 todo P3 에 "본문 칸 안의 가로 넘침을 e2e 가 놓친다" 고 적었으나 틀렸다. 본문 문단은 `overflow-wrap: break-word` 라 긴 낱말도 칸 안에서 꺾여 본문 칸은 넘치지 않고, 이런 사고는 마침표 같은 뒤 조각이 홀로 밀리는 것이라 CASE-025 가 잡는다. 130쪽 모두 `main` 넘침 없음을 따로 재 확인. todo 항목은 지움.)
- **검증**: `npm run verify:full` 통과(두 번째): Vitest 60 파일 648 시험, Playwright 334 통과 4 건너뜀(7.7분). 모바일 semaphore-player 스크린샷 확인.

## 2026-12-16 - 묶음 페이지 요약 한 줄 (v0.37.1, PATCH: 공개한 화면 다듬기)

- **요청/피드백**: todo P2 "묶음 요약 문구". 두 레슨 포크(세마포어, IP 조각화)가 스크래치에서 도는 동안 저장소에서 한 일.
- **변경**: `GroupEntry.summary`(필수, 두 언어)와 `group(id, title, summary, children)`. 묶음 21개에 지금 레슨과 주제를 함께 담은 한 줄을 씀(예: 리눅스 "리눅스의 파일 시스템, 입출력, 프로세스, 서비스와 예약 작업"). `SectionPage` 는 맨 안쪽 묶음의 요약, 주제 페이지는 주제 요약을 같은 `page__lead` 자리에.
- **테스트**: catalog 시험 "묶음 id ... 두 언어 요약이 있다"(비지 않고 제목과 다름), e2e CASE-024 에 리눅스 묶음 페이지의 요약 글자. CASE-025 줄바꿈 검사가 모든 쪽, 세 폭에서 통과.
- **확인**: mobile-section 스크린샷(제목, 요약 두 줄, 레슨 6개).
- **검증**: `npm run verify:full` 통과: Vitest 58 파일 587 시험, Playwright 326 통과 4 건너뜀(7.5분).

## 2026-12-16 - 화면 기능 "애니메이션 단계 주소" (v0.37.0, MINOR: 새 화면 기능 완성)

- **요청/피드백**: 로드맵 "다음 차례" 4번(화면 > 애니메이션 단계 주소 공유), todo P4 의 같은 항목. v0.36.0 블록의 설계대로.
- **주소 꼴** (ADR-0010): `?s=<radiogroup 마다 고른 칸, - 로 이음>&step=<진행 막대 값>#anim-<쪽 안 재생기 차례, 1부터>`. 해석과 조립은 순수 함수 `src/lib/player/step-link.ts`(시험 6: 읽기, 이상한 값은 그 값만 버림, 조립과 되읽기).
- **적용** `src/components/player/step-link-dom.ts`: 재생기가 마운트될 때 seek 를 등록하고 figure 에 `anim-<k>` id 를 단 뒤 `applyStepLink`. 옵션 줄의 radio 단추를 묶음 차례로 눌러 시나리오를 맞추고(누를 때마다 figure 를 다시 찾아 key 로 다시 마운트되는 장면을 견딤), seek, scrollIntoView, 초점. 레슨 글(article)마다 적용한 주소를 WeakMap 에 기억해 시나리오를 바꿔도 다시 적용하지 않음. 장면 부품은 하나도 고치지 않았다.
- **복사 단추**: 조작 줄 끝 `.sh-tool`(16px 고리 아이콘 `IconLink`). `history.replaceState(null, "", 경로 + 꼴)` 뒤 `markApplied`, 클립보드 쓰기. 결과는 그 단계에 머무는 동안만 상태 칸에: "주소 복사함" 또는 클립보드를 못 쓰면 "주소 표시줄에 넣음"(헤드리스 브라우저는 권한이 없어 이쪽). 상태 칸에 `aria-live="polite"`.
- **문서**: ADR-0010(대안: 장면마다 시작 시나리오 속성, 모두 hash 에, useSearchParams), DESIGN 17.4 조작 줄과 17절 터치 줄, 사용법 레슨 조작 표(두 언어), CLAUDE.md ADR 목록과 코드 지도, 로드맵([x], 다음 차례 끝에 레슨 글 안 단계 주소 링크), changelog, current-state.
- **e2e**: "단계 주소: 시나리오와 단계를 주소로 열고, 복사 단추가 지금 단계 주소를 만든다 (ADR-0010)": cron 둘째 시나리오 3단계(초점, 화면 안, 시나리오를 바꿔도 다시 적용 안 함), 격리 수준 묶음 둘, 리눅스 디렉터리의 둘째 재생기만, 교착 상태 복사 단추와 다시 불러오기.
- **확인**: 1440 과 Pixel 7 에서 조작 줄(속도 선택 오른쪽 고리 단추, 터치에서 44px)과 상태 칸 글자.
- **검증**: `npm run verify:full` 통과: Vitest 58 파일 587 시험, Playwright 326 통과 4 건너뜀(7.6분). /omd:feel 의 Targets, States 축으로 단추를 직접 점검: 터치 44px(ADR-0009 토큰), 초점 테두리, 움직임 없음, 결과 글자는 상태 칸.

## 2026-12-16 - 운영체제 레슨 "교착 상태와 잠금 순서" (v0.36.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 1번. 포크가 Temurin OpenJDK 21.0.13.1 컨테이너(`--network none`)에서 실험하고 본문, 퀴즈, 프레임 엔진(반대 순서 6, 같은 순서 11, tryLock 17 단계)을 스크래치에 썼다. 실험: `synchronized` 판은 BLOCKED 와 waiting to lock, `ReentrantLock` 판은 WAITING (parking) 과 waiting for ownable synchronizer, 쥔 잠금은 `-l` 에서만, `findMonitorDeadlockedThreads` 는 `ReentrantLock` 판에서 null, 인터럽트는 `lockInterruptibly()` 만 풀어 줌, 출금 계좌 먼저 잠그기는 세 번 모두 멈추고 계좌 번호 순서는 100만 번씩 끝남, tryLock 물러서기는 고정 10ms 보다 무작위가 시한 넘김이 적음, OSTEP 의 Vector.addAll 예는 JDK 21 에서 재현되지 않음(`c.toArray()` 를 잠금 밖에서 부름).
- **주장 재대조**: web-fetch 셋. 오라클 문서와 소스 33건 가운데 31건 그대로, 2건은 주장 목록의 인용이 틀려 고침(Lock 문서 괄호, jcmd 를 권하는 문장의 판). OSTEP PDF 는 web-fetch 가 본문을 못 읽어 받은 PDF 를 `pdftotext` 로 뽑아 21건 대조: 모두 같음(18번은 작은 대문자 제목). 레슨 문장은 고칠 것 없음.
- **장면** `src/animations/deadlock/`: `layout.ts`(시나리오마다 높이: 넓은 640 x 256 또는 346, 좁은 400 x 460 또는 550), `deadlock-demo.tsx`(두 스레드 칸, 잠금 상자, 기다림 그래프와 칩 열), `globals.css` 의 `stage-dl-*`. tryLock 의 긴 줄이 칸 폭을 넘어 들여쓰기를 두 칸으로 줄이고 넓은 배치 칸을 244 로 넓힘. 다음 줄 막대를 글자 뒤에 그려 칸 안 검사(e2e)가 실행한 줄 바탕만 보게 함.
- **테스트**: 배치 시험 27(두 배치마다 칸 겹침, 코드 줄과 아래 줄, 칸 머리, 잠금 상자, 그래프 칩과 화살표 이름표, 크기) + 엔진과 퀴즈 시험(포크). e2e 한국어(세 시나리오의 요약 글자, 칩 글자, 고리 노드, 점선 화살표, 퀴즈 1번)와 영어, 장면 겹침 목록, 두 배치 목록, 칸 안 검사에 `stage-dl-code`. catalog 시험의 운영체제 레슨 수 13.
- **문서**: domain-contract OS-013(checked, 재대조 결과, 괄호 뒤 조사 둘 고쳐 씀), CASE-114 ~ 116, DESIGN 17.4 교착 상태 장면, 로드맵(교착 상태 [x], 다음 차례 끝에 포트와 소켓), todo P3, changelog, current-state.
- **단계 주소 공유 설계(다음 차례 4번, 코드 아직 없음)**: 주소 `?s=<radiogroup 마다 고른 칸 번호를 - 로 이음>&step=<단계>#anim-<쪽 안 재생기 번호, 1부터>`. 장면 35개가 모두 시나리오를 `useState(0)` 과 `role="radio"` 단추로 다루므로 장면은 고치지 않고 `StepPlayer` 가 처리: 마운트 때 자기 그림 번호를 세어 `id` 를 달고, 주소가 자기를 가리키면 옵션 줄의 radio 를 차례로 눌러 맞춘 뒤(장면이 `key` 로 다시 마운트되므로 모듈 수준 표로 이어 감) 단계로 옮기고 스크롤. 조작 줄 끝에 "이 단계 주소 복사" 단추(`history.replaceState` 후 클립보드, Next 는 replaceState 를 라우터와 맞춤).
- **확인**: 1440 반대 순서 4, 5 단계, tryLock 4, 5 단계, 412 반대 순서 5 단계, tryLock 4 단계(시나리오 단추 셋이 한 줄에 들어감).
- **검증**: `npm run verify:full` 통과: Vitest 57 파일 581 시험, Playwright 324 통과 4 건너뜀(7.7분). e2e 스크린샷 desktop, mobile deadlock-player 확인. 장면 부품은 기존 장면과 같은 칩, 칸 규칙이라 /omd:slop-audit, /omd:feel 은 다시 돌리지 않았다.

## 2026-12-16 - 운영체제 레슨 "cron 과 systemd timer" (v0.35.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 1번. 포크가 Ubuntu 26.04.1 컨테이너(systemd 259.9, cron 3.0pl1-200ubuntu1, faketime, OpenJDK 21, 스프링 7.1.0)에서 실험하고 본문, 퀴즈, 프레임 엔진(다음 실행 8, 날짜 두 칸 7, 꺼진 동안 8 단계)을 스크래치에 썼다.
- **주장 재대조**: web-fetch 넷으로 82개 모두 원문과 같음. 1번은 원문 뒤 "(see "Note" below)" 를 뺀 인용, 81번은 이어진 두 문단. 데비안 crontab(5) 칸 표의 일 0-31, 월 0-12 는 같은 쪽 예시 주석(1 - 31, 1 - 12)과 실험(일 0 거절)에 맞춰 레슨에서 1 ~ 31, 1 ~ 12 로 쓴다. 설명서와 관찰이 다른 곳(이름의 범위와 목록, SHELL 값)은 둘 다 적었다.
- **다듬기**: 한국어 단계 설명 다섯 개를 줄임(가장 긴 것 242자에서 179자로, 장면에 이미 보이는 식은 설명에서 뺌), 본문의 "잠자기(suspend) 는" 을 괄호 뒤 조사 없이 고쳐 씀, 파이프 레슨 링크 글자를 catalog 제목 "리눅스 파일 서술자와 파이프" 로 맞춤, 장면 단락을 새 장면에 맞게 다시 씀.
- **장면** `src/animations/cron/`: `layout.ts`(WIDE 640 x 250, NARROW 400 x 344, 높이는 세 그림 가운데 가장 긴 것), `cron-demo.tsx`(머리 줄 식 칩과 보조 글자 또는 전원 칩, 시나리오마다 다른 그림), `globals.css` 의 `stage-cron-*`. 처음 찍은 화면에서 셋을 고쳤다: 고정폭 칩의 O 가 0 처럼 보여 "맞음, 아님"(영어 ok, no) 낱말로, "*/15" 에도 "모두" 가 붙어 원문이 `*` 하나일 때만, 시간 축의 세로 선과 꺼진 구간이 줄 이름과 설정 글자를 가로질러 트랙 위아래 10 안에만 긋기.
- **테스트**: 배치 시험 19(두 배치마다 그림 높이, 머리 줄, 다음 실행 띠와 결과 줄, 달력과 범례, 시간 축 글자, 세로 표시와 글자 사이, 크기) + 엔진 시험(포크). e2e 한국어(세 시나리오의 요약 글자, 확인 칩, 찾은 실행, 도는 날 칸 수, stamp, 퀴즈 1번), 영어, 장면 겹침 목록 둘, 두 배치 목록, 칸 안 검사에 `stage-cron-expr-text`, `stage-cron-day`, `stage-cron-weekday`. catalog 시험의 리눅스 시스템 묶음 레슨 목록과 운영체제 레슨 수 12, 홈 표 시험의 리눅스 단원 줄(시스템 단원 두 줄).
- **문서**: domain-contract OS-012(checked, 재대조 결과), CASE-111 ~ 113(괄호 뒤 조사 고쳐 씀), DESIGN 17.4 cron 장면, 로드맵(cron [x], 화면 항목 중 이미 끝난 쪽 목차, 터치 크기, 검색 키보드 이동을 [x] 로, 다음 차례에 단계 주소 공유와 페이징 더함), todo P3(레슨 길이), changelog, current-state(NET-011 도 checked 목록에 더함).
- **고친 것(줄바꿈)**: 첫 `verify:full` 에서 줄바꿈 e2e(CASE-025)가 820px 의 "시:분:초" 갈라짐을 잡았다. 쌍점이 글자 사이에 끼면 Chromium 이 그 뒤에서 줄을 바꾼다. 글을 고치지 않고 `keepText` 가 조각 가운데 쌍점도 묶게 했다(`INNER_COLON`, 단위 시험 두 줄, ADR-0005 추가 결정, DESIGN 17.9). 홈 표 단위 시험도 시스템 단원 두 줄로 맞춤.
- **확인**: 1440 다음 실행 1, 7 단계, 날짜 두 칸 3, 6 단계, 꺼진 동안 5, 7 단계, 412 다음 실행 1, 7 단계, 날짜 두 칸 3 단계, 꺼진 동안 5, 7 단계 스크린샷.
- **검증**: `npm run verify:full` 통과: Vitest 55 파일 535 건, Playwright desktop, mobile 316 통과, 4 건 건너뜀(7.2m). 앞 두 판은 홈 표 단위 시험 1건과 줄바꿈 e2e 1건(820px 시:분:초)으로 실패해 고친 뒤 다시 돌림. 장면 스크린샷 1440, 412 의 세 시나리오와 e2e 의 mobile cron-player 를 직접 확인

## 2026-12-16 - 네트워크 레슨 "HTTPS 와 TLS 핸드셰이크" (v0.34.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 의 HTTPS 와 TLS. 포크가 도커 실험(nginx 1.29.8 과 OpenSSL 3.5.6 서버, OpenSSL 3.0.13 `s_client`, curl 8.17.0, OpenJDK 21.0.13.1, tcpdump)으로 본문, 퀴즈 6문항, 엔진(`frames.ts`: 시나리오 셋, 11, 8, 10단계, 레코드 길이를 메시지 길이에서 계산), 엔진 시험, 계약 행, 주장 목록 48개를 썼고 리드가 장면과 통합을 맡았다.
- **주장 재대조**: web-fetch 셋(RFC, OpenSSL 과 curl 문서, 자바 문서)과 후속 질의로 48개 모두 원문과 같음. 고친 것은 하나: RFC 8446 부록 D.4 의 클라이언트 change_cipher_spec 문장에는 "If not offering early data" 조건이 붙어 두 언어 본문에 서버와 클라이언트가 이 레코드를 넣는 자리를 조건과 함께 적었다.
- **본문과 단계 설명 다듬기**: 한국어 단계 설명에서 닫는 괄호 바로 뒤에 붙은 조사를 모두 고쳐 쓰고(예: "ClientHello(324바이트) 를"), 바뀌는 값 뒤의 받침 따라 바뀌는 조사를 피함(평균 117자에서 113자). 엔진 시험에 괄호 뒤 조사 검사를 더함. 본문 다섯 곳의 같은 문제를 고치고 장면 설명 문단을 실제 장면에 맞춤. 영어 신뢰 저장소 표시 이름을 "the OS default roots" 로 줄임(좁은 배치 제목 줄에 들어가게).
- **장면** `src/animations/https/`: `layout.ts`(WIDE 640 x 480: 왼쪽 열 클라이언트 카드와 검사 칸, 가운데 사다리, 오른쪽 열 서버 카드와 사슬 칸, 아래 띠. NARROW 400 x 752: 사다리 전체 폭, 카드 둘 나란히, 검사 칸과 사슬 칸은 전체 폭 가로 배치로 바꿔 800 에서 줄임. 장면 글자 표, 칩 폭, 사다리 이름표, 왕복 경계 자리, 범례 자리, 칩 흘려 넣기), `https-demo.tsx`(사다리, 끝점 카드, 검사 칸, 사슬 칸, 엿보는 쪽 띠, 두 배치). 색 글자는 쓰지 않고 칩으로(DESIGN 17.4). CSS `stage-https-*`.
- **고친 것(e2e)**: 왕복 경계 이름 "왕복 1" 이 경계 뒤 ChangeCipherSpec 이름과 겹침: 경계 간격 12 를 16 으로, 이름을 사다리 오른쪽 4분의 1 자리로.
- **테스트**: 엔진 시험(포크, 괄호 뒤 조사 검사 더함) + 배치 시험 24(두 배치마다 칸 겹침, 사다리 줄 이름과 끝 글자, 왕복 경계, 범례, 카드, 검사 칸, 사슬 칸, 띠 칩 줄 수, 크기). e2e: 한국어 시나리오 셋(CASE-108 ~ 110) + 퀴즈, 영어 믿을 수 없는 인증서 6단계, 장면 목록과 두 배치 목록, 칩 글자 상자 검사 클래스.
- **문서**: domain-contract NET-011(checked, 재대조 결과), CASE-108 ~ 110, DESIGN 17.4 HTTPS 장면, 로드맵(HTTPS [x]), changelog, current-state.
- **확인**: 1440 TLS 1.3 10단계(왕복 1, 엿보는 쪽 칩 7개), 1440 믿을 수 없는 인증서 6단계(읽지 않음 두 줄, 경고 칩, 사슬 실패와 끊긴 곳), 412 TLS 1.2 9단계(왕복 둘, 세션 키 범례, 인증서 이름 칩).
- **검증**: `npm run verify:full` 통과: Vitest 53 파일 493 건, Playwright desktop, mobile 308 통과, 4 건 건너뜀(7.3m). 장면 스크린샷 1440 의 TLS 1.3 10 단계, 믿을 수 없는 인증서 6 단계, 412 의 TLS 1.2 9 단계와 e2e 의 mobile https-player 를 직접 확인

## 2026-12-16 - 단계 설명과 퀴즈 해설의 줄바꿈 검사, 재생기 키 안내 (v0.33.2, PATCH: 공개한 화면 다듬기와 결함 고침)

- **요청/피드백**: todo P3 둘. "줄바꿈 e2e(CASE-025)는 재생기의 첫 단계 설명과 답하기 전 퀴즈만 본다", "재생기 키보드 조작을 화면에 안내 (지금은 버튼 툴팁만)". 사용자 피드백(SMTP 가 SMT / P 로 갈림) 뒤 세운 줄바꿈 검사를 단계마다 바뀌는 글까지 넓힘.
- **검사 넓힘** `e2e/smoke.spec.ts`: `findBrokenWords` 에 `{ root }` 와 `{ player }` 선택지. `player` 는 페이지 안에서 진행 막대 값을 바꾸고 `aria-valuetext` 가 바뀔 때까지 기다리며 모든 단계 설명을 본다(단계마다 Playwright 왕복이면 10분이 넘어 첫 판을 멈추고 고침). 새 시험이 모든 레슨, 모든 시나리오(옵션 단추는 다시 센다: MVCC 장면은 단추 묶음이 둘), 1440, 820, 휴대폰에서 단계 설명과, 문항마다 답한 뒤의 퀴즈 칸을 본다. 두 프로젝트 4.0분.
- **찾은 결함과 고침**: 영어 다익스트라 퀴즈에서 틀렸을 때의 "Wrong. The answer is ..." 문구가 정답 보기 글을 `keepText` 없이 담아 `A->C->B` 가 1440 에서 두 줄로 갈림. `quiz.tsx` 가 그 문구도 `keepText` 로 그린다. 단계 설명에서는 갈린 낱말이 없었다.
- **키 안내** `step-player.tsx`: 상태 줄의 상태 칸과 단계 칸 사이에 `.anim__keys`(`aria-hidden`, 단추 이름에 키가 이미 있다), `globals.css` 에서 `.anim:focus-within` 일 때만 보이고 `(pointer: coarse)` 에서는 숨김. 문구는 `messages.ts` 두 언어. 사용법 레슨 조작 표의 재생 줄에 스페이스바, 표 아래에 초점 설명. DESIGN 17.4 키보드 줄.
- **테스트**: e2e 둘(모든 단계 줄바꿈, 키 안내: 넓은 화면은 무대를 누르면 보이고 한 줄에 다 들어가며 제목을 누르면 사라짐, 휴대폰은 보이지 않음). domain-contract CASE-025 에 넓힌 범위.
- **확인**: 1440 OSI 재생기 상태 줄 스크린샷(정지 | 스페이스바 재생, 좌우 화살표 한 단계, Home 처음 | 단계 0 / 14).
- **검증**: `npm run verify:full` 통과(Vitest 443, e2e 300 passed, 4 skipped, 7.0분). 첫 판에서 예전 줄바꿈 시험(모든 페이지 x 세 폭)이 새 모든 단계 시험과 함께 돌며 2분 제한을 넘어 제한을 5분으로 늘렸다(혼자 47초).

## 2026-12-16 - 검색 결과 키보드 이동 (v0.33.1, PATCH: 공개한 화면 기능 다듬기)

- **요청/피드백**: todo P3 "검색 결과 키보드 이동(위아래 화살표). 지금은 Tab 으로만 이동". 다음 레슨 둘(HTTPS 와 TLS, cron 과 systemd timer)은 포크가 초안을 쓰는 동안 리드가 처리.
- **수정** `src/components/shell/site-nav.tsx`: 검색칸에서 아래 화살표는 첫 결과 링크로, Enter 는 첫 결과 열기. 결과 목록의 키 처리 하나가 위아래 화살표, Home, End 로 이웃 링크에 초점을 옮기고(준비 중 결과는 링크가 아니라 건너뜀), 첫 결과의 위 화살표와 결과의 Esc 는 검색칸으로. 검색칸 툴팁 문구(`messages.ts` 두 언어)와 사용법 레슨의 조작 표에 위아래 화살표, Enter, Esc 줄.
- **테스트**: e2e "검색 결과는 위아래 화살표로 옮겨 다니고 검색칸의 Enter 는 첫 결과를 연다"(넓은 화면, "리눅스" 결과에서 아래, 아래, End, Home, 위로 검색칸, Esc 로 검색칸 그대로 검색어 유지, Enter 로 `/learn/os/linux/`).
- **문서**: todo P3 항목 지움, changelog.
- **확인**: 412 사용법 조작 표 스크린샷("아래, 위 화살표" 가 두 줄로 갈려 "위아래 화살표" 로 고침).
- **검증**: `npm run verify:full` 통과(Vitest 443, e2e 296 통과 4 건너뜀: 새 키보드 시험은 휴대폰에서 건너뜀).

## 2026-12-16 - 데이터베이스 레슨 "잠금과 교착 상태" (v0.33.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 의 잠금과 교착 상태. 포크가 PostgreSQL 17.12, MySQL 8.4.13 도커와 자바(JDBC, 스프링 7.1.0, Hibernate 6.6.59 와 7.4.18) 실험으로 본문, 퀴즈 6문항, 엔진(`frames.ts`, 시나리오 셋, 10단계씩), 엔진 시험, 계약 행, 주장 목록을 썼고 리드가 장면과 통합을 맡음.
- **주장 재대조**: web-fetch 로 문서 주장 52개(PostgreSQL 문서와 소스, JLS, ThreadMXBean, 스프링, Jakarta, Hibernate)가 원문과 같음을 확인. MySQL 8건은 문서 다섯 쪽으로 대조해 일치(오류 `3572` 문구만 관찰). 본문 고침: "`tuple` 잠금은 줄의 맨 앞" 을 관찰에서 나온 풀이로 낮춤, "MySQL 문서와 대조하지 못했다" 를 지우고 MySQL 문서 출처를 더함, 장면 설명 문단을 실제 장면에 맞춤(시작 전 상태, 칸 아래 기다림 칩, 답의 `ERROR 40P01`, 시각이 실험 표와 같은 것은 교착 상태 시나리오뿐).
- **장면** `src/animations/locks/`: `layout.ts`(WIDE 640 x 390 세 칸, NARROW 400 x 502, 오류 줄 접기 `wrapLine`, `errorRows`: psql 처럼 DETAIL 둘째 줄은 맨 앞부터), `locks-demo.tsx`(시각 칩, 트랜잭션 칸, 행 카드, 대기 그래프 곡선과 화살촉, 검사 결과 칩, 오류 상자). 장면 바탕 위 `danger`, `success`, `warning` 글자는 대비가 1.8 ~ 2.2 : 1 이라 기다림, 고리, 검사 결과를 색 면 위 흰 글자 칩으로 바꿈.
- **테스트**: 엔진 시험(포크) + 배치 시험 7(줄 접기 둘, 두 배치마다 칸 겹침, 트랜잭션 칸 글자와 칩, 행 카드, 그래프, 오류 상자 줄 수). e2e: 한국어 시나리오 셋(CASE-105 ~ 107) + 퀴즈, 영어 교착 상태 7단계, 장면 목록과 두 배치 목록, 상자 안 글자 검사에 시각 칩.
- **문서**: domain-contract DB-006(checked, 재대조 결과와 관찰만인 두 가지 적음), CASE-105 ~ 107, DESIGN 17.4 잠금 장면, 로드맵(잠금 [x], 다음 차례 끝에 WAL 과 장애 복구), todo P3(관찰만인 두 가지, 좁은 오류 상자 빈자리).
- **확인**: 1440 교착 상태 7단계(오류 상자 세 줄), 412 교착 상태 6단계(고리), 영어 기다리기 6단계(고리 없음), e2e `locks-player` 두 뷰포트 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 443, e2e 295 통과 3 건너뜀). mobile `locks-player` 스크린샷 확인.

## 2026-12-16 - 네트워크 레슨 "ICMP 와 ping, traceroute" (v0.32.0, MINOR: 새 레슨 공개)

- **요청/피드백**: 로드맵 "다음 차례" 의 ICMP. 포크가 도커 실험 망(A, R1, R2, B, 가운데 링크 MTU 1400)에서 관찰하며 본문, 퀴즈, 엔진, 엔진 시험, 계약 행, 주장 목록 62개를 썼고 리드가 장면과 통합을 맡았다.
- **주장 재대조**: web-fetch 넷(RFC 792 와 1122, RFC 1812 와 나머지 RFC, 매뉴얼과 마이크로소프트 문서, 커널 소스와 자바)으로 62개를 원문과 다시 맞춤. 55개 같음, 7개 고침: 브로드캐스트 폭풍(본문은 이미 "될 수 있다", 목록만 틀림), Echo 데이터를 전부 돌려주되 조각내기 없이 못 보낼 때만 잘라 냄(RFC 1122 3.2.2.6), 576바이트 담기에서 Parameter Problem 이 바꾼 칸을 가리키면 되돌림(RFC 1812 4.3.3.5), 우선순위 6 또는 7 은 네 유형에 SHOULD(4.3.2.5), 새 상대는 토큰 0 에 마지막 시각을 60초 앞당겨 첫 계산에서 가득 참(`inet_getpeer`), 자바는 원시 소켓을 만들지 못할 때만 TCP 포트 7(`isReachable0`), RFC 1191 의 10분 권장은 3절. 도커 문서로 확인하지 않은 "도커가 정한 `ping_group_range`" 는 "기본값과 달리" 로 낮춤.
- **장면** `src/animations/icmp/`: `layout.ts`(WIDE 640 x 374, NARROW 400 x 480, 칩 위치, 터미널 줄 접기 `wrapTerm`: 쉼표 뒤를 먼저, "=" 양옆은 붙임), `icmp-demo.tsx`(망 줄과 링크 MTU, 지나는 링크 가운데의 패킷 칩과 화살촉, 지금 패킷 상자 세 칸, 버림 꼬리표, A 의 터미널과 홉 꼬리말, 경로 MTU 기억). 라우터 주소 정렬은 IP 헤더 장면의 `.stage-node-addr`(가운데 정렬)가 파일 뒤쪽에 있어 처음에 지고 상자 밖으로 나갔다: 선택자를 `.stage-node-addr.stage-icmp-addr--start` 로 올림. 포크의 한국어 단계 설명은 "~다" 체였는데 최근 장면(systemd, 경쟁 상태)처럼 "~니다" 로 바꿈. 본문의 애니메이션 문단을 장면에 맞게 다시 씀.
- **테스트**: 엔진 시험(포크, 12) + 배치 시험 13(줄 접기 셋, 두 배치마다 망 줄, 세로 순서, 칩, 상자 칸 글자, 터미널 줄 수와 꼬리말). e2e: 한국어 시나리오 셋(CASE-102 ~ 104) + 퀴즈, 영어 경로 MTU 끝, SCENE_PAGES 두 언어, 두 배치 배율 목록, 상자 넘침 검사에 버림 꼬리표.
- **문서**: domain-contract NET-010(checked, 재대조 결과 적음), CASE-102 ~ 104, DESIGN 17.4 ICMP 장면, 로드맵(ICMP [x], 다음 차례에 IP 조각화와 MTU), todo P3(윈도우 명령, ICMPv6, `traceroute -T` 관찰 안 함).
- **확인**: 1440 traceroute 4, 10단계와 경로 MTU 3단계, 412 traceroute 2(버림 꼬리표, 담긴 TTL 1), 10, 15단계와 영어 경로 MTU 6단계 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 404, e2e 287 통과 3 건너뜀). mobile `icmp-player` 스크린샷 확인.

## 2026-12-16 - 코드 패널의 접힌 줄 내어쓰기 (v0.31.2, PATCH: 재생기 다듬기)

- **요청/피드백**: todo P3. 넓은 화면의 왼쪽 코드 칸(약 41자)에서 BFS 1, 2번 줄처럼 긴 줄이 접히면 다음 줄이 들여쓰기 없이 맨 앞에서 시작하고, 줄 번호는 두 줄 가운데에 떠 있었다.
- **수정**: `code-panel.tsx` 가 줄마다 앞 공백 수를 `--indent` 로 넘기고, `globals.css` 의 `.code-lines__text` 가 `padding-inline-start: indent + 4ch`, `text-indent: -(indent + 4ch)` 로 내어쓴다(첫 줄은 제 공백으로 들여쓰고 접힌 줄은 들여쓰기 + 4칸, 자바의 이어 쓰기 들여쓰기처럼). 행은 `align-items: first baseline`, 번호와 글자의 줄 높이를 행 높이(22px)로 두어 번호가 첫 줄 옆에 온다. 한 줄짜리 행 높이는 그대로 22px.
- **문서**: DESIGN 17 코드 패널 줄, todo P3 항목 지움.
- **확인**: 1440 BFS 코드 패널 스크린샷(1번 줄 `s) {` 가 4칸, 2번 줄 `ArrayDeque<>();` 가 6칸에서 시작, 번호는 첫 줄 옆).
- **검증**: `npm run verify:full` 통과(Vitest 379, e2e 279 통과 3 건너뜀).

## 2026-12-16 - OSI 장면의 좁은 배치 (v0.31.1, PATCH: 공개한 장면 다듬기)

- **요청/피드백**: todo P2(ADR-0008)의 마지막 남은 코드 패널 없는 장면. 688 단위라 휴대폰에서 1배 + 가로 스크롤이었고, 두 더미 사이 PDU 가 392 까지 넓어져 좁은 배치가 가장 까다로웠다.
- **수정** `src/animations/osi-layers/`: `layout.ts` 에 `OsiLayout` 과 WIDE(기존 값 그대로), NARROW(400 x 626). 좁은 배치는 두 더미(칸 폭 176)를 위에 나란히, 매체 선을 그 아래, PDU 를 그 아래 전체 폭 띠에 고정 높이로 둔다(지금 계층은 더미의 칸 색으로). `placePdu`, `calloutLeft` 는 배치를 받고 기본값은 WIDE 라 기존 시험과 호출이 그대로. 장면 부품은 `Stack`, `Callout`, `ByteStrip`, `Legend`, `OsiStage` 가 배치를 받아 두 번 그린다. 영어 말풍선 하나("DH, DT: read what the sender's layer 2 added, then remove", 388)가 띠 폭 384 를 넘어 "read and remove what the sender's layer 2 added" 로(375). 계층 칸 글자 기준선을 이름 14 -> 13, 예 28 -> 29 로: 휴대폰 e2e 의 겹침 검사가 두 글자 상자를 2.5px 겹침으로 잡음(넓은 배치도 1.6px 로 경계에 붙어 있었음).
- **테스트**: 배치 시험에 좁은 배치 하나(두 더미와 묶음 틀이 그림 안에서 겹치지 않음, 칸 글자 폭, 매체 선과 띠와 범례 순서, 모든 단계의 PDU, 말풍선, 구성 줄, 바이트 표 폭). e2e: OSI 레슨의 묶음 틀 이름, 말풍선, 바이트 표 찾기에 `:visible`, 두 배치 배율 목록에 OSI, 한 배치 장면 검사는 남은 장면이 없어 "688 넓은 배치는 넓은 화면 1.2배 이상" 검사로 바꿈. 스페이스바 시험은 진행 막대에 초점을 줄 때 브라우저가 막대까지 내려 주는 것(휴대폰의 긴 좁은 배치)을 Space 의 스크롤로 잡아, 초점을 준 뒤 위치를 기준으로 재게 고침.
- **문서**: DESIGN 17.4 OSI 좁은 배치와 일반 규칙(코드 패널 없는 장면은 모두 두 배치), ADR-0008 결정 5 에 완료 표시, todo P2 의 "좁은 배치로 옮기기" 지움.
- **확인**: 412 한국어 TCP/IP 3단계(4계층 세그먼트), 1단계(6계층 바이트 표), 7단계(매체), 영어 OSI 그대로 9단계(가장 넓은 프레임 384), 1440 3단계(넓은 배치 그대로) 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 379, e2e 279 통과 3 건너뜀). mobile `osi-player` 스크린샷 확인.

## 2026-12-15 - 운영체제 레슨 "경쟁 상태와 뮤텍스" (v0.31.0, MINOR: 새 레슨 공개)

- **초안**: 포크가 저장소 밖에서 쓴 MDX 두 언어, 퀴즈 6문항, 프레임 생성(`RaceMachine`: 스레드 둘, count 하나, 잠금, 순서표대로 한 명령씩)과 시험 16개, 규칙 줄과 사례 줄, 장면 명세를 받음. 포크는 JLS 17장, 14.19, 8.3.1.4, JVMS 6장, 자바 21 API 문서, 자바 튜토리얼, POSIX pthread_mutex_lock, futex(7), futex(2) 원문을 받아 읽고, 일회용 컨테이너(eclipse-temurin:21-jdk, OpenJDK 21.0.13.1, 네트워크 없음)에서 `javap -c`, 두 스레드 백만 번 증가(그냥 int, volatile, synchronized, ReentrantLock, AtomicInteger, 서로 다른 객체의 synchronized, `-Xint`, CPU 하나, CAS 실패 횟수)를 돌림.
- **web-fetch 재대조**: 주장 57개를 두 묶음(JLS, JVMS, 튜토리얼 25개 / API, POSIX, man7 32개)으로 나눠 다시 받아 대조. 모두 원문과 같음. 48번(뮤텍스 종류 표)은 RECURSIVE 다시 잠그기 칸이 "recursive (see below)" 인 것만 다름(뜻 같음). 42번의 `merge` 쪽은 web-fetch 가 잘려 읽지 못해 포크가 받아 둔 ConcurrentHashMap 문서 원문에서 "The entire method invocation is performed atomically." 를 직접 확인. 리드가 고친 것: JIT 문단의 "레지스터에 두는" 은 문서에 없는 말이라 "필드를 덜 자주 읽고 쓰는 최적화도 가능" 으로 줄이고 이 실험에서 어떤 최적화였는지 확인하지 않았다고 적음.
- **장면** `src/animations/race/`: 명세의 "스레드 칸마다 코드 줄 목록" 은 가장 긴 CAS 줄(41자)이 칸 폭을 넘어, 코드를 한 벌만 두고 스레드마다 다음 줄 칩(T1 왼쪽, T2 오른쪽, 자바로 치면 스레드마다 가진 프로그램 카운터)을 붙이는 모양으로 바꿈. `layout.ts` WIDE 640(T1 | count | T2 한 줄, 가로 화살표) / NARROW 400(코드 12px, T1 / count / T2 위아래, 세로 화살표), 높이는 시나리오마다. `race-demo.tsx`: 방금 실행한 줄 테두리, 칩은 줄을 옮길 때 스프링, 상태 색(준비 stage-viewer, 실행 accent, 멈춤 warning, 끝 success), 읽기와 쓰기 화살표(실패한 CAS 는 danger 점선), 잠금 상자(주인, 기다리는 줄), CAS 결과 상자. `frames.ts` 에 줄의 명령을 돌려주는 `opAt` 를 더함. CSS `stage-race-*`.
- **테스트**: 포크 시험 16개 + 배치 시험 18개(두 배치: 코드와 칩이 폭 안, 칸 안 글자, 칸 순서와 겹침, 끝난 증가 글자, 화살표 이름표가 칸 사이, 칩 줄, 잠금과 CAS 상자 글자). e2e 한국어(끼어들기 2단계와 끝의 잃은 증가 1, 뮤텍스 3, 6단계와 끝, CAS 4단계 실패, 퀴즈 1번), 영어(CAS 끝), SCENE_PAGES, 두 배치 배율 목록, 상자 검사 목록에 세 클래스. catalog 시험의 운영체제 레슨 수 11.
- **문서**: domain-contract OS-011(checked), CASE-099 ~ 101. DESIGN 17.4 경쟁 상태 장면. 카탈로그 운영체제에 `sync`(동기화) 묶음을 프로세스 다음에. 로드맵 경쟁 상태 [x], ICMP [~](포크 초안 작성 중), 다음 차례에 교착 상태와 잠금 순서, 세마포어와 생산자 소비자. 레슨의 애니메이션 문단을 실제 장면(코드 한 벌과 칩, 화살표)에 맞춤.
- **확인**: 1440 뮤텍스 3단계, CAS 4단계, 412 한국어 뮤텍스 3단계, 영어 끼어들기 끝 스크린샷.
- **검증**: `npm run verify:full` 첫 실행에 통과(Vitest 378, e2e 279 통과 3 건너뜀). mobile `race-player` 스크린샷 확인. 그 뒤 포크 시험의 금지 글자 정규식을 \u 표기로만 바꾸고(같은 뜻) 경쟁 상태 시험 34개, prettier, eslint 다시 통과.

## 2026-12-15 - 리눅스 경로와 권한 장면의 좁은 배치 (v0.30.1, PATCH: 공개한 장면 다듬기)

- **요청/피드백**: todo P2(ADR-0008)의 남은 코드 패널 없는 장면 셋 가운데 리눅스 경로와 권한. 휴대폰에서 1배 + 가로 스크롤이라 장면 오른쪽(마운트 표, 상태 글자)을 밀어야 보였다.
- **수정** `src/animations/linux-paths/`: `layout.ts` 를 `PathsLayout` 의 WIDE(640 x 384)와 NARROW(400 x 672) 두 값으로. 좁은 배치는 나무를 전체 폭으로, 마운트 표는 나무 아래(제목 y 404), 지금 상태 셋은 이름표와 값을 한 줄에(값 x 124) 설명은 아래 줄. `mountLink(l, ...)` 는 골(gutterX)을 따라 내려가고 넓은 배치만 표 쪽으로 한 번 더 꺾는다. 장면 부품은 두 배치를 함께 그린다.
- **수정** `src/animations/linux-permissions/`: 접근 검사 `AccessLayout` WIDE(640 x 254)와 NARROW(400 x 416): 프로세스와 연 경로 두 줄, 경로 칸마다 두 줄 카드(1줄 경로와 소유자:그룹, 2줄 모드 칸과 상태), 판단 세 칸은 세로로. 숫자 모드 `ModeLayout` WIDE(520)와 NARROW(400): 줄 이름표를 비트 칸 위 줄로, 줄 높이 48. 높이 공식은 두 배치 모두 `rowY + rows * rowH + 4`.
- **테스트**: 경로 장면 배치 시험을 두 배치로(나무 글자와 강조 막대가 골 왼쪽, 마운트 표 열이 서로와 그림 끝 안, 지금 상태 설명 줄이 그림 안, 좁은 배치는 표가 나무 아래이고 지금 상태가 표 아래). 권한 장면도 두 배치(카드 안 테두리, 상태 글자 두 언어, 판단 칸 세로 쌓기, 좁은 배치 이름표가 비트 칸 위). e2e 는 보이는 쪽만 찾도록 `:visible`, 두 페이지를 두 배치 배율 목록으로(리눅스 경로는 한 배치 목록에서 뺌).
- **문서**: DESIGN 17.4 두 장면의 좁은 배치, todo P2(남은 것은 OSI 688 하나).
- **확인**: 412 한국어 USB 끝 단계, 412 영어 마운트 2단계, 1440 /proc/self 3단계(넓은 배치 그대로), 412 권한 소유자 묶음만 4단계, 412 영어 umask 033 끝, 1440 권한 길목에서 막힘 3단계 스크린샷.
- **검증**: 첫 `npm run verify:full` 은 Vitest 344 통과, e2e 1건 실패(OSI 영어 테스트가 React 가 붙기 전에 막대를 옮겨 장면이 그대로, 이번 변경과 무관한 경쟁). 리눅스 영어 테스트처럼 `toPass` 로 다시 옮기게 고치고 같은 빌드에서 `npm run e2e` 다시 실행: 271 통과 3 건너뜀. mobile `umask-player` 스크린샷 확인.

## 2026-12-15 - 운영체제 레슨 "systemd 와 유닛" (v0.30.0, MINOR: 새 레슨 공개)

- **초안**: 포크가 저장소 밖에서 쓴 MDX 두 언어, 퀴즈 6문항, 규칙 줄과 사례 줄, 장면 명세를 받음. 포크는 freedesktop.org 매뉴얼(systemd 262)과 cgroups(7), 스프링 부트 문서를 받아 읽고, 일회용 컨테이너(Ubuntu 26.04.1, systemd 259.9, OpenJDK 21.0.13.1, 네트워크 없음)에서 시작 순서, 다시 시작과 시작 횟수 제한, KillMode, TimeoutStopSec 초과, JVM 의 143 과 SuccessExitStatus=143 을 관찰. 초안의 자바 버전 "21.0.13" 을 21.0.13.1 로.
- **web-fetch 재대조**: 주장 27개. 고친 것: 유닛 종류 열한 가지를 세는 문서는 systemd.unit(5) 가 아니라 systemd(1), 적재 경로 표는 "셋 사이의 우선"(전체 목록에는 생성기, 임시 유닛, /usr/local/lib 경로가 더 있음), `Type=simple` 이 기본값인 조건에 `BusName=` 과 자격 증명, `After=` 가 기다리는 시작 완료는 "시작 명령이 모두 실패하거나 성공을 알린 때"(실패해도 기다림이 끝나므로 `Requires=` 가 필요), network-online.target 은 "네트워크 연결이 꼭 있어야 하는 유닛" 에 권하는 문장으로. web-fetch 요약으로만 확인된 주장(드롭인으로 의존은 더하기만, daemon-reload 가 의존 나무를 다시 만듦, 커널 명령줄 3, 5, ACTIVE 상태 여덟 가지, fork 의 cgroup 상속)은 포크가 받아 둔 매뉴얼 원문 텍스트에서 직접 확인.
- **장면** `src/animations/systemd/`: `frames.ts` 는 포크가 이어서 쓴 작은 엔진(After= 순서로 작업을 풀고 target 은 Wants= 에 After= 를 더함, Restart=on-failure 와 StartLimit 계산, 멈춤의 SIGTERM, TimeoutStopSec, SIGKILL, SuccessExitStatus 판정)과 시험 22개. 리드가 `layout.ts`(WIDE 640: 머리글 있는 표 한 줄씩 / NARROW 400: 유닛 두 줄 카드, 칸 앞 흐린 이름표, SUB 는 systemctl status 처럼 괄호, failed 는 Result), `systemd-demo.tsx`(명령 줄, ACTIVE 칩 색, 바뀐 칸 hover-edge, 의존 칩, 10초 시작 띠와 거절 X, cgroup 상자와 훅 칸, 기다림 막대, 접는 저널), CSS `stage-sd-*` 를 씀. 그림 높이는 시나리오마다(바꾸면 재생기를 새로 그림) 저널 아래까지로 해 빈 자리를 줄임. 설정 이름 "훅 10초 + TimeoutStopSec=3s" 는 휴대폰에서 고르기 칸이 두 줄로 갈라져 "TimeoutStopSec=3s" 로 줄이고 레슨 문장에 세 이름을 적음.
- **테스트**: 배치 시험 21개(줄 칸 폭, 머리글, 칸과 칩 글자, 명령 줄, 의존 칩, 띠 틱 간격, cgroup 상자 안, 기다림 막대 글자, 저널 줄과 접은 줄 수, 세로). 처음에 둘을 잡음: 넓은 배치의 기다림 막대 이름표와 값이 겹침(cgroup 상자 300 -> 280), 빈 cgroup 글자와 영어 훅 글자가 칸을 넘음("(비어 있음)", 훅 칸 172). e2e 한국어(시작 순서 3, 6단계, 죽으면 다시 12단계, 멈추기 TimeoutStopSec=3s 와 없음의 끝, 퀴즈 1번), 영어(죽으면 다시 끝), SCENE_PAGES, 두 배치 배율 목록, 상자 검사 목록에 세 클래스. catalog 시험의 리눅스 레슨 목록과 운영체제 레슨 수(10).
- **문서**: domain-contract OS-010(checked), CASE-096 ~ 098. DESIGN 17.4 systemd 장면. 카탈로그 리눅스에 `system` 묶음(윈도우와 같은 이름) 새로. 코드 블록 LANGS 에 ini. 로드맵 systemd [x], 다음 차례 경쟁 상태, 잠금, ICMP, HTTPS, cron 과 systemd timer. 리눅스 시그널, 윈도우 서비스 레슨에서 잇는 문장.
- **확인**: 1440 시작 순서 3단계, 죽으면 다시 12단계, 멈추기 TimeoutStopSec=3s 끝, 412 한국어 시작 순서 6단계, 영어 죽으면 다시 12단계, 한국어 멈추기 1단계 스크린샷.
- **검증**: 첫 verify:full 은 Vitest 1건 실패(`home-table.test.ts` 가 리눅스 묶음 4개를 기대, 시스템 묶음 더해 5개로 고침). 둘째 `npm run verify:full` 통과(Vitest 340, e2e 271 통과 3 건너뜀). mobile `systemd-player` 스크린샷 확인. 포크 시험의 금지 글자 정규식을 \u 표기로 바꿈.

## 2026-12-15 - 네트워크 레슨 "HTTP 요청과 응답" (v0.29.0, MINOR: 새 레슨 공개)

- **초안**: 포크가 저장소 밖에서 쓴 MDX 두 언어, 퀴즈 6문항, 프레임 생성과 시험(5개), 규칙 줄과 사례 줄, 장면 명세를 받아 리드가 장면과 통합을 맡음. 포크는 원문(RFC 9110, 9111, 9112, 9113, 9114, 5789, 6265, 6585, 6838, 8259, 3986, 자바 21 문서, nginx 문서와 소스, curl 매뉴얼)을 받아 읽고 nginx 1.29.8 컨테이너에 curl, bash `/dev/tcp`, busybox nc 로 보내 응답 바이트를 관찰, 자바 코드는 OpenJDK 21.0.13.1 에서 실행.
- **web-fetch 재대조**: 주장 26개. 고친 것: 501 과 405 는 SHOULD(9.1절)이고 405 의 `Allow` 만 MUST(10.2.1절), 리다이렉트를 따라갈 때 구현이 만든 `Host` 같은 헤더는 바꾸고 호출한 쪽이 붙인 `Authorization`, `Cookie` 는 빼는 것을 "고려"(15.4절의 3단계), obs-fold 금지에는 `message/http` 예외. web-fetch 가 15.5절에서 잘려 읽지 못한 15.5.2(401 의 WWW-Authenticate MUST), 15.5.5(404 는 있음을 밝히지 않을 때도), 15.5.6(405 의 Allow MUST)은 포크가 rfc-editor 에서 받아 둔 원문 텍스트에서 직접 확인. 초안의 자바 버전 "21.0.13" 을 21.0.13.1 로.
- **장면** `src/animations/http/`: `frames.ts` 는 포크의 것(받은 바이트를 실제로 잘라 파싱, 6.3절 규칙 1, 4, 6). 리드가 `layout.ts`(WIDE 640 x 316: 왼쪽 받은 바이트 열, 오른쪽 파서 상태 240 / NARROW 400 x 532: 요청 칩 두 줄, 받은 바이트 전체 폭, 파서 상태 아래), `http-demo.tsx`(줄 끝 칩, 지금 줄 테두리, 둘째 응답 앞 "응답 2" 칸, 단계 칸 넷, 상태 줄 세 칸과 종류, 헤더 표 세 줄, 규칙, 본문, 연결, 읽은 본문 한 줄), CSS `stage-http-*` 를 씀.
- **테스트**: 포크 시험 5개 + 장면 글자와 배치 13개(응답 2 칸, 규칙과 본문 글자, 장면 요약, 두 배치: 요청 칩, 줄 칸 수, 글자와 줄 끝 칩과 바이트 수, 머리글, 파서 칸 글자, 세로 순서). 배치 시험이 처음에 넷을 잡음: 머리글 "줄 끝" 과 "바이트" 1px 겹침(줄 끝 칩을 2 안쪽으로), 영어 "Headers" 가 단계 칸에 1.4px 넘침(칸 사이 4 -> 2), 좁은 배치 "보낸 요청" 이 칩에 닿음(칩 x 64 -> 70). e2e 한국어(Content-Length 5, 6단계, 본문 없는 응답 4, 5단계, 퀴즈 1번), 영어(chunked 5단계와 끝), SCENE_PAGES, 두 배치 배율 목록, 상자 검사 목록에 네 클래스.
- **문서**: domain-contract NET-009(checked), CASE-093 ~ 095. DESIGN 17.4 HTTP 장면. 로드맵 HTTP [x], 다음 차례 systemd, 경쟁 상태, 잠금, ICMP, HTTPS. OSI 레슨 응용 계층 표 아래에 HTTP, DNS 레슨 링크.
- **확인**: 1440 chunked 7단계, 412 한국어 본문 없는 응답 4단계, 412 영어 chunked 끝 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 297, e2e 263 통과 3 건너뜀). mobile `http-player` 스크린샷 확인.

## 2026-12-15 - 네트워크 레슨 "NAT 와 사설 주소" (v0.28.0, MINOR: 새 레슨 공개)

- **초안**: 포크가 저장소 밖에서 쓴 MDX 두 언어, 퀴즈 6문항, 규칙 줄과 사례 줄, 프레임 표를 받아 리드가 통합. 포크는 원문(RFC 1918, 1631, 2663, 3022, 1624, 4787, 5382, 1122, 6598, 6888, iptables-extensions(8), conntrack(8), 커널 conntrack sysctl 문서, 마이크로소프트 WSL, 도커 port publishing, 자바 21)을 직접 받아 읽고, 도커 안 리눅스 네트워크 이름 공간 실험(A 는 50000 유지, B 는 매번 다른 바깥 포트, 규칙 없는 SYN 에 RST, DNAT 뒤 B 가 C 주소를 봄, NAT 없으면 SYN-ACK 없음, tcpdump 헥스의 체크섬)과 자바 코드 셋(OpenJDK 21.0.13.1)을 돌렸다.
- **web-fetch 재대조**: 주장 19개. 고친 것 셋: 체크섬 0 인 UDP 는 "고치지 않음" 이 아니라 "고치지 않는 것이 권장(should not)", RFC 3022 2.2절의 NAPT 는 "TCP 와 UDP 세션만" 이 아니라 "안쪽에서 시작한 세션만"(같은 절이 ICMP 질의도 다룸), RFC 5382 REQ-4 의 목적은 동시 열기와 함께 "오류를 빨리 알리기". RFC 4787 REQ-9, 9a(헤어핀, 바깥 주소와 포트로 보이기)는 두 번째 읽기에서 원문으로 확인. 규칙 줄 NET-008 의 UDP 타이머 표현도 "기본값 5분 이상 권장" 으로.
- **장면** `src/animations/nat/`: `frames.ts` 는 작은 NAPT 엔진(`Napt.outgoing`, `incoming`)을 실제로 돌려 프레임을 만든다. 나갈 때 (안쪽, 상대)로 줄을 찾고 없으면 바깥 포트를 고른다(될 수 있으면 출발 포트 그대로, 답장 흐름이 겹치면 실험 값 3732). 들어올 때 (바깥, 상대)로 찾고, 없으면 포트 포워딩 규칙, 그것도 없으면 막는다. 캡션은 포크의 프레임 표 문장(값이 모두 상수라 조사를 손으로 맞춤), 표 줄 번호는 화면과 같게 1부터. `layout.ts` WIDE 640 x 318(세 열과 가로 선), NARROW 400 x 500(세 줄과 세로 선, 패킷 두 줄, 표 줄마다 상대를 아래 칸). `nat-demo.tsx` 는 두 배치를 함께 그린다. CSS `stage-nat-*`.
- **테스트**: 프레임 8개(단계 수 7, 8, 9, CASE-090 ~ 092 값, 두 줄의 (바깥, 상대)가 같지 않음, 안으로 넘기기 전에 줄을 찾음, 캡션 글리프, 장면 요약)와 배치 12개(두 배치: 호스트가 제 영역 안, 글자가 상자 안, 링크가 가장자리를 이음, 패킷 줄과 체크섬, 규칙 줄, 표 열 폭). e2e 한국어(나가는 연결 3단계의 요약과 바뀐 칸 하나, 두 PC 마지막 단계의 두 줄, 들어오는 연결의 막힘, 퀴즈 1번)와 영어(들어오는 연결 끝 단계), SCENE_PAGES, 두 배치 배율 목록, 상자 검사 목록에 `.stage-nat-chip-label`, `.stage-nat-field-label`.
- **자리**: 인터넷 계층 묶음의 서브넷 다음(포크 제안). 본문이 포트와 SYN 을 쓰지만 NAT 는 IP 장비의 일이라(RFC 3022) 자리를 지키고, 도입 문단이 TCP 와 UDP, 핸드셰이크 레슨으로 잇는다. 서브넷 레슨의 사설 주소 절 끝에 이 레슨으로 가는 문장을 더함.
- **문서**: domain-contract NET-008(checked), CASE-090 ~ 092. DESIGN 17.4 NAT 장면. 로드맵 NAT [x], 다음 차례 HTTP, systemd, 경쟁 상태, 잠금, ICMP. todo P4 UDP 타이머 시나리오.
- **확인**: 1440 두 PC 마지막 단계, 412 한국어 들어오는 연결 막힘, 412 영어 나가는 연결 3단계 스크린샷.
- **e2e 가 잡은 것**: 바쁜 링크를 `.stage-nat-link--busy:visible` 로 셌더니 0개. 가로 `line` 은 높이가 0 이라 Playwright 의 보임 판정에서 빠진다. 화살촉 `polygon` 으로 센다. 줄바꿈 검사(CASE-025)가 장면 설명의 "주소:포트로" 가 쌍점에서 갈라지는 것을 잡아 "주소와 포트" 로 고침(영어도 같이).
- **검증**: `npm run verify:full` 1차는 verify 단계(Vitest 279) 통과, e2e 252 통과 3 실패(위 "e2e 가 잡은 것" 둘, 두 뷰포트). 고친 뒤 2차 `verify:full` 통과(Vitest 279, e2e 255 통과 3 건너뜀). mobile `nat-player` 스크린샷 확인.

## 2026-12-15 - 윈도우 실행 파일 찾기 장면의 좁은 배치 (v0.27.3, PATCH: 공개 장면 다듬기)

- **배치** `src/animations/windows-path-search/layout.ts`: 상수를 `PsLayout` 객체 둘로(WIDE 660 은 값 그대로, NARROW 400). 넓은 배치의 한 줄(순서, 역할, 폴더, 이름 칩 넷, tool 파일)이 400 에 안 들어가 좁은 배치는 찾는 곳마다 두 줄(높이 48): 윗줄에 순서, 역할, 폴더(x 150), 아랫줄에 이름 칩(x 38, 넷이면 x 216 까지)과 tool 파일(x 234, 가장 긴 `tool.bat tool.cmd` 가 x 356 까지). PATH 와 PATHEXT 환경 줄, 열 머리도 두 줄. 칩 위쪽은 `chipTop`(글자 줄 기준선 - 14)으로 두 배치가 함께 쓴다(넓은 배치는 이전과 같은 y + 4).
- **장면**: `SearchStage` 가 배치를 받고 두 배치를 함께 그린다. 넓은 배치의 환경 줄은 그대로 한 줄에 `dx` 18 로 띄운다.
- **테스트**: 배치 검사를 두 배치로(`describe.each`): 역할, 폴더, 칩, 파일, 명령 줄, 환경 줄 조각, 열 머리 폭과 칩이 제 줄 안에 드는지, 머리글과 첫 줄, 둘째 환경 줄과 머리글이 겹치지 않는지. 8개 통과. e2e 두 배치 배율 목록에 윈도우 환경 변수와 PATH 레슨을 더함.
- **확인**: 412 폭 한국어 CreateProcess 끝 단계(여덟 곳), 영어 PowerShell 4단계 스크린샷.
- **검증**: `npm run verify:full` 통과(Vitest 259, e2e 247 통과 3 건너뜀).

## 2026-12-15 - 윈도우 경로 장면의 좁은 배치 (v0.27.2, PATCH: 공개 장면 다듬기)

- **까닭**: todo P2 의 좁은 배치 옮기기(ADR-0008). 윈도우 경로 장면은 640 한 배치라 휴대폰에서 1배 + 가로 스크롤이었다.
- **배치** `src/animations/windows-paths/layout.ts`: 상수 묶음을 `WinLayout` 객체 둘(WIDE 640 은 값 그대로, NARROW 400)로. 가장 긴 경로가 49자(`\Device\HarddiskVolume3\Mnt\DDrive\photos\cat.jpg`)라 좁은 배치는 이름표를 경로 위 줄로 올리고 경로를 12px mono, 간격 7.2 로(10 + 49 x 7.2 = 363). 처음에는 현재 디렉터리와 드라이브별 현재 디렉터리를 두 단으로 놓으려 했지만 영어 이름표(13px 의 "Current directory (process)")가 단 폭 184 를 넘을 수 있어 세 칸을 쌓았다. 강조 줄 상자는 `rowBox`, 연결선은 `linkPath(l, row, x)` 로 두 배치가 함께 쓰고, 좁은 배치의 연결선은 그림 왼쪽 가장자리(x 4)로 올라가 단계 묶음을 피한다.
- **장면** `windows-paths-demo.tsx`: `PathLine`, `WindowsStage` 가 배치를 받고, 두 배치를 함께 그려 CSS 가 하나만 보인다(`stage-only-wide`, `stage-svg--narrow stage-only-narrow`). CSS `.stage-path.stage-path--narrow` 12px.
- **테스트**: CASE-023 배치 검사를 두 배치로(`describe.each`): 경로 폭과 고정 간격이 글자 폭 이상, 이름표 자리, 띠 두 줄과 연결선 높이, 단계 글자, 표 글자, 단계 줄 위치, 강조 상자와 연결선이 단계 묶음을 가로지르지 않음. 24개 통과. e2e 두 배치 배율 목록에 윈도우 경로를 더함.
- **확인**: 412 폭 한국어 D:파일 2단계, 영어 상대 경로 끝 단계, 1440 폭 상대 경로 끝 단계 스크린샷(넓은 배치는 이전과 같음).
- **e2e 가 잡은 것**: 첫 `verify:full` 에서 휴대폰의 장면 글자 검사가 단계 이름(13px)과 결과 한 줄(12px)의 겹침 2.5px 를 잡았다(두 언어). 측정하니 휴대폰은 글자 상자 높이를 17, 16 의 정수로 올려 잰다(배율 0.965). 넓은 배치의 15 간격을 좁은 배치만 17 로(이름 16, 결과 33) 벌리고, `nameDy`, `noteDy` 를 배치 값으로 옮겨 단위 테스트(좁은 배치 17 이상)를 더했다.
- **검증**: `npm run verify:full` 1차는 verify 단계(Vitest 254) 통과, e2e 245 통과 2 실패(휴대폰 장면 글자 검사의 겹침, 위 항목). 고친 뒤 2차 `verify:full` 통과(Vitest 256, e2e 247 통과 3 건너뜀). mobile `windows-player` 스크린샷 확인.

## 2026-12-15 - 레슨 21개의 자바 코드를 JDK 컨테이너에서 실행 (v0.27.1, PATCH: 공개 레슨 수정)

- **방법**: `eclipse-temurin:21-jdk`(OpenJDK 21.0.13.1) 일회용 컨테이너. 레슨 코드 블록을 그대로 묶어 `java X.java`, jshell 은 표준 입력으로. 바꿔 보기 문장은 코드를 그대로 고쳐 돌렸다.
- **서브넷과 라우팅**: 출력 주석 세 줄 같음. `lookup` 은 기본 경로와 /8, /16, /24 표에서 가장 긴 접두사를 고름. 인터페이스 목록은 컨테이너 주소라 옮기지 않았다.
- **TCP 핸드셰이크**: jshell 안에서 `ProcessBuilder` 로 `ss` 를 불러 accept 없이 맺어진 연결 넷, LISTEN Recv-Q 2 와 Send-Q 8, accept 뒤 Recv-Q 1 을 봄(레슨 문장 그대로). 다만 주소는 `*:9002`, `[::ffff:127.0.0.1]`. 자바가 기본으로 IPv6 소켓을 열기 때문(Networking Properties 문서, web-fetch 대조). `jshell -J-D...preferIPv4Stack=true` 는 jshell 자신의 JVM 에만 걸려 그대로였고, `-R-D...` 로 코드를 돌리는 JVM 에 넘기자 `0.0.0.0:9002`, `127.0.0.1` 이 보였다(jshell 설명서의 `-R`, RFC 4291 2.5.5.2 대조). 본문의 ss 출력을 실제 것으로 바꾸고 한 문단, 출처 셋을 더함.
- **힙**: jshell 주석 모두 같음. 본문의 `siftUp`, `siftDown`, `heapify`, `heapSort`(`siftDownMax` 는 부등호를 뒤집어 채움), `topK`(7, 8, 9 와 peek 7), `Job` 도 실행.
- **BFS, 다익스트라**: 직접 해 보기 출력과 바꿔 보기 두 가지(BFS: 꺼낼 때 표시하면 D, E 두 번, 이웃 순서를 바꾸면 A-C-D-E. 다익스트라: B-C 무게 3 이면 skip 없이 A-C-D-E 12, 낡은 항목 검사를 지우면 settle B, D 두 번에 같은 결과) 모두 문장과 같음. 본문 클래스 `Bfs`, `Dijkstra` 와 `pathTo` 도 예시 그래프에서 레슨 값을 냄.
- **나머지 레슨(하위 작업)**: 같은 컨테이너에서 17개 레슨의 자바 블록 36개를 돌렸다. 같음 33, 다름 0, 윈도우 전용이라 못 돌린 주장 3(`/` 를 `\` 로, `D:` 의 현재 디렉터리, 대소문자 무시 `getenv`, 레지스트리 경로는 컴파일만). JDBC 는 Maven Central 의 sqlite-jdbc 3.45.1.0, pgjdbc 42.7.4, slf4j-api 1.7.36(sha1 대조). B-트리 계획 문자열, 격리 수준의 40001 과 재시도(PostgreSQL 17.12), DNS 캐시 기본값 30, 10, 0(`java.security`), fd 와 파이프, 시그널(destroy 143, SIGTERM 과 SIGINT 에 훅, SIGKILL 과 `-Xrs` 에는 없음), 서비스 start 와 stop, DFS(10만 정점 `StackOverflowError`), IP 헤더 체크섬, ARP, TCP 와 UDP, GROUP BY, JOIN, 권한, 윈도우 경로, PATH, 레지스트리. "JDK 가 없어" 문장이 있던 여섯 레슨은 실제 결과로 바꾸고, 문장이 없던 열 레슨은 출처 끝에 한 줄을 더했다(사용법 쪽은 출처 절이 없어 뺌). 하위 작업이 낸 문장은 괄호 바로 뒤 조사와 백틱 없는 이름을 고쳐 넣었다.
- **판 표기**: 이미지의 정확한 판은 `21.0.13.1`(Temurin-21.0.13.1+2). 병합 정렬 레슨과 지난 기록의 "21.0.13" 을 모두 21.0.13.1 로 고침.
- **todo**: JDK 항목 지움, 격리 수준, DNS, 윈도우 서비스 항목에서 자바 부분을 지움.
- **검증**: 다섯 레슨만 고친 단계에서 `npm run verify:full` 통과(Vitest 246, e2e 247 통과 3 건너뜀). 열일곱 레슨을 더한 뒤 다시 돌린 `verify:full` 은 verify 단계 통과, e2e 246 통과 3 건너뜀 1 실패. 실패는 OSI 페이지의 스페이스바 테스트(본문 문단을 누른 뒤 Space 로 본문이 내려가야 하는데 5초 동안 그대로, desktop). 이번 변경과 무관한 페이지이고 같은 컨테이너에서 그 테스트만 desktop, mobile 각 5번 다시 돌려 10번 모두 통과해서, 전체 실행 부하에서 나는 흔들림으로 보고 todo 에 남겼다.

## 2026-12-15 - 데이터베이스 레슨 "MVCC 와 스냅숏" 공개 (v0.27.0, MINOR: 새 레슨)

- **본문**: 하위 작업(포크)이 scratchpad 에 쓴 초안(ko, en 각 419줄, 퀴즈 6문항, 메모, PostgreSQL 17.12 일회용 컨테이너에서 세션 여럿으로 관찰한 SQL 결과)을 받아 검토. 위험 글자, 개인 정보 검사 깨끗함. catalog 의 트랜잭션 묶음 격리 수준 다음. 요약 끝 마침표는 다른 레슨처럼 뺐다.
- **대조**: web-fetch 로 문서 주장 27건 재대조(PostgreSQL 17 문서 13.1, 13.2, 5.6, 66.1, 24.1, 65.6, 65.7, MySQL 8.4 InnoDB Multi-Versioning, REL_17_STABLE heapam_visibility.c). 모두 뒷받침. `HeapTupleSatisfiesMVCC` 의 판정 순서(xmin 이 스냅숏에서 안 끝남, 되돌림, 그다음 xmax)가 장면과 레슨의 순서와 같음을 확인. 출처 줄의 행 머리 23바이트에 문서대로 "대부분의 기기" 를 붙임. DB-005 checked, CASE-087~089.
- **장면** `src/animations/mvcc/`: `frames.ts` 는 초안의 시뮬레이터 결과를 옮기지 않고 같은 규칙을 직접 돌린다. 스냅숏은 끝난 xid 의 최댓값 + 1 과 돌고 있는 목록으로 찍고, 판정은 레슨의 순서, VACUUM 의 청소 기준은 돌고 있는 트랜잭션이 쥔 스냅숏의 xmin(없으면 다음 스냅숏의 xmin), 지운 쪽이 확정이고 기준보다 작은 버전은 redirect. 리드 결정: READ COMMITTED 는 문장 사이에 스냅숏을 쥐지 않으므로 T2 가 쉬는 단계는 "- (문장 사이에는 없음)" 과 빈 판정으로 그린다(초안은 지난 문장의 스냅숏을 계속 보였다). 장면 xid 600 대는 예시로 두었다. 앞 단계와 달라진 칸(페이지 칸, pg_xact 칩)을 자동으로 찾는다. 넓은 배치 640(까닭은 마지막 열), 좁은 배치 400(SQL 은 칩 아래, 스냅숏은 상태 아래, 까닭은 줄마다 아래 칸). 영어 설명에서 스냅숏 글자 끝 쌍점 뒤에 쉼표가 붙던 문장을 괄호로 고침. 테스트 6개(CASE-087 두 수준, 088, 089 의 단계별 스냅숏, 읽은 값, 판정과 까닭, 달라진 칸, 두 언어, 두 배치의 글자 맞음).
- **조사**: 다른 레슨의 "JDK 가 없어 실행하지 못했다" 를 줄이려고 JDK 컨테이너에서 서브넷(출력 주석과 가장 긴 접두사 고르기), TCP 핸드셰이크(jshell 과 ss), 힙, BFS, 다익스트라(바꿔 보기 변형까지)를 돌렸다. 모두 레슨과 같고, 핸드셰이크만 자바 ServerSocket 이 두 스택으로 열려 ss 주소가 `*:9002`, `[::ffff:127.0.0.1]` 로 보인다. 레슨 반영은 다음 커밋. 나머지 레슨은 하위 작업이 돌리는 중.
- **연결**: CSS `stage-mvcc-*`, DESIGN 17.4, e2e 두 언어 + 장면 글자 검사 목록 + 두 배치 배율 검사 + 상자 검사(`.stage-mvcc-chip-label`), 로드맵(MVCC [x], 다음 차례에 잠금과 교착 상태), changelog, 버전 0.27.0.
- **검증**: npm run verify:full 1차: verify 단계(typecheck, lint, format, Vitest 246, 훅, build)와 Docker 갱신은 통과, e2e 243 통과 3 건너뜀 4 실패. 실패 4 는 장면 글자 검사가 시나리오 단추 수를 처음 한 번만 세어, MVCC 의 격리 수준 줄이 "청소" 에서 하나로 줄자 없는 다섯째 단추를 기다린 시간 초과(두 언어, 두 뷰포트). 검사를 선택 줄이 둘이면 모든 짝(시나리오 x 수준)을 도는 방식으로 고쳤다(격리 수준 레슨도 이제 모든 짝을 돈다). 고친 뒤 typecheck, lint, format:check 통과, 장면 글자 검사 104건(desktop, mobile) 통과, MVCC 테스트 8건 통과. desktop, mobile `mvcc-player` 스크린샷 확인.

## 2026-12-15 - 자료구조 레슨 "병합 정렬과 퀵 정렬" 공개 (v0.26.0, MINOR: 새 레슨)

- **본문**: 하위 작업(포크)이 scratchpad 에 쓴 초안(ko, en 각 392줄, 퀴즈 6문항, 메모)을 받아 검토. 위험 글자, 맨 `<` `{` `}`, 개인 정보 검사 깨끗함. 새 묶음 `sorting`(자료구조 > 정렬) 을 `structures` 다음에. 힙 레슨의 힙 정렬 절에서 이 레슨으로 링크(양쪽 언어).
- **대조**: web-fetch 로 문서 주장 27건 재대조(Java 21 Arrays, List, Collections, algs4 2.2, 2.3, 2.5, 위키백과 Quicksort, OpenJDK TimSort.java). 모두 뒷받침, 두 곳 고침: algs4 2.5 의 "가장 빠른 범용 정렬" 과 "대부분의 실제 상황에서 먼저 고를 방법" 은 다른 문장이라 나눠 씀, 인트로 정렬은 이미 "나쁜 경우를 알아채면" 으로 적혀 있어 그대로. 초안은 JDK 가 없어 자바를 실행하지 못했다고 적었으나, 일회용 컨테이너(Eclipse Temurin, OpenJDK 21.0.13.1)에서 레슨의 자바 코드 넷을 그대로 컴파일해 무작위 배열 2만 개로 정렬을 확인하고, 비교 자리에 셈만 더한 사본으로 본문의 수(11, 9, 15, 499,500, 8,642, 호출 겹침 1000 과 2, 양쪽 분할 첫 결과)를 모두 재현, "직접 해 보기" 의 jshell 도 그대로 실행해 주석과 같음을 확인. 출처 줄을 실행했다고 고침. DSA-005 checked, CASE-084~086.
- **장면** `src/animations/sorting/`: `frames.ts` 는 실제 병합 정렬(쓰기마다 18단계), Lomuto 퀵 정렬(비교와 기준 놓기마다 14단계), 이미 정렬된 입력(분할마다 7단계)을 돌리며 단계를 쌓는다. 기준 옆에 하나만 남은 쪽은 기준을 놓는 단계에서 바로 제자리. 상태에 살아 있는 재귀 호출 구간(calls)을 두어 장면 아래 막대로 그린다(정렬된 입력은 다섯 층 계단). 코드 패널은 레슨의 merge, partition 을 한 줄 38자 안으로 접은 것(처음 판은 좁은 패널에서 줄이 접혀 고침). 처음 그린 판에 있던 판단 한 줄은 설명 줄과 같은 말이라 지우고 그 자리에 호출 막대. 표와 장면, 끝 설명의 깊이 낱말을 "분할 깊이" 로 맞춤. 테스트 5개(CASE-084~086 단계별 배열, 비교 누계, 범위와 손가락, 코드 줄, 호출 구간, 배치 맞음).
- **연결**: catalog, CSS `stage-sort-*`, DESIGN 17.4, e2e 두 언어 + 장면 글자 검사 목록 + 상자 검사(`.stage-sort-value`), 로드맵(정렬 [x], 다음 차례 MVCC 부터, 동기화 추가), changelog, 버전 0.26.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 240, e2e 239 통과, 3 건너뜀). desktop, mobile sort-player 스크린샷과 412, 1440 폭의 세 시나리오 장면을 직접 확인.

## 2026-12-15 - TCP 와 UDP 장면의 좁은 배치, 장면 위 입력 줄 줄바꿈 (v0.25.1, PATCH: 공개한 장면 다듬기와 고침)

- **좁은 배치**(ADR-0008, todo P2): `src/animations/tcp-udp/layout.ts` 를 배치 객체 WIDE(기존 값 그대로 688 x 182) 와 NARROW(400 x 330) 로. 좁은 배치는 두 상자(186 x 144)를 위에 나란히, 네트워크 길 세 줄(데이터, 다른 길, ACK)을 그 아래 그림 폭 가득 둔다. 길은 그대로 왼쪽(보내는 쪽 아래)에서 오른쪽(받는 쪽 아래)으로 흘러 조각의 움직임 방향이 두 배치에서 같다. 상자 안 줄 높이는 상자 위 끝에서 잰 값으로 바꿔 두 배치가 함께 쓴다. 배치 테스트(두 상자가 겹치지 않음, 바이트 칸이 상자 안, 조각 길 끝, 상자 안 글자 폭, 좁은 배치는 길이 상자 아래)를 더함. 레슨 본문에 좁은 화면 배치 한 문장.
- **입력 줄 고침**: 휴대폰 영어 UDP 장면에서 자바 한 줄이 오른쪽에서 잘렸다. `.anim__input` 이 `.sh-toolbar` 의 `white-space: nowrap` 을 물려받아, 점이 든 긴 낱말 안 `wbr` 말고는 공백에서도 줄을 못 바꿨다(한국어 TCP 한 줄은 `wbr` 이 있어 우연히 접혔다). CSS 주석이 말하던 대로 공백에서 바꾸도록 `white-space: normal`. 412 폭에서 입력 줄이 있는 장면 전부(사용법, 리눅스 디렉터리, TCP 와 UDP, OSI, 프로세스 상태, 윈도우 경로, 두 언어, 모든 시나리오)의 넘침을 재어 0 을 확인, e2e 영어 TCP 와 UDP 에 넘침 검사.
- **연결**: e2e 두 배치 배율 검사에 TCP 와 UDP, DESIGN 17.4, todo P2, changelog, 버전 0.25.1.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 235, e2e 231 통과, 3 건너뜀). mobile tcp-udp-player 스크린샷과 412, 1440 폭의 두 시나리오 장면을 직접 확인.

## 2026-12-15 - 운영체제 레슨 "윈도우 서비스와 프로세스" 공개 (v0.25.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안. Win32 서비스 문서 묶음(Services, Service Control Manager, Database of Installed Services, Automatically Starting Services, Service Startup, Starting Services on Demand, SERVICE_STATUS, Service State Transitions, ControlService, 핸들러, StartServiceCtrlDispatcher, StartService, Stopping a Service, CreateService, ChangeServiceConfig2, 지연 자동 시작, 복구 동작 구조체, 트리거, 계정 문서, Interactive Services), System Error Codes, Service host grouping, Services Registry Tree, 서비스 계정과 SID 문서, sc.exe query/config, tasklist, Get-Service, Stop-Service, Set-Content, ServiceControllerStatus, Win32_Service, 자바 21 ExecutorService, Procrun, 톰캣, 스프링 부트를 원문으로 대조. 한국어 윈도우 11 에서 읽기 명령만으로 출력 모양과 Spooler 의 실제 복구 기본값을 관찰(PID 는 지우거나 예시). 리드가 web-fetch 로 핵심 주장 10건(상태 값 일곱, ControlService 의 상태별 오류, 1051 거절, 서비스 잠금과 80초, StartService 의 기본값, 실패 n 번째 동작과 마지막 칸 되풀이, Services.exe 공유 서비스의 복구 불가와 줄 선 다시 시작 취소 불가, LocalService, 세션 0, 디스패처 30초)을 다시 확인, 페이지에 번호가 없는 오류 6개(1051, 1052, 1061, 1062, 1063, 1077)는 System Error Codes 사본에서 이름과 번호를 맞춤.
- **장면** `src/animations/services/`: 작은 SCM 기록기가 단계마다 서비스 표를 쌓고 앞 단계와 달라진 칸을 스스로 찾는다. 의존 서비스 시나리오는 "돌고 있는 의존 서비스가 있나"를 실제로 따져 1051 과 까닭 칸을 정하고, 복구 시나리오는 실패 n 의 동작 칸을 min(n, 3) 으로 골라 셋째 실패에서 멈춘다. Vitest 가 단계별 상태, 받는 코드, 검사점, 대기 힌트, 프로세스, 결과, 잠금, 실패 횟수, 동작 칸을 맞춘다(CASE-078 ~ 080). 넓은 640, 좁은 400 두 배치.
- **스크린샷에서 잡은 것**: 서비스 잠금 칩 뒤 키 이름 자리를 짧은 "풂" 칩 폭으로 잡아 "잡음" 칩과 겹쳤다(두 칩 가운데 넓은 쪽으로, 테스트로 막음). 서비스가 하나인 시나리오에서 셋까지 비워 둔 표 자리 때문에 가운데가 비었다: 덩어리를 표 바로 아래에 두고 그림 높이만 가장 긴 시나리오에 맞춤. 복구 시나리오는 명령이 없어 늘 "-" 이던 SCM 결과 줄을 뺐다. W32Time 의 예시 PID 를 본문 tasklist 예의 3120 과 겹치지 않게 4188 로.
- **초안에서 고친 것**: 시나리오 이름 "의존 서비스가 있을 때 멈추기" 는 단추에 길어 "의존 서비스와 멈춤"(영어 "Stop with dependents")으로, 애니메이션 절을 장면대로 고쳐 씀(칩 색, 바뀐 칸과 까닭 칸, 좁은 화면의 줄 아래 글자, 결과와 잠금과 동작 표).
- **연결**: catalog(윈도우 > 시스템, 레지스트리 다음), 레지스트리 레슨의 서비스 계정 SID 줄에서 이 레슨으로 링크. 서브넷과 라우팅 레슨이 "레지스트리 레슨의 Services 키" 라고 했지만 레지스트리 레슨은 Services 키를 다루지 않아 이 레슨으로 고침. globals.css `stage-svc-*`, catalog 테스트의 운영체제 레슨 수 9, e2e 한국어(StartService 기본값과 바뀐 칸 2, 1051 칩과 까닭 칸 1, 셋째 실패의 동작 줄과 실패 횟수 3, 퀴즈 1번, 스크린샷 services-player)와 영어(첫 실패), SCENE_PAGES, 두 배치 배율 검사, 상자 검사에 칩 글자.
- **문서**: OS-009(checked), CASE-078, 079, 080, DESIGN 17.4, 로드맵(서비스 완료, 다음 차례에 systemd), changelog, todo(영어 이름표, 예시 값, 자바), current-state(최근 검증 줄이 v0.21.2 에 멈춰 있던 것도 갱신), 버전 0.25.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 234, e2e 231 통과, 3 건너뜀). desktop, mobile services-player 스크린샷과 412, 1440 폭의 세 시나리오 장면을 직접 확인.

## 2026-12-15 - 네트워크 레슨 "DNS 이름 풀이" 공개 (v0.24.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안. RFC 1034, 1035, 1123, 2181, 2308, 6891, 7766, 9156, 9499, resolv.conf(5), hosts(5), nsswitch.conf(5), getaddrinfo(3), getent(1), resolvectl(1), dig, 마이크로소프트 nslookup, ipconfig, Resolve-DnsName, DNS Client 캐시 cmdlet, 자바 21 InetAddress, Networking Properties, UnknownHostException, JLS 6.1, OpenJDK 21 java.security 와 InetAddressCachePolicy, InterNIC named.root 를 원문으로 대조. 루트(198.41.0.4), com(192.5.6.30), 실제 example.com 권한 서버에 표준 라이브러리 파이썬 질의기로 직접 물어 위임 안내 모양, TTL 172800, NXDOMAIN 의 SOA, EDNS 없이 TC 를 관찰(사용자 쪽 리졸버를 거치지 않음, 캐시 이름이나 리졸버 주소는 어디에도 옮기지 않음). `dig` 는 없어 출력 없이, 자바는 JDK 가 없어 실행 못 함(본문에 적힘). 리드가 web-fetch 로 핵심 주장 9건(RFC 1035 크기 한도, 헤더 비트와 RCODE 3, UDP 512 와 TC, RFC 1034 5.3.3 알고리즘, glue, RFC 2308 부정 TTL = min(SOA TTL, MINIMUM), RFC 7766 TCP MUST, named.root 의 a.root 와 TTL, 자바 캐시 기본값)을 다시 확인. 자바 양의 캐시 30초는 API 문서에는 없고 OpenJDK 21 `java.security` 주석에 있음을 내려받은 사본에서 확인(본문도 그 파일을 출처로 적음).
- **장면** `src/animations/dns/`: 작은 재귀 리졸버를 실제로 돈다(캐시에서 답과 부정 답 찾기, 캐시에 든 가장 가까운 위임의 서버에게 RD=0 으로 묻기, 위임 안내면 NS 와 glue 캐시 후 다시, 답이면 캐시 후 스텁에게, NXDOMAIN 은 min(3600, 900) 만큼 부정 캐시). 남은 TTL 은 절대 만료 시각에서 계산해 120초 뒤 180, 30초 뒤 870 이 저절로 나온다. Vitest 가 초안의 단계 표와 메시지, TTL, 캐시 줄을 하나씩 맞춘다(CASE-081 ~ 083). 넓은 688, 좁은 400 두 배치.
- **스크린샷에서 잡은 것**: com 의 위임 안내 설명이 glue 를 `a.gtld-servers.net.` 의 주소라고 했다(다음 서버 이름 대신 물은 서버 이름을 넘김). 위임의 glue 이름을 넘기게 고치고 두 위임 단계의 설명을 테스트로 고정. 좁은 배치에서 긴 화살표의 글자를 가운데에 두니 사이 세로선이 글자를 지나갔다: 글자를 보내는 세로줄 옆에 붙이고 테스트로 막음.
- **애니메이션 절**: 장면대로 고쳐 씀(화살표 글자는 Q/R 과 ID, NX 뿐, 비트는 메시지 상자 헤더에, 캐시의 파란 바탕과 테두리, 넓은/좁은 화면의 자리, `t`).
- **PowerShell 색**: 하위 작업이 알려 줌. `code-block.tsx` 의 언어 목록에 `powershell` 이 없어 서브넷과 라우팅, DNS 레슨의 PowerShell 블록이 색 없이 나왔다. 목록에 더함.
- **연결**: catalog(새 묶음 `application` 응용 계층, 전송 계층 뒤), globals.css `stage-dns-*`, e2e 한국어(루트 위임 안내의 캐시 두 줄과 glue 레코드, 끝 단계 캐시 7, 캐시에서 TTL 180 과 읽은 줄 1, 없는 이름 끝 t=150 과 "30초 뒤", 퀴즈 1번, 스크린샷 dns-player)와 영어(NXDOMAIN 단계와 설명), SCENE_PAGES, 두 배치 배율 검사 목록, 상자 검사에 캐시 줄 글자.
- **문서**: NET-007(checked), CASE-081, 082, 083, DESIGN 17.4, 로드맵(DNS 완료, 다음 차례에 HTTP), changelog, todo(dig 출력, 영어 이름표, 실제 com 주소), 버전 0.24.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 229, e2e 223 통과, 3 건너뜀). desktop, mobile dns-player 스크린샷과 412, 1440 폭 장면을 직접 확인.

## 2026-12-15 - IP 헤더와 TTL 장면의 좁은 배치 (v0.23.1, PATCH: 공개한 장면 다듬기)

- **문제**: 688 단위 한 배치라 휴대폰(412)에서는 1배 + 가로 스크롤로 A, R1, R2 와 격자 왼쪽만 보이고 R3, B, 바이트 열이 잘렸다(anim-shot 412 로 확인).
- **고침** `src/animations/ip-ttl/layout.ts`: 상수들을 `IpLayout` 객체 WIDE(기존 값 그대로), NARROW(400 x 416)로. 좁은 배치는 노드 60 x 26 을 78 간격, 주소는 이웃끼리 겹치지 않게 짝수와 홀수 번째를 두 줄로, 격자 비트 폭 11.75, 필드 이름 10px(`stage-field-name--sm`, 3비트 Flags 칸 35px), 바이트 표는 격자 아래 다섯 줄. 장면 부품은 두 SVG 를 그린다.
- **검사**: frames.test 배치 검사를 두 배치로(필드 이름과 값, 노드와 칩과 주소가 그림 안, 같은 줄 주소끼리 6 이상 띄움, 바이트 표와 검사 줄). e2e 의 `getByText(...).first()` 는 휴대폰에서 숨은 넓은 배치를 집으므로 `.stage-field-value:visible` 로, 두 배치 배율 검사 목록에 IP 헤더 추가.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 223, e2e 215 passed, 3 skipped). 412 폭(TTL 64 의 R1 단계, 영어 TTL 2 의 R2 버림 단계)과 1440 폭 스크린샷 확인: 좁은 배치는 가로 스크롤 없이 다섯 노드, 격자, 바이트 표가 모두 보이고 넓은 배치는 그대로.

## 2026-12-15 - 네트워크 레슨 "서브넷과 라우팅 표" 공개 (v0.23.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안. RFC 4632, 1519, 950, 1918, 5737, 3021, 1122, 1812, 4291, ip-route(8), 커널 fib_trie 문서, 마이크로소프트 route, Get-NetRoute, 자바 21 InetAddress, Inet4Address, NetworkInterface, InterfaceAddress, Integer, JLS 5.1.2, 15.19 를 원문으로 대조. 예시 값은 파이썬 ipaddress 로 검산. `ip route`, `route print -4`, `Get-NetRoute` 는 출력 모양과 열 이름만 관찰하고 주소와 숫자는 예시 값으로 바꿈. 자바는 JDK 가 없어 실행 못 함(본문 출처 절에 적힘). 리드가 web-fetch 로 핵심 주장 10건(CIDR 0 ~ 32, 가장 긴 일치와 0/0 MUST, RFC 1812 가지치기 다섯과 바로 닿는 다음 홉, RFC 1918 세 블록, RFC 5737 SHOULD NOT, RFC 3021 /31, RFC 1122 마스크 비교, ip-route metric, 윈도우 메트릭 1 ~ 9999 와 게이트웨이, JLS 시프트 5비트)을 다시 확인: 모두 맞음. RFC 1812 의 빈 후보 처리가 "ICMP 오류(네트워크, 호스트 도달 불가 등)" 라서 본문 문장을 그에 맞게 좁힘.
- **장면** `src/animations/routing/`: 표 다섯 줄을 실제로 AND 해 가장 긴 맞는 줄을 기억한다(레슨의 `lookup` 반복문). 위에 비트 비교 네 줄(목적지, 마스크, AND, 경로)과 접두사 띠, 띠 안에서 다른 비트는 빨간 칸. 아래 표는 AND 값과 결과, 지금 줄, 가장 긴 줄 테두리, 고른 뒤 다음 홉과 ARP 대상. 넓은 640, 좁은 400 두 배치(좁은 배치는 점 십진수를 빼고 다음 홉 칸을 합친 뒤 R, R2 범례). 시나리오마다 8 단계. 코드 패널은 두지 않았다(비트 비교가 장면의 중심이고, 두 칸 배치에서는 32비트 2진수가 들어갈 폭이 모자람).
- **애니메이션 절**: 초안의 설명을 장면대로 고쳐 씀(띠와 `/n`, 빨간 칸, 같음/다름, 초록 칩, 파란 테두리, 좁은 화면의 합친 칸과 범례). 기본 경로 시나리오의 "/32 와 앞 24비트가 같지만" 을 장면 설명과 같게 "앞 27비트까지 같고 28번째 비트가 다르다" 로 바꿈(사례 행도).
- **연결**: catalog(인터넷 계층 묶음, IP 헤더 뒤), globals.css `stage-route-*`(표 칸 수식은 겹친 선택자), e2e 한국어(같은 서브넷 /24, 더 긴 접두사의 `/26` 띠와 끝 단계, 기본 경로 /32 의 빨간 칸 8개와 "28번째", 퀴즈 1번, 스크린샷 routing-player)와 영어(기본 경로 끝 단계), SCENE_PAGES, 두 배치 배율 검사 목록, 상자 검사에 칩 글자.
- **문서**: NET-006(checked), CASE-075, 076, 077, DESIGN 17.4, 로드맵(서브넷 계산 항목 완료, 라우터 항목은 남은 내용으로 고침, 다음 차례에 NAT), changelog, todo(자바 실행과 영어 윈도우 관찰), 버전 0.23.0.
- **병렬**: 윈도우 서비스와 프로세스(OS-009, CASE-078 ~ 080), DNS 이름 풀이(NET-007, CASE-081 ~ 083) 본문 초안을 하위 작업 둘이 scratchpad 에서 작성 중.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 223, e2e 215 passed, 3 skipped). desktop, mobile routing-player 스크린샷 확인: 띠 오른쪽 끝이 네 줄 모두 26번째 비트 뒤, 좁은 배치의 합친 칸과 범례가 들어감.

## 2026-12-15 - 데이터베이스 레슨 "격리 수준과 이상 현상" 공개 (v0.22.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안. PostgreSQL 13.2, 13.3 ~ 13.5, SET TRANSACTION, SELECT 잠금 절, MySQL 8.4 격리 수준, 일관된 읽기, 잠그는 읽기, InnoDB 잠금, 자바 21 Connection, Berenson 외 1995 를 원문으로 받아 대조. 본문의 모든 SQL 결과는 버리는 PostgreSQL 17.12, MySQL 8.4.13 컨테이너에서 세션 두 개로 실제로 돌려 본 값(사이트 컨테이너는 건드리지 않음, 실험 뒤 지움). SQL 표준 원문은 유료라 PostgreSQL 문서와 논문을 거쳐서만 인용, 자바는 JDK 가 없어 실행 못 함(본문 출처 절에 적힘). 리드가 web-fetch 로 핵심 문서 주장 11건(RU = RC, RC 의 다시 평가, RR 스냅숏 시점, 두 오류 문구와 40001, RR = 스냅숏 격리, InnoDB 기본 수준과 첫 읽기 스냅숏, RU 의 더티 읽기, JDBC 상수 값, 논문 초록)을 따로 다시 확인: 모두 맞음.
- **장면** `src/animations/isolation/`: 작은 MVCC 흉내를 실제로 돈다(행 버전과 확정 순번, RC 는 문장마다, RR 이상은 첫 읽기 스냅숏, 행 잠금 기다림, RR 이상은 스냅숏 뒤 확정과 겹치면 40001, SERIALIZABLE 은 확정 때 들어오는 rw 와 이미 확정한 쪽으로 나가는 rw 가 함께 있으면 40001). Vitest 가 그 결과를 관찰 기록과 줄마다 맞춘다(CASE-072 ~ 074). 시나리오 셋 x 수준 둘, 넓은 640 과 좁은 400 두 배치, 위에 행 버전 표, 아래 T1, T2 의 같은 시간 축.
- **애니메이션 절**: 초안은 "가운데 표" 였다. 장면대로(위 표, 같은 시간 축, 상태 칩, 스냅숏 줄, 칩 색, 다시 하기 점선, 줄인 문장 표기) 두 언어 고쳐 씀. 장면 설명의 "쓰기 치우침" 을 본문 용어 "쓰기 스큐" 로 맞춤.
- **새 묶음**: 데이터베이스 > 트랜잭션(`transactions`, SQL 뒤).
- **연결**: globals.css `stage-iso-*`(표 칸 수식은 겹친 선택자), e2e 한국어(다시 읽기 세 번째 읽기, 갱신 손실 RR 의 40001 칩과 다시 해서 180, 당직 RR 의 둘 다 빠짐, 퀴즈 1번 130, 스크린샷 isolation-player)와 영어(당직 SERIALIZABLE 의 COMMIT 40001), SCENE_PAGES, 두 배치 배율 검사 목록, 상자 검사에 칩 글자.
- **문서**: DB-004(checked), CASE-072, 073, 074, DESIGN 17.4, 로드맵(다음 차례에 MVCC 와 스냅숏), changelog, 버전 0.22.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 217, e2e 207 passed, 3 skipped). 첫 실행 뒤 스크린샷에서 세로줄 머리의 밑줄과 스냅숏 줄이 붙어 보여 간격을 넓히고(그림 높이 +4) 다시 돌려 같은 결과. desktop, mobile isolation-player 와 좁은 400, 넓은 1440 의 당직 장면을 눈으로 확인.

## 2026-12-15 - 프로세스 상태도의 좁은 배치 (v0.21.2, PATCH: 공개한 장면 다듬기)

- **배치** `src/animations/process-states/layout.ts`(새 파일): 넓은 배치는 그림 그대로(종료 이름표만 4px 오른쪽, 아래), 좁은 배치 400 x 384 는 New, Terminated / Ready, Running / Waiting 을 세로로 쌓는다. 승인과 종료는 세로 직선, 디스패치와 인터럽트는 가로 직선, 입출력 둘은 좌우 대칭 사선(예전 피드백 "화살표는 직선으로, 간격 맞게"). 장면 부품은 배치 객체를 받아 두 SVG 를 그린다(ADR-0008 방식).
- **Vitest**: 두 배치, 두 언어에서 화살표 이름이 그림 안에 있고 어느 화살표 선과도 2px 안으로 닿지 않는지(선을 찍어 검사), 상자와 겹치지 않는지, 좁은 배치 화살표의 세로, 가로, 대칭, 준비 큐가 가장 길 때 표가 상자 안인지. 처음 돌릴 때 넓은 배치의 종료 이름표가 제 화살표에서 2.0px 이라 걸려 4px 옮김.
- **e2e**: "장면은 줄어들지 않는다" 검사가 첫 SVG 만 재서, 휴대폰에서 숨은 넓은 배치(폭 0)를 재게 되었다. 두 배치 장면 다섯(프로세스 상태도, ARP, 시그널, 레지스트리, TCP)은 보이는 SVG 를 재도록 나눔: 휴대폰은 좁은 배치가 0.95배 이상이고 가로 스크롤 없음, 넓은 화면은 넓은 배치 1배 이상.
- **문서**: DESIGN 17.4 프로세스 상태도 항목, todo P2 남은 장면 목록, changelog, 버전 0.21.2.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 209, e2e 199 통과, 3 건너뜀). 412 폭 두 언어 스크린샷, 넓은 화면 9단계, 휴대폰 e2e os-player 를 직접 확인

## 2026-12-15 - 터치 화면 크기 (v0.21.1, PATCH: 공개한 화면의 휴대폰 다듬기)

- **잰 것**: Pixel 7 흉내(Playwright, `(pointer: coarse)` 에 걸림)에서 보이는 누르기 요소의 크기를 모두 재는 스크립트로 시작. 메뉴바 21px, 트리 줄 17px, 트리 [+]/[-] 9 x 9, 재생기 단추 24 x 26, 진행 막대와 속도 24px, 시나리오 단추 22px, 퀴즈 보기 24px, 홈 표 링크 17px.
- **기준**: `/omd:feel` Targets 축(WCAG 2.5.8 AA 24, 2.5.5 AAA 44, Apple HIG 44pt, 이웃 사이 8px, 끄는 조작의 누르기 대안). 설치한 sh-design-system 토큰에 DESIGN 9절의 touch 테마가 없어 프로젝트 규칙으로(ADR-0009).
- **고침** `globals.css` 끝 `@media (pointer: coarse)`: `--app-touch-target` 44px 로 크기 토큰을 덮음(버튼, 입력, 세그먼트, 퀴즈 보기, 메뉴바, 트리 줄이 함께 커짐), 메뉴바와 트리 이름은 테두리만큼 더해 44 를 채움. 트리 들여쓰기 32, [+]/[-] 는 그림 9px 그대로 두고 들여쓰기 한 칸(32 x 44)을 누르기 칸으로(44 정사각형은 이름 글자를 덮어 잘못 누르게 된다). 재생기 조작 줄 두 줄(단추 사이 8, 진행 막대 아래 줄 전체 폭, 손잡이 20 x 32). 갈피와 홈 표 링크 높이 44. 다시 재니 44 미만은 트리 상자(32 x 44, 의도)뿐.
- **함께 고친 기존 문제**: 휴대폰 목차 서랍이 분할 막대 폭(창 폭 - 본문 열 폭, 최소 200)을 따라 늘 200px 이라 레슨 이름이 잘렸다(터치 전 스크린샷에서도 잘림). 서랍은 본문 위에 뜨므로 화면의 85%, 최대 384px. 첫 시도에서 맨 위 단계 [+]/[-] 가 트리 밖으로 밀려 사라진 것도 스크린샷으로 잡아 고침.
- **e2e 흔들림**: 첫 verify:full 에서 데스크톱 "Linux lesson in English" 가 한 번 실패(막대를 4 로 옮겼는데 장면 이름이 안 바뀜). 혼자 10번 돌리면 모두 통과해, 무거운 전체 실행에서 React 가 붙기 전에 막대를 옮긴 경쟁으로 보고 `expect(...).toPass()` 로 다시 시도하게 함. 터치 CSS 는 데스크톱(`pointer: fine`)에 걸리지 않는다.
- **문서**: ADR-0009, DESIGN 17.8(레이아웃 변수 목록에 `--app-toc-width`, `--app-touch-target`), 17.10(터치 화면 크기), todo(P1 터치 항목 지움, P3 iOS 입력칸 확대 확인), changelog, CLAUDE.md ADR 색인, 버전 0.21.1.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 206, e2e 199 통과, 3 건너뜀). 휴대폰 스크린샷(목차 서랍, 힙 재생기)과 Pixel 7 누르기 칸 재기 스크립트로 44 미만이 트리 상자(32 x 44)뿐임을 확인

## 2026-12-15 - 자료구조 레슨 "힙과 우선순위 큐" 공개 (v0.21.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안(자바 21 PriorityQueue, Timer, Comparator, Integer 문서와 OpenJDK 21 PriorityQueue, AbstractQueue, DelayQueue 소스, algs4 2.4, 2.5, TopM 을 원문으로 받아 대조. 예시 값은 OpenJDK 의 sift 를 옮긴 파이썬으로 두 번 계산). 이 기기에 JDK 가 없어 자바 코드와 jshell 출력은 실행하지 못했고 본문 출처 절에 그렇게 적혀 있다. 원문에서 얻은 두 가지가 본문에 들어감: OpenJDK 의 sift 는 바꾸지 않고 구멍을 옮긴다, `PriorityQueue(Collection)` 생성자는 O(n) 만들기지만 `addAll` 은 하나씩 넣는다.
- **장면** `src/animations/heap/`: 넣기(8 프레임), 꺼내기(9), 한꺼번에 만들기(13). frames.ts 가 레슨의 siftUp, siftDown, heapify 를 그대로 돌리고, 코드 패널도 레슨 코드와 같은 줄이다(Vitest 가 단계의 줄 번호가 그 일을 하는 줄인지 정규식으로 검사). 코드 패널 옆 장면이라 400 폭 배치 하나(BFS, 다익스트라와 같은 방식). 원소는 값으로 구별해 바꾸기에서 트리와 배열이 함께 움직인다. heapify 는 잎에 닿은 바꾸기 단계에 "잎이라 끝" 을 붙여 단계 수를 줄였다.
- **애니메이션 절**: 초안은 색과 표시를 정하지 않았다. 장면대로(k 파란 바탕, 비교 상대 테두리, 고르지 않은 자식 점선, 칸 번호, 빈칸, 변수 줄, 꺼낸 값 칩) 두 언어 모두 고쳐 씀.
- **새 묶음**: 자료구조와 알고리즘 > 자료구조(`structures`, 그래프 앞). 힙이 이 주제의 첫 레슨이 된다(BFS 의 이전 링크가 힙).
- **연결**: globals.css `stage-heap-*`(역할 클래스는 마디와 칸에 겹친 선택자), e2e 한국어(넣기 바꾸기 단계와 코드 줄, 꺼내기 자식 고르기와 `c++;` 줄, 꺼낸 값 칩, heapify 끝, 퀴즈 1번, 스크린샷 heap-player)와 영어(heapify 9단계), SCENE_PAGES, 상자 검사에 칩 글자.
- **줄바꿈 사고와 고침**: 첫 verify:full 에서 1024 폭의 인덱스 레슨 "B*트리" 가 `B*` / `트리` 로 갈라졌다(새 묶음으로 목차가 바뀌어 줄 끝 위치가 옮겨 가며 드러남). `word-break: keep-all` 이어도 Chromium 은 일부 기호 앞뒤에서 한글과 붙은 조각을 가른다. 기호마다 `min-content` 폭으로 재어 `* # & < = > @ ^ _ ~ + % $` 와 백틱을 `keep-words.tsx` 의 BREAKABLE 에 더하고 Vitest 사례와 ADR-0005 에 적음. 초안의 MDX 본문에 맨 `n <= d` 가 있어 빌드가 깨진 것도 인라인 코드로 고침.
- **문서**: DSA-004(checked), CASE-069, 070, 071, DESIGN 17.4, 로드맵(다음 차례에 병합 정렬과 퀵 정렬), changelog, 버전 0.21.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 206, e2e 199 통과, 3 건너뜀). 스크린샷 desktop, mobile heap-player 와 넓은 화면 꺼내기 3단계, 412 폭 heapify 9단계를 직접 확인
- **다음**: 데이터베이스 격리 수준과 이상 현상.

## 2026-12-15 - 네트워크 레슨 "TCP 3-way 핸드셰이크와 연결 종료" 공개 (v0.20.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안(우분투 24.04 WSL 에서 nc, ss, 파이썬 소켓으로 TIME-WAIT, CLOSE-WAIT, accept 없는 연결, SYN 재전송을 관찰). 웹에 닿지 못한 주장 목록을 web-fetch 하위 작업 넷이 원문과 대조(RFC 9293 은 요약이 아닌 원문 문장으로 두 번째 대조). 고친 것:
  - SYN 재전송: tcp(7) 의 "약 127초" 만 적었었다. 지금 커널 문서는 `tcp_syn_retries` 6 과 `tcp_syn_linear_timeouts` 4 로 마지막 재전송 67초, 끝 131초라고 적는다: 둘을 함께 적고, 관찰(마지막 약 71초, 끝 약 138초)은 그 옆에.
  - ISN 식은 RFC 9293 에서 SHLD-1(시계는 MUST-8, F 를 바깥에서 계산할 수 없음은 MUST-9). RFC 6528 은 RFC 9293 이 대신한다고 출처에 적음.
  - 윈도우 netstat: 문서의 상태 목록은 TIMED_WAIT, LISTEN 이지만 이 컴퓨터의 윈도우 11 출력은 TIME_WAIT, LISTENING(상태 단어만 세어 봄). 본문에 둘 다.
  - tcpdump 깃발에 R 을 더하고, 상대 번호는 대화의 둘째 패킷부터라는 문서 표현대로.
  - `ss` 가 고아 FIN-WAIT-2 의 타이머를 timewait 로 보이는 까닭: 커널 소스의 `TCP_FIN_TIMEOUT` 이 `TCP_TIMEWAIT_LEN`.
  - 애니메이션 절을 장면에 맞춰 다시 씀. 본문 표는 서버가 응답에 확인을 얹는 경우, 장면의 데이터 시나리오는 확인을 따로 먼저 보내는 경우라 그 차이를 적음.
- **장면** `src/animations/tcp-handshake/`: 연결 맺기(5 프레임), 데이터와 ACK(6), 연결 끊기(8). frames.ts 가 작은 TCP 모델(send, receive 가 SND.UNA, SND.NXT, RCV.NXT 를 RFC 규칙대로 바꿈)을 돌려 번호를 만든다. 설계에서 고른 것:
  - 화살표를 비스듬히(보낸 때와 닿은 때가 다름). 받은 쪽이 바로 답하는 조각은 닿은 자리에서 떠나 꺾인 모양이 되는데, 그 틈이 레인 가까이에서 좁아 "SYN, ACK seq=5000 ack=1001" 같은 긴 글자는 들어가지 않았다(좁은 배치 레인 간격 192). 화살표에는 플래그만 두고 번호는 tcpdump 한 줄 같은 조각 기록 표로 뺐다. Vitest 가 글자 상자와 모든 화살표 선을 촘촘히 찍어 겹침을 검사.
  - 상태가 바뀐 자리를 레인 바깥쪽에 남겨 위에서 아래로 상태 순서가 읽히게 함. 2MSL 은 클라이언트 레인 위 주황 점선.
  - 끊기 2단계 설명의 "read 가 0" 을 자바 독자에 맞춰 "C 는 0, 자바 InputStream.read 는 -1" 로(퀴즈 5번과 맞춤).
- **카탈로그**: 제목을 "TCP 3-way 핸드셰이크와 연결 종료" 로 늘리고 요약, 키워드를 레슨 범위에 맞춤. 이것으로 준비 중 레슨이 0 개(상태 줄은 "레슨 N개" 만 보임). TCP 와 UDP 레슨의 "준비 중인 레슨" 문장을 링크로.
- **v1.0 기준**: 주제별 3개 이상, 모두 12개 이상, 레슨마다 애니메이션과 퀴즈를 채웠다(운영체제 8, 네트워크 5, 자료구조 3, 데이터베이스 3). 남은 기준은 규칙 confirmed(사용자 확인). 0001-mvp 와 todo 에 표시.
- **연결**: globals.css `stage-tcp-*`(바뀐 칸은 겹친 선택자), e2e 한국어(맺기 2단계 라벨, 바뀐 칸 테두리 굵기, 끊기 5단계와 끝, 2MSL, 퀴즈 1번, 스크린샷 tcp-player)와 영어(데이터 2단계), SCENE_PAGES.
- **문서**: NET-001(checked), CASE-006 은 CASE-066 으로 구현, CASE-066, 067, 068, DESIGN 17.4, todo, 로드맵(다음 차례에 DNS), changelog, 버전 0.20.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 200, e2e 191 통과, 3 건너뜀. 장면 겹침 검사가 세 시나리오 모든 단계의 돌린 글자까지 봄). 장면은 anim-shot 으로 desktop 1440(세 시나리오), mobile 412(맺기, 끊기 끝) 직접 확인, e2e 스크린샷 tcp-player 확인
- **다음**: 힙과 우선순위 큐(본문 초안을 하위 작업이 쓰는 중, 장면은 리드).

## 2026-12-15 - 운영체제 레슨 "윈도우 레지스트리 구조" 공개 (v0.19.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안(Microsoft Learn Win32 레지스트리 문서, reg 명령, PowerShell, .NET, OpenJDK 소스. 윈도우 쪽에서는 읽기 명령만 돌려 출력 모양을 봄). 리드가 web-fetch 하위 작업으로 원문을 다시 대조해 고친 것:
  - 키 이름 255자에는 뿌리 키부터의 절대 경로가 들어간다(문서 문장).
  - HKCC 경로 대소문자를 문서대로 `HKLM\System\...`.
  - `S-1-5-19`, `S-1-5-20` 이름은 Well-known SIDs 페이지에 없고 윈도우 서버 Understand security identifiers 에 있다: 출처를 바꿈. `.DEFAULT` 는 레이먼드 첸의 글을 출처로 더함.
  - HKCR 의 "HKLM 쪽은 모든 사용자 기본, HKCU 쪽은 대화형 사용자" 와 쓰기 규칙은 Merged View 가 아니라 HKEY_CLASSES_ROOT Key 페이지: 인용 문서명을 고침. `RegOpenUserClassesRoot` 문장은 Merged View 의 실제 문장대로.
  - `KEY_WOW64_*` 의 "OR 로 더함", "32비트 윈도우는 무시" 는 Registry Key Security and Access Rights 페이지. 둘을 함께 주면 실패(Accessing an Alternate Registry View).
  - `RegQueryValueEx` 는 문서가 펼침을 말하지 않는다: "저장된 그대로, 펼치기는 ExpandEnvironmentStrings(Registry Value Types)" 로.
  - 사용자 환경 변수 키 `HKCU\Environment` 는 문서에 없어 관찰로 표시.
  - 애니메이션 절을 장면에 맞춰 다시 씀(명령 줄과 비트 칩, 나무의 줄 표시, 꼬리표, 메모와 결과, 값 표, 좁은 배치).
- **장면** `src/animations/registry/`: HKCU 값 읽기(7단계), HKCR 합친 보기(7), 32비트 리디렉션(6). 처음부터 넓은 배치(640 x 410)와 좁은 배치(400 x 642). 나무에는 시나리오에 필요한 키만, SID 는 `S-1-5-21-...-1001` 로 줄임. HKCR 이 12줄을 다 써서 나무 자리는 12줄로 고정(시나리오를 바꿔도 높이가 같다).
- **CSS**: `stage-reg-*` 를 조인 블록 뒤에 두고, 공용 표 칸 수식은 `.stage-join-cell.stage-reg-cell--hit` 처럼 겹친 선택자(v0.18.0 규칙).
- **새 묶음**: 운영체제 > 윈도우 > 시스템(`system`, 셸과 실행 다음). catalog.test 의 운영체제 레슨 수 8.
- **연결**: catalog, globals.css, e2e 한국어(세 시나리오, 하이브 파일, 찾은 값 테두리 굵기, `.log 키 없음`, 퀴즈 1번, 스크린샷 registry-player)와 영어(`/reg:64` 단계), SCENE_PAGES, 상자 검사에 비트 칩 글자.
- **문서**: OS-008(checked), CASE-063, 064, 065, DESIGN 17.4(레지스트리 장면), todo P2, 로드맵(다음 차례에 윈도우 서비스와 프로세스 추가), changelog, 버전 0.19.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 193, e2e 183 통과, 3 건너뜀). 장면은 anim-shot 으로 desktop 1440(세 시나리오), mobile 412(HKCU, 32비트) 직접 확인, e2e 스크린샷 registry-player 두 뷰포트 확인
- **다음**: TCP 3-way 핸드셰이크(본문 초안을 하위 작업이 쓰는 중, 장면은 리드).

## 2026-12-15 - 운영체제 레슨 "리눅스 프로세스와 시그널" 공개, 넓은 장면의 좁은 배치 (v0.18.0, MINOR: 새 레슨 + 화면 기능)

- **본문**: 하위 작업이 초안(man7.org man-pages 6.20, bash 설명서, POSIX, 도커, systemd, 쿠버네티스, 자바 문서와 OpenJDK 21 소스 대조. 우분투 24.04 WSL 에서 좀비, 128+N, trap 일꾼, SigIgn/SigCgt, 작업 제어를 실제로 돌림. 자바, 도커, 실제 터미널 키는 실행 못 함)을 쓰고 리드가 고쳤다.
  - 용어: 본문은 "신호", 제목과 장면은 "시그널" 이었다. 개발자가 흔히 쓰고 찾는 말인 "시그널" 로 통일(조사를 받침 있는 꼴로, 괄호 뒤 조사는 문장을 바꿈). 검색 키워드에는 둘 다.
  - 애니메이션 절을 장면에 맞춰 다시 씀: 301 은 처리기가 없는 게 아니라 SIGTERM 을 무시(`trap '' TERM`)하고, `kill -KILL` 뒤 `wait 301` 의 `$?` 가 137.
- **장면** `src/animations/signals/`: 만들기와 거두기(7단계), SIGTERM 과 SIGKILL(9), 고아(7). 화면을 보고 고친 것:
  - 시그널 이름표가 `warning` 글자색이라 어두운 무대에서 거의 안 보였다: `warning` 바탕에 흰 글자.
  - 비스듬한 간선 위 이름표가 제 화살을 덮었다(단 사이 틈 20 에 높이 16 이름표): 선의 가로 범위 바깥, 자식 쪽으로. Vitest 가 모든 간선을 촘촘히 찍어 이름표와 겹치지 않는지 검사.
  - 배경 작업을 kill 한 단계에서 `$? = 137` 을 보이면 kill 명령의 `$?`(0) 로 읽힌다: 터미널 줄을 `$ wait 301; echo $?` 로.
  - 고아 입양 단계 설명에 subreaper 한 문장(하위 작업이 WSL 에서 고아가 PID 1 이 아닌 Relay 로 가는 것을 봄).
- **좁은 배치(ADR-0008, todo P2 일부)**: 넓은 장면이 배치 객체 둘(WIDE, NARROW 400)을 갖고 두 SVG 를 함께 그린다. 재생기 폭 600 미만이면 좁은 쪽만 보인다(`stage-only-*`). ARP 장면을 옮김(줄인 호스트 칸과 범례 줄, 표 위아래, 프레임 칸 두 줄), 시그널 장면은 처음부터 두 배치. e2e 장면 검사는 `svg.stage-svg:visible` 만 잰다(전에는 휴대폰에서 숨은 넓은 SVG 를 재 검사가 비어 있었을 것).
- **CSS 우선순위 고침**: ARP 의 새 줄과 브로드캐스트 칸 테두리(v0.17.0 부터), 시그널의 지금 줄과 좀비 칸 테두리가 보이지 않았다. 공용 `.stage-join-cell` 규칙이 globals.css 뒤쪽에 있어 같은 우선순위의 수식 클래스를 덮었다: `.stage-join-cell.stage-xxx` 로 겹쳐 쓰고 DESIGN 17.4 에 규칙, e2e 에 테두리 굵기 검사.
- **새 묶음**: 운영체제 > 리눅스 > 프로세스와 시그널(`process`, 입출력 다음). catalog.test 와 home-table.test 의 리눅스 목록 기대값을 갱신.
- **연결**: catalog, globals.css `stage-sig-*` 와 `stage-arp-legend`, 좁은 배치 규칙, e2e 한국어(세 시나리오, 이름표, 퀴즈 1번, 스크린샷 signals-player)와 영어, SCENE_PAGES, 상자 검사에 이름표와 상태 배지.
- **문서**: OS-007(checked), CASE-060, 061, 062, ADR-0008, DESIGN 17.4(좁은 배치 규칙, ARP 좁은 배치, 시그널 장면), todo P2 갱신, 로드맵, changelog, 버전 0.18.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 189, e2e 175 통과, 3 건너뜀). CSS 우선순위 고침 뒤 다시 돌려 같은 결과. 장면은 anim-shot 으로 세 시나리오 주요 단계와 ARP 좁은 배치를 desktop 1440, mobile 412 에서 직접 확인, e2e 스크린샷 signals-player 두 뷰포트 확인
- **다음**: 윈도우 레지스트리(본문 초안을 하위 작업이 쓰는 중, 장면은 리드가 scratchpad 에서 작성 중).

## 2026-12-15 - 네트워크 레슨 "이더넷 프레임과 MAC, ARP" 공개 (v0.17.0, MINOR: 새 레슨)

- **본문**: 하위 작업이 초안(RFC 826, 894, 9542, 1122, 5227, IANA, 리눅스 매뉴얼, 커널 문서 대조, 우분투 24.04 WSL 에서 `ip neigh` 등 관찰. tcpdump 와 자바는 실행 못 함)을 쓰고 리드가 두 가지를 바꿨다.
  - 원격 주소 8.8.8.8(실제 공개 주소)을 RFC 5737 문서용 203.0.113.20 으로(IP 헤더 레슨과 같은 값). 자바 마스크 예의 16진수, 퀴즈 7곳, 출처에 RFC 5737.
  - "스위치 배우기" 시나리오가 앞 9단계를 "ARP 요청과 응답" 과 똑같이 되풀이했다: 표가 빈 스위치에서 C 가 B 에게 보내는 유니캐스트가 넘치고(모르는 목적지), 답이 오간 뒤 한 포트로만 가는 11단계로 새로 짰다. 왼쪽 표는 보내는 쪽의 캐시(이 시나리오는 C).
- **장면** `src/animations/arp/`: 688 x 376 넓은 장면. 캡션의 MAC 뒤 조사를 "=" 와 쌍점 꼴로. `sameNetwork` 는 몫 비교로 단순화.
- **새 묶음**: 네트워크 > 데이터 링크 계층(`link`), 인터넷 계층 앞.
- **재생기 제목**: 휴대폰에서 긴 제목(이 장면)이 sh-classic 패널 제목의 한 줄 고정 때문에 잘렸다. 재생기 제목만 줄을 바꾸게 하고(DESIGN 17.4), e2e 장면 페이지 검사에 제목 잘림 검사를 더함.
- **알려진 한계**: 휴대폰에서 넓은 장면은 1배 + 가로 스크롤(todo P2 그대로). 이 장면은 C, R 과 MAC 표가 처음에 가려진다.
- **연결**: catalog, globals.css `stage-arp-*`, e2e 한국어(세 시나리오, 판단 줄, 퀴즈 1번, 스크린샷 arp-player)와 영어, SCENE_PAGES, 상자 검사에 칩과 포트 글자.
- **문서**: NET-005(checked), CASE-056, 057, 058, DESIGN 17.4 장면 항목과 재생기 제목, 로드맵, changelog, 버전 0.17.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 185, e2e 167 통과, 3 건너뜀). 장면은 anim-shot 으로 세 시나리오 주요 단계를 desktop 1440, mobile 412 에서 직접 확인
- **다음**: 리눅스 프로세스와 시그널(본문 초안을 하위 작업이 쓰는 중, 장면은 리드).

## 2026-12-15 - 데이터베이스 레슨 "인덱스와 B-트리" 공개 (v0.16.0, MINOR: 새 레슨)

- **본문**: 하위 작업(fork)이 초안을 쓰고(출처 대조, SQLite 3.45.1 로 실행 계획과 100만 키 인덱스 모양 실측, PostgreSQL 계획은 문서 예), 리드가 장면에 맞춰 애니메이션 절을 고쳤다. 장면 문구의 "잎" 은 본문 용어 "리프" 로 통일(조사도 맞춤).
- **장면** `src/animations/btree/`: 찾기(7단계), 범위 읽기(12), 넣기와 쪼개기(13). 화면을 보고 고친 것:
  - 리프 줄이 넣기 시나리오(높이 3) 기준이라 찾기와 범위 읽기에서 위가 비었다: 시나리오의 최대 높이로 가운데 맞춤(`leafYFor`).
  - 뿌리를 쪼개는 순간 `leavesInOrder` 가 옆 노드를 빼먹어 리프 연결 화살표가 사라지고 "리프 2" 로 보였다: 옆 노드의 리프를 잇게 고치고 회귀 테스트.
  - 안쪽 노드를 쪼갤 때 왼쪽 반쪽이 자식 2개였다가 다음 단계에 자식을 넘겨받았다: 키 수에 맞춰 바로 3개로 나누고, 올라가는 키 30 은 어느 노드에도 두지 않고 두 반쪽 사이에 띄운다. 올라가는 키 표시는 그 키를 가진 노드에만(전에는 같은 값의 리프 키에도 붙어 복사처럼 보였다).
  - 찾기와 넣기 코드가 코드 패널에서 두 줄로 꺾였다(줄 앞에 ":" 가 오는 꺾임): 줄을 짧게 나눔(찾기 8줄, 넣기 12줄).
- **연결**: catalog(db > SQL, GROUP BY 다음), globals.css `stage-bt-*`, e2e 한국어(세 시나리오, 퀴즈 1번, 스크린샷 btree-player)와 영어, SCENE_PAGES, 상자 검사에 `.stage-bt-key`.
- **문서**: DB-003(checked), CASE-053, 054, 055, DESIGN 17.4 장면 항목, 로드맵(다음 차례 갱신), changelog, 버전 0.16.0.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 185, e2e 159 통과, 3 건너뜀). 장면은 anim-shot 으로 세 시나리오 주요 단계를 desktop 1440, mobile 412 에서 직접 확인
- **다음**: 이더넷과 ARP(장면과 본문 초안 준비됨).

## 2026-12-15 - 목차 검색에 주제와 묶음 페이지 (v0.15.1, PATCH: 기존 검색 기능 확장)

- **요청 출처**: todo P2 "검색 색인에 주제, 묶음 페이지 더하기". 레슨 본문은 하위 작업 둘(인덱스와 B-트리, 이더넷과 ARP)이 초안을 쓰는 동안 진행.
- **수정**: 색인 만들기를 `src/content/search-index.ts`(`buildSearchIndex`)로 옮겨 테스트할 수 있게 하고, 모든 주제와 묶음 페이지를 레슨 앞에 넣었다. `SearchDoc.page` 는 자기 이름으로만 찾고(그래야 "운영체제" 로 찾을 때 그 아래 묶음 페이지가 모두 딸려 나오지 않는다) 결과 종류 `page`("레슨 목록", "Lesson list")는 레슨 제목보다 앞. 둘째 줄은 바깥 갈피, 주제 페이지는 주제 요약.
- **테스트**: search.test 2건, search-index.test 2건(CASE-059), e2e 목차 검색에 "리눅스" 첫 결과 확인.
- **문서**: UI-001, CASE-059, DESIGN 17 검색칸, todo 항목 제거, changelog, 버전 0.15.1.
- **검증**: `npm run verify:full` EXIT 0 (Vitest 185, e2e 151 통과, 3 건너뜀)
- **다음**: 인덱스와 B-트리(장면 준비됨, 본문 초안 기다림), 이더넷과 ARP(장면 준비됨).

## 2026-12-15 - 자료구조 레슨 "다익스트라 최단 경로" 공개 (v0.15.0, MINOR: 새 레슨)

- **레슨**: 간선에 무게가 붙으면(자바 무게 인접 목록), BFS 로는 왜 안 될까, 완화, 가장 가까운 정점부터 확정하는 이유(BFS 는 무게가 모두 1 인 다익스트라), 자바 PriorityQueue 와 낡은 항목(값 줄이기가 되는 IndexMinPQ), 시간과 공간, 경로 되짚기, 음수 간선(settled 버전이 틀리는 예, 벨만-포드, 상수를 더하면 안 되는 이유), BFS 와 비교 표, OSPF, 자바 메모, 직접 해 보기, 퀴즈 6문항 (ko, en).
- **장면** (`src/animations/dijkstra/`): 코드 패널 옆 viewBox 400 x 324, BFS 와 DFS 장면의 그래프 자리, 띠, 표, 아래 두 줄을 재사용. 간선 무게 상자, 우선순위 큐(꺼낸 항목이 맨 왼쪽), 방향 간선 화살촉. 시나리오: 기본 21단계, BFS 와 비교 7단계, 음수 간선 10단계.
- **병행 작업**: 본문, 퀴즈, 규칙 초안은 하위 작업이 algs4 4.4 와 구현 코드, Java 21 PriorityQueue, RFC 2328 원문과 대조해 썼다. 장면은 본 작업이 스크래치에서 만들고 프레임 값을 초안의 표와 맞췄다.
- **테스트**: frames.test 6건(CASE-050, 051, 052, pathTo 경계, 코드 줄, 배치), e2e 한국어(세 시나리오, 코드 줄, 퀴즈 1번, 스크린샷 dijkstra-player)와 영어, 겹침 검사 경로.
- **문서**: DSA-003, CASE-050, 051, 052, DESIGN 17.4, 로드맵(다음 차례에 힙과 우선순위 큐 추가), changelog, 버전 0.15.0.
- **검증**: 장면을 처음 띄웠을 때 "음수 간선" 을 누르면 페이지가 멈췄다. 정점 4개 그래프에서 목표 E(4)로 `pathTo` 를 부르면 `edgeTo[4]` 가 undefined 라 `!== null` 고리가 끝나지 않았다. `pathTo` 가 배열 밖 목표와 고리에 빈 배열을 돌려주게 고치고 길 줄은 BFS 와 비교에서만 계산, 회귀 테스트 추가. 본문의 애니메이션 문단을 장면과 대조해 꺼낸 칸, BFS 나무 색과 목표 고리, 화살촉과 빨간 테두리 설명을 더했다. `npm run verify:full` 통과: typecheck, lint, format:check, Vitest 168, 훅 31건, build, Docker 갱신, e2e 151 통과, 3 의도적 건너뜀. 화면 확인: desktop, mobile dijkstra-player, 세 시나리오 주요 단계 스크린샷.
- **다음**: 인덱스와 B-트리.

## 2026-12-15 - 쪽 목차 피드백 두 번: 세 영역 배치, 한 줄 줄임과 한 줄 말풍선, 점선 트리 (v0.14.1, PATCH: 공개 기능 피드백 반영)

- **피드백 1** (`docs/feedback-archive/2026-12-15-toc-layout/toc-margins-and-wrap.png`): 목차가 보일 때 본문 왼쪽 여백(약 180px)과 오른쪽(본문과 목차 사이 약 30px)이 맞지 않는다. 항목이 줄바꿈되니 한 줄로 줄이고 마우스를 올리면 전체를 보여 달라. 왼쪽 목차처럼 단계를 표시해 달라.
- **첫 고침(커밋 전)**: 본문 열과 목차를 한 묶음으로 가운데 정렬해 "본문 왼쪽 여백 = 목차 오른쪽 여백" 을 맞췄다. 컨테이너에 올린 이 상태를 사용자가 보고 둘째 피드백을 줬다.
- **피드백 2** (`toc-areas-round2.png`): 쪽 목차 오른쪽에만 여백이 생긴다. 사이드바 | 컨텐츠 | 네비게이션 으로 영역이 잡혀야 한다. 말풍선 글자가 두 줄인데 한 줄이어야 한다.
- **원인**: 두 번 모두 여백을 "화면 끝 기준 좌우" 로 재고, 눈에 보이는 이웃(왼쪽 목차, 쪽 목차)과의 거리로 재지 않았다. v0.13.0 e2e 도 화면 끝 기준 24px 오차로만 검사했다.
- **고침** (ADR-0007): 본문 칸 1240px 이상이면 `.lesson-layout` 네 열 그리드 `minmax(48px, 1fr) | 본문 열 | minmax(48px, 1fr) | 240px`. 쪽 목차는 본문 칸 오른쪽 끝에 붙고(안쪽 여백 16px), 본문 열은 두 목차 사이 가운데. 모자라면 두 여백은 48px 에서 멈추고 본문 열이 좁아진다. 1240px 보다 좁으면 쪽 목차를 숨긴다(1440 그대로). 목차 항목은 `sh-tree` 점선 트리(접기 없음), 한 줄 고정과 "...". 넘친 항목만 마우스를 올리거나 키보드 초점에서 `sh-tooltip` 말풍선이 전체 제목을 한 줄로 행에 꼭 맞게 덮는다(오른쪽 끝을 행 끝에 맞추고 본문 쪽으로 늘어남). 넘침은 ResizeObserver 와 글꼴 적재 뒤에 잰다.
- **테스트**: lesson-toc.test 에 트리 묶기(CASE-044). e2e CASE-045 는 1920 폭에서 두 여백 차이 1px 이하(48px 이상), 쪽 목차가 오른쪽 끝에 붙음, 안쪽 목록 수 = h3 수, 항목 한 줄, 말풍선 한 줄(행보다 넓고 오른쪽 끝이 행 끝)을 검사.
- **문서**: ADR-0007, UI-009(사용자 피드백으로 confirmed), CASE-044, CASE-045, DESIGN 17.3, changelog, 버전 0.14.1.
- **검증**: `npm run verify:full` 통과: typecheck, lint, format:check, Vitest 162, 훅 31건, build, Docker 갱신, e2e 143 통과, 3 의도적 건너뜀. 첫 고침 중 e2e 1건 실패(감싸개 `aside` 가 보조 영역을 하나 더 만들어 `getByRole("complementary")` 가 갈림)는 `div` 로 되돌려 해결. 직접 잰 값(GROUP BY 레슨, 왼쪽 목차와 본문 글자 사이 / 본문 글자와 쪽 목차 선 사이 / 쪽 목차와 오른쪽 끝): 창 1540, 1650 에서 72 / 72 / 0, 1920 에서 94 / 94 / 0, 2560 에서 414 / 414 / 0, 1530 이하와 휴대폰은 쪽 목차 숨김, 가로 넘침 0. 화면 확인: desktop-lesson-toc(1920, 말풍선 한 줄), 1650 화면과 말풍선 스크린샷.
- **다음**: 다익스트라(장면과 테스트는 스크래치에 준비됨).

## 2026-12-15 - 데이터베이스 레슨 "SQL GROUP BY 와 집계" 공개 (v0.14.0, MINOR: 새 레슨)

- **레슨**: 예시 테이블(조인 레슨 + salary), 집계 함수와 NULL(행이 없을 때), GROUP BY 와 NULL 무리, SELECT 에 쓸 수 있는 열(PostgreSQL 의 규칙과 SQLite 의 bare column, max 특수 경우), WHERE 와 HAVING(조건 자리가 질문을 바꿈), 절의 처리 순서와 별칭, ORDER BY 와 NULL 정렬 자리, 조인과 count(*) 대 count(열), 정렬과 해시로 묶기(EXPLAIN), 자바 JDBC 로 읽기(wasNull), 직접 해 보기, 퀴즈 6문항.
- **장면** (`src/animations/sql-group-by/`): 코드 패널(같은 일을 하는 자바) 옆 viewBox 400 x 300. 조인 장면의 `Cell`, `Head` 를 내보내 재사용(글자 class 덧붙임 `valueCls` 추가). 시나리오 셋: 해시로 묶기(8단계, 무리는 10, 20, NULL 순서), WHERE 와 HAVING(8단계, Lee 가 빠져 20 무리 없음, NULL 무리 지움), 정렬해서 묶기(7단계, 키가 바뀔 때 내보냄, 결과 NULL, 10, 20). 오른쪽 아래 판정 칸에 식과 결론.
- **병행 작업**: 본문, 퀴즈, 규칙과 사례 초안은 하위 작업이 PostgreSQL, SQLite, Java 21 문서와 대조하고 예시 결과는 SQLite 3.45.1(파이썬 sqlite3)로 돌려 썼다(PostgreSQL, sqlite3 명령, JDK 없음). 리드가 장면을 만들고 설명 문단에 판정 칸과 점선 칸을 더했다. 같은 하위 작업이 v0.11.0 영어 BFS 링크 사고를 찾아 v0.13.0 에서 고쳤다. 제안 사례 번호 044~046 은 쪽 목차와 링크 검사가 먼저 써서 047~049 로 옮겼다.
- **테스트**: frames.test 5건(CASE-047, 048, 049, 코드 줄, 배치), e2e 한국어(세 시나리오, 코드 줄, 퀴즈 1번, 스크린샷 group-by-player)와 영어, 겹침 검사 경로. 링크 검사가 새 레슨의 안쪽 링크도 본다.
- **문서**: DB-002(checked), CASE-047, CASE-048, CASE-049, DESIGN 17.4(GROUP BY 장면), 로드맵(체크, 다음에 인덱스와 B-트리), changelog, 버전 0.14.0.
- **검증**: `npm run verify:full`: 첫 실행은 e2e 줄바꿈 검사(CASE-025) 2건 실패. 본문 목록의 인라인 코드 `HashMap<키, 누적값>` 이 공백에서 갈라졌다(1024, 휴대폰). 네 곳(두 언어)을 `HashMap` 만 코드로 두게 고쳐 다시 돌려 통과: typecheck, lint, format:check, Vitest 161, 훅 31건, build, Docker 갱신, e2e 143 통과, 3 의도적 건너뜀. 화면 확인: e2e 스크린샷 desktop, mobile(Park 단계).
- **다음**: 다익스트라(장면은 스크래치에서 작성, 값은 초안 표와 일치 확인), 이더넷과 ARP.

## 2026-12-15 - 레슨 오른쪽 쪽 목차, 레슨 안 링크 검사 (v0.13.0, MINOR: 새 화면 기능 + 고침)

- **쪽 목차** (`src/components/pages/lesson-toc.tsx`, todo P1): 빌드 때 뽑은 절 제목(`lessonOutline`)을 레슨 본문 열 오른쪽 여백에 늘어놓고, 본문 칸 스크롤 위치로 지금 절을 고른다(기준선 96px, 끝까지 내리면 마지막 절). 본문 칸을 CSS 컨테이너로 두고 목차 상자 폭을 여백 폭으로 계산해, 여백이 140px 보다 좁으면 숨긴다. 그래서 1440 기본 화면과 휴대폰의 배치, 본문 열 폭(피드백으로 정한 값)은 그대로이고, 기본 목차 폭으로 창 약 1900px 부터 보인다. 본문 열 폭을 줄여 1440 에서도 보이게 하는 안은 장면 크기와 이전 폭 피드백을 건드려 택하지 않았다.
- **고침**: 영어 BFS 레슨의 DFS 링크가 `/learn/dsa/dfs/`(한국어)였다(v0.11.0, GROUP BY 초안 하위 작업이 발견). `src/content/links.test.ts` 가 모든 MDX 의 안쪽 링크를 언어 접두사, 끝 슬래시, 공개 레슨이나 묶음 존재로 검사한다.
- **다듬기**: 서술자 레슨 제목이 목차 트리에서 잘려 "리눅스 파일 서술자와 파이프" 로 줄임(리다이렉션은 요약에 남음). 서술자 장면에서 exec 전 자식 표 이름을 "sh 자식".
- **테스트**: lesson-toc.test 3건(CASE-044), links.test 2건(CASE-046), e2e 쪽 목차(CASE-045, desktop 만, 스크린샷 desktop-lesson-toc).
- **문서**: UI-009(assumed, 사용자 확인 대기), UI-010, CASE-044, CASE-045, CASE-046, DESIGN 17.3(쪽 목차), todo P1 에서 뺌, changelog, 버전 0.13.0. 이어서 쓸 GROUP BY 와 다익스트라 사례 번호는 CASE-047 부터.
- **검증**: `npm run verify:full`: 첫 실행은 e2e 1건 실패(모든 페이지를 차례로 여는 "문서 자체에는 스크롤이 생기지 않는다" 가 30초를 넘김, 페이지 수가 늘어서). 그 검사에 `test.slow()` 를 달고 다시 돌려 통과: typecheck, lint, format:check, Vitest 156, 훅 31건, build, Docker 갱신, e2e 135 통과, 3 의도적 건너뜀. 본문 칸 가로 넘침은 휴대폰, 1440, 1920 에서 0 으로 따로 쟀다(1920 에서 쪽 목차 폭 174). 화면 확인: desktop-lesson-toc(2000 폭), fd 와 DFS 장면.
- **다음**: GROUP BY(장면 작성 중), 다익스트라(초안 작업 중).

## 2026-12-15 - 운영체제 레슨 "리눅스 파일 서술자, 리다이렉션, 파이프" 공개 (v0.12.0, MINOR: 새 레슨 + 다듬기)

- **레슨**: 파일 서술자(번호, 열린 파일 설명, 파일의 세 겹), 리다이렉션은 셸이 exec 전에 표를 고치는 것, `> out 2>&1` 과 `2>&1 > out` 의 순서, 파이프와 EOF(쓰는 끝이 모두 닫혀야), 용량과 막힘, /proc 로 표 보기, fork, exec 와 close-on-exec, 자바 ProcessBuilder, 흔한 함정 넷(`sort f > f`, sudo 와 리다이렉션, 닫지 않은 쓰는 끝, 2>&1 의 자리), 직접 해 보기, 퀴즈 6문항. 새 묶음 운영체제 > 리눅스 > 입출력.
- **장면** (`src/animations/linux-fd/`): 코드 패널(셸이 하는 시스템 호출을 C 로) 옆 viewBox 400 x 290. 프로세스마다 서술자 표(0 ~ 4) 를 나란히, 칸 왼쪽 띠 색이 대상(터미널, out.txt, 파이프 쓰기, 읽기), 바뀐 칸 테두리, 아래 출력 상자 둘. 시나리오 셋: `> out.txt 2>&1`(9단계), `2>&1 > out.txt`(9단계, 2 가 터미널에 남음), `ls | wc -l`(14단계, 셸까지 닫아야 쓰는 끝이 ls 하나).
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 man7 페이지, POSIX, Java 21 문서와 대조하고 우분투(WSL)의 bash 와 파이썬으로 값을 확인해 썼다(strace 없음, JDK 없음). 리드가 장면 설명 문단을 실제 장면(표 여러 개, 띠 색, 출력 상자)에 맞게 다시 썼다. 같은 시간에 GROUP BY 와 다익스트라 초안을 하위 작업 둘이 쓰는 중.
- **다듬기**: DFS 장면의 빈 방문 순서, 끝난 순서 줄에 "-".
- **테스트**: frames.test 5건(CASE-041, CASE-042, CASE-043 단계별 표, 코드 줄 범위, 배치), catalog.test 와 home-table.test 의 리눅스 묶음 기대값(입출력 단원), e2e 한국어(세 시나리오의 핵심 단계와 끝, 코드 줄, 퀴즈, 스크린샷 fd-player)와 영어, 겹침 검사 경로와 `.stage-fd-label` 상자 검사.
- **문서**: OS-006(checked), CASE-041, CASE-042, CASE-043, DESIGN 17.4(서술자 표 장면), 로드맵(체크, 다음 차례), changelog, 버전 0.12.0.
- **검증**: `npm run verify:full`: typecheck, lint, format:check, Vitest 151, 훅 31건, build, Docker 갱신, e2e 134 통과, 2 의도적 건너뜀. 화면 확인: 1440 파이프 시나리오(셸이 닫는 단계), 영어 2>&1 > out.txt 끝 단계, e2e 스크린샷 desktop, mobile(dup2(1, 2) 단계).
- **다음**: GROUP BY, 다익스트라(초안 작업 중), 이더넷과 ARP.

## 2026-12-15 - 자료구조 레슨 "깊이 우선 탐색(DFS)" 공개 (v0.11.0, MINOR: 새 레슨 + 다듬기)

- **레슨**: 한 갈래를 끝까지(실타래 비유), 재귀로 짜기(자바 `Dfs` 클래스, 단계 표), 호출 스택이 곧 스택, 전위와 후위 순서(DAG 의 위상 순서는 이름만), DFS 나무와 가장 짧지 않은 길, 반복문 셋(이웃을 모두 쌓고 꺼낼 때 표시, 쌓을 때 표시하면 DFS 가 아님, 다음 이웃 위치를 기억해 재귀와 같게), 시간과 공간, 연결 요소, StackOverflowError(-Xss, 명시적 스택), BFS 와 DFS 표, 직접 해 보기(jshell), 퀴즈 6문항.
- **장면** (`src/animations/dfs/`): 코드 패널 옆 viewBox 400 x 324. BFS 장면의 그래프, 띠, 표 부품을 그대로 쓰고(그래프 자리와 데이터도 `@/animations/bfs` 에서), 띠는 스택. 시나리오 셋: 재귀(18단계, 호출 스택 4칸까지), 스택 반복문(13단계, B 두 번 쌓임과 edgeTo 덮어쓰기), 길 비교(7단계, pathTo(C) 와 BFS 나무). 비교 목표는 C(E 까지는 DFS 와 BFS 의 길이 같아서, 하위 작업이 찾음).
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 algs4, Open Data Structures, JVMS, Java 21 문서와 대조하고 값은 파이썬으로 돌려 썼다(자바는 JDK 가 없어 눈으로만). 리드가 장면 설명 문단을 실제 장면(가로 띠, 빨간 테두리, 초록 BFS 나무)에 맞게 다시 쓰고, 영어 철자를 neighbor 로 맞췄다(BFS 레슨도). BFS 레슨의 "BFS 와 DFS" 절에서 DFS 레슨으로 링크.
- **테스트**: frames.test 5건(CASE-038 순서와 호출 스택 변화, CASE-039 순서와 덮어쓰기와 건너뜀, CASE-040 길, 코드 줄 범위, 배치), e2e 한국어(호출 스택 4칸 단계와 코드 줄, 세 시나리오 끝, 덮어쓰기 단계, 길 비교, 퀴즈, 스크린샷 dfs-player)와 영어, 겹침 검사 경로.
- **문서**: DSA-002(checked), CASE-038, CASE-039, CASE-040, DESIGN 17.4(DFS 장면), 로드맵(체크, 다음 차례에 TCP 핸드셰이크와 다익스트라), changelog, 버전 0.11.0.
- **검증**: `npm run verify:full`: typecheck, lint, format:check, Vitest 146, 훅 31건, build, Docker 갱신, e2e 126 통과, 2 의도적 건너뜀. 화면 확인: DFS 1440(스택 반복문 덮어쓰기 단계, 길 비교 BFS 단계), e2e 스크린샷 desktop, mobile(호출 스택 4칸).
- **다음**: 리눅스 파일 서술자와 파이프(초안 작업 중), GROUP BY, 이더넷과 ARP.

## 2026-12-15 - 데이터베이스 레슨 "SQL 조인: 행이 짝지어지는 방법" 공개 (v0.10.0, MINOR: 새 레슨)

- **레슨**: 예시 표(직원 4, 부서 3, Choi 의 NULL 과 빈 HR), 조인은 모든 짝을 만들고 거르는 것(12칸 판정 표), INNER, NULL 의 세 값(`NULL = NULL`, `IS NOT DISTINCT FROM`, 자바 `Objects.equals` 와 비교), OUTER 셋(LEFT, RIGHT, FULL 표), LEFT + `IS NULL`, ON 과 WHERE 의 함정, `count(*)` 와 `count(e.id)`, 실제 실행(중첩 루프, 해시, 병합 표와 자바 코드, 같음 연산자만 해시, SQLite 자동 인덱스), EXPLAIN QUERY PLAN, 결과 순서, USING 과 NATURAL(0행 함정), JDBC ResultSet, 직접 해 보기, 퀴즈 6문항. 제목을 "SQL 조인 실행 과정"에서 바꿈.
- **장면** (`src/animations/sql-join/`): 코드 패널 옆 viewBox 400 x 324. 장면 설명 문단은 리드가 색과 선의 뜻을 적어 다시 씀(초안은 한 문장). 왼쪽 employees 와 결과 표, 오른쪽 departments 와 비교 칸 또는 해시 표, 지금 짝을 잇는 선(참, 거짓, 알 수 없음 색). 시나리오 셋: INNER(14단계), LEFT(15단계, Choi NULL 채우기), 해시 조인(9단계, 넣기 3, 찾아보기 4). 코드 패널은 레슨 본문의 자바 코드와 같다.
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 PostgreSQL, SQLite, Java 21 문서와 대조하고 모든 SQL 결과를 SQLite 3.45.1 로 직접 실행해 썼다(SQL 표준은 열지 못해 출처에서 뺌, 자바는 JDK 가 없어 눈으로만). 같은 시간에 리드가 장면을 쓰고, DFS 본문 초안(하위 작업)이 도착했고 리눅스 파일 서술자 초안을 맡겼다.
- **테스트**: frames.test 6건(SQL 의 세 값, CASE-034 판정 순서와 결과와 코드 줄, CASE-035 LEFT 채우기, CASE-036 넣기와 찾기, 코드 줄 범위, 배치), e2e 한국어(Choi 알 수 없음 단계와 코드 줄, 세 시나리오 결과, 해시의 Choi 건너뜀, 퀴즈, 스크린샷 join-player)와 영어, 겹침 검사 경로와 표 칸 상자 검사.
- **문서**: DB-001 다시 씀(출처 교체, checked), CASE-008 대체 표시, CASE-034, CASE-035, CASE-036, DESIGN 17.4(조인 장면), 로드맵(체크, 다음 차례에 GROUP BY), todo(대표 레슨 남은 1개), changelog, 버전 0.10.0.
- **검증**: `npm run verify:full`: typecheck, lint, format:check, Vitest 141, 훅 31건, build, Docker 갱신, e2e 118 통과, 2 의도적 건너뜀(장면 설명 문단을 다시 쓴 뒤 한 번 더 돌려 같은 결과). 화면 확인: e2e 스크린샷 desktop, mobile(Choi 알 수 없음 단계).
- **다음**: DFS(본문 초안 도착, 장면 작성), 리눅스 파일 서술자와 파이프(초안 작업 중), GROUP BY.

## 2026-12-15 - 운영체제 레슨 "윈도우 환경 변수와 PATH" 공개 (v0.9.0, MINOR: 새 레슨)

- **레슨**: 환경 블록(`이름=값\0` 형식, 정렬, 이름 규칙, 크기), 자식은 부모의 사본(자바 `new HashMap<>(parentEnv)` 비유), 숨은 `=C:`, 시스템/사용자/프로세스 범위와 레지스트리 키, 새 변수가 열린 창에 안 보이는 이유(`setx` vs `set`, `WM_SETTINGCHANGE`), PATH 와 PATHEXT(문서의 확장자 우선순위와 관찰이 다름), cmd 의 `.;%PATH%` 와 폴더 먼저 고르기(자바 이중 for 문), PowerShell 의 명령 종류 순서와 현재 디렉터리 제외, `where` 와 `where.exe`, CreateProcess 여섯 곳과 `.exe` 하나, 세 방식 비교표, 함정(같은 이름, 현재 디렉터리의 같은 이름 파일과 `NoDefaultCurrentDirectoryInExePath`, 따옴표 없는 공백 경로, setx 로 PATH 고치기), 명령 표, 자바 `getenv` 대소문자와 `ProcessBuilder` 함정, 직접 해 보기, 퀴즈 6문항. 새 묶음 운영체제 > 윈도우 > 셸과 실행.
- **장면** (`src/animations/windows-path-search/`): viewBox 660. 친 명령, PATH 와 PATHEXT 줄, 찾는 곳마다 한 줄(역할, 폴더, 붙여 보는 이름 칩, 그 폴더의 실제 tool 파일). 시나리오 넷: 명령 프롬프트(cur 의 tool.bat), cmd 빈 폴더(p2 의 tool.bat, p3 의 tool.com 까지 안 감), PowerShell(이름 표, cur 건너뜀, p2 의 tool.bat), CreateProcess(여섯 곳, .exe 만, p3 의 tool.exe). 레슨의 실험 폴더를 그대로 쓴다.
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 Win32, Windows 명령, PowerShell, .NET, Java 21 문서와 대조하고 윈도우 11(Windows PowerShell 5.1, 자바 17)에서 실험 폴더로 직접 확인해 썼다. 리드가 장면 설명 문단을 실험 폴더 시나리오로 다시 쓰고(초안은 다른 예시 시스템을 설명했다), 확인 퀴즈 제목을 더하고, 환경 블록 예의 사용자 폴더 이름을 설명용 `kim` 으로 바꿨다.
- **테스트**: frames.test 5건(CASE-037 네 시나리오의 실행 파일, 단계 수, 상태, 배치: 글자 폭 어림으로 역할, 폴더, 칩, 파일 열이 겹치지 않음), catalog.test 운영체제 레슨 수 5, e2e 한국어(cmd 2단계 hit, 네 시나리오 결과, PowerShell 건너뜀과 `.\tool`, CreateProcess 건너뛴 .bat, 퀴즈, 스크린샷 winpath-player)와 영어, 겹침 검사 경로 목록과 칩 상자 검사.
- **검증 중 고친 것**: 첫 `npm run verify:full` 에서 e2e 4건 실패. (1) 새 테스트가 재생기 슬라이더를 1부터 센다고 잘못 가정(값은 프레임 번호, 0부터) -> 단계 값을 하나씩 당김. (2) 모든 페이지를 도는 "굵게 없음" 테스트가 기본 30초를, 장면 겹침 검사가 90초를 넘음(레슨이 늘어서) -> 굵게 테스트는 `test.slow()`, 겹침 검사는 경로마다 테스트 하나로 나눠 병렬로(18 경로 x 2 뷰포트). 화면 확인에서 PATH 와 PATHEXT 사이 두 칸 공백이 SVG 에서 하나로 줄어 붙어 보임 -> `tspan` 두 개와 `dx` 간격.
- **문서**: domain-contract OS-005(checked), CASE-037, DESIGN 17.4(실행 파일 찾기 장면), 로드맵(체크, 다음 차례에 레지스트리), changelog, 버전 0.9.0.
- **검증**: 위 고침 뒤 `npm run verify:full`: typecheck, lint, format:check, Vitest 135, 훅 31건, build, Docker 갱신, e2e 110 통과(겹침 검사를 경로마다 나눠 수가 늘었다), 2 의도적 건너뜀. 화면 확인: 실행 파일 찾기 장면 1440(CreateProcess 끝), 412 영어(PowerShell), e2e 스크린샷 desktop, mobile(가로 스크롤, 알려진 P2 방식).
- **다음**: SQL 조인(본문 초안 도착, 장면 작성), DFS(본문 초안 작업 중), 리눅스 파일 서술자와 파이프.

## 2026-12-15 - 자료구조 레슨 "너비 우선 탐색(BFS)" 공개 (v0.8.0, MINOR: 새 레슨 + 다듬기 둘)

- **레슨**: 그래프(정점, 간선, 인접 목록과 인접 행렬 비교표), 겹 단위 탐색, 알고리즘과 자바 `Bfs` 클래스(algs4 `BreadthFirstPaths` 이름), 단계 표, 넣을 때 표시하는 이유(꺼낼 때 표시하면 D, E 가 두 번씩, 검사를 둬도 offer 6번), 최단 경로인 이유(큐의 거리는 많아야 두 가지), edgeTo 로 되짚기, O(V + E) 와 행렬의 O(V^2), 격자 미로(칸 번호 r * cols + c), BFS 와 DFS 표, 쓰임(몇 다리, 홉 수는 IP 헤더 레슨으로 링크, 지도), 자바 메모(Queue 두 벌 메서드, ArrayDeque), 직접 해 보기(jshell), 퀴즈 6문항, 출처.
- **장면** (`src/animations/bfs/`): 코드 패널 옆 viewBox 400. 위 그래프(못 본, 큐에 든, 꺼낸, 끝난 정점 색, 지금 보는 이웃 고리와 점선 간선, edgeTo 간선은 굵은 파랑), 가운데 큐 띠(새로 든 칸, 두 번 든 칸 빨강), 아래 marked/distTo/edgeTo 표. 시나리오: 기본(17단계), 꺼낼 때 표시하면(23단계, 레슨의 실수 코드와 같은 코드 패널), 격자 미로(17단계, 꺼낼 때마다 한 단계, 마지막에 edgeTo 경로 선).
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 algs4, Open Data Structures, Java 21 문서와 대조하고 값은 JS 로 돌려 썼다(CLRS 는 볼 수 없어 계약 출처에서 뺌). 이 기기에 JDK 가 없어 레슨의 자바 코드는 실행하지 못하고 눈으로 대조했다. 리드는 장면을 초안의 미로와 실수 코드(검사 없음)에 맞춰 바꾸고, 장면 설명 문단을 실제 장면에 맞게 다시 쓰고, catalog 요약(직접 입력 문구 제거)과 키워드를 고쳤다. 같은 때 윈도우 환경 변수와 PATH 초안이 도착했고 SQL 조인 초안을 하위 작업에 맡겼다.
- **다듬기**: 코드 패널 `aria-label` 이 영어 페이지에서도 "코드" 였다 -> messages 의 `player.code` 를 읽게. umask 장면 줄 이름 열을 좁힘(viewBox 640 -> 520).
- **화면 확인에서 고친 것**: 첫 verify:full 통과 뒤 데스크톱 스크린샷에서 BFS 장면이 0.8배로 줄어 표 글자가 9px 정도였다(코드 패널 옆 장면의 높이 상한 240px). `stage-svg--tall`(상한 432px)을 더하고 "코드 패널 옆 장면도 1배 아래로 줄지 않는다" 검사를 더함(휴대폰은 0.9배까지). 미로에서 경로 선이 거리 숫자를 가리고 벽이 본 칸보다 밝았다 -> 경로 선을 칸과 숫자 사이에 그리고, 벽은 바탕색에 빗금, 범례 "빗금 칸 = 벽".
- **테스트**: frames.test 7건(CASE-007 순서, 거리, edgeTo, 단계 수, 큐 중복 없음, 큐 거리 단조와 두 가지, 코드 줄, CASE-032 큐 변화와 offer 7, CASE-033 거리 표와 경로, 배치), e2e 한국어(C 단계 "C | D" 와 코드 줄, 순서, 실수 "C | D D", 미로 경로와 7걸음, 퀴즈), 영어(미로 끝 "done 7"), 장면 겹침 검사에 두 언어와 큐, 표 글자 상자 검사.
- **문서**: DSA-001(출처 교체, checked), CASE-007 갱신, CASE-032, CASE-033, DESIGN 17.4(BFS 장면, umask 폭), 로드맵(다음 차례에 DFS), todo.
- **검증**: 위 고침 뒤 `npm run verify:full`: typecheck, lint, format:check, Vitest 130, 훅 31건, build, Docker 갱신, e2e 72 통과, 2 의도적 건너뜀. 화면 확인: BFS 1440(기본 C 단계, 꺼낼 때 표시 두 번째 D, 미로 경로), e2e 스크린샷 desktop(1배로 커진 장면), mobile.
- **다음**: 윈도우 환경 변수와 PATH(장면 작성), SQL 조인(초안 작업 중), DFS.

## 2026-12-15 - 운영체제 레슨 "리눅스 파일 권한과 umask" 공개 (v0.7.0, MINOR: 새 레슨)

- **레슨**: ls -l 한 줄 읽기, 세 부류와 "한 부류만 본다" 규칙(path_resolution(7) 순서, 060 시험, 자바 if / else if / else 비유), 파일과 디렉터리에서 r, w, x 의 뜻(직접 확인한 네 경우: r 만, x 만, rw 만, 지우기는 디렉터리 권한), 숫자 모드, 기호 모드(직접 실행 결과 표), umask(요청 & ~umask, 022, 027, 033 직접 확인, 빼기가 틀리는 이유), 특수 비트(setuid, setgid, sticky, s S t T, 디렉터리의 00755), root 와 CAP_DAC_OVERRIDE, 심볼릭 링크, 자바 PosixFilePermissions, 직접 해 보기, 퀴즈 6문항, 출처.
- **장면 둘** (`src/animations/linux-permissions/`): 권한 검사 장면은 경로 칸마다 한 줄(소유자:그룹, 모드 열 칸), 고른 묶음 테두리와 본 비트(통과 파랑, 거부 빨강), 아래 판단 띠(소유자인가, 그룹에 있나, 비트). 시나리오 셋: 그룹으로 통과, 소유자 묶음만(그룹은 묻지 않음), 길목에서 막힘(파일 칸은 보지 않음). umask 장면은 9비트 칸 표로 754 풀기, umask 022/027/033 의 umask, ~umask, 요청, 결과를 위에서 아래로 쌓고 마지막에 빼기 줄과 비교(틀림, 같음). 장면 높이는 시나리오의 줄 수에 맞춘다.
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 로컬 man 페이지, man7.org, Java 21 문서와 대조하고 우분투 24.04(WSL) 일반 사용자로 직접 시험해 썼다. 리드가 장면 설명 문단을 두 장면에 맞게 다시 쓰고, 장면 두 개를 각 절(애니메이션, umask)에 배치하고, 키워드에서 본문에 없는 chown 을 뺐다. gnu.org 링크 둘은 이 시각에도 응답이 없었다(하위 작업이 앞서 200 확인, 같은 내용을 로컬 info coreutils 로 대조). 같은 때 윈도우 환경 변수와 PATH 초안을 하위 작업에 맡겼다.
- **테스트**: frames.test 7건(부류 고르기, 세 시나리오의 단계 수와 판단, umask 계산과 빼기, 754 와 umask 단계, 배치: 글자 폭 어림으로 판단 띠와 판정 글자가 칸 안), catalog.test 와 home-table.test 의 레슨 목록 기대값 갱신(리눅스 묶음 레슨 2개), e2e 한국어(그룹 통과와 열림, 소유자 거부와 "그룹은 묻지 않음", 길목 EACCES, umask 027 의 640 과 750, 033 빼기 633 틀림, 퀴즈), 영어, 장면 겹침 검사에 두 언어와 권한 장면 글자.
- **문서**: domain-contract OS-004(checked), CASE-030, CASE-031, DESIGN.md 17.4(권한 장면, umask 장면), 로드맵 체크와 다음 차례(프로세스와 시그널 추가).
- **검증 중 고친 것**: 첫 `npm run verify:full` 에서 e2e 6건 실패(두 프로젝트 x 3). 홈 표와 묶음 페이지 테스트가 레슨 수(운영체제 3, 리눅스 1)를 숫자로 박아 둠 -> e2e 가 catalog 의 `sectionLessons` 로 세게 바꿈(다음 레슨부터 고칠 필요 없음). 장면 상자 넘침 검사에 상자 안 글자가 아닌 클래스(경로, 상태 글자)를 넣음 -> 띠 글자, 모드 글자, 비트 글자만 남김. 휴대폰 스크린샷에서 권한 장면의 시나리오 단추가 재생기 오른쪽으로 넘침(한국어 28px, 영어 83px) -> 단추 글자를 줄이고(소유자 묶음만, Via group, Owner class only, Blocked on the way), `.anim__options .sh-segment` 가 줄을 바꾸게 하고, 장면 검사에 "시나리오 단추가 재생기 폭 안" 검사를 더함. DESIGN 17.4 에 규칙.
- **검증**: 위 고침 뒤 `npm run verify:full`: typecheck, lint, format:check, Vitest 123, 훅 31건, build, Docker 갱신, e2e 68 통과, 2 의도적 건너뜀. 화면 확인: 권한 장면 1440(소유자 060 거부, 길목 EACCES), umask 장면 1440(027 빼기 틀림, 754 풀기 영어), e2e 스크린샷 desktop, mobile(시나리오 단추가 재생기 안). 휴대폰 시나리오 단추 폭 측정(한국어, 영어 모두 재생기 안).
- **다음**: 윈도우 환경 변수와 PATH(초안 작업 중), BFS(장면 작성 중, 초안 작업 중), SQL 조인.

## 2026-12-15 - 네트워크 레슨 "IP 헤더와 TTL" 공개 (v0.6.0, MINOR: 새 레슨 + v0.5.1 회귀 고침)

- **레슨**: IP 에 헤더가 왜 필요한가(주소 지정, 조각 나누기, IP 가 하지 않는 일), IPv4 헤더 20바이트 표(필드 합 160비트, IHL 과 Total Length 의 기준 차이, 첫 바이트 0x45 를 자바 비트 연산으로), TTL(초 단위 정의와 실제 홉 수, 라우터가 하는 일, 순환을 막는 이유, 자바의 depth 인자 비유), Protocol 번호, 헤더 체크섬(헤더만, 홉마다 다시, 증분 갱신), DF 와 MF, tracert, IPv6 헤더 비교 표, 직접 해 보기(ping -t, sysctl, jshell 체크섬), 퀴즈 6문항, 출처 12개.
- **장면** (`src/animations/ip-ttl/`): 위에 길(A, R1, R2, R3, B)과 패킷 칩, 아래에 RFC 791 그림 그대로 한 줄 32비트 다섯 줄 헤더 격자와 줄마다 실제 16진수 바이트. 바뀐 칸과 바이트 강조, TTL 과 체크섬은 "앞 값 -> 새 값", 검사 단계는 1의 보수 합 0xFFFF. 체크섬은 RFC 1071 대로 실제로 계산(TTL 64 0x3CAB ... 61 0x3FAB). "TTL 2" 시나리오는 R2 에서 0 이 되어 버리고 R2 가 새로 만든 ICMP 데이터그램(Protocol 1, Total Length 56)이 R1 을 거쳐(TTL 도 하나 줄어) A 로 돌아온다.
- **병행 작업**: 본문과 퀴즈 초안은 하위 작업이 RFC 791, 1812, 792, 1122, 1071, 8200, IANA, 마이크로소프트 문서, 로컬 ping(8) 과 대조해 썼다(체크섬 값은 JS, Python 두 방법으로 계산). 리드가 RFC 1812 4.2.2.5 와 RFC 1122 3.2.1.7 문장을 다시 확인하고, 장면 설명 문단을 실제 장면(칩, 격자, 바이트 열, 돌아오는 길의 R1)에 맞췄다. 같은 때 리눅스 권한 초안이 스테이징에 도착했다.
- **v0.5.1 회귀**: 재생기 제목에 `keepText` 를 걸면서 괄호가 든 제목(`윈도우 경로 정규화 다섯 단계 (예시 시스템)`, 이번 IP 장면 제목)이 여러 노드가 되었고, 제목 띠가 flex + space-between 이라 낱말 사이가 크게 벌어졌다. IP 장면 스크린샷에서 발견. `keepText`, `keepCode` 가 늘 한 덩어리(span)를 돌려주게 고치고, e2e 조사 검사에 "제목 띠의 노드는 하나" 검사를 더했다.
- **테스트**: frames.test 7건(헤더 바이트와 체크섬 6가지, TTL 64 단계와 값, TTL 2 버림과 ICMP 와 돌아오는 길, 두 언어 설명, 배치 3건), e2e 한국어(R1 의 0x3CAB -> 0x3DAB, B 의 TTL 61, R2 버림, A 의 ICMP TTL 63, 퀴즈), 영어, 장면 겹침 검사에 두 언어와 칸 이름, 칩, 노드 글자의 상자 넘침 검사.
- **문서**: domain-contract NET-004(checked), CASE-029, DESIGN.md 17.4(IP 장면), 로드맵 체크와 다음 차례 정리(인터넷 계층 묶음 새로 만듦).
- **검증**: 첫 `npm run verify:full` 에서 e2e 4건 실패(두 프로젝트 x 2): 영어 IP 장면의 검사 줄과 크기 안내가 같은 줄에서 겹침 -> 안내를 바이트 열 머리 "바이트 (16진수)" 로 바꿈. 조사 검사가 `"B 로 가려면 R2 로"라고` 를 잡음(조사 뒤에 닫는 따옴표와 글자가 더 붙은 조각) -> 조사 조각 규칙을 "조사 + 문장 부호 + 무엇이든"으로 넓히고 단위 테스트 추가. 다시 `npm run verify:full`: typecheck, lint, format:check, Vitest 116, 훅 31건, build, Docker 갱신, e2e 64 통과, 2 의도적 건너뜀. 화면 확인: IP 장면 1440(TTL 64 의 R1, TTL 2 의 R2 버림과 ICMP), 윈도우 재생기 제목(회귀 고침), e2e 스크린샷 desktop, mobile. gnu.org 링크 둘(리눅스 권한 초안용)은 이 시각 응답이 없었다(앞서 200 확인).
- **다음**: 리눅스 권한(초안 도착), 윈도우 환경 변수와 PATH.

## 2026-12-15 - 조사가 혼자 다음 줄로 넘어가지 않게 (v0.5.1, PATCH: 공개 화면 다듬기)

- **발견**: v0.5.0 휴대폰 스크린샷에서 TCP 장면 단계 설명이 `L(3)` / `을 다시 보낸다` 로 갈렸다. 앞선 사용자 피드백(줄바꿈이 사람 보기 깔끔하게, 재발 방지)과 같은 종류라 스스로 찾아 고쳤다. 한국어 레슨에 영문, 숫자, 코드 뒤 띄어 쓴 조사가 500곳 넘게 있다.
- **수정**: `src/lib/particles.ts`(조사 목록, 앞 조각 조건), `keepText` 가 그 공백을 U+00A0 으로 바꾸고, `keepWords` 는 요소(인라인 코드, 링크) 바로 뒤 글자의 앞 공백도 바꾼다. 레슨 h1, 이전/다음, 주제와 묶음 페이지 h1, 레슨 표의 주제, 단원, 레슨 이름, 갈피, 목차 이름, 재생기 제목, 모든 장면의 시나리오 단추가 `keepText` 를 거치게 했다.
- **재발 방지**: e2e CASE-028 이 모든 페이지 글자에서 영문, 숫자, 닫는 괄호 뒤 보통 공백 + 조사가 남은 곳을 찾는다. 처음 돌렸을 때 목차 이름, 재생기 제목(`USB 를 /mnt/usb 에`), 시나리오 단추(`TCP/IP 로 보내기`)를 차례로 잡았다. 첫 판은 블록 사이 줄바꿈까지 이어 붙여 `/var/tmp` + 다음 문단 `이 글을` 을 잘못 잡아 공백, 탭만 보도록 좁혔다.
- **테스트 안정화**: 장면 겹침 검사가 휴대폰에서 TCP 장면 UDP 2단계를 한 번 실패(`L / O`, `other route / lost`). 정지 상태 위치는 겹치지 않음을 따로 확인했다. Motion 이 움직임 줄이기에서도 새 위치를 다음 그림 틀에 놓아 옛 위치를 잰 것이라, 재기 전 두 틀을 기다리게 했다.
- **문서**: ADR-0005 추가 결정, DESIGN.md 17.9, UI-008 확장, CASE-028, CLAUDE.md 함정, todo 정리.
- **검증**: `npm run verify:full` 첫 실행에서 위 겹침 1건 실패(나머지 통과: typecheck, lint, format:check, Vitest 109, 훅 31건, build, Docker 갱신, e2e 59). 겹침 검사 수정 뒤 같은 컨테이너로 e2e 전체 다시: 60 통과, 2 의도적 건너뜀. 앱 코드는 그 사이 바뀌지 않았다. 휴대폰 스크린샷에서 `L(3) 을` 이 함께 넘어가는 것 확인.
- **다음**: 네트워크 > IP 헤더와 TTL(초안과 장면 준비됨), 리눅스 권한(초안 작성 중).

## 2026-12-15 - 네트워크 레슨 "TCP 와 UDP: 세그먼트와 데이터그램" 공개 (v0.5.0, MINOR: 새 레슨)

- **요청/피드백**: 사용자 "멈추지 말라니까 계속 해. 리눅스가 저거로 끝이야? 윈도우가 저거로 끝이야? 네트워크가 TCP/UDP밖에 없는 게 아니잖아". 앞서 받은 요청(세그먼트, 데이터그램, 패킷 이름 설명 부족)을 이 레슨으로 채우고, 로드맵을 리눅스, 윈도우, 네트워크, 자료구조, 데이터베이스 모두 넓혔다.
- **레슨**: 전송 계층이 왜 필요한가(포트), 이름 표(세그먼트, UDP 데이터그램, IP 데이터그램, 프레임), UDP 헤더 8바이트, TCP 헤더 최소 20바이트(필드 합 160비트), 바이트마다 순서 번호와 누적 ACK, 순서가 어긋난 조각 보관(SHLD-31), 재전송 타이머와 중복 ACK 3개의 빠른 재전송, 바이트 흐름과 메시지 경계(자바 Socket, DatagramSocket 코드, DNS 의 2바이트 길이), 비교 표, 직접 해 보기(`ss -tuln`, `nc`), 퀴즈 6문항, 출처 9개.
- **장면** (`src/animations/tcp-udp/`): 같은 네트워크 사고(3번째 조각 손실, 4번째 지연으로 5번째가 앞지름)를 TCP 와 UDP 가 겪는다. 작은 사건 시뮬레이션(도착, 손실, 타이머 만료를 시각 순서로)을 실제로 돌려 사건 시각마다 프레임을 남긴다. 왼쪽 보내는 쪽(바이트 칸 안 보냄, 보냄, 확인됨, 받은 ACK 와 중복 수, 타이머와 RTO), 가운데 길 세 줄(데이터, 다른 길, ACK), 오른쪽 받는 쪽(버퍼, 다음에 기다리는 번호, 앱이 읽은 글자). 타이머는 RFC 6298 5.1~5.5 대로 보낼 때 켜고, 새 데이터를 확인하는 ACK 에 다시 켜고, 다 확인되면 끈다. TCP 11단계(앱 HELLO), UDP 6단계(앱 H, E, O, L).
- **병행 작업**: 본문 ko, en 과 퀴즈 초안은 하위 작업이 쓰고(RFC 원문과 자바 문서 대조, 우분투 24.04 에서 `ss`, `nc`, `HEL`/`LO` 나눠 보내기 관찰), 리드가 사실 다시 확인(TCP 체크섬 칸에 가짜 헤더 추가), 장면 설명 문단을 실제 배치(길 세 줄, 색)에 맞춰 고치고, 장면의 시간 단위 안내를 더했다. 같은 때 IP 헤더와 리눅스 권한 레슨 초안을 하위 작업에 맡겼다(스테이징 폴더, src 밖).
- **좁은 화면 입력 줄**: 윈도우 장면 입력 줄이 휴대폰에서 오른쪽 선을 넘던 todo 해결(`.anim__input` 에 min-width 0, max-width 100%, keepText). TCP 장면의 `socket.getOutputStream().write(...)` 처럼 공백 없이 긴 코드는 새 `keepCode` 가 점 뒤에만 `<wbr>` 를 둔다.
- **테스트**: frames.test 5건(사건 시각과 단계 종류, RCV.NXT, 보관, 타이머 다시 켜기 18/19, 중복 ACK 2개, 재전송과 RTO 20, UDP 순서, 손실 위치), keep-words 1건(keepCode), e2e 한국어(타이머 만료 단계, TCP 끝 HELLO, UDP 끝 HEOL, 퀴즈), 영어, 장면 겹침 검사에 두 언어와 조각, 바이트 칸 글자의 상자 넘침 검사.
- **문서**: domain-contract NET-003(checked), CASE-027, DESIGN.md 17.4(TCP 와 UDP 장면), 17.9(keepCode), CLAUDE.md 함정과 코드 지도, 로드맵(다음 차례 6개, 리눅스 9개, 윈도우 5개, 네트워크 7개, 자료구조 4개, 데이터베이스 4개 추가, 순서 원칙 4, 5), todo 정리.
- **검증**: `npm run verify:full` 통과(typecheck, lint, format:check, Vitest 108, 훅 31건, build, Docker 갱신, e2e 58 통과, 2 의도적 건너뜀). 화면 확인: 1440 에서 TCP 단계 2, 8, 9, 10 과 UDP 단계 2, 5, 412 폭, e2e 스크린샷 desktop, mobile. 첫 확인에서 "번호" 글자와 1 이 겹치고 "5 O" 조각과 "다른 길" 이름이 붙어 배치를 고쳤다.
- **다음**: 단계 설명과 본문에서 조사(을, 를, 이, 가 ...)가 혼자 다음 줄로 넘어가는 줄바꿈 다듬기(PATCH), 이어서 IP 헤더와 TTL, 리눅스 권한.

## 2026-12-15 - 운영체제 레슨 "윈도우 드라이브와 경로" 공개 (v0.4.0, MINOR: 새 레슨)

- **레슨**: 드라이브 문자마다 따로 있는 뿌리(`C:` 는 `\Device\HarddiskVolumeN` 을 가리키는 심볼릭 링크), 경로 모양 6가지, 드라이브별 현재 디렉터리 함정(자바 `getAbsolutePath` 포함), `GetFullPathName` 정규화 다섯 단계, `\\?\` 와 `\\.\`, 자바의 역슬래시 escape 와 `isAbsolute`, 쓸 수 없는 글자와 이름, MAX_PATH, 알려진 폴더 표, System32 와 SysWOW64 리디렉터, 탑재된 폴더(리눅스 마운트와 비교), WSL `/mnt/c`, 직접 해 보기, 퀴즈 6문항, 출처 9개.
- **장면** (`src/animations/windows-paths/`): 위 띠에 경로 전, 후 두 줄(붙인 글자 파랑, 지운 글자 빨강 + 취소선, 종류를 정한 앞부분 테두리, 글자마다 고정 간격), 왼쪽 정규화 다섯 단계 + 볼륨 찾기, 오른쪽 프로세스 현재 디렉터리, 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 표. 붙인 글자가 온 줄에서 띠까지 꺾인 점선. 시나리오 6개(상대, D:파일, \ 로 시작, UNC, \\?\, 탑재된 폴더).
- **실제 확인**: 윈도우 11 PowerShell 5.1 `[IO.Path]::GetFullPath` 로 8가지 경로의 정규화 결과, 명령 프롬프트에서 드라이브별 현재 디렉터리(`D:report.txt` 가 D: 의 마지막 디렉터리 기준, `C:report.txt` 가 C:\Windows 기준). 개인 경로와 폴더 이름은 쓰지 않음(초안을 사용자 폴더 이름, C: 루트 폴더 이름과 대조해 일반 단어만 겹침을 확인).
- **출처 대조**: .NET 문서의 "letter and a colon isn't relative is obviously not correct" 문장, 명령 프롬프트의 숨은 환경 변수, KNOWNFOLDERID Remarks 표(64비트 윈도우의 32비트 프로그램은 Program Files (x86)), File System Redirector(SysArm32, 돌리지 않는 하위 폴더, GetSystemWow64Directory), Creating Mounted Folders(NTFS 볼륨만, 대상은 NTFS 아니어도 됨, 볼륨 고장) 원문을 다시 받아 확인. 탑재된 폴더 문서의 옛 주소 2개는 404 라 새 주소로.
- **역슬래시 글자**: 맑은 고딕이 U+005C 를 ₩ 모양으로 그려 장면의 단계 결과와 단추에 `C:₩Users`, 고정폭 글자에는 `C:\Users` 가 섞여 나왔다. 이 한 글자만 `sh-backslash` 글꼴 면(unicode-range U+005C)으로 그리고(ADR-0006), 본문에 한국어 글꼴에서 ₩ 로 보이기도 하는 같은 글자라는 안내를 넣었다.
- **병행 작업**: 본문 ko, en 과 퀴즈 초안은 하위 작업이 쓰고, 리드가 사실 대조, 개인 정보 검사, 장면 연결, 안내 문단을 더했다.
- **테스트**: frames.test 16건(정규화 단계, 시나리오, 배치 4건), e2e 윈도우 레슨(드라이브 상대, 상대 경로 끝, \\?\, 탑재된 폴더, 역슬래시 글꼴, 퀴즈), 영어 레슨, 장면 글자 겹침 검사와 줄바꿈 검사에 윈도우 페이지 두 언어.
- **문서**: domain-contract OS-003(checked), CASE-023, DESIGN.md 17.1(역슬래시), 17.4(윈도우 장면), ADR-0006, 로드맵 체크.
- **검증**: 첫 `npm run verify:full` 에서 e2e 4건 실패(글꼴 이름 비교: Chrome 은 `sh-backslash` 를 따옴표 없이 돌려준다, 줄바꿈: 41자 인라인 코드 `TreeMap<>(...)` 가 괄호에서 갈라짐) -> 테스트를 따옴표 무시로, 본문의 그 코드를 두 조각으로, 줄바꿈 검사는 keepText 한도(32단위)를 넘는 조각을 빼도록. 이어 `C:₩Users` 가 ₩ 옆에서 갈라지는 일이 한 번 나와 ₩ 를 묶을 글자에 더함. 마지막 `npm run verify:full`: typecheck, lint, format:check, Vitest 102, 훅 31건, build, Docker 갱신, e2e 54 통과, 2 의도적 건너뜀. 화면 확인: 장면 시나리오 5개 x 단계 4개(1440), e2e 스크린샷 desktop, mobile.
- **남은 것**: 휴대폰에서 시나리오 입력 줄(`cwd = ...; open(...)`)이 재생기 오른쪽 선을 조금 넘는다. 다음 커밋에서 고친다(todo).
- **다음**: 네트워크 > TCP 와 UDP(사용자 요청: 세그먼트, 데이터그램 이름 설명 부족).

## 2026-12-15 - 피드백: 단어가 갈라지는 줄바꿈, 코드 블록과 표 여백, 화살표 정렬 (v0.3.1, PATCH: 공개 화면 다듬기)

- **피드백**: 표에서 SMTP, NetBIOS 가 가운데서 갈라짐(재발 방지까지), 리눅스 레슨 명령 출력 블록이 왼쪽 선에 붙음(그 밖에 여백 필요한 곳도), 상태 전이 표 화살표를 세로 한 줄로. 스크린샷은 `feedback-archive/2026-12-15-line-breaks/`.
- **원인**: sh-classic `.sh-root` 의 `overflow-wrap: anywhere` 가 표 칸 최소 폭을 글자 한 자로 줄인다. 또 하이픈, 슬래시, 괄호 앞뒤에서 줄이 바뀐다. 언어 표시 없는 코드 블록은 `pre.code-block--plain` 하나라 `.code-block pre` 여백 규칙이 걸리지 않았다.
- **수정**:
  - CSS: `overflow-wrap: break-word` 로 덮음, `.nobr`, 제목과 요약 `text-wrap: balance`, 문단과 표 칸 `pretty`, 본문 표 칸 좌우 8px 위아래 4px, `code-block--plain` 여백 8px 12px
  - `src/lib/keep-words.tsx`: 하이픈, 슬래시, 괄호가 든 32단위 이하 조각을 `span.nobr` 로. MDX p, li, td, th, a, strong, em, code, h2, h3 와 퀴즈, 재생기 단계 설명, 레슨 요약, 주제 요약, 표 요약에 연결
  - `src/components/mdx/lesson-table.tsx`: 몸통 줄이 모두 `A -> B` 인 열을 출발 | -> | 도착 세 칸으로(머리 colspan 3, 사이 선 감춤, 글자 폭만큼)
  - Vitest 가 `*.test.tsx` 도 돈다. `keep-words.test.tsx`(CASE-025), `lesson-table.test.tsx`(CASE-026)
  - e2e: 모든 페이지를 1440, 1024, 820, 휴대폰에서 열어 갈라진 조각 0개(CASE-025), 전이 표 화살표 x 가 모두 같음(CASE-026)
  - 문서: ADR-0005, DESIGN.md 17.3, 17.9(새 절, 옛 17.9 는 17.10), domain-contract UI-008, CASE-025, CASE-026, CLAUDE.md 함정 2줄과 코드 지도
- **측정**: 같은 스크립트(페이지 14개 x 창 폭 1920 ~ 360 10가지)로 갈라진 단어 220곳 -> 0곳. 화면 확인: 전이 표(1440, 412 영어), 명령 출력 블록, OSI 표(900, 412 한국어, 412 영어는 표 안 가로 스크롤), 퀴즈(1440, 412), 재생기, 인용, 이전/다음, 묶음 페이지.
- **검증**: e2e 전체 50 통과, 2 의도적 건너뜀(Docker 갱신 후). `npm run verify`(typecheck, lint, format:check, Vitest 98, 훅 31건, build) 통과. verify 는 윈도우 레슨 초안 3파일(카탈로그 planned)을 잠시 치우고 실행해 커밋 내용과 같은 상태로 검사했다.
- **병행**: 윈도우 레슨 본문(ko, en)과 퀴즈 6문항 초안을 하위 작업으로 작성(미커밋, 다음 단계에서 검토 후 공개).
- **다음**: 윈도우 드라이브와 경로 레슨 공개(v0.4.0).

## 2026-12-15 - 피드백: 갈피를 왼쪽으로, 주제와 단원 페이지, 본문 폭, 글자 크기 (v0.3.0, MINOR: 새 화면 기능 주제, 묶음 페이지)

- **피드백**: 갈피를 본문 칸 왼쪽으로, 본문을 더 넓게(여백이 너무 큼), 갈피의 리눅스를 누르면 홈처럼 그 아래 표를 보고 다시 눌러 들어가기, 목차의 리눅스도 눌러지게, 글씨를 조금 키우기. 스크린샷은 `feedback-archive/2026-12-15-crumbs-width/`.
- **수정**:
  - 주소: 주제 `/learn/<주제>/`, 묶음 `/learn/<주제>/<묶음>/.../`. 레슨 route `[topic]/[lesson]` 을 `[topic]/[...path]` 로 바꾸고 `learn-page.tsx` 가 레슨인지 묶음인지 해석. 레슨 주소는 그대로. 첫 단계 묶음 id 와 레슨 slug 겹침 검사 추가(ADR-0004)
  - catalog: `SectionRef`, `sectionHref`, `allSections`, `findSection`, `sectionLessons`, `sectionCrumbs`
  - 부품: `Crumbs`(본문 칸 왼쪽 위, 링크 + 지금 페이지), `CatalogTable`(홈 표를 공용으로: 깊이별 단원, 주제와 단원 이름 링크), `SectionPage`(제목, 레슨 수, 표). `home-table.ts` 에 깊이 인자
  - 목차: 주제와 묶음 이름이 그 페이지 링크(지금 페이지 강조), 펼침 상자는 그대로
  - CSS: 글자 토큰 한 칸씩(12/13/14/15/18), 본문 열 `clamp(840px, 100vw - 533px, 1200px)`, 갈피와 레슨 수 줄
  - 문서: ADR-0004, DESIGN.md 17.1-17.3, domain-contract UI-007, CASE-024, CLAUDE.md 코드 지도
  - 테스트: catalog 2건, home-table 1건, e2e 갈피 시나리오(갈피 위치, 리눅스, 파일 시스템, 주제 페이지, 목차 윈도우), 넘침 검사 페이지 목록에 주제, 묶음 페이지 두 언어. 옛 갈피 글자를 찾던 테스트 2곳을 새 갈피로
- **검증**: `npm run verify:full` 에서 typecheck, lint, format:check, Vitest, 훅 31건, build, Docker 갱신 통과, e2e 는 옛 갈피 글자(네트워크 > 계층 모델)를 찾는 테스트 2건(desktop, mobile) 실패. 테스트 수정 후 e2e 전체 다시: 46 통과, 2 의도적 건너뜀. lint, format:check 다시 통과. 1920, 1440(레슨, 리눅스, 운영체제), 휴대폰(리눅스) 화면과 e2e 스크린샷(홈, 묶음, 리눅스 재생기) 직접 확인.
- **진행 중(미커밋)**: 윈도우 경로 정규화 애니메이션 `src/animations/windows-paths/frames.ts` 와 테스트 12건(CASE-023). 장면과 레슨은 다음 단계.
- **다음**: 윈도우 드라이브와 경로 레슨(장면, 본문, 퀴즈) -> v0.4.0.

## 2026-12-15 - 피드백: 홈 표 상태 칩 여백, 주제 칸 합치기, 단원 칸 (v0.2.1, PATCH: 공개한 화면 다듬기)

- **피드백**: (1) 상태 칩이 칸 위에 딱 붙어 보기 좋지 않다. (2) 주제마다 레슨이 늘어날 테니 주제 칸을 하나로 합치자. (3) 목차처럼 주제와 레슨 사이에 구별할 칸을 하나 더 두자. 스크린샷 3장은 `feedback-archive/2026-12-15-home-table/`.
- **원인**: sh-table 칸은 한 줄 높이에 위아래 여백 0 이라 여러 줄 칸에서 칩과 글자가 선에 붙었다. 홈 표는 주제 첫 줄에만 이름을 쓰고 나머지는 빈 칸이었고, 묶음은 레슨 위 작은 글자에만 있었다.
- **수정**:
  - `src/lib/home-table.ts`(새 파일): 주제 칸, 단원 칸을 몇 줄 합칠지 계산하는 순수 함수 `homeRows`, 주제별 tbody 묶음 `topicGroups`. 단원 = 주제 바로 아래 묶음
  - `home-page.tsx`: 주제 | 단원 | 레슨 | 상태. 주제마다 tbody, 주제 칸은 `th scope="rowgroup"` + rowspan, 단원 칸 rowspan. 단원 아래 묶음은 레슨 위 갈피
  - CSS: 칸 위아래 6px, 상태 칩 가운데, 합친 칸은 hover 색 없음, 768px 미만은 단원 칸을 숨기고 갈피를 단원부터. 주제 머리글이 nowrap 을 물려받아 휴대폰에서 레슨 칸을 좁히던 것을 줄바꿈 허용으로
  - 문구 `단원` / `Unit`. DESIGN.md 17.2 홈 표, domain-contract UI-006(confirmed, 사용자 피드백), CASE-022
  - 테스트: `home-table.test.ts` 4건, e2e 홈 시나리오(행 머리글, rowspan, 칩 세로 가운데 2px 이내, 넓은 화면과 좁은 화면 단원 표시). 숨긴 글자까지 읽는 `toHaveText` 기본값 때문에 한 번 실패해 `useInnerText` 로 비교
- **검증**: `npm run verify:full` 에서 typecheck, lint, format:check, Vitest 75건, 훅 31건, build, Docker 갱신 통과, e2e 는 위 테스트 1건 실패. 테스트를 고친 뒤 typecheck, lint, format:check 와 e2e 전체 다시 실행: 44건 통과, 2건 의도적 건너뜀. 홈 desktop(한, 영), mobile 스크린샷 직접 확인.
- **다음**: 윈도우 드라이브와 경로 레슨.

## 2026-12-15 - 운영체제 레슨 "리눅스 디렉터리 구조와 마운트" 공개 (v0.2.0, MINOR: 새 레슨 공개)

- **요청**: 작업이 멈춘 것 같으니 계속 이어서 할 것. 버전(PATCH, MINOR, MAJOR)도 에이전트가 판단해 올릴 것. algomaster.io 를 같이 보면서 만들면 좋겠다.
- **버전 정책**: CLAUDE.md "버전 정책"과 AGENTS.md 7번을 바꿨다. 수정은 PATCH, 새 레슨과 새 화면 기능은 MINOR, v1.0 기준 달성은 MAJOR(confirmed 는 사용자 확인). 이번은 새 레슨 공개라 0.1.8 -> 0.2.0.
- **algomaster 관찰**: 운영체제 강의 파일 시스템 장을 다시 봤다(경로 챕터는 유료라 도입만, 무료 File Descriptors 챕터 전체). 구체적 상황으로 시작하는 도입, 경로 조각 사슬, 실제 값이 빽빽한 그림, /proc 로 관찰하기 절을 패턴으로만 가져왔다. 기록은 `plans/0002-reference-algomaster.md` 끝 절.
- **수정**:
  - 애니메이션 `src/animations/linux-paths/`: 예시 시스템 나무와 마운트 표. 경로 해석 시나리오 4개(USB, /proc/self, 상대 경로, 없는 이름)는 path_resolution(7) 절차를 실제로 돌리며 단계 생성. 마운트 시나리오 5단계(ls, lsblk, mount, ls, umount). 위 띠에 경로 조각 사슬(링크 내용 4242 가 남은 조각 앞에 끼워짐) 또는 친 명령, tree 명령 같은 가지선(지나온 길 강조), 지금 파일 시스템의 마운트 지점과 마운트 표 줄을 잇는 꺾인 점선, 오른쪽에 찾는 곳, 지금 항목(종류), 파일 시스템(짧은 설명)
  - 레슨 두 언어: 하나의 나무(자바 `File.listRoots`), 주요 디렉터리 표와 자바 서버가 쓰는 자리, 디스크가 아닌 곳(이 컴퓨터 findmnt 관찰), /proc, /sys, /dev, /run, /tmp, /var/tmp, 마운트(가려짐, 자바 Map 비유), 경로 해석 절차와 오류 이름, `Path.normalize` 와 `toRealPath`, 직접 해 보기, 퀴즈 6문항, 출처 9개(링크 응답 200 확인)
  - 본문 초안의 확인 안 된 문장 둘을 원문에 맞춤: `java.io.tmpdir` 은 자바 문서상 유닉스에서 보통 /tmp 또는 /var/tmp, /boot 예 `vmlinuz` 삭제
  - catalog 공개, domain-contract OS-002(checked), CASE-020(경로 해석), CASE-021(마운트). 사례 번호 018, 019 는 이미 쓰고 있어 테스트 이름을 020, 021 로
  - DESIGN.md 17.4 리눅스 경로 장면 규칙, 로드맵 체크
  - 테스트: frames 11건(배치 검사 3건 추가: 사슬 순서와 폭, 나무 글자와 가지선, 오른쪽 칸 글자 폭). e2e 리눅스 레슨 두 언어, 장면 배율과 두 언어 글자 겹침 검사에 리눅스 페이지, 칸 안 검사에 사슬과 명령 글자
- **검증**: `npm run verify:full` 통과(Vitest 71건, 훅 31건, build, Docker 갱신, e2e 마지막 실행 passed, 실패 0). 마운트 2단계, USB, /proc/self 2단계, 없는 이름 3단계 화면과 desktop, mobile 스크린샷 직접 확인. 휴대폰에서는 장면이 1배 + 가로 스크롤(todo P2 그대로).
- **다음**: 홈 표 피드백(상태 칩 여백, 주제 칸 합치기, 주제와 레슨 사이 단원 칸) -> 윈도우 드라이브와 경로.

## 2026-12-15 - 피드백: OSI 바이트 표시, TCP/IP 4계층 묶음, 헤더 값 말풍선 (v0.1.8)

- **피드백**: (1) 6계층에서 "글자를 바이트로 바꾼다"는데 바이트가 Hello World 인가? (2) algomaster.io OSI 장면 캡처: OSI 와 TCP/IP 대응, 계층별 대표 프로토콜이 잘 보인다. 우리 것은 어디가 응용, 인터넷, 네트워크인지 분명하지 않다. 더 잘 만들고 디테일해야 차별점이 있다.
- **답과 원인**: 바이트는 `48 65 6C 6C 6F 20 57 6F 72 6C 64`(UTF-8. 영문자와 공백은 ASCII 와 같은 값, RFC 3629 원문 대조). 그림이 6계층 아래에서도 글자를 그대로 보여 오해를 불렀다. TCP/IP 4계층과 OSI 의 짝은 레슨 표에만 있고 그림에는 없었다.
- **수정**:
  - frames: 상태에 `view`(7계층 글자, 6계층부터 바이트)와 `detail`(이 계층이 보는 값) 추가. `utf8Hex`, `byteLines`, `LAYER_EXAMPLES`, `TCPIP_LAYERS`(RFC 1122 짝). 구성 한 줄을 바이트 기준으로(= TCP 헤더 + 데이터 11바이트). 6계층, 1계층 설명에 바이트 값
  - layout: 그림 688 x 476(넓은 화면 1.2배 기준 안). TCP/IP 묶음 틀 안에 OSI 칸(이름 + 대표 예 두 줄), `placePdu`(PDU 를 자기 칸에 걸치게 두되 말풍선과 아래 두 줄이 더미 위쪽과 매체 선 사이에 들어가게 밀어 넣음), 말풍선 폭과 위치 계산
  - 장면: 묶음 틀(틀 색 = 그 계층 헤더 색, 이름 글자는 대비 때문에 무채색), 헤더 값 말풍선과 지시선(TCP 포트, IP 주소와 프로토콜 번호, 문서용 MAC 00:00:5E:00:53:02 와 EtherType), 6계층 글자 -> UTF-8 바이트 표(공백은 받침 모양 선), 데이터 칸 바이트 두 줄. 이미지 이름에도 바이트와 말풍선 문구
  - 레슨: 애니메이션 설명을 새 그림에 맞추고 "상자 안에 든 것은 글자가 아니라 바이트" 절(자바 `getBytes(StandardCharsets.UTF_8)` 비유), 출처에 RFC 3629, RFC 9542 2.1.4절, 퀴즈 6번(프레임 안 데이터는 UTF-8 11바이트)
  - 테스트: 바이트 값, 1계층 비트가 48 65 6C 의 비트인지, 말풍선 값, TCP/IP 짝, 모든 단계 두 언어에서 PDU, 말풍선, 구성 한 줄이 더미 사이와 매체 선 위에 들어가는지. e2e 는 말풍선과 바이트 표 글자가 자기 칸 안인지, 6계층 바이트 표와 묶음 이름, 퀴즈 6문항
  - algomaster 캡처는 남의 저작물이라 `.gitignore` 로 공개 저장소에서 빼고 보관 README 에 설명만 남김
- **검증**: `npm run verify:full` 통과(Vitest 68건, 훅 31건, build, Docker 갱신, e2e 42건 중 40 통과, 2 건너뜀. 넓은 화면 1.2배 검사와 두 언어 장면 배치 검사 포함). 단계 1(바이트 표), 3, 5, OSI 모델 5, 영어 6, 7 화면과 desktop, mobile 스크린샷 직접 확인.
- **다음**: 리눅스 디렉터리 구조와 마운트 레슨.

## 2026-12-15 - 피드백: OSI 장면을 상자 안의 상자로 (v0.1.7)

- **피드백**: ETH 의 흰 테두리 오른쪽이 잘림. 프레임일 때도 Hello World 가 맞는지, 캡슐화 표시가 전혀 없다. 영상에 성의를 더 넣어 달라.
- **원인**: 조각을 한 줄로 이어 붙이고 강조 테두리를 조각마다 그려, 뒤에 그린 이웃 조각이 테두리 절반을 덮었다. 감싸는 관계가 그림에 없어 "프레임 안에 데이터가 들어 있다"가 보이지 않았다.
- **수정**:
  - `layout.ts` 의 `nestLayout`: 조각 목록을 상자 안의 상자 배치로(Composite 크기 계산). 헤더가 있는 계층마다 감싸는 상자, 헤더는 왼쪽, 트레일러는 오른쪽
  - 장면: 상자의 위치와 크기를 Motion 으로 옮겨 새 상자가 바깥에 생기는 모습이 보이게. 강조 테두리는 맨 위 층. PDU 아래 구성 한 줄(frames 의 `formula`), 반대편 같은 계층 점선 칸과 연결선, 매체 단계 신호 흐름(움직임 줄이기면 정지), 범례 세 줄, 더미 제목을 바깥쪽 끝에 맞춤
  - 영어 화면 점검에서 영어 구성 문구가 더미와 겹치고 더미 제목이 그림 밖으로 나가는 것을 발견해 고치고, 장면 배치 e2e 를 두 언어로 넓혔다
  - 레슨 글의 애니메이션 설명을 새 그림에 맞춤
  - 테스트: 감싸는 상자 포함 관계, 같은 상자 안 칸 겹침 없음, 구성 한 줄 값(두 언어)
- **검증**: `npm run verify` 통과(Vitest 63건, 훅 31건, build). Docker 갱신 후 e2e 42건 중 40 통과, 2 건너뜀. 단계 0, 3, 4, 5, 7, 8, 10, 11, 12(영어)와 OSI 모델 2계층 화면 직접 확인.
- **다음**: 리눅스 디렉터리 구조와 마운트 레슨(애니메이션은 미커밋 상태로 준비됨).

## 2026-12-15 - 피드백: 재생기 스페이스바, 매체 글자 겹침, Hello World, 이름 풀이 (v0.1.6)

- **피드백**: (1) 스페이스바로 일시정지하려니 페이지가 내려가고 다시 재생이 안 된다. 재생기에 초점이 있을 때만 조작, 아니면 기본 스크롤 (2) OSI 매체 단계에서 "매체 위: 비트" 와 매체 이름 글자가 겹침, 이런 디테일을 하나하나 고려해 달라 (3) PDU 데이터를 Hello World 로 명확하게 (4) HTTP, MIME, XDR, TCP, UDP, 세그먼트, 패킷 설명이 부족하다.
- **원인**: 재생기가 화살표와 Home 만 처리해 진행 막대나 무대에 초점이 있을 때 스페이스바가 브라우저 스크롤로 갔다. 무대를 눌러도 초점이 가지 않았다. 매체 이름(WIRE_Y + 24)과 비트 묶음 설명(WIRE_Y + 30 근처)이 같은 높이였다.
- **수정**:
  - 재생기: 스페이스바 = 재생/일시정지(단추, 선택칸은 원래 동작), 무대를 누르면 figure 가 초점, 재생 단추 title 에 "(스페이스바)". PLAYER-003
  - OSI 장면: 배치 값을 `layout.ts` 로 분리하고 매체 이름을 아래로(viewBox 356). 데이터 `Hello World`, 시나리오 "TCP/IP 로 보내기"(채팅 프로그램, 포트 5000 예시). 비트 묶음 폭을 글자에 맞춤. 새 조각은 제자리에서 나타나게(왼쪽 끝에서 계층 더미를 가로질러 날아오던 것 수정)
  - 검사: 프레임 테스트에 PDU, 비트 묶음 폭 검사. e2e 에 스페이스바 시나리오와 "모든 재생기, 모든 단계 장면 글자 겹침, 그림 밖, 상자 넘침" 검사(처음 돌렸을 때 날아오는 조각 겹침을 잡아냄)
  - OSI 레슨: "표에 나온 이름 풀이" 절(HTTP, DNS, SMTP, MIME, XDR, TLS, NetBIOS, SOCKS, TCP, UDP, 포트, IP, 이더넷, MAC, FCS, 데이터 묶음 이름) 두 언어, RFC 11개와 위키백과 대조. 로드맵에 TCP 와 UDP, IP 패킷, 이더넷 프레임, HTTP, 문자 인코딩과 직렬화 레슨 추가
- **검증**: `npm run verify` 통과(Vitest 60건, 훅 31건, build). Docker 갱신 후 e2e 42건 중 40 통과, 2 건너뜀. 매체 단계, OSI 모델 2계층 단계 화면 직접 확인.
- **다음**: 리눅스 디렉터리 구조와 마운트(애니메이션 frames, demo 작성됨, 미커밋) -> 로드맵의 네트워크 이름 레슨들.

## 2026-12-15 - 피드백: 재생기 그림이 작고 글씨가 깨짐 (v0.1.5)

- **피드백**: OSI, 프로세스 상태 재생기의 그림이 너무 작아 글씨가 깨져 보인다. 그림을 키우거나 안의 내용을 키워 달라.
- **원인**: `.stage-svg` 의 높이 상한 240px(배열 합 장면용)이 상태도 장면에도 걸려, 640x330 그림이 약 0.7배로 줄었다. 13px 글자가 화면에서 9px 정도로 그려져 맑은 고딕이 뭉개졌다.
- **수정**: 코드 패널이 없는 장면은 높이 상한을 풀어 무대 폭을 다 쓴다(1440 화면 약 1.3배). 장면을 `.anim__scene` 칸으로 감싸고, 재생기가 680px 미만이면 그림을 640px(1배) 아래로 줄이지 않고 이 칸만 가로 스크롤. DESIGN.md 17.4 갱신. e2e 에 배율 검사(넓은 화면 1.2배 이상, 좁은 화면 1배 이상 + 스크롤) 추가.
- **검증**: `npm run verify` 통과(Vitest 51건, 훅 31건, build). Docker 갱신 후 e2e 38건 중 36 통과, 2 건너뜀. 스크린샷 확인(desktop OSI 재생기 1.3배, mobile 상태도 1배 + 가로 스크롤).
- **다음**: 리눅스 디렉터리 구조와 마운트(출처 읽기 끝: hier(7), FHS 3.0, mount(8), path_resolution(7), proc, sysfs, tmpfs(5)).

## 2026-12-15 - 소챕터: 네트워크 "OSI 7계층과 캡슐화" (v0.1.4)

- **수정**:
  - 애니메이션 `src/animations/osi-layers/`: 보내는 쪽 7 -> 1 캡슐화, 매체, 받는 쪽 1 -> 7 역캡슐화(15단계). 시나리오 "웹 요청 (TCP/IP)"(5, 6계층 헤더 없음, TCP, IP, 이더넷 + FCS)과 "OSI 모델 그대로"(AH ~ DH + DT). 무대의 접근 이름을 언어별로("보내는 쪽 4계층: TCP | ...")
  - 레슨 두 언어: 일곱 계층 표(PDU, 예), SDU 와 PDU, 같은 계층끼리의 프로토콜(EtherType, 프로토콜 번호), TCP/IP 4계층 대응, 장비별 계층, 퀴즈 5문항, 출처 글자 링크
  - domain-contract NET-002(checked), CASE-014. e2e 두 언어 시나리오
- **출처 대조**: 위키백과 OSI 문서(계층 표, PDU, 표현 계층 예 MIME/XDR/TLS, 세션 계층 예 NetBIOS/SOCKS), RFC 1122 1.1.3절, RFC 5737, IANA Protocol Numbers(6,TCP), IANA EtherType(0800 = IPv4), ITU-T X.200 주소 응답 200 확인. 처음 쓴 예("문자 인코딩", "RPC 세션")를 출처 표의 예로 바꿨다.
- **검증**: `npm run verify` 통과(Vitest 51건, 훅 31건, build). Docker 갱신 후 e2e 36건 중 34 통과, 2 건너뜀. 스크린샷 확인(desktop, mobile OSI 재생기 4계층 장면).
- **다음**: 리눅스 디렉터리 구조와 마운트.

## 2026-12-15 - 화면 틀: 여러 단계 목차, 바깥 링크, 목차 폭 끌기 (v0.1.3)

- **피드백**: (1) 레슨 출처가 날것 주소로 보임, 하이퍼링크로 다르게 (2) 목차를 운영체제 > 리눅스 > ... 처럼 여러 단계로 접고 펼치기 (3) 긴 이름이 잘림, 목차를 끌어서 넓히되 본문은 줄지 않게. 운영체제에 리눅스, 윈도우 내용(/, /mnt, /sys 등)을 더해 달라는 요청. 마지막으로 "말한 것만 하지 말고 스스로 더할 것을 찾아 소챕터마다 커밋, 푸시하며 계속 이어 가라".
- **수정**:
  - catalog: 주제 > 묶음(중첩) > 레슨 트리(`GroupEntry`, `lessonTrail`). 주소는 그대로. 기존 레슨을 묶음으로 정리하고 리눅스 디렉터리, 윈도우 경로 레슨을 planned 로 추가
  - 목차: 재귀 `TreeNode`, 묶음마다 펼침 상자, 줄마다 title. 홈 표와 레슨 갈피에 묶음 경로, 검색 맥락에도 경로
  - 바깥 링크: `src/components/mdx/external-link.tsx`(글자 + 사이트 칩 + 아이콘 + 새 탭), MDX `a` 대응, 운영체제 레슨 출처를 글자 링크로
  - 목차 폭: `NavSplitter`(끌기, 화살표, Home/End, 두 번 누르기), `src/lib/nav-width.ts`, 기본 폭 240 -> 288
  - 운영: `docs/plans/0003-content-roadmap.md`(자율 확장 순서와 규칙), CLAUDE.md 협업 규칙, 메모리
- **발견과 수정**: 바깥 링크 안의 `.sr-only`(absolute)가 기준 상자 없이 페이지 기준으로 놓여 운영체제 레슨 문서가 세로로 2274px 늘어났다. 링크를 기준 상자로 고치고, 문서 세로 넘침 검사를 e2e 에 더했다(옛 빌드에서 실패, 새 빌드에서 통과 확인).
- **검증**: `npm run verify` 통과(Vitest 51건, 훅 31건, build). Docker 갱신 후 e2e 32건 중 30 통과, 2 건너뜀(넓은 화면 전용). 스크린샷 확인(출처 링크, 목차 408px 로 넓힌 화면).
- **다음**: 소챕터 OSI 7계층 마무리 -> 리눅스 디렉터리 구조 -> 윈도우 경로 -> 로드맵 순서.

## 2026-12-15 - 챕터 1: 퀴즈 부품 + 운영체제 "프로세스 상태 전이" (v0.1.2)

- **요청**: 챕터마다 커밋, 푸시하며 계속 진행. 중간 질문 "DB 가 없는데 나중에 Vercel 에 올려도 되나" -> 정적 내보내기라 그대로 동작, 404(global-not-found)는 첫 배포 때 미리보기에서 확인, 배포는 한참 뒤(사용자).
- **출처 대조**: OSTEP 4장 원문(PDF 텍스트)에서 Running, Ready, Blocked 와 전이, 처음/마지막 상태, PCB 확인. Java `Thread.State` 문서에서 RUNNABLE 설명 확인. OS-001 을 checked 로.
- **수정**:
  - 퀴즈: `src/lib/quiz.ts`(채점, 데이터 검사), `src/components/quiz/quiz.tsx`, 모든 `*.quiz.ts` 를 모아 검사하는 `src/content/quiz.test.ts`
  - 애니메이션: `src/animations/process-states/`(CPU 1개 이산 시간 스케줄러, 시나리오 입출력 대기, 시간 할당 만료, 섞어서), 상태도 SVG, 프로세스 표 이동
  - 레슨: `src/content/os/process-states.{ko,en}.mdx`, 퀴즈 4문항, catalog published
  - 재생기: 코드 패널 없는 장면은 무대가 전체 폭(`anim__body--single`)
  - 디자인: DESIGN.md 17.4 상태도 규칙, 17.5 퀴즈 신설(이하 번호 하나씩 밀림)
- **발견과 수정**: 스크린샷에서 (1) 고르지 않은 라디오에 검은 네모: 라디오 묶음이 `:indeterminate` 에 걸려 sh-classic 의 체크박스 표시가 그려짐 -> 라디오에서 지움, todo 에 디자인 시스템 결함으로 기록 (2) 정답 보기 글자가 회색: `.sh-check:has(input:disabled)` 가 더 구체적 -> 선택자 보강 (3) catalog 앞뒤 레슨 테스트가 객체 동일성 비교 -> 값 비교 (4) 모바일 무대 사진이 spring 이동 중에 찍힘 -> e2e 사진 전 800ms 대기.
- **검증**: `npm run verify` 통과(Vitest 40건, 훅 31건, build). Docker 갱신 후 e2e 26건 중 24 통과, 2 건너뜀(넓은 화면 전용). 두 뷰포트 스크린샷 확인.
- **다음**: 챕터 2 네트워크 "OSI 7계층과 캡슐화".

## 2026-12-15 - 화면 틀: 목차 검색, 영어 전환, 트리 여백, 본문 가운데 (v0.1.1)

- **요청/피드백**: `feedback/` 스크린샷 4장. 트리 [+]/[-] 가 벽에 붙음, 메뉴바 sh-cs-archive 항목이 홈과 겹침, 본문이 왼쪽에 쏠림(가운데로, 여백은 너무 크지 않게). 기능 요청: 목차 위 검색(챕터와 개념어, 예: OSI7계층), 한국어 기본 + 영어 전환, 미구현 레슨 구현, 커밋과 푸시 자동. 이어서 "다음 단계도 알아서, 챕터마다 커밋 푸시".
- **수정**:
  - 경로: `(ko)`, `(en)/en` 두 루트 레이아웃 + `global-not-found` (ADR-0003). 화면 내용은 `src/components/pages/` 공용 부품
  - 문구: `src/lib/i18n/`(config, messages, locale-context). catalog 제목, 요약, 키워드를 두 언어로. MDX 를 `<slug>.<언어>.mdx` 로, 사용법 레슨 영어판
  - 검색: `src/lib/search.ts`(정규화: 공백, 대소문자, 하이픈 무시), 절 제목은 빌드 때 MDX 에서 추출(`src/content/outline.ts`), h2, h3 앵커 id(`src/lib/heading.ts`)
  - 화면: 메뉴바 사이트 이름 제거, 언어 전환 링크, 트리 왼쪽 여백 20px, 본문 열 70em 가운데, 레슨 끝 이전/다음, 홈 표에 요약 줄, 상태 칩 줄바꿈 방지
  - 재생기 문구와 배열의 합 단계 설명을 언어별로
  - 문서: brief 시나리오 7, 8 추가와 OSI 레슨 M1 편입, DESIGN.md 17.2, 17.3, 17.6, plans/0001 10~12번, 피드백 보관 `docs/feedback-archive/2026-12-15-sidebar-layout/`
- **검증**: `npm run verify` 통과(Vitest 29건, 훅 31건, build). Docker 갱신 후 e2e 20건 통과, 2건 건너뜀(넓은 화면 전용). 스크린샷 확인 중 mobile 홈의 상태 칩 줄바꿈과 영어 상태 줄 "1 lessons" 를 발견해 고쳤다.
- **다음**: 퀴즈 부품 + 운영체제 레슨부터 챕터 단위로 공개.

## 2026-12-15 - GitHub 공개 저장소 생성, 첫 푸시

- **요청**: 저장소를 만들고 커밋, 푸시한 뒤 로컬에서 볼 수 있게 Docker 로 띄우기.
- **수정**: `gh repo create coolmarvel/sh-cs-archive --public` 으로 origin 연결. 공개 전에 oh-my-design 스킬(MIT) 라이선스 원문 `.claude/skills/LICENSE-oh-my-design.txt` 와 README 라이선스 절 추가. 커밋된 파일에 개인 이메일, 로컬 경로가 없는지 검색으로 확인.
- **검증**: `npm run verify:full` 통과(Vitest 16건, 훅 31건, build, Docker 갱신, e2e 12건). http://localhost:8084 응답 200.
- **다음**: 사용자 사이트 확인과 피드백. 씨앗(project-seed) 수정은 범위 확인 후 그 저장소에서. 이 프로젝트는 M1 1번 퀴즈 부품.

## 2026-12-15 - 킥오프 완료: sh-cs-archive v0.1.0

- **요청**: project-seed 위저드. 웹 서비스, algomaster.io 처럼 CS 개념을 단계 애니메이션으로 공부하는 개인 사이트. 참고 사이트의 다른 페이지 동작과 표시 값까지 조사. 스택 Next.js + MDX, 저장·로그인 없음, 디자인 sh-design-system classic 라이트 + 맑은 고딕 + 굵게 없음. 첫 주제 운영체제, 네트워크, 자료구조와 알고리즘, 데이터베이스. 이후 OSI 7계층, L2/L4 장비, 라우터. 도메인 개념은 제외.
- **조사**: 헤드리스 크롬으로 참고 사이트의 애니메이션 5종, 레슨, 강의 목차, 문제 풀이 화면을 직접 조작해 기록 -> `plans/0002-reference-algomaster.md`.
- **수정**:
  - 문서: 브리프(confirmed), ADR-0002(스택, 저장, 디자인), plans 0001/0002, domain-contract 초안, DESIGN.md 17절(프로젝트 규칙), CLAUDE.md·AGENTS.md 킥오프 슬롯
  - 스캐폴드: create-next-app 16.5.1 -> 정적 내보내기 + MDX + 레슨 경로, 레슨 목록 SSOT(`src/content/catalog.ts`), 단계 재생기(`src/lib/player/`, `src/components/player/`), 예제 애니메이션 배열의 합, 화면 틀(메뉴바, 목차 트리, 상태 줄), Shiki 코드 블록
  - 디자인: sh-ds 0.1.3 init(css, tailwind4, classic), 굵게 덮어쓰기, 재생기 트랙바 확장, oh-my-design 스킬 3개만 설치(전체 설치는 settings.json 을 덮어씀)
  - 하네스: 보호 훅 2개를 stdin JSON 입력으로 다시 작성, format 훅 추가, 합성 입력 검사 `npm run test:hooks`, settings.json timeout 을 초 단위로
  - 배포: `deploy/web.Dockerfile`(node:24-slim 빌드, nginx:1.29-alpine), `deploy/nginx.conf`, `docker-compose.yml`(8084)
- **검증**: `npm run verify` 통과(Vitest 16건, 훅 31건 포함). Docker 로 띄운 http://localhost:8084 에서 e2e 12건 통과(desktop, mobile). 두 뷰포트 스크린샷 육안 확인.
- **다음**: M1 1번 퀴즈 부품. 원격 저장소 생성 여부는 사용자 확인.
