// 장면의 시나리오 하나. 장면 폴더의 frames.ts 는 모두 같은 이름 둘을 내보낸다:
//   scenarios(locale): Scenario<S>[]   단추마다 프레임 배열
//   describe(state): string            그 단계의 상태를 말로 옮긴 글. 시험만 쓴다
// 이름이 같아서 scenes.test.ts 가 모든 장면을 한꺼번에 검사한다.
import type { Frame } from "@/lib/player/player";

export interface Scenario<S> {
  /** 단추 글자. 한국어 7자, 영어 18자 안팎. 시나리오가 하나면 화면에 보이지 않는다 */
  label: string;
  frames: readonly Frame<S>[];
}
