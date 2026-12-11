// Pure TypeScript PDF 1.4 Tabular Report Generator (Zero External Dependencies)
// Produces A4 Landscape PDF documents with wrapped multi-line cells, pagination, and exact xref offsets.

export interface PdfColumn {
  header: string;
  width: number; // Points (sum of columns should fit within ~770pt for A4 Landscape)
  align?: 'left' | 'right' | 'center';
}

export interface PdfReportOptions {
  filename: string;
  orgTitle?: string;
  reportTitle: string;
  subtitle?: string;
  dateFilterLabel: string;
  summaryItems?: Array<{ label: string; value: string }>;
  columns: PdfColumn[];
  rows: string[][];
  footerTotalRow?: string[];
}

// Printable ASCII sanitization (guarantees 1 char === 1 byte for exact PDF xref offsets)
function toSafeAscii(input: unknown): string {
  const raw = input === null || input === undefined ? '' : String(input);
  return raw
    .replace(/₹/g, 'INR ')
    .replace(/[•·]/g, '|')
    .replace(/[—–]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

// Approximate character width factor in Helvetica (in units of fontSize)
function estimateCharWidth(ch: string): number {
  if ('ijlI|!.,:;\'"` '.includes(ch)) return 0.28;
  if ('frt()[]{}'.includes(ch)) return 0.34;
  if ('mwMW@#%&'.includes(ch)) return 0.82;
  if (ch >= 'A' && ch <= 'Z') return 0.66;
  if (ch >= '0' && ch <= '9') return 0.55;
  return 0.52;
}

function estimateTextWidth(text: string, fontSize: number): number {
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    w += estimateCharWidth(text[i]) * fontSize;
  }
  return w;
}

function wrapTextToWidth(text: string, maxWidth: number, fontSize: number): string[] {
  const clean = toSafeAscii(text);
  if (!clean) return [''];
  const words = clean.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  const pushHardSplit = (word: string) => {
    let chunk = '';
    for (let i = 0; i < word.length; i++) {
      const candidate = chunk + word[i];
      if (estimateTextWidth(candidate, fontSize) > maxWidth && chunk.length > 0) {
        lines.push(chunk);
        chunk = word[i];
      } else {
        chunk = candidate;
      }
    }
    if (chunk) currentLine = chunk;
  };

  for (const word of words) {
    if (!currentLine) {
      if (estimateTextWidth(word, fontSize) <= maxWidth) {
        currentLine = word;
      } else {
        pushHardSplit(word);
      }
      continue;
    }

    const candidate = `${currentLine} ${word}`;
    if (estimateTextWidth(candidate, fontSize) <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = '';
      if (estimateTextWidth(word, fontSize) <= maxWidth) {
        currentLine = word;
      } else {
        pushHardSplit(word);
      }
    }
  }

  if (currentLine) lines.push(currentLine);
  return lines.length ? lines : [''];
}

function formatGeneratedTimestamp(): string {
  const now = new Date();
  return toSafeAscii(
    now.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  );
}

export function buildPdfDocumentBytes(options: PdfReportOptions): string {
  // A4 Landscape dimensions in points
  const PAGE_W = 841.89;
  const PAGE_H = 595.28;
  const MARGIN_X = 32;
  const TABLE_W = options.columns.reduce((sum, c) => sum + c.width, 0);
  const CONTENT_LEFT = MARGIN_X;
  const BOTTOM_LIMIT = 46;

  const HEADER_FONT_SIZE = 8.2;
  const BODY_FONT_SIZE = 8;
  const LINE_HEIGHT = 11;
  const CELL_PAD_X = 5;
  const CELL_PAD_Y = 5;

  const orgTitle = toSafeAscii(options.orgTitle || 'RCE SOCIAL SERVICE CLUB');
  const reportTitle = toSafeAscii(options.reportTitle);
  const subtitle = toSafeAscii(options.subtitle || '');
  const dateFilterLabel = toSafeAscii(options.dateFilterLabel || 'All Dates');
  const generatedLabel = `Generated: ${formatGeneratedTimestamp()}`;

  const pages: string[] = [];
  let cmds: string[] = [];
  let cursorY = PAGE_H - 30;

  const drawText = (
    text: string,
    x: number,
    y: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    rgb: [number, number, number] = [0.14, 0.08, 0.05]
  ) => {
    const safe = escapePdfText(toSafeAscii(text));
    cmds.push(
      `BT /${font} ${size} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${safe}) Tj ET`
    );
  };

  const fillRect = (x: number, y: number, w: number, h: number, rgb: [number, number, number]) => {
    cmds.push(`${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };

  const strokeRect = (x: number, y: number, w: number, h: number, rgb: [number, number, number], lineWidth = 0.6) => {
    cmds.push(`${lineWidth.toFixed(2)} w ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} RG ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  };

  const drawLine = (x1: number, y1: number, x2: number, y2: number, rgb: [number, number, number], lineWidth = 0.6) => {
    cmds.push(`${lineWidth.toFixed(2)} w ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  };

  const drawTopHeader = (isFirstPage: boolean) => {
    if (isFirstPage) {
      // Top dark espresso banner
      fillRect(CONTENT_LEFT, PAGE_H - 76, TABLE_W, 48, [0.141, 0.078, 0.047]);
      // Gold accent bar
      fillRect(CONTENT_LEFT, PAGE_H - 79, TABLE_W, 3, [0.706, 0.325, 0.035]);

      drawText(orgTitle, CONTENT_LEFT + 14, PAGE_H - 46, 9, 'F2', [0.988, 0.827, 0.302]);
      drawText(reportTitle, CONTENT_LEFT + 14, PAGE_H - 64, 15, 'F2', [1, 1, 1]);

      const genWidth = estimateTextWidth(generatedLabel, 8);
      drawText(generatedLabel, CONTENT_LEFT + TABLE_W - genWidth - 14, PAGE_H - 46, 8, 'F1', [0.92, 0.86, 0.78]);

      const filterText = `Date Range: ${dateFilterLabel}`;
      const filterWidth = estimateTextWidth(filterText, 8.5);
      drawText(filterText, CONTENT_LEFT + TABLE_W - filterWidth - 14, PAGE_H - 63, 8.5, 'F2', [1, 0.94, 0.84]);

      cursorY = PAGE_H - 96;

      if (subtitle) {
        drawText(subtitle, CONTENT_LEFT + 2, cursorY, 8.5, 'F1', [0.42, 0.33, 0.28]);
        cursorY -= 16;
      }

      if (options.summaryItems && options.summaryItems.length > 0) {
        const boxHeight = 28;
        const boxY = cursorY - boxHeight + 8;
        fillRect(CONTENT_LEFT, boxY, TABLE_W, boxHeight, [0.985, 0.969, 0.949]);
        strokeRect(CONTENT_LEFT, boxY, TABLE_W, boxHeight, [0.875, 0.808, 0.737], 0.7);

        const slotW = TABLE_W / options.summaryItems.length;
        options.summaryItems.forEach((item, idx) => {
          const sx = CONTENT_LEFT + idx * slotW + 10;
          if (idx > 0) {
            drawLine(CONTENT_LEFT + idx * slotW, boxY + 4, CONTENT_LEFT + idx * slotW, boxY + boxHeight - 4, [0.875, 0.808, 0.737], 0.6);
          }
          drawText(item.label.toUpperCase(), sx, boxY + 17, 6.8, 'F2', [0.55, 0.41, 0.32]);
          drawText(item.value, sx, boxY + 6, 9.2, 'F2', [0.14, 0.08, 0.05]);
        });
        cursorY = boxY - 12;
      } else {
        cursorY -= 4;
      }
    } else {
      // Compact header for continuation pages
      fillRect(CONTENT_LEFT, PAGE_H - 48, TABLE_W, 24, [0.141, 0.078, 0.047]);
      drawText(`${orgTitle}  |  ${reportTitle} (${dateFilterLabel})`, CONTENT_LEFT + 10, PAGE_H - 40, 9, 'F2', [1, 1, 1]);
      cursorY = PAGE_H - 58;
    }
  };

  const drawTableHeader = () => {
    const wrappedHeaders = options.columns.map((col) =>
      wrapTextToWidth(col.header, col.width - CELL_PAD_X * 2, HEADER_FONT_SIZE)
    );
    const maxLines = Math.max(...wrappedHeaders.map((l) => l.length));
    const headerH = maxLines * LINE_HEIGHT + CELL_PAD_Y * 2;
    const headerBottom = cursorY - headerH;

    fillRect(CONTENT_LEFT, headerBottom, TABLE_W, headerH, [0.706, 0.325, 0.035]);
    strokeRect(CONTENT_LEFT, headerBottom, TABLE_W, headerH, [0.573, 0.251, 0.055], 0.7);

    let colX = CONTENT_LEFT;
    options.columns.forEach((col, idx) => {
      if (idx > 0) {
        drawLine(colX, headerBottom, colX, cursorY, [0.85, 0.68, 0.45], 0.4);
      }
      const lines = wrappedHeaders[idx];
      lines.forEach((line, lineIdx) => {
        const lineW = estimateTextWidth(line, HEADER_FONT_SIZE);
        let textX = colX + CELL_PAD_X;
        if (col.align === 'right') {
          textX = colX + col.width - CELL_PAD_X - lineW;
        } else if (col.align === 'center') {
          textX = colX + Math.max(CELL_PAD_X, (col.width - lineW) / 2);
        }
        const textY = cursorY - CELL_PAD_Y - HEADER_FONT_SIZE - lineIdx * LINE_HEIGHT + 1;
        drawText(line, textX, textY, HEADER_FONT_SIZE, 'F2', [1, 1, 1]);
      });
      colX += col.width;
    });

    cursorY = headerBottom;
  };

  const startNewPage = (isFirstPage: boolean) => {
    if (!isFirstPage) {
      pages.push(cmds.join('\n'));
      cmds = [];
    }
    drawTopHeader(isFirstPage);
    drawTableHeader();
  };

  const drawDataRow = (rowValues: string[], rowIndex: number, isSummaryRow = false) => {
    const wrappedCells = options.columns.map((col, idx) =>
      wrapTextToWidth(rowValues[idx] ?? '', col.width - CELL_PAD_X * 2, BODY_FONT_SIZE)
    );
    const maxLines = Math.max(...wrappedCells.map((l) => l.length));
    const rowH = maxLines * LINE_HEIGHT + CELL_PAD_Y * 2;

    if (cursorY - rowH < BOTTOM_LIMIT) {
      startNewPage(false);
    }

    const rowBottom = cursorY - rowH;
    const bgColor: [number, number, number] = isSummaryRow
      ? [0.996, 0.953, 0.78]
      : rowIndex % 2 === 1
      ? [0.992, 0.976, 0.957]
      : [1, 1, 1];

    fillRect(CONTENT_LEFT, rowBottom, TABLE_W, rowH, bgColor);
    strokeRect(CONTENT_LEFT, rowBottom, TABLE_W, rowH, [0.875, 0.808, 0.737], isSummaryRow ? 0.8 : 0.45);

    let colX = CONTENT_LEFT;
    options.columns.forEach((col, idx) => {
      if (idx > 0) {
        drawLine(colX, rowBottom, colX, cursorY, [0.91, 0.85, 0.79], 0.4);
      }
      const lines = wrappedCells[idx];
      lines.forEach((line, lineIdx) => {
        const font: 'F1' | 'F2' = isSummaryRow || idx === 0 ? 'F2' : 'F1';
        const lineW = estimateTextWidth(line, BODY_FONT_SIZE);
        let textX = colX + CELL_PAD_X;
        if (col.align === 'right') {
          textX = colX + col.width - CELL_PAD_X - lineW;
        } else if (col.align === 'center') {
          textX = colX + Math.max(CELL_PAD_X, (col.width - lineW) / 2);
        }
        const textY = cursorY - CELL_PAD_Y - BODY_FONT_SIZE - lineIdx * LINE_HEIGHT + 1;
        drawText(
          line,
          textX,
          textY,
          BODY_FONT_SIZE,
          font,
          isSummaryRow ? [0.47, 0.21, 0.04] : [0.16, 0.1, 0.07]
        );
      });
      colX += col.width;
    });

    cursorY = rowBottom;
  };

  startNewPage(true);

  if (options.rows.length === 0) {
    drawDataRow(
      options.columns.map((_, idx) => (idx === 0 ? 'No records found for selected criteria.' : '')),
      0
    );
  } else {
    options.rows.forEach((row, idx) => drawDataRow(row, idx, false));
  }

  if (options.footerTotalRow && options.footerTotalRow.length > 0) {
    drawDataRow(options.footerTotalRow, options.rows.length, true);
  }

  pages.push(cmds.join('\n'));

  // Add page numbers to every page footer
  const totalPages = pages.length;
  const finalizedPages = pages.map((pageContent, idx) => {
    const footerCommands: string[] = [];
    const footerLineY = 30;
    footerCommands.push(
      `0.60 w 0.875 0.808 0.737 RG ${CONTENT_LEFT.toFixed(2)} ${footerLineY.toFixed(2)} m ${(CONTENT_LEFT + TABLE_W).toFixed(2)} ${footerLineY.toFixed(2)} l S`
    );
    const leftNote = escapePdfText(`${orgTitle} - Official Admin Report`);
    footerCommands.push(
      `BT /F1 7.5 Tf 0.480 0.390 0.330 rg 1 0 0 1 ${CONTENT_LEFT.toFixed(2)} 18.00 Tm (${leftNote}) Tj ET`
    );
    const pageLabel = `Page ${idx + 1} of ${totalPages}`;
    const pageLabelW = estimateTextWidth(pageLabel, 7.5);
    footerCommands.push(
      `BT /F2 7.5 Tf 0.480 0.390 0.330 rg 1 0 0 1 ${(CONTENT_LEFT + TABLE_W - pageLabelW).toFixed(2)} 18.00 Tm (${escapePdfText(pageLabel)}) Tj ET`
    );
    return `${pageContent}\n${footerCommands.join('\n')}`;
  });

  // Assemble PDF 1.4 objects
  // Object 1: Catalog
  // Object 2: Pages
  // Object 3: Font F1 (Helvetica)
  // Object 4: Font F2 (Helvetica-Bold)
  // Objects 5..: For each page -> Page dict + Content stream
  const objects: string[] = [];
  const pageObjNums: number[] = [];

  // Placeholder for 1 & 2
  objects.push('');
  objects.push('');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  finalizedPages.forEach((stream) => {
    const pageObjNum = objects.length + 1;
    const contentObjNum = objects.length + 2;
    pageObjNums.push(pageObjNum);

    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjNum} 0 R >>`
    );
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  objects.forEach((body, idx) => {
    offsets.push(pdf.length);
    pdf += `${idx + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return pdf;
}

export function downloadTableAsPdf(options: PdfReportOptions): void {
  const pdfBytes = buildPdfDocumentBytes(options);
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
