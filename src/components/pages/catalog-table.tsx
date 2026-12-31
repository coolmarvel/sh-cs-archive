"use client";

// 레슨 표: 홈은 주제 | 단원 | 레슨 | 상태, 주제와 묶음 페이지는 단원 | 레슨 | 상태 (더 아래 묶음이 없으면 레슨 | 상태).
// 애니메이션 모음은 주제 | 단원 | 재생 목록 | 애니메이션 수 (ADR-0025).
// 같은 주제, 같은 단원이 이어지는 줄은 칸을 합친다(rowspan, 계산은 lib/home-table.ts).
// 주제와 단원 이름은 그 페이지로 가는 링크다 (피드백 2026-12-15).
// 서버 부품이면 그린 결과가 HTML 과 화면 자료에 두 번 실린다. 줄이 수백 개라 그릴 값만 받아 여기서 그린다 (ADR-0023).
import { QuietLink } from "@/components/quiet-link";
import type { SpanCell, TableRow } from "@/lib/home-table";
import { useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";

const CellLink = ({ title, href }: SpanCell) =>
  title ? <QuietLink href={href}>{keepText(title)}</QuietLink> : null;

/** 레슨 위 작은 글자. 넓은 화면: 단원 아래 묶음만. 좁은 화면은 단원 칸을 숨기고 단원부터 보인다 */
function Trail({ unit, rest }: TableRow) {
  if (!unit && !rest) return null;
  return (
    <span className={rest ? "home-table__trail" : "home-table__trail home-table__trail--narrow"}>
      {unit ? (
        <span className="home-table__trail-unit">
          {keepText(unit)}
          {rest ? " > " : ""}
        </span>
      ) : null}
      {rest ? keepText(rest) : null}
    </span>
  );
}

export function CatalogTable({ groups }: { groups: readonly TableRow[][] }) {
  const { home: m, gallery } = useMessages();
  const rows = groups.flat();
  const lists = rows.some((row) => row.clips !== undefined);
  const showTopic = groups.length > 1;
  const showUnit = rows.some((row) => row.unit);
  return (
    <div className="lesson__table sh-scroll">
      <table className="sh-table home-table">
        <thead>
          <tr>
            {showTopic ? <th scope="col">{m.topic}</th> : null}
            {showUnit ? (
              <th scope="col" className="home-table__unit">
                {m.unit}
              </th>
            ) : null}
            <th scope="col">{lists ? gallery.list : m.lesson}</th>
            <th scope="col" className="home-table__state">
              {lists ? gallery.clips : m.state}
            </th>
          </tr>
        </thead>
        {groups.map((group, g) => (
          // 주제마다 tbody 하나: 주제 칸(th scope=rowgroup)이 이 묶음 전체의 머리글
          <tbody key={g}>
            {group.map((row, i) => (
              <tr key={i}>
                {showTopic && row.topic ? (
                  <th scope="rowgroup" rowSpan={row.topic.rows} className="home-table__topic">
                    <CellLink {...row.topic} />
                  </th>
                ) : null}
                {showUnit && row.unitCell ? (
                  <td rowSpan={row.unitCell.rows} className="home-table__unit">
                    <CellLink {...row.unitCell} />
                  </td>
                ) : null}
                <td>
                  <Trail {...row} />
                  {row.href ? (
                    <QuietLink href={row.href}>{keepText(row.title)}</QuietLink>
                  ) : (
                    <span className="text-muted">{keepText(row.title)}</span>
                  )}
                  <span className="home-table__summary">{keepText(row.summary)}</span>
                </td>
                <td className="home-table__state">
                  {row.clips !== undefined ? (
                    <span className="sh-tnum">{gallery.count(row.clips)}</span>
                  ) : (
                    <span className={row.href ? "sh-chip sh-chip--success" : "sh-chip"}>
                      {row.href ? m.published : m.planned}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
