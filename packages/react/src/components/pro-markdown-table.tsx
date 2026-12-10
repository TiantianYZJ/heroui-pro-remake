// Markdown GFM 表格 → HeroUI Table：保留单元格里的行内 Markdown（链接/代码/强调），
// 表头与行数据都在渲染期从 react-markdown 的元素树中提取，不拼 HTML 字符串。
import { Children, isValidElement, type ReactNode } from "react";
import { Table } from "@heroui/react";

function cellContent(cell: ReactNode): ReactNode {
  return isValidElement(cell) ? (cell.props as { children?: ReactNode }).children : cell;
}

function parseTable(children: ReactNode): { head: ReactNode[]; rows: ReactNode[][] } {
  let head: ReactNode[] = [];
  const rows: ReactNode[][] = [];
  for (const section of Children.toArray(children)) {
    if (!isValidElement(section)) continue;
    const isHead = section.type === "thead";
    const sectionChildren = (section.props as { children?: ReactNode }).children;
    for (const row of Children.toArray(sectionChildren)) {
      if (!isValidElement(row)) continue;
      const cells = Children.toArray((row.props as { children?: ReactNode }).children).map(cellContent);
      if (isHead) head = cells;
      else rows.push(cells);
    }
  }
  return { head, rows };
}

export function ProMarkdownTable({ children }: { children?: ReactNode }) {
  const { head, rows } = parseTable(children);
  return (
    <Table className="pro-markdown__table">
      <Table.ScrollContainer>
        <Table.Content aria-label="Markdown table">
          <Table.Header>
            {head.map((cell, index) => (
              <Table.Column key={index} isRowHeader={index === 0}>{cell}</Table.Column>
            ))}
          </Table.Header>
          <Table.Body>
            {rows.map((row, rowIndex) => (
              <Table.Row key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <Table.Cell key={cellIndex}>{cell}</Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}