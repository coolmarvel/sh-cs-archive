// "빠른 재전송과 빠른 회복" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const FAST_RECOVERY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "조각 10 개가 길에 있을 때 셋째 중복 ACK 를 받았다. RFC 5681 대로면 ssthresh 와 혼잡 창은?",
      en: "The third duplicate ACK arrives while 10 segments are out. By RFC 5681, what are ssthresh and the congestion window now?",
    },
    choices: [
      { ko: "ssthresh 10, 창 1", en: "ssthresh 10, window 1" },
      { ko: "ssthresh 5, 창 5", en: "ssthresh 5, window 5" },
      { ko: "ssthresh 5, 창 8", en: "ssthresh 5, window 8" },
      { ko: "ssthresh 8, 창 5", en: "ssthresh 8, window 5" },
    ],
    answer: 2,
    explanation: {
      ko: "절반인 5 를 ssthresh 에 적고, 이미 길을 떠난 셋을 얹어 창은 8 이다. 회복이 끝나면 5 로 돌아간다.",
      en: "Half, 5, becomes ssthresh. Three segments have left the road, so the window is 5 + 3 = 8. After the recovery it returns to 5.",
    },
  },
  {
    prompt: {
      ko: "회복하는 동안 중복 ACK 하나마다 창을 1 씩 늘리는 까닭은?",
      en: "Why does the window grow by 1 for every duplicate ACK during recovery?",
    },
    choices: [
      { ko: "길이 넓어졌다고 보기 때문이다", en: "Because the road is taken to be wider now" },
      {
        ko: "조각 하나가 길을 떠났다는 증거라서다",
        en: "Because it proves that one segment has left the road",
      },
      { ko: "받는 창이 1 씩 커지기 때문이다", en: "Because the receive window grows by 1" },
      { ko: "느린 시작으로 돌아갔기 때문이다", en: "Because it is back in slow start" },
    ],
    answer: 1,
    explanation: {
      ko: "확인 번호가 멈춰 있어 장부에는 길에 있는 양이 많게 보인다. 떠난 만큼 얹어야 실제로 길 위에 있는 양이 절반으로 맞는다.",
      en: "The ACK number stands still, so the books show too much on the road. Adding what has left keeps the real amount at half.",
    },
  },
  {
    prompt: {
      ko: "보낸 조각 넷 가운데 마지막 하나만 잃었다. 새로 보낼 자료는 없다. 빠른 재전송이 일어날까?",
      en: "Of four segments sent, only the last one is lost, and there is no new data to send. Will there be a fast retransmit?",
    },
    choices: [
      {
        ko: "아니다. 뒤따르는 조각이 없어 중복 ACK 가 생기지 않는다",
        en: "No. Nothing follows it, so there are no duplicate ACKs",
      },
      {
        ko: "그렇다. 앞의 셋이 중복 ACK 셋을 만든다",
        en: "Yes. The first three cause three duplicate ACKs",
      },
      { ko: "그렇다. 받는 쪽이 요청한다", en: "Yes. The receiver asks for it" },
      { ko: "아니다. 잃은 조각은 버린다", en: "No. Lost segments are given up" },
    ],
    answer: 0,
    explanation: {
      ko: "앞의 셋은 차례대로 와서 저마다 새 ACK 를 만든다. 마지막을 잃은 것은 타이머로만 알 수 있고, 그 값은 다음 레슨에서 본다.",
      en: "The first three arrive in order, and each causes a new ACK. Only a timer can notice the loss of the last one. What that costs is the subject of the next lesson.",
    },
  },
];
