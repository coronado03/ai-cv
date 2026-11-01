import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import type { ResumeData } from './resume.types.js';

@Injectable()
export class ResumePdfService {
  generatePdf(data: ResumeData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 60, bottom: 60, left: 65, right: 65 },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const left = 65;
      const right = doc.page.width - 65;
      const usableWidth = right - left;

      /* Helper: section heading with underline */
      const sectionHeader = (title: string) => {
        doc.moveDown(0.8);
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#000000')
          .text(title.toUpperCase(), left, doc.y, { characterSpacing: 1.2 });
        doc.moveDown(0.15);
        doc
          .moveTo(left, doc.y)
          .lineTo(right, doc.y)
          .lineWidth(0.6)
          .stroke('#000000');
        doc.moveDown(0.4);
      };

      /* ── Name ── */
      doc
        .font('Helvetica-Bold')
        .fontSize(22)
        .fillColor('#000000')
        .text(data.name ?? 'Name', { align: 'center' });
      doc.moveDown(0.3);

      /* ── Contact row ── */
      const contactParts: string[] = [
        data.contact?.email,
        data.contact?.phone,
        data.contact?.linkedin,
        data.contact?.github,
        data.contact?.location,
      ].filter(Boolean) as string[];

      if (contactParts.length) {
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#444444')
          .text(contactParts.join('   |   '), { align: 'center', width: usableWidth });
        doc.fillColor('#000000');
      }

      doc.moveDown(0.5);
      doc
        .moveTo(left, doc.y)
        .lineTo(right, doc.y)
        .lineWidth(0.8)
        .stroke('#000000');

      /* ── Summary ── */
      if (data.summary) {
        sectionHeader('Summary');
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#111111')
          .text(data.summary, { lineGap: 2.5, width: usableWidth });
      }

      /* ── Experience ── */
      if (data.experience?.length) {
        sectionHeader('Experience');
        for (const exp of data.experience) {
          /* Company (bold) + period (right-aligned, same line) */
          const periodWidth = doc
            .font('Helvetica')
            .fontSize(9.5)
            .widthOfString(exp.period ?? '');
          const lineY = doc.y;

          doc
            .font('Helvetica-Bold')
            .fontSize(10.5)
            .fillColor('#000000')
            .text(exp.company ?? '', left, lineY, {
              width: usableWidth - periodWidth - 8,
              lineBreak: false,
            });

          doc
            .font('Helvetica')
            .fontSize(9.5)
            .fillColor('#555555')
            .text(exp.period ?? '', left, lineY, {
              width: usableWidth,
              align: 'right',
              lineBreak: false,
            });

          doc.moveDown(0.25);

          /* Title italic */
          doc
            .font('Helvetica-Oblique')
            .fontSize(10)
            .fillColor('#333333')
            .text(exp.title ?? '', { width: usableWidth });
          doc.fillColor('#000000');
          doc.moveDown(0.2);

          /* Bullets */
          for (const bullet of exp.bullets ?? []) {
            doc
              .font('Helvetica')
              .fontSize(10)
              .fillColor('#111111')
              .text(`•  ${bullet}`, {
                indent: 10,
                lineGap: 1.5,
                width: usableWidth - 10,
              });
          }
          doc.moveDown(0.5);
        }
      }

      /* ── Education ── */
      if (data.education?.length) {
        sectionHeader('Education');
        for (const edu of data.education) {
          doc
            .font('Helvetica-Bold')
            .fontSize(10.5)
            .fillColor('#000000')
            .text(edu.institution ?? '', { width: usableWidth });
          doc
            .font('Helvetica')
            .fontSize(10)
            .fillColor('#333333')
            .text(`${edu.degree ?? ''}   ·   ${edu.year ?? ''}`, { width: usableWidth });
          doc.fillColor('#000000');
          doc.moveDown(0.4);
        }
      }

      /* ── Skills ── */
      if (data.skills?.length) {
        sectionHeader('Skills');
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#111111')
          .text(data.skills.join('   ·   '), {
            lineGap: 2,
            width: usableWidth,
          });
      }

      doc.end();
    });
  }
}
