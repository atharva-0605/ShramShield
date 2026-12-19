/**
 * ShramShield AI - Grievance PDF Generator Service
 * Stage 7: PDF Generation with Unicode Hindi & Marathi Support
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
}

export class GrievancePdfService {
  private getDevanagariFontPath(): string | null {
    // Check standard Windows Nirmala font
    const windowsFont = path.join('C:', 'Windows', 'Fonts', 'Nirmala.ttf');
    if (fs.existsSync(windowsFont)) {
      return windowsFont;
    }
    return null;
  }

  /**
   * Builds a professional, downloadable PDF Buffer for a grievance petition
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
            Subject: data.subject,
            Keywords: 'Labour Rights, Wage Claim, Code on Wages, DLSA',
          },
        });

        const buffers: Buffer[] = [];
        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', (err) => reject(err));

        // Font selection
        const devanagariFont = this.getDevanagariFontPath();
        let regularFont = 'Helvetica';
        let boldFont = 'Helvetica-Bold';

        if (devanagariFont) {
          try {
            doc.registerFont('Nirmala', devanagariFont);
            regularFont = 'Nirmala';
            boldFont = 'Nirmala';
          } catch {
            // fallback to standard Helvetica
          }
        }

        // Header Border / Banner
        doc.rect(45, 45, 505, 55).fillAndStroke('#f8fafc', '#cbd5e1');

        doc
          .font(boldFont)
          .fontSize(14)
          .fillColor('#0f172a')
          .text('SHRAMSHIELD AI • STATUTORY WAGE GRIEVANCE DRAFT', 55, 55, { align: 'center' });

        doc
          .font(regularFont)
          .fontSize(8.5)
          .fillColor('#475569')
          .text(
            'Self-Represented Claim Draft Grounded in Code on Wages, 2019 & Verified Worker Records',
            55,
            75,
            { align: 'center' }
          );

        doc.moveDown(2);

        // Case Summary Meta Table
        const startY = 115;
        doc.rect(45, startY, 505, 95).fillAndStroke('#ffffff', '#e2e8f0');

        doc
          .font(boldFont)
          .fontSize(8.5)
          .fillColor('#64748b')
          .text('PETITIONER (WORKER):', 55, startY + 10);
        doc
          .font(boldFont)
          .fontSize(10)
          .fillColor('#0f172a')
          .text(data.workerName || 'Worker Friend', 55, startY + 22);

        doc
          .font(regularFont)
          .fontSize(8.5)
          .fillColor('#64748b')
          .text(`Location: ${data.district || 'District'}, ${data.state || 'India'}`, 55, startY + 36);

        // Employer Column
        doc
          .font(boldFont)
          .fontSize(8.5)
          .fillColor('#64748b')
          .text('RESPONDENT (EMPLOYER/CONTRACTOR):', 220, startY + 10);
        doc
          .font(boldFont)
          .fontSize(10)
          .fillColor('#0f172a')
          .text(data.employerName || 'Employer', 220, startY + 22);

        doc
          .font(regularFont)
          .fontSize(8.5)
          .fillColor('#64748b')
          .text(`Site: ${data.workLocation || 'Not specified'}`, 220, startY + 36);

        // Claim Amount Box
        doc.rect(385, startY + 8, 155, 78).fillAndStroke('#fef2f2', '#fecaca');
        doc
          .font(boldFont)
          .fontSize(8)
          .fillColor('#991b1b')
          .text('CLAIMED OUTSTANDING AMOUNT', 390, startY + 16, { width: 145, align: 'center' });
        doc
          .font(boldFont)
          .fontSize(16)
          .fillColor('#b91c1c')
          .text(`INR ${Math.round(data.totalClaimRupees).toLocaleString('en-IN')}`, 390, startY + 32, {
            width: 145,
            align: 'center',
          });
        doc
          .font(regularFont)
          .fontSize(7.5)
          .fillColor('#991b1b')
          .text('Deterministic Calculation', 390, startY + 54, { width: 145, align: 'center' });

        doc.y = startY + 110;

        // Recipient line
        doc
          .font(boldFont)
          .fontSize(9.5)
          .fillColor('#1e293b')
          .text(`TO: ${data.targetAuthority.toUpperCase()}`);

        doc.moveDown(0.5);

        // Subject Line
        doc.rect(45, doc.y, 505, 24).fillAndStroke('#f1f5f9', '#cbd5e1');
        const subjY = doc.y + 6;
        doc
          .font(boldFont)
          .fontSize(9.5)
          .fillColor('#0f172a')
          .text(`SUBJECT: ${data.subject}`, 52, subjY, { width: 490 });

        doc.y = subjY + 25;
        doc.moveDown(0.5);

        // Petition Letter Body
        doc.font(regularFont).fontSize(9.5).fillColor('#1e293b');

        // Split text by lines and render
        const paragraphs = data.reportContent.split('\n');
        for (const p of paragraphs) {
          const trimmed = p.trim();
          if (trimmed.length > 0) {
            doc.text(trimmed, {
              align: 'left',
              lineGap: 3,
              paragraphGap: 6,
            });
          }
        }

        doc.moveDown(1);

        // Statutory Citations
        if (data.statutoryCitations && data.statutoryCitations.length > 0) {
          doc
            .font(boldFont)
            .fontSize(9)
            .fillColor('#1e3a8a')
            .text('APPLICABLE STATUTORY PROVISIONS & STATUTES:');
          doc.font(regularFont).fontSize(8.5).fillColor('#334155');
          data.statutoryCitations.forEach((cite) => {
            doc.text(`• ${cite}`);
          });
          doc.moveDown(0.8);
        }

        // Supporting Evidence Annexures
        if (data.evidenceReferences && data.evidenceReferences.length > 0) {
          doc
            .font(boldFont)
            .fontSize(9)
            .fillColor('#15803d')
            .text('ANNEXED SUPPORTING EVIDENCE & AUDIT TRAILS:');
          doc.font(regularFont).fontSize(8.5).fillColor('#334155');
          data.evidenceReferences.forEach((ev) => {
            doc.text(`[Annexure] ${ev}`);
          });
          doc.moveDown(1);
        }

        // Verification & Signature Box
        doc.moveDown(1);
        const signY = doc.y;
        if (signY < 680) {
          doc
            .font(regularFont)
            .fontSize(8.5)
            .fillColor('#475569')
            .text('Worker Verification:', 45, signY);
          doc.text(
            'I hereby verify that the facts, attendance, and wage records above are true to my personal knowledge.',
            45,
            signY + 12
          );

          doc
            .font(boldFont)
            .fontSize(9.5)
            .fillColor('#0f172a')
            .text(data.workerName || 'Petitioner Worker', 45, signY + 36);

          doc.text('____________________________________', 350, signY + 30);
          doc
            .font(regularFont)
            .fontSize(8)
            .fillColor('#64748b')
            .text('Signature / Thumb Impression of Worker', 350, signY + 44);
        }

        // Footer Disclaimer
        doc.rect(45, 760, 505, 38).fillAndStroke('#fffbeb', '#fde68a');
        doc
          .font(boldFont)
          .fontSize(7.5)
          .fillColor('#92400e')
          .text('LEGAL AWARENESS NOTICE & PROCEDURAL GUIDANCE', 52, 765, { align: 'center' });
        doc
          .font(regularFont)
          .fontSize(6.8)
          .fillColor('#78350f')
          .text(
            'This petition draft was prepared by the worker via ShramShield AI using confirmed records. ShramShield AI does not provide advocate representation or file claims automatically. To submit this grievance, present this signed document to your District Legal Services Authority (DLSA Helpline 15100) or file online at samadhan.labour.gov.in.',
            52,
            776,
            { align: 'center', width: 490 }
          );

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

export const grievancePdfService = new GrievancePdfService();
