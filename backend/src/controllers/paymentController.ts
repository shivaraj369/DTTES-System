import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
  initiateUPIPayment,
  recordPayment,
  getPaymentByChallan,
} from '../services/paymentService';
import { sendPaymentConfirmation } from '../services/notificationService';
import {
  getChallanById,
  updateChallanStatus,
} from '../services/challanService';

import { query } from '../config/database';

export const initiatePayment = async (req: AuthRequest, res: Response) => {
  try {
    const { challanId, paymentMethod, upiId } = req.body;

    if (!challanId || !paymentMethod) {
      return res
        .status(400)
        .json({
          error: 'Challan ID and payment method are required',
        });
    }

    // Get challan
    const challan = await getChallanById(challanId);

    if (challan.status === 'PAID') {
      return res.status(400).json({ error: 'Challan already paid' });
    }

    const paymentData = {
      challan_id: challanId,
      amount: challan.fine_amount,
      payment_method: paymentMethod,
      upi_id: upiId,
    };

    const paymentResponse = await initiateUPIPayment(paymentData);

    res.json({
      success: true,
      message: 'Payment initiated',
      payment: paymentResponse,
    });
  } catch (error) {
    console.error('Payment initiation error:', error);
    res.status(500).json({ error: 'Failed to initiate payment' });
  }
};

export const confirmPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { challanId, transactionId, paymentMethod } = req.body;

    if (!challanId || !transactionId) {
      return res
        .status(400)
        .json({ error: 'Challan ID and transaction ID are required' });
    }

    // Get challan and vehicle
    const challan = await getChallanById(challanId);
    const vehicleResult = await query(
      'SELECT * FROM vehicles WHERE id = $1',
      [challan.vehicle_id]
    );
    const vehicle = vehicleResult.rows[0];

    // Record payment
    const payment = await recordPayment({
      challan_id: challanId,
      amount: challan.fine_amount,
      payment_method: paymentMethod || 'UPI',
    });

    // Update challan status
    if (req.user) {
      await updateChallanStatus(challanId, 'PAID', req.user.id);
    }

    // Send payment confirmation
    if (vehicle.owner_email || vehicle.owner_phone) {
      await sendPaymentConfirmation(
        vehicle.owner_email,
        vehicle.owner_phone,
        challan.challan_number,
        challan.fine_amount,
        transactionId
      );
    }

    res.json({
      success: true,
      message: 'Payment confirmed',
      payment,
    });
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
};

export const getPaymentStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { challanId } = req.params;

    const payment = await getPaymentByChallan(challanId);

    res.json({
      success: true,
      payment: payment || null,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payment status' });
  }
};
