// 화면에 필요한 파일(스크립트, CSS)을 못 받았을 때 쪽을 저절로 다시 여는 스크립트 (ADR-0020).
// 배포가 바뀌는 몇 초 동안은 새 쪽이 찾는 파일이 잠깐 404 일 수 있고, 브라우저가 그 404 를 기억하기도 한다.
// React 가 뜨지 못한 때에도 돌아야 해서 번들이 아니라 <head> 안에 글로 넣는다. 빌드가 바꿔 주지 않으니 옛 문법으로 쓴다.
//
// 차례: 파일이 실패한다 -> 캐시를 건너뛰고 다시 받아, 기억된 404 를 새 답으로 덮는다
//       -> 아직 없으면 1.5초 간격으로 세 번까지 더 받아 본다 -> 쪽을 다시 연다. 1분 안에는 한 번만.
// 네트워크가 끊긴 것이면 다시 열지 않는다. 글은 이미 보이는데 오프라인 화면으로 바뀌면 더 나쁘다.

/** 마지막으로 저절로 다시 연 때(ms). 이 탭에만 남는다(sessionStorage) */
export const RECOVER_KEY = "sh-recovered-at";

export const RECOVER_SCRIPT = `
(function () {
  var waiting = 0, answered = false;
  function again(url, left) {
    return fetch(url, { cache: "reload" }).then(function (r) {
      answered = true;
      if (r.ok || !left) return;
      return new Promise(function (go) { setTimeout(go, 1500); }).then(function () { return again(url, left - 1); });
    });
  }
  function settle() {
    if (--waiting || !answered) return;
    try {
      if (Date.now() - (Number(sessionStorage.getItem("${RECOVER_KEY}")) || 0) < 60000) return;
      sessionStorage.setItem("${RECOVER_KEY}", String(Date.now()));
    } catch (e) { return; }
    location.reload();
  }
  addEventListener("error", function (e) {
    var url = e.target && (e.target.src || e.target.href);
    if (typeof url !== "string" || url.indexOf("/_next/static/") < 0) return;
    waiting++;
    again(url, 3).then(settle, settle);
  }, true);
})();`.replace(/\n\s*/g, " ");
