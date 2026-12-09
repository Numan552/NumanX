import crypto from 'node:crypto';
import { env } from '../config/env.js';

export type PaymentMethod = 'cod' | 'bkash_sandbox' | 'nagad_sandbox';

export interface PaymentGatewayStatus {
  mode: 'sandbox' | 'live';
  providers: {
    cod: { enabled: true; label: string };
    bkash_sandbox: {
      enabled: true;
      configured: boolean;
      mode: 'sandbox';
      label: string;
      notice: string;
    };
    nagad_sandbox: {
      enabled: true;
      configured: boolean;
      mode: 'sandbox';
      label: string;
      notice: string;
    };
  };
}

export interface SandboxPaymentInitiation {
  paymentStatus: 'pending' | 'sandbox_awaiting';
  sandboxReference: string | null;
  gatewayMode: 'cod' | 'sandbox';
  configured: boolean;
  sandboxNotice: string;
  nextAction: 'none' | 'sandbox_checkout_modal';
}

export function getPaymentGatewayStatus(): PaymentGatewayStatus {
  return {
    mode: env.paymentMode,
    providers: {
      cod: {
        enabled: true,
        label: 'Cash on Delivery (Pay upon receiving)',
      },
      bkash_sandbox: {
        enabled: true,
        configured: env.bkashConfigured,
        mode: 'sandbox',
        label: 'bKash Payment (Sandbox Integration)',
        notice: env.bkashConfigured
          ? 'bKash credentials detected, running in sandbox verification mode.'
          : 'SANDBOX / PLACEHOLDER: Production bKash Tokenized Checkout API credentials (BKASH_APP_KEY, BKASH_APP_SECRET) are not configured. No real money is charged.',
      },
      nagad_sandbox: {
        enabled: true,
        configured: env.nagadConfigured,
        mode: 'sandbox',
        label: 'Nagad Payment (Sandbox Integration)',
        notice: env.nagadConfigured
          ? 'Nagad merchant credentials detected, running in sandbox verification mode.'
          : 'SANDBOX / PLACEHOLDER: Production Nagad PGW merchant credentials (NAGAD_MERCHANT_ID, NAGAD_PRIVATE_KEY) are not configured. No real money is charged.',
      },
    },
  };
}

/**
 * Initiates a payment record without simulating a completed real-money transaction.
 * COD orders start as 'pending'. bKash/Nagad sandbox orders start as 'sandbox_awaiting'
 * with an explicit sandbox reference and clear notice until real gateway credentials are configured.
 */
export function initiatePaymentStructure(
  method: PaymentMethod,
  orderNumber: string
): SandboxPaymentInitiation {
  if (method === 'cod') {
    return {
      paymentStatus: 'pending',
      sandboxReference: null,
      gatewayMode: 'cod',
      configured: true,
      sandboxNotice: 'Cash on Delivery selected. Payment will be collected at delivery.',
      nextAction: 'none',
    };
  }

  const prefix = method === 'bkash_sandbox' ? 'BKASH-SANDBOX' : 'NAGAD-SANDBOX';
  const token = crypto.randomBytes(4).toString('hex').toUpperCase();
  const ref = `${prefix}-${orderNumber}-${token}`;
  const configured = method === 'bkash_sandbox' ? env.bkashConfigured : env.nagadConfigured;

  return {
    paymentStatus: 'sandbox_awaiting',
    sandboxReference: ref,
    gatewayMode: 'sandbox',
    configured,
    sandboxNotice:
      method === 'bkash_sandbox'
        ? 'bKash Sandbox Session Created — Test/Placeholder Integration Only. No real bKash transaction has occurred.'
        : 'Nagad Sandbox Session Created — Test/Placeholder Integration Only. No real Nagad transaction has occurred.',
    nextAction: 'sandbox_checkout_modal',
  };
}
