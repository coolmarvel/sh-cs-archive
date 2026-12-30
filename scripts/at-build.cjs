// 빌드할 때 한 번 돌려 결과만 남기는 모듈의 로더 (next.config.ts 의 "*.static.ts", ADR-0023).
// 이름이 .static.ts 로 끝나는 파일의 기본 내보내기를 셈해 JSON 으로 바꾼다. 브라우저는 셈에 쓴 재료(레슨 목록 전체)를
// 받지 않는다. 자바로 치면 컴파일할 때 값이 정해지는 static final 상수다. Vitest 에서는 보통 모듈로 그대로 돈다.
module.exports = function atBuild() {
  const done = this.async();
  this.importModule(`${this.resourcePath}?run`).then(
    (module) => done(null, `export default ${JSON.stringify(module.default)};`),
    done,
  );
};
