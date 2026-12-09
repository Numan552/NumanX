export function displayBrand(brand: string): string {
  return brand.trim().toLowerCase() === 'novatech' ? 'NumanX' : brand;
}

export function brandCopy(text: string): string {
  return text.replace(/NovaTech BD/gi, 'NumanX').replace(/NovaTech/gi, 'NumanX');
}

export function formatBDT(amount: number): string {
  const rounded = Math.round(amount);
  return `৳${rounded.toLocaleString('en-IN')}`;
}

export function formatBDPhoneInput(value: string): string {
  return value.replace(/[^\d+\-\s]/g, '');
}

export function isValidBDMobile(value: string): boolean {
  const cleaned = value.replace(/[\s\-().]/g, '');
  return /^(?:\+?880|0)?1[3-9]\d{8}$/.test(cleaned);
}

export function normalizeBDMobile(value: string): string {
  const cleaned = value.replace(/[\s\-().]/g, '');
  if (!/^(?:\+?880|0)?1[3-9]\d{8}$/.test(cleaned)) {
    return value;
  }
  return `+880${cleaned.slice(-10)}`;
}

export function calculateDeliveryFee(
  district: string,
  method: 'dhaka_express' | 'suburban_courier' | 'nationwide_courier' | 'store_pickup',
  subtotal: number
): { fee: number; eta: string; label: string } {
  if (method === 'store_pickup') {
    return {
      fee: 0,
      eta: 'Demo pickup option (no physical branch)',
      label: 'Store Pickup (Free — Demo)',
    };
  }
  if (subtotal >= 50000) {
    return {
      fee: 0,
      eta: district === 'Dhaka' ? '24–48 Hours' : '2–4 Business Days',
      label: 'Free Delivery (Orders ৳50,000+)',
    };
  }
  if (district === 'Dhaka') {
    return {
      fee: 60,
      eta: '24–48 Hours (Same/Next Day Dhaka Metro)',
      label: 'Dhaka Express Courier',
    };
  }
  if (['Gazipur', 'Narayanganj', 'Narsingdi', 'Savar'].includes(district)) {
    return {
      fee: 100,
      eta: '1–3 Business Days',
      label: 'Dhaka Sub-Urban Courier',
    };
  }
  return {
    fee: 130,
    eta: '2–5 Business Days',
    label: 'Nationwide Insured Courier',
  };
}

export function availabilityBadgeMeta(status: string, stock: number): {
  label: string;
  className: string;
} {
  if (status === 'out_of_stock' || stock <= 0) {
    return {
      label: 'Out of Stock',
      className: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }
  if (status === 'pre_order') {
    return {
      label: 'Pre-Order',
      className: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  if (status === 'low_stock' || stock <= 5) {
    return {
      label: `Low Stock (${stock} left)`,
      className: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  }
  return {
    label: 'In Stock',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
}
