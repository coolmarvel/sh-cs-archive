import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LessonTable, flowColumns, splitFlow } from "./lesson-table";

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
    expect(markup).toContain('<th colSpan="3">전이</th>');
    expect(markup).toContain(
      '<td class="flow__from">New</td><td class="flow__arrow">-&gt;</td><td class="flow__to">Ready</td><td>승인</td>',
    );
  });

  it("A -> B 열이 없으면 표를 그대로 그린다", () => {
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
      '<div class="lesson__table sh-scroll"><table class="sh-table"><tbody><tr><td>a</td></tr></tbody></table></div>',
    );
  });
});
