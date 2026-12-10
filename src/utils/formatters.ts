import { ImageTransform, Order } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface NormalizedIndianPhone {
  valid: boolean;
  clean10: string;
  formatted91: string;
}

/**
 * Normalizes +91, 91, leading 0, spaces, dashes, or parentheses into a strict 10-digit
 * Indian mobile number matching ^[6-9]\d{9}$.
 */
export function normalizeIndianPhone(input: string): NormalizedIndianPhone {
  let digits = String(input || '').replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length > 10) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('0') && digits.length > 10) {
    digits = digits.slice(1);
  }
  const clean10 = digits.slice(-10);
  const valid = /^[6-9]\d{9}$/.test(clean10);
  return {
    valid,
    clean10,
    formatted91: valid ? `91${clean10}` : '',
  };
}

export function cleanIndianPhone(phone: string): string {
  const norm = normalizeIndianPhone(phone);
  if (norm.valid) return norm.formatted91;
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) return digits;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

/**
 * Generates a cross-platform WhatsApp link compatible with both Desktop WhatsApp Web
 * and Mobile WhatsApp apps without unencoded line-break issues.
 */
export function buildWhatsAppLink(phoneDigits: string, message: string): string {
  const cleanPhone = cleanIndianPhone(phoneDigits);
  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
}

export function formatShortTimestamp(date = new Date()): string {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Synchronous WhatsApp redirect using a temporary <a> click so browser popup blockers
 * never block opening WhatsApp from button handlers.
 */
export function openWhatsAppChat(phoneDigits: string, message: string): void {
  const cleanPhone = cleanIndianPhone(phoneDigits);
  const url = cleanPhone
    ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function buildOrderWhatsAppMessage(order: Order): string {
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.title}${item.category ? ` (${item.category})` : ''}\n   Size / Fit: ${
          item.size
        } | Qty: ${item.quantity} — ${formatINR(item.price * item.quantity)}${
          item.customNotes ? `\n   Custom Notes: ${item.customNotes}` : ''
        }`
    )
    .join('\n');

  const paymentDisplay = order.paymentStatus.includes('Razorpay')
    ? `${order.paymentStatus}${order.razorpayPaymentId ? ` (Ref: ${order.razorpayPaymentId})` : ''}`
    : order.paymentStatus;

  const addressLine =
    order.address && order.address !== 'Direct WhatsApp Enquiry'
      ? `${order.address}, ${order.city}${order.state ? `, ${order.state}` : ''}${
          order.pincode ? ` – ${order.pincode}` : ''
        }`
      : 'To be confirmed on WhatsApp';

  return [
    `*Maguva's Designing Hub — Vijayawada Atelier*`,
    order.bookingType === 'Video-Call Consultation'
      ? `*Video-Call Custom Measurement Booking Confirmed*`
      : `*Order / Enquiry Receipt*`,
    `Order / Ref ID: *${order.id}*`,
    order.referenceCode ? `Design Reference Code: *${order.referenceCode}*` : null,
    `Customer Name: *${order.customerName}*`,
    order.whatsappNumber && order.whatsappNumber !== 'To be shared'
      ? `Contact: +91 ${cleanIndianPhone(order.whatsappNumber).replace(/^91/, '')}`
      : null,
    order.videoCallSlot ? `Preferred Video Call Slot: *${order.videoCallSlot}*` : null,
    ``,
    `*Itemized Selection:*`,
    itemLines,
    ``,
    order.discountApplied && order.discountApplied > 0
      ? `Coupon (${order.couponUsed || 'FESTIVE'}): -${formatINR(order.discountApplied)}`
      : null,
    order.codFee && order.codFee > 0 ? `COD Handling Fee: ${formatINR(order.codFee)}` : null,
    `Total Amount: *${formatINR(order.totalAmount)}*`,
    order.codBalanceDue && order.codBalanceDue > 0
      ? `COD Balance Payable on Delivery: *${formatINR(order.codBalanceDue)}*`
      : null,
    `Payment Status: ${paymentDisplay}`,
    `Delivery Address: ${addressLine}`,
    `Video Call Custom Measurements: ${order.videoCallMeasurement ? 'Requested' : 'No'}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildImageStyle(transform?: ImageTransform): React.CSSProperties {
  if (!transform) return {};
  return {
    transform: `scale(${transform.zoom}) translateY(${transform.offsetY}%)`,
    filter: `brightness(${transform.brightness}%) sepia(${transform.warmth}%)`,
    transition: 'transform 300ms ease, filter 300ms ease',
  };
}

/**
 * Compresses an uploaded image file via HTML5 Canvas into a lightweight WebP/JPEG data URL
 * (max 900px, 0.78 initial quality, <= 220KB) so localStorage stays well under quota.
 */
export async function compressImageFile(
  file: File,
  maxWidth = 900,
  maxHeight = 1200,
  targetMaxBytes = 220 * 1024
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        const mimeType = dataUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
        while (dataUrl.length * 0.75 > targetMaxBytes && quality > 0.3) {
          quality -= 0.08;
          dataUrl = canvas.toDataURL(mimeType, quality);
        }

        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export interface StorageUsageStats {
  usedKB: number;
  quotaKB: number;
  percentUsed: number;
}

export function getLocalStorageUsageStats(): StorageUsageStats {
  let totalBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key) {
        const val = localStorage.getItem(key) || '';
        totalBytes += (key.length + val.length) * 2;
      }
    }
  } catch {
    totalBytes = 0;
  }
  const usedKB = Math.round(totalBytes / 1024);
  const quotaKB = 5120; // ~5MB standard browser localStorage budget
  const percentUsed = Math.min(100, Math.round((usedKB / quotaKB) * 100));
  return { usedKB, quotaKB, percentUsed };
}
