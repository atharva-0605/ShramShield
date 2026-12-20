/**
 * ShramShield AI - Grievance PDF Generator Service
 * Stage 7 / Phase 9.2: Cross-Platform Unicode PDF Generation (English, Hindi, Marathi)
 * Uses bundled SIL OFL Noto Sans Devanagari fonts for Devanagari + ₹ glyphs and Helvetica for Latin.
 */

import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export interface GrievancePdfData {
  id: string;
  workerName: string;
  employerName: string;
  workLocation?: string;
  district?: string;
  state?: string;
  targetAuthority: string;
  subject: string;
  reportContent: string;
  totalClaimRupees: number;
  statutoryCitations: string[];
  evidenceReferences: string[];
  language: 'en' | 'hi' | 'mr';
  createdAt: string;
  isDemo?: boolean;
}

interface TextSegment {
  text: string;
  isDevanagari: boolean;
}

/**
 * Splits mixed Unicode text into Devanagari/Rupee runs and Latin runs so each run
 * renders with a font that has complete glyph coverage across Windows & Linux.
 */
function splitByScript(text: string): TextSegment[] {
  const regex = /([\u0900-\u097F\u20B9]+)|([^\u0900-\u097F\u20B9]+)/g;
  const segments: TextSegment[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match[1]) {
      segments.push({ text: match[1], isDevanagari: true });
    } else if (match[2]) {
      segments.push({ text: match[2], isDevanagari: false });
    }
  }
  return segments;
}

function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\*\s+/gm, '- ')
    .trim();
}

export class GrievancePdfService {
  private resolveDevanagariFonts(): { regular: string | null; bold: string | null } {
    // 1. Prefer bundled SIL-OFL Noto Sans Devanagari fonts (cross-platform: Windows & Linux)
    const candidateDirs = [
      path.resolve(__dirname, '../../assets/fonts'),
      path.resolve(process.cwd(), 'assets/fonts'),
      path.resolve(process.cwd(), 'backend/assets/fonts'),
    ];

    for (const dir of candidateDirs) {
      const reg = path.join(dir, 'NotoSansDevanagari-Regular.ttf');
      const bold = path.join(dir, 'NotoSansDevanagari-Bold.ttf');
      if (fs.existsSync(reg)) {
        return {
          regular: reg,
          bold: fs.existsSync(bold) ? bold : reg,
        };
      }
    }

    // 2. Fallback to Windows Nirmala UI if available
    const windowsFont = path.join('C:', 'Windows', 'Fonts', 'Nirmala.ttf');
    if (fs.existsSync(windowsFont)) {
      return { regular: windowsFont, bold: windowsFont };
    }

    return { regular: null, bold: null };
  }

  /**
   * Renders potentially mixed Devanagari + Latin text cleanly using the matching font per run.
   */
  private drawMixedText(
    doc: PDFKit.PDFDocument,
    rawText: string,
    x: number | undefined,
    y: number | undefined,
    options: {
      fontSize: number;
      color: string;
      bold?: boolean;
      width?: number;
      align?: 'left' | 'center' | 'right' | 'justify';
      lineGap?: number;
      paragraphGap?: number;
      hasDevanagariFont: boolean;
    }
  ): void {
    const latinFont = options.bold ? 'Helvetica-Bold' : 'Helvetica';
    const devaFont = options.hasDevanagariFont
      ? options.bold
        ? 'NotoDevaBold'
        : 'NotoDeva'
      : latinFont;

    const text = options.hasDevanagariFont ? rawText : rawText.replace(/₹/g, 'INR ');
    const segments = splitByScript(text);

    if (segments.length === 0) return;

    const baseOpts: PDFKit.Mixins.TextOptions = {
      width: options.width,
      align: options.align || 'left',
      lineGap: options.lineGap ?? 2.5,
      paragraphGap: options.paragraphGap,
    };

    if (segments.length === 1) {
      const seg = segments[0];
      doc
        .font(seg.isDevanagari ? devaFont : latinFont)
        .fontSize(options.fontSize)
        .fillColor(options.color);
      if (x !== undefined && y !== undefined) {
        doc.text(seg.text, x, y, baseOpts);
      } else {
        doc.text(seg.text, baseOpts);
      }
      return;
    }

    segments.forEach((seg, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === segments.length - 1;
      doc
        .font(seg.isDevanagari ? devaFont : latinFont)
        .fontSize(options.fontSize)
        .fillColor(options.color);

      const segOpts: PDFKit.Mixins.TextOptions = {
        ...baseOpts,
        continued: !isLast,
        paragraphGap: isLast ? options.paragraphGap : undefined,
      };

      if (isFirst && x !== undefined && y !== undefined) {
        doc.text(seg.text, x, y, segOpts);
      } else {
        doc.text(seg.text, segOpts);
      }
    });
  }

