import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LessonTable, flowColumns, oneLineClass, splitFlow } from "./lesson-table";

describe("레슨 표: A -> B 열은 출발 | -> | 도착 세 칸으로 (CASE-026)", () => {
  it("splitFlow 는 양쪽에 글자가 있는 한 칸짜리 화살표만 나눈다", () => {
    expect(splitFlow("New -> Ready")).toEqual(["New", "Ready"]);
    expect(splitFlow(" Running -> Terminated ")).toEqual(["Running", "Terminated"]);
    expect(splitFlow("-> Ready")).toBeNull();
    expect(splitFlow("New->Ready")).toBeNull();
    expect(splitFlow(<code>a -&gt; b</code>)).toBeNull();
  });

  it("모든 몸통 줄이 A -> B 인 열만, 2줄 이상일 때만 고른다", () => {
    expect(
      flowColumns([
        ["a -> b", "x"],
        ["c -> d", "y"],
      ]),
    ).toEqual([0]);
    expect(
      flowColumns([
        ["a -> b", "x"],
        ["c", "y"],
      ]),
    ).toEqual([]);
    expect(flowColumns([["a -> b", "x"]])).toEqual([]);
  });

  it("머리 칸은 3칸을 차지하고 몸통 칸은 세 칸으로 나뉜다", () => {
    const markup = renderToStaticMarkup(
      <LessonTable>
        <thead>
          <tr>
            <th>전이</th>
            <th>언제</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>New -&gt; Ready</td>
            <td>승인</td>
          </tr>
          <tr>
            <td>Running -&gt; Terminated</td>
            <td>끝</td>
          </tr>
        </tbody>
      </LessonTable>,
    );
    expect(markup).toContain('<th colSpan="3" class="cell-short">전이</th>');
    expect(markup).toContain(
      '<td class="flow__from">New</td><td class="flow__arrow">-&gt;</td><td class="flow__to">Ready</td><td class="cell-short">승인</td>',
    );
  });

  it("A -> B 열이 없으면 칸을 나누지 않는다", () => {
    const markup = renderToStaticMarkup(
      <LessonTable>
        <tbody>
          <tr>
            <td>a</td>
          </tr>
        </tbody>
      </LessonTable>,
    );
    expect(markup).toBe(
      '<div class="lesson__table sh-scroll"><table class="sh-table"><tbody><tr><td class="cell-short">a</td></tr></tbody></table></div>',
    );
  });
});

describe("레슨 표: 짧은 이름과 값은 줄을 바꾸지 않는다 (피드백 2026-12-17)", () => {
  it("10em 까지는 어느 칸이든, 첫 열의 이름은 18em 까지", () => {
    expect(oneLineClass("병합 정렬", 0)).toBe("cell-short");
    expect(oneLineClass("RFC 5382 REQ-5", 2)).toBe("cell-short");
    expect(oneLineClass("중첩 루프 조인 (nested loop)", 0)).toBe("cell-name");
    expect(oneLineClass("중첩 루프 조인 (nested loop)", 1)).toBeUndefined();
    expect(oneLineClass("나갈 때 출발지를 바꿔 표에 적고 돌아올 때 되돌린다", 0)).toBeUndefined();
    expect(oneLineClass("", 0)).toBeUndefined();
  });

  it("코드나 링크로 감싼 칸도 안의 글자로 잰다", () => {
    const markup = renderToStaticMarkup(
      <LessonTable>
        <tbody>
          <tr>
            <td>
              <code>docker stop</code>
            </td>
            <td>컨테이너의 첫 프로세스에 SIGTERM 을 보내고 기다린 뒤 SIGKILL 을 보낸다</td>
          </tr>
        </tbody>
      </LessonTable>,
    );
    expect(markup).toContain('<td class="cell-short"><code>docker stop</code></td>');
    expect(markup).toContain("<td>컨테이너의");
  });
});
