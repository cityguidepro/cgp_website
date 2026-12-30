import { jsPDF } from 'jspdf';

const pageWidth = 794;
const pageHeight = 1123;
const margin = 58;
const lineHeight = 30;
const fontFamily = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';

export async function saveResultPdf(lines: string[], filename: string) {
  await document.fonts?.ready;
  const canvas = document.createElement('canvas');
  canvas.width = pageWidth * 2;
  canvas.height = pageHeight * 2;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');

  context.scale(2, 2);
  const documentPdf = new jsPDF({ compress: true });
  let y = margin;

  const clear = () => {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, pageWidth, pageHeight);
    context.fillStyle = '#1f2933';
    context.textBaseline = 'top';
    y = margin;
  };
  const savePage = () => {
    documentPdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 210, 297);
  };
  const write = (text: string) => {
    if (y + lineHeight > pageHeight - margin) {
      savePage();
      documentPdf.addPage();
      clear();
    }
    context.fillText(text, margin, y);
    y += lineHeight;
  };

  clear();
  lines.forEach((paragraph, index) => {
    context.font = (index === 0 ? '700 26px ' : '18px ') + fontFamily;
    for (const explicitLine of paragraph.split(/\r?\n/)) {
      let line = '';
      for (const character of Array.from(explicitLine)) {
        if (line && context.measureText(line + character).width > pageWidth - 2 * margin) {
          write(line);
          line = '';
        }
        line += character;
      }
      write(line);
    }
    y += index === 0 ? 18 : 9;
  });
  savePage();
  documentPdf.save(filename);
}
