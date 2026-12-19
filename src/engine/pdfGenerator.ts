import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';

/**
 * Sanitize text for PDF StandardFonts (WinAnsi encoding).
 * Preserves all Portuguese accented letters, º, ª, §, –, —, • and converts
 * any unsupported symbols gracefully so pdf-lib never crashes.
 */
function sanitizeForWinAnsi(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF\u2013\u2014\u2022]/g, '');
}

function wrapLine(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  if (!text.trim()) return [''];
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break extremely long words if needed
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface PdfGenerationOptions {
  text: string;
  aitNumber: string;
  title: string;
  signatureDataUrl?: string;
}

/**
 * Generates a clean, formal A4 PDF document with NO app branding or "AI" watermarks.
 */
export async function buildPetitionPdf(options: PdfGenerationOptions): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(sanitizeForWinAnsi(options.title || 'Requerimento Administrativo'));
  pdfDoc.setCreator('');
  pdfDoc.setProducer('');

  const fontRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  // A4 in points: 595.28 x 841.89
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 62;
  const marginTop = 64;
  const marginBottom = 64;
  const maxWidth = pageWidth - marginX * 2;
  const bodySize = 11.5;
  const lineHeight = 16.5;

  const pages: PDFPage[] = [];
  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  pages.push(currentPage);
  let y = pageHeight - marginTop;

  const ensureSpace = (needed: number) => {
    if (y - needed < marginBottom) {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      pages.push(currentPage);
      y = pageHeight - marginTop;
    }
  };

  const cleanText = sanitizeForWinAnsi(options.text);
  const paragraphs = cleanText.split('\n');

  const headingPattern = /^([1-6]\.\s|[IVX]+\s[—.-]\s|ILUSTRÍSSIMO|EGRÉGIO|DEFESA DA AUTUAÇÃO|RECURSO ADMINISTRATIVO|DEFESA \/ REQUERIMENTO)/;

  let signatureEmbedded = false;

  for (let i = 0; i < paragraphs.length; i++) {
    const rawLine = paragraphs[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      y -= 8;
      continue;
    }

    // If we hit the signature underline and have an optional drawn signature, draw it just above the line
    if (trimmed.startsWith('_____') && options.signatureDataUrl && !signatureEmbedded) {
      try {
        const base64Data = options.signatureDataUrl.split(',')[1];
        if (base64Data) {
          const binaryStr = atob(base64Data);
          const bytes = new Uint8Array(binaryStr.length);
          for (let b = 0; b < binaryStr.length; b++) bytes[b] = binaryStr.charCodeAt(b);
          const pngImage = await pdfDoc.embedPng(bytes);
          const sigWidth = 170;
          const sigHeight = Math.min(54, (pngImage.height / pngImage.width) * sigWidth);
          ensureSpace(sigHeight + 28);
          currentPage.drawImage(pngImage, {
            x: (pageWidth - sigWidth) / 2,
            y: y - sigHeight + 6,
            width: sigWidth,
            height: sigHeight,
          });
          y -= sigHeight;
          signatureEmbedded = true;
        }
      } catch {
        // Ignore invalid signature image gracefully
      }
    }

    const isTitleLine =
      trimmed === sanitizeForWinAnsi(options.title).trim() ||
      trimmed === 'DEFESA DA AUTUAÇÃO' ||
      trimmed === 'RECURSO ADMINISTRATIVO À JARI' ||
      trimmed === 'RECURSO ADMINISTRATIVO EM SEGUNDA INSTÂNCIA';

    const isHeading = headingPattern.test(trimmed);
    const isCentered =
      isTitleLine ||
      trimmed.startsWith('_____') ||
      (i > paragraphs.length - 4 && !trimmed.includes(':') && !trimmed.includes(','));

    const font = isTitleLine || isHeading ? fontBold : fontRegular;
    const size = isTitleLine ? 13 : isHeading ? 11.5 : bodySize;
    const lh = isTitleLine ? 20 : lineHeight;

    if (isHeading && i > 0) {
      y -= 4;
    }

    const wrapped = wrapLine(trimmed, font, size, maxWidth);
    for (const line of wrapped) {
      ensureSpace(lh);
      const lineWidth = font.widthOfTextAtSize(line, size);
      const x = isCentered ? Math.max(marginX, (pageWidth - lineWidth) / 2) : marginX;
      currentPage.drawText(line, {
        x,
        y: y - size,
        size,
        font,
        color: rgb(0.08, 0.12, 0.18),
      });
      y -= lh;
    }

    if (isTitleLine) {
      y -= 6;
    }
  }

  // Discreet footer with AIT number and page number
  const totalPages = pages.length;
  const aitSafe = sanitizeForWinAnsi(options.aitNumber.trim() || 'Não informado');
  pages.forEach((pg, index) => {
    const footerLeft = `AIT nº ${aitSafe}`;
    const footerRight = `Página ${index + 1} de ${totalPages}`;
    pg.drawLine({
      start: { x: marginX, y: 44 },
      end: { x: pageWidth - marginX, y: 44 },
      thickness: 0.5,
      color: rgb(0.75, 0.8, 0.86),
    });
    pg.drawText(footerLeft, {
      x: marginX,
      y: 30,
      size: 8.5,
      font: fontRegular,
      color: rgb(0.42, 0.48, 0.54),
    });
    const rw = fontRegular.widthOfTextAtSize(footerRight, 8.5);
    pg.drawText(footerRight, {
      x: pageWidth - marginX - rw,
      y: 30,
      size: 8.5,
      font: fontRegular,
      color: rgb(0.42, 0.48, 0.54),
    });
  });

  return pdfDoc.save();
}

export function downloadPdfBytes(bytes: Uint8Array, fileName: string): void {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function sharePdfBytes(bytes: Uint8Array, fileName: string, title: string): Promise<boolean> {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const file = new File([blob], fileName, { type: 'application/pdf' });
  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title,
        text: 'Documento de defesa/recurso gerado em PDF.',
        files: [file],
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
