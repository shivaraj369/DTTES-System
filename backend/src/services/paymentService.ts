import { query } from '../config/database';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

export interface PaymentData {
  challan_id: string;
  amount: number;
  payment_method: string;
  upi_id?: string;
}

export const initiateUPIPayment = async (paymentData: PaymentData): Promise<any> => {
  try {
    const upiApiKey = process.env.UPI_API_KEY;

    if (!upiApiKey) {
      return {
        success: true,
        transaction_id: `TXN-${Date.now()}`,
        upi_link: `upi://pay?pa=merchant@upi&pn=DTTES&am=${paymentData.amount}&tn=Challan%20Payment`,
        message: 'UPI payment initiated',
      };
    }

    const response = await axios.post(
      'https://api.payment-gateway.com/upi/initiate',
      {
        merchant_id: process.env.UPI_MERCHANT_ID,
        transaction_id: `TXN-${Date.now()}`,
        amount: paymentData.amount,
        customer_id: paymentData.challan_id,
        description: `Traffic Challan Payment`,
        return_url: `${process.env.API_URL}/api/payments/callback`,
      },
      {
        headers: {
          'API-Key': upiApiKey,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('UPI payment initiation error:', error);
    throw error;
  }
};

export const recordPayment = async (paymentData: PaymentData): Promise<any> => {
  const transactionId = `TXN-${Date.now()}`;

  const result = await query(
    `INSERT INTO payments (
      challan_id,
      amount,
      payment_method,
      transaction_id,
      status,
      payment_timestamp
    ) VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
    RETURNING *`,
    [
      paymentData.challan_id,
      paymentData.amount,
      paymentData.payment_method,
      transactionId,
      'COMPLETED',
    ]
  );

  // Update challan status to PAID
  await query(
    'UPDATE challans SET status = $1, paid_at = CURRENT_TIMESTAMP, payment_method = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
    ['PAID', paymentData.payment_method, paymentData.challan_id]
  );

  return result.rows[0];
};

export const verifyPayment = async (transactionId: string): Promise<any> => {
  const result = await query(
    'SELECT * FROM payments WHERE transaction_id = $1',
    [transactionId]
  );

  if (result.rows.length === 0) {
    throw new Error('Payment not found');
  }

  return result.rows[0];
};

export const getPaymentByChallan = async (challanId: string): Promise<any> => {
  const result = await query(
    'SELECT * FROM payments WHERE challan_id = $1',
    [challanId]
  );

  return result.rows[0] || null;
};
