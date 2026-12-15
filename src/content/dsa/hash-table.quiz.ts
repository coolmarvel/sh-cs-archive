// 해시 테이블과 충돌 처리 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: '"lemon".hashCode() 는 0x06217AF3 이다. 기본 16칸 HashMap 은 이 키를 몇 번 칸에 넣을까?',
      en: '"lemon".hashCode() is 0x06217AF3. Which bucket does a default 16-bucket HashMap put this key in?',
    },
    choices: [
      {
        ko: "3번. hashCode 의 아래 4비트 0011",
        en: "Bucket 3: the low 4 bits of the hash code, 0011",
      },
      { ko: "18번. hash 의 아래 5비트", en: "Bucket 18: the low 5 bits of the hash" },
      {
        ko: "2번. 위 16비트를 섞은 hash 0x06217CD2 의 아래 4비트 0010",
        en: "Bucket 2: the low 4 bits, 0010, of the spread hash 0x06217CD2",
      },
      {
        ko: "6번. 위 16비트 0x0621 의 아래 4비트",
        en: "Bucket 6: the low 4 bits of the top 16 bits, 0x0621",
      },
    ],
    answer: 2,
    explanation: {
      ko: "HashMap.hash() 는 h ^ (h >>> 16) 이다. 0x06217AF3 ^ 0x00000621 = 0x06217CD2 이고, 칸 번호는 (16 - 1) & hash, 곧 아래 4비트 0010 이라 2번이다. 섞지 않았다면 0011 이라 3번이었다. 18 은 32칸으로 늘었을 때의 칸 번호다.",
      en: "HashMap.hash() is h ^ (h >>> 16). 0x06217AF3 ^ 0x00000621 = 0x06217CD2, and the bucket is (16 - 1) & hash, the low 4 bits 0010, so bucket 2. Without spreading it would be 0011, bucket 3. 18 is the bucket after growing to 32.",
    },
  },
  {
    prompt: {
      ko: "클래스 P 는 equals 만 고쳐 x, y 가 같으면 true 를 돌려주고 hashCode 는 고치지 않았다. new HashSet<>(List.of(new P(1, 2))).contains(new P(1, 2)) 의 결과는?",
      en: "Class P overrides only equals, returning true when x and y match, and leaves hashCode alone. What does new HashSet<>(List.of(new P(1, 2))).contains(new P(1, 2)) return?",
    },
    choices: [
      {
        ko: "false. 두 객체의 hashCode 가 달라 다른 칸을 보거나, 같은 칸이어도 hash 비교에서 걸러져 equals 가 불리지 않는다",
        en: "false. The two objects have different hash codes, so the lookup goes to another bucket, or the hash comparison filters the node out before equals is called",
      },
      {
        ko: "true. equals 가 true 이니 HashSet 이 같은 원소로 본다",
        en: "true. equals returns true, so the HashSet sees the same element",
      },
      {
        ko: "컴파일 오류. equals 를 고치면 hashCode 도 반드시 고쳐야 컴파일된다",
        en: "A compile error. Overriding equals requires overriding hashCode to compile",
      },
      {
        ko: "true. HashSet 은 hashCode 를 쓰지 않고 equals 로만 원소를 찾는다",
        en: "true. HashSet finds elements with equals only and never uses hashCode",
      },
    ],
    answer: 0,
    explanation: {
      ko: "HashSet 의 속인 HashMap 은 hashCode 로 칸을 고르고 노드에 적힌 hash 가 같을 때만 equals 를 부른다. Object 의 hashCode 를 그대로 쓰면 두 객체의 hash 가 다르니 equals 까지 가지 못한다. 같은 객체는 같은 hashCode 를 가져야 한다는 Object 의 약속을 어긴 것이고, 컴파일러는 이를 검사하지 않는다. record 는 둘을 함께 만들어 준다.",
      en: "HashMap, which backs HashSet, picks the bucket by hash code and calls equals only when the hash stored in a node matches. With Object's hashCode the two objects have different hashes, so equals is never reached. This breaks Object's rule that equal objects have equal hash codes, and the compiler does not check it. A record generates both.",
    },
  },
  {
    prompt: {
      ko: "16칸 HashMap 의 1번 칸에 Integer 키 1, 17, 33, 49 가 이 순서로 사슬을 이룬다. 32칸으로 늘린 뒤 이 키들은 어디에 있을까?",
      en: "In a 16-bucket HashMap, bucket 1 chains the Integer keys 1, 17, 33, 49 in that order. Where are they after the table grows to 32?",
    },
    choices: [
      {
        ko: "모두 1번 칸에 남는다. 늘려도 사슬은 옮기지 않는다",
        en: "All stay in bucket 1. Growing does not move chains",
      },
      {
        ko: "1, 17 은 1번 칸, 33, 49 는 17번 칸. 사슬을 반으로 자른다",
        en: "1, 17 in bucket 1 and 33, 49 in bucket 17. The chain is cut in half",
      },
      {
        ko: "1, 33 은 1번 칸, 17, 49 는 17번 칸. 키마다 hashCode() 를 다시 불러 칸을 셈한다",
        en: "1, 33 in bucket 1 and 17, 49 in bucket 17. hashCode() is called again for each key",
      },
      {
        ko: "1, 33 은 1번 칸, 17, 49 는 17번 칸. 노드에 적어 둔 hash 의 & 16 만 보고 순서도 지킨다",
        en: "1, 33 in bucket 1 and 17, 49 in bucket 17. Only the stored hash & 16 is checked, and the order is kept",
      },
    ],
    answer: 3,
    explanation: {
      ko: "32칸이면 칸 번호는 아래 5비트라 새로 쓰는 비트는 16 하나뿐이다. resize() 는 (e.hash & oldCap) == 0 인 노드를 lo 사슬로 j 에, 나머지를 hi 사슬로 j + 16 에 놓고 사슬 안의 순서를 지킨다. hash 는 노드에 적혀 있어 hashCode() 를 다시 부르지 않는다. 17 과 49 는 이진수 다섯째 비트가 1 이다.",
      en: "With 32 buckets the index is the low 5 bits, so the only new bit is 16. resize() puts nodes with (e.hash & oldCap) == 0 on a lo chain at j and the rest on a hi chain at j + 16, keeping the order within each. The hash is stored in the node, so hashCode() is not called again. 17 and 49 have their fifth binary bit set.",
    },
  },
  {
    prompt: {
      ko: "기본 new HashMap<>() 에 hashCode 가 모두 같은 Comparable 키를 하나씩 넣는다. 그 칸이 처음으로 레드블랙 트리가 되는 것은 몇 번째 키를 넣을 때일까?",
      en: "Comparable keys that all share one hash code are put one by one into a default new HashMap<>(). With which key does that bucket first become a red-black tree?",
    },
    choices: [
      { ko: "8번째. TREEIFY_THRESHOLD 가 8 이다", en: "The 8th. TREEIFY_THRESHOLD is 8" },
      {
        ko: "11번째. 9번째와 10번째는 칸 수가 64 보다 작아 트리 대신 32칸, 64칸으로 늘린다",
        en: "The 11th. For the 9th and 10th the table has fewer than 64 buckets, so it grows to 32 and then 64 instead",
      },
      {
        ko: "9번째. 노드가 8개인 칸에 하나를 더 넣으면 곧바로 트리가 된다",
        en: "The 9th. Adding one more to a bin of 8 nodes makes a tree at once",
      },
      {
        ko: "13번째. 크기가 문턱 12 를 넘을 때 트리로 바꾼다",
        en: "The 13th. The bin becomes a tree when the size passes the threshold of 12",
      },
    ],
    answer: 1,
    explanation: {
      ko: "putVal 은 노드가 8개 이상인 칸에 붙일 때 treeifyBin 을 부르지만, treeifyBin 은 칸 수가 MIN_TREEIFY_CAPACITY 64 보다 작으면 resize() 만 한다. hash 가 같으니 늘려도 갈라지지 않고, 9번째에 32칸, 10번째에 64칸이 된 뒤 11번째에 트리가 된다. new HashMap<>(64) 로 시작하면 9번째에 바로 트리다. 레슨의 Treeify 실험에서 equals 호출 수로 확인했다.",
      en: "putVal calls treeifyBin when appending to a bin of 8 or more nodes, but treeifyBin only calls resize() while the table has fewer than MIN_TREEIFY_CAPACITY 64 buckets. Equal hashes do not separate by growing: the 9th key makes 32 buckets, the 10th 64, and the 11th makes the tree. Starting from new HashMap<>(64), the 9th key makes a tree at once. The lesson's Treeify experiment confirms this through equals call counts.",
    },
  },
  {
    prompt: {
      ko: "List<Integer> key = new ArrayList<>(List.of(1, 2)) 를 HashMap 에 키로 넣고 key.add(3) 을 했다. 그 뒤 m.get(key) 는?",
      en: "List<Integer> key = new ArrayList<>(List.of(1, 2)) is put into a HashMap as a key, then key.add(3) runs. What does m.get(key) return now?",
    },
    choices: [
      {
        ko: "넣은 값. 같은 객체이므로 == 비교로 찾는다",
        en: "The value. It is the same object, so the == check finds it",
      },
      {
        ko: "ConcurrentModificationException 이 난다",
        en: "It throws ConcurrentModificationException",
      },
      {
        ko: "넣은 값. HashMap 이 키가 바뀐 것을 알고 칸을 옮겨 둔다",
        en: "The value. HashMap notices the key changed and moves it to the right bucket",
      },
      {
        ko: "null. 노드는 옛 hash 로 옛 칸에 남아 있어 새 hash 로 찾으면 닿지 않는다",
        en: "null. The node stays in its old bucket under the old hash, and the new hash does not reach it",
      },
    ],
    answer: 3,
    explanation: {
      ko: "get 은 지금의 hashCode 로 칸을 고르고, 노드에 적힌 옛 hash 와도 비교한다. 새 hash 가 다르니 == 까지 가지 못한다. 실험에서 get(key) 와 get(List.of(1, 2)) 가 모두 null, containsKey 는 false 인데 크기는 1 이고 출력은 {[1, 2, 3]=v} 였다. Map 문서는 equals 에 영향을 주는 방식으로 키를 바꾸면 동작이 정해져 있지 않다고 경고한다.",
      en: "get picks the bucket by the current hash code and also compares it with the old hash stored in the node. The new hash differs, so the == check is never reached. In the experiment get(key) and get(List.of(1, 2)) both returned null and containsKey was false, while the size was 1 and the map printed {[1, 2, 3]=v}. The Map docs warn that behavior is not specified if a key changes in a way that affects equals.",
    },
  },
  {
    prompt: {
      ko: "선형 탐사 해시 테이블에서 키 A 와 B 가 같은 칸 번호 3 을 받아 A 는 3번, B 는 4번 칸에 있다. A 를 지우며 3번 칸을 그냥 비운 뒤 B 를 찾으면?",
      en: "In a linear-probing hash table, keys A and B both hash to slot 3, so A is in slot 3 and B in slot 4. If A is removed by simply emptying slot 3, what happens when B is looked up?",
    },
    choices: [
      {
        ko: "B 를 찾는다. B 는 4번 칸에 그대로 있다",
        en: "B is found. It is still in slot 4",
      },
      {
        ko: "없다고 끝난다. 탐사가 3번 빈칸에서 멈춘다",
        en: "It reports a miss. The probe stops at the empty slot 3",
      },
      {
        ko: "B 를 찾는다. 3번이 비면 B 가 저절로 3번으로 옮겨 온다",
        en: "B is found. When slot 3 empties, B moves into it by itself",
      },
      {
        ko: "B 를 찾는다. 찾기는 늘 표 전체를 훑는다",
        en: "B is found. A search always scans the whole table",
      },
    ],
    answer: 1,
    explanation: {
      ko: "선형 탐사의 찾기는 칸 번호에서 시작해 빈칸을 만나면 없다고 끝낸다. 그래서 지운 칸에 표시를 남기거나(CPython dict 의 Dummy, 다시 Unused 가 될 수 없다), 지운 뒤 뒤따르는 키를 다시 놓아야 한다(IdentityHashMap 의 closeDeletion, Knuth 6.4절 Algorithm R).",
      en: "A linear-probing search starts at the key's slot and reports a miss at the first empty slot. So a removal must either leave a marker (the Dummy slot of CPython's dict, which can never become Unused again) or re-place the keys that follow (IdentityHashMap's closeDeletion, Knuth section 6.4 Algorithm R).",
    },
  },
];
