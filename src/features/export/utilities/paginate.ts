export function paginateText(content: string, lineWidth: number, linesPerPage: number, maxPages = 200): readonly (readonly string[])[] {
  if (![lineWidth, linesPerPage, maxPages].every((value) => Number.isInteger(value) && value > 0)) throw new RangeError('Page dimensions must be positive integers.');
  if (content.length > 2_000_000) throw new RangeError('Printable content exceeds the 2 MB safety limit.');
  const lines = content.split('\n').flatMap((line) => line.length ? Array.from({ length: Math.ceil(line.length / lineWidth) }, (_, index) => line.slice(index * lineWidth, (index + 1) * lineWidth)) : ['']);
  const pageCount = Math.max(1, Math.ceil(lines.length / linesPerPage));
  if (pageCount > maxPages) throw new RangeError(`Printable content exceeds the ${maxPages}-page safety limit.`);
  return Array.from({ length: pageCount }, (_, index) => lines.slice(index * linesPerPage, (index + 1) * linesPerPage));
}