  /**
   * Builds a professional, downloadable PDF Buffer for a grievance petition draft
   */
  public async generatePdfBuffer(data: GrievancePdfData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margin: 45,
          info: {
            Title: `ShramShield-Grievance-${data.id}`,
            Author: 'ShramShield AI Platform',
            Subject: stripMarkdown(data.subject || 'Grievance Draft'),
            Keywords: 'Labour Rights, Wage Claim, Grievance Draft, DLSA',
          },
        });

        const buffers: Buffer[] = [];
        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', (err) => reject(err));

        // Register bundled Noto Sans Devanagari fonts (Windows & Linux compatible)
        const fonts = this.resolveDevanagariFonts();
        let hasDevanagariFont = false;
        if (fonts.regular) {
          try {
            doc.registerFont('NotoDeva', fonts.regular);
            doc.registerFont('NotoDevaBold', fonts.bold || fonts.regular);
            hasDevanagariFont = true;
          } catch {
            hasDevanagariFont = false;
          }
        }

        const pageWidth = 595.28;
        const margin = 45;
        const contentWidth = pageWidth - margin * 2; // 505.28
        const cleanSubject = stripMarkdown(data.subject || 'Wage Grievance Draft');
        const cleanBody = stripMarkdown(data.reportContent || '');

        // Header Banner (Clearly mark Fictional Demo Drafts!)
        const bannerHeight = data.isDemo ? 68 : 54;
        doc.rect(margin, 42, contentWidth, bannerHeight).fillAndStroke(data.isDemo ? '#fffbeb' : '#f8fafc', data.isDemo ? '#f59e0b' : '#cbd5e1');
        if (data.isDemo) {
          doc
            .font('Helvetica-Bold')
            .fontSize(8.5)
            .fillColor('#b45309')
            .text(
              'FICTIONAL INTERACTIVE DEMO DRAFT — FOR DEMONSTRATION ONLY (NOT FOR OFFICIAL FILING)',
              margin + 10,
              49,
              { width: contentWidth - 20, align: 'center' }
            );
        }
        doc
          .font('Helvetica-Bold')
          .fontSize(13.5)
          .fillColor('#0f172a')
          .text(
            data.isDemo
              ? 'SHRAMSHIELD AI - FICTIONAL DEMO WAGE GRIEVANCE DRAFT'
              : 'SHRAMSHIELD AI - WORKER-REVIEWED WAGE GRIEVANCE DRAFT',
            margin + 10,
            data.isDemo ? 64 : 52,
            {
              width: contentWidth - 20,
              align: 'center',
            }
          );
        doc
          .font('Helvetica')
          .fontSize(8.2)
          .fillColor('#475569')
          .text(
            'Draft Petition Prepared from Worker-Confirmed Records & Deterministic Wage Calculations (Review Before Filing)',
            margin + 10,
            data.isDemo ? 84 : 72,
            { width: contentWidth - 20, align: 'center' }
          );

        // Case Summary Meta Box
        const startY = data.isDemo ? 122 : 108;
        const metaHeight = 88;
        doc.rect(margin, startY, contentWidth, metaHeight).fillAndStroke('#ffffff', '#e2e8f0');

        // Column 1: Petitioner (Worker) — never fabricate missing location/name
        const workerLocationParts = [data.district, data.state]
          .map((s) => s?.trim())
          .filter((s) => Boolean(s) && s !== 'Not Specified');
        const workerLocationText = workerLocationParts.join(', ');

        doc
          .font('Helvetica-Bold')
          .fontSize(8)
          .fillColor('#64748b')
          .text('PETITIONER (WORKER):', margin + 10, startY + 10, { width: 155 });
        this.drawMixedText(doc, data.workerName?.trim() || 'Not Provided', margin + 10, startY + 23, {
          fontSize: 9.5,
          color: '#0f172a',
          bold: true,
          width: 155,
          hasDevanagariFont,
        });
        if (workerLocationText) {
          this.drawMixedText(doc, `Location: ${workerLocationText}`, margin + 10, startY + 42, {
            fontSize: 8.2,
            color: '#64748b',
            width: 155,
            hasDevanagariFont,
          });
        }

        // Column 2: Respondent (Employer/Contractor)
        doc
          .font('Helvetica-Bold')
          .fontSize(8)
          .fillColor('#64748b')
          .text('RESPONDENT (EMPLOYER):', 215, startY + 10, { width: 168, lineBreak: false });
        this.drawMixedText(doc, data.employerName?.trim() || 'Not Provided', 215, startY + 24, {
          fontSize: 9.5,
          color: '#0f172a',
          bold: true,
          width: 168,
          hasDevanagariFont,
        });
        if (data.workLocation?.trim()) {
          this.drawMixedText(doc, `Site: ${data.workLocation.trim()}`, 215, startY + 46, {
            fontSize: 8.2,
            color: '#64748b',
            width: 168,
            hasDevanagariFont,
          });
        }

        // Column 3: Claim Amount Box
        doc.rect(390, startY + 8, 152, 72).fillAndStroke('#fef2f2', '#fecaca');
        doc
          .font('Helvetica-Bold')
          .fontSize(7.5)
          .fillColor('#991b1b')
          .text('POTENTIAL OUTSTANDING CLAIM', 394, startY + 15, { width: 144, align: 'center' });
        doc
          .font('Helvetica-Bold')
          .fontSize(15)
          .fillColor('#b91c1c')
          .text(`INR ${Math.round(data.totalClaimRupees).toLocaleString('en-IN')}`, 394, startY + 31, {
            width: 144,
            align: 'center',
          });
        doc
          .font('Helvetica')
          .fontSize(7.2)
          .fillColor('#991b1b')
          .text('From Worker-Confirmed Records', 394, startY + 54, { width: 144, align: 'center' });

        // Recipient line
        doc.y = startY + metaHeight + 14;
        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#1e293b')
          .text(`TO: ${(data.targetAuthority || 'LABOUR COMMISSIONER').toUpperCase()}`, margin, doc.y, {
            width: contentWidth,
          });

        doc.moveDown(0.5);

        // Dynamic-height Subject Box (prevents border overlapping multi-line subjects)
        const subjectText = `SUBJECT: ${cleanSubject}`;
        const subjectWidth = contentWidth - 16;
        const hasDevaSubject = /[\u0900-\u097F]/.test(subjectText);
        doc
          .font(hasDevaSubject && hasDevanagariFont ? 'NotoDevaBold' : 'Helvetica-Bold')
          .fontSize(9.5);
        const measuredSubjectHeight = doc.heightOfString(subjectText, {
          width: subjectWidth,
          lineGap: 3,
        });
        const subjectBoxHeight = Math.max(26, measuredSubjectHeight + 14);
        const subjectBoxY = doc.y;

        doc.rect(margin, subjectBoxY, contentWidth, subjectBoxHeight).fillAndStroke('#f1f5f9', '#cbd5e1');
        this.drawMixedText(doc, subjectText, margin + 8, subjectBoxY + 7, {
          fontSize: 9.5,
          color: '#0f172a',
          bold: true,
          width: subjectWidth,
          lineGap: 3,
          hasDevanagariFont,
        });

        doc.y = subjectBoxY + subjectBoxHeight + 12;

        // Petition Letter Body
        const paragraphs = cleanBody.split('\n');
        for (const p of paragraphs) {
          const trimmed = p.trim();
          if (trimmed.length > 0) {
            this.drawMixedText(doc, trimmed, margin, doc.y, {
              fontSize: 9.5,
              color: '#1e293b',
              width: contentWidth,
              align: 'left',
              lineGap: 3,
              paragraphGap: 5,
              hasDevanagariFont,
            });
          }
        }

        doc.moveDown(0.8);

        // Statutory Citations
        if (data.statutoryCitations && data.statutoryCitations.length > 0) {
          if (doc.y > 680) doc.addPage();
          doc
            .font('Helvetica-Bold')
            .fontSize(8.8)
            .fillColor('#1e3a8a')
            .text('REFERENCED STATUTORY PROVISIONS (FOR LEGAL AWARENESS):', margin, doc.y, {
              width: contentWidth,
            });
          doc.moveDown(0.25);
          for (const cite of data.statutoryCitations) {
            this.drawMixedText(doc, `- ${stripMarkdown(cite)}`, margin + 4, doc.y, {
              fontSize: 8.3,
              color: '#334155',
              width: contentWidth - 4,
              lineGap: 2,
              hasDevanagariFont,
            });
          }
          doc.moveDown(0.7);
        }

        // Supporting Evidence Annexures
        if (data.evidenceReferences && data.evidenceReferences.length > 0) {
          if (doc.y > 680) doc.addPage();
          doc
            .font('Helvetica-Bold')
            .fontSize(8.8)
            .fillColor('#15803d')
            .text('ANNEXED SUPPORTING EVIDENCE REFERENCES (SHA-256 INTEGRITY IDs; NOT AUTHENTICITY PROOF):', margin, doc.y, {
              width: contentWidth,
            });
          doc.moveDown(0.25);
          for (const ev of data.evidenceReferences) {
            this.drawMixedText(doc, `[Annexure] ${stripMarkdown(ev)}`, margin + 4, doc.y, {
              fontSize: 8.3,
              color: '#334155',
              width: contentWidth - 4,
              lineGap: 2,
              hasDevanagariFont,
            });
          }
          doc.moveDown(0.8);
        }

        // Ensure signature + footer fit cleanly on the current page without creating a blank trailing page
        if (doc.y > 645) {
          doc.addPage();
        }

        // Worker Verification & Signature Block
        const signY = doc.y + 8;
        doc
          .font('Helvetica-Bold')
          .fontSize(8.5)
          .fillColor('#475569')
          .text('Worker Verification & Signature:', margin, signY, { width: contentWidth });
        doc
          .font('Helvetica')
          .fontSize(8.2)
          .fillColor('#475569')
          .text(
            'I have reviewed this draft and verify that the facts, attendance, and wage records stated above are true to my personal knowledge.',
            margin,
            signY + 13,
            { width: contentWidth }
          );

        this.drawMixedText(doc, data.workerName?.trim() || 'Petitioner Worker', margin, signY + 38, {
          fontSize: 9.5,
          color: '#0f172a',
          bold: true,
          width: 240,
          hasDevanagariFont,
        });

        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#64748b')
          .text('____________________________________', 345, signY + 32, { width: 205 });
        doc
          .font('Helvetica')
          .fontSize(8)
          .fillColor('#64748b')
          .text('Signature / Thumb Impression of Worker', 345, signY + 46, { width: 205 });

        // Footer Disclaimer positioned cleanly inside bottom margin (y=740, height=46 -> ends at 786 < 796.89)
        const footerY = 740;
        const footerHeight = 46;
        doc.rect(margin, footerY, contentWidth, footerHeight).fillAndStroke('#fffbeb', '#fde68a');
        doc
          .font('Helvetica-Bold')
          .fontSize(7.5)
          .fillColor('#92400e')
          .text('DRAFT PETITION NOTICE & PROCEDURAL GUIDANCE', margin + 8, footerY + 6, {
            width: contentWidth - 16,
            align: 'center',
            lineBreak: false,
          });
        doc
          .font('Helvetica')
          .fontSize(6.8)
          .fillColor('#78350f')
          .text(
            'This is a worker-reviewed draft prepared via ShramShield AI from self-confirmed records (contractual estimate, not a legal order). ShramShield AI does not provide legal representation or submit complaints automatically. Confirm Central/State jurisdiction (State Labour Office, SAMADHAN for Central Sphere, or DLSA Helpline 15100 subject to Section 12/13 eligibility) before filing.',
            margin + 10,
            footerY + 17,
            {
              width: contentWidth - 20,
              height: footerHeight - 20,
              align: 'center',
            }
          );

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

export const grievancePdfService = new GrievancePdfService();
