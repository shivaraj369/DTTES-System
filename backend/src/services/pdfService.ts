import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const RECEIPTS_DIR = path.join(__dirname, '../../receipts');

// Ensure receipts directory exists
if (!fs.existsSync(RECEIPTS_DIR)) {
  fs.mkdirSync(RECEIPTS_DIR, { recursive: true });
}

export interface ChallanReceipt {
  challan_number: string;
  vehicle_registration: string;
  owner_name: string;
  owner_email: string;
  violation_type: string;
  fine_amount: number;
  issued_date: string;
  location: string;
  officer_name: string;
  payment_deadline: string;
  ai_fraud_score: number;
  fraud_level: string;
}

export const generateChallanPDF = async (receiptData: ChallanReceipt): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `challan-${receiptData.challan_number}.pdf`;
      const filePath = path.join(RECEIPTS_DIR, fileName);

      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
      });

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Header
      doc
        .fontSize(20)
        .font('Helvetica-Bold')
        .text('DIGITAL TRANSPARENT TRAFFIC ENFORCEMENT SYSTEM', {
          align: 'center',
        });

      doc
        .fontSize(12)
        .font('Helvetica')
        .text('Traffic Violation Challan Receipt', { align: 'center' });

      doc.moveTo(50, doc.y + 10).lineTo(545, doc.y + 10).stroke();

      // Main content
      doc.fontSize(11).font('Helvetica-Bold');

      doc.text(`Challan Number: ${receiptData.challan_number}`, 50, doc.y + 20);
      doc.text(`Issued Date: ${receiptData.issued_date}`);

      doc.moveTo(50, doc.y + 10).lineTo(545, doc.y + 10).stroke();

      // Vehicle Information
      doc.fontSize(12).font('Helvetica-Bold').text('Vehicle Information', doc.y + 15);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Registration Number: ${receiptData.vehicle_registration}`);
      doc.text(`Owner Name: ${receiptData.owner_name}`);
      doc.text(`Owner Email: ${receiptData.owner_email}`);

      // Violation Details
      doc.fontSize(12).font('Helvetica-Bold').text('Violation Details', doc.y + 15);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Violation Type: ${receiptData.violation_type}`);
      doc.text(`Location: ${receiptData.location}`);
      doc.text(`Issuing Officer: ${receiptData.officer_name}`);

      // Fine Information
      doc.fontSize(12).font('Helvetica-Bold').text('Fine Information', doc.y + 15);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Fine Amount: ₹${receiptData.fine_amount.toFixed(2)}`);
      doc.text(`Payment Deadline: ${receiptData.payment_deadline}`);

      // Fraud Detection Information
      doc.fontSize(12).font('Helvetica-Bold').text('Document Verification', doc.y + 15);
      doc.fontSize(10).font('Helvetica');
      doc.text(`AI Fraud Score: ${receiptData.ai_fraud_score}%`);
      doc.text(`Fraud Level: ${receiptData.fraud_level}`);

      // Instructions
      doc.moveTo(50, doc.y + 15).lineTo(545, doc.y + 15).stroke();
      doc.fontSize(11).font('Helvetica-Bold').text('Payment Instructions', doc.y + 15);
      doc.fontSize(9).font('Helvetica');
      doc.text(
        '1. Pay online using the UPI link provided in the SMS/Email notification'
      );
      doc.text(
        '2. Payment must be completed within 30 days from the issue date'
      );
      doc.text(
        '3. Keep this receipt for your records and as proof of violation'
      );
      doc.text(
        '4. For grievances, visit: https://dttes.gov.in/disputes'
      );

      // Footer with barcode/QR
      doc.fontSize(8).text(`Receipt Generated: ${new Date().toISOString()}`, {
        align: 'center',
      });
      doc.text(`This is a digitally generated receipt - No signature required`, {
        align: 'center',
      });

      doc.on('error', reject);
      stream.on('finish', () => {
        resolve(filePath);
      });
      stream.on('error', reject);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

export const getPDFPath = (challanNumber: string): string => {
  return path.join(RECEIPTS_DIR, `challan-${challanNumber}.pdf`);
};

export const getPDFUrl = (challanNumber: string): string => {
  return `${process.env.API_URL}/api/receipts/${challanNumber}`;
};
