/** Quote cells and neutralize spreadsheet formula prefixes in text values. */
export function csvCell(value: string | number): string {
  let text = String(value)
  if (typeof value === "string" && (/^[\t\r\n]/.test(text) || /^[\s\u0000-\u001f]*[=+@-]/.test(text))) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

export function csvRows(rows: (string | number)[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n")
}
