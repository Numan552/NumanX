/**
 * Bangladesh mobile number and delivery fee calculation helpers.
 */

const BD_PHONE_REGEX = /^(?:\+?880|0)?1[3-9]\d{8}$/;

export function normalizeBdPhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-().]/g, '');
  if (!BD_PHONE_REGEX.test(cleaned)) {
    return null;
  }
  const tenDigits = cleaned.slice(-10); // 1XXXXXXXXX
  return `+880${tenDigits}`;
}

export function isValidBdPhone(input: string): boolean {
  return normalizeBdPhone(input) !== null;
}

export type DeliveryMethod =
  | 'dhaka_express'
  | 'suburban_courier'
  | 'nationwide_courier'
  | 'store_pickup';

const DHAKA_SUBURBAN_DISTRICTS = new Set([
  'Gazipur',
  'Narayanganj',
  'Savar',
  'Keraniganj',
  'Munshiganj',
  'Manikganj',
  'Narsingdi',
]);

export const FREE_DELIVERY_THRESHOLD = 50000;

export function resolveDeliveryOption(
  district: string,
  deliveryMethod: DeliveryMethod,
  subtotal: number
): { fee: number; estimatedDays: string; label: string } {
  if (deliveryMethod === 'store_pickup') {
    return {
      fee: 0,
      estimatedDays: 'Ready in 2–4 hours at selected showroom',
      label: 'Showroom Pickup (Dhaka / Chattogram / Sylhet)',
    };
  }

  if (subtotal >= FREE_DELIVERY_THRESHOLD) {
    return {
      fee: 0,
      estimatedDays: district === 'Dhaka' ? '24–48 Hours' : '2–4 Business Days',
      label: 'Free Nationwide Tech Delivery (Orders ৳50,000+)',
    };
  }

  if (district === 'Dhaka' && deliveryMethod === 'dhaka_express') {
    return {
      fee: 60,
      estimatedDays: '24–48 Hours (Same/Next Day Metro)',
      label: 'Dhaka Metro Express Delivery',
    };
  }

  if (district === 'Dhaka') {
    return {
      fee: 60,
      estimatedDays: '24–48 Hours (Same/Next Day Metro)',
      label: 'Dhaka Metro Express Delivery',
    };
  }

  if (DHAKA_SUBURBAN_DISTRICTS.has(district)) {
    return {
      fee: 100,
      estimatedDays: '1–3 Business Days',
      label: 'Dhaka Sub-Urban Courier',
    };
  }

  return {
    fee: 130,
    estimatedDays: '2–5 Business Days',
    label: 'Nationwide Insured Courier',
  };
}
