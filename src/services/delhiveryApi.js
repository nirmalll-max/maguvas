/**
 * All-India Delhivery & Postal Zone Intelligence Service
 * Serverless-Ready Proxy Pattern:
 *   Set VITE_USE_DELHIVERY_PROXY=true in .env when deployed on Vercel / Supabase Edge Functions
 *   so `/api/delhivery` attaches Authorization: Token ... server-side (never exposed in client bundles).
 *   Locally without a backend proxy, seamlessly uses the built-in All-India simulation engine.
 */

const EXACT_PINCODE_MAP = {
  '110001': { city: 'New Delhi', state: 'Delhi', zone: 'Metro Express', eta: '2–3 Business Days', cod: true },
  '400001': { city: 'Mumbai', state: 'Maharashtra', zone: 'Metro Express', eta: '2–3 Business Days', cod: true },
  '560001': { city: 'Bengaluru', state: 'Karnataka', zone: 'South Express', eta: '2–3 Business Days', cod: true },
  '600001': { city: 'Chennai', state: 'Tamil Nadu', zone: 'South Express', eta: '1–2 Business Days', cod: true },
  '500001': { city: 'Hyderabad', state: 'Telangana', zone: 'Regional Express', eta: '1–2 Business Days', cod: true },
  '520015': { city: 'Vijayawada', state: 'Andhra Pradesh', zone: 'Local Atelier Hub', eta: 'Same / Next Day', cod: true },
  '700001': { city: 'Kolkata', state: 'West Bengal', zone: 'East Metro', eta: '3–4 Business Days', cod: true },
  '781001': { city: 'Guwahati', state: 'Assam', zone: 'North-East Air', eta: '4–6 Business Days', cod: true },
  '190001': { city: 'Srinagar', state: 'Jammu & Kashmir', zone: 'Hill / Remote Zone', eta: '5–7 Business Days', cod: false },
  '744101': { city: 'Port Blair', state: 'Andaman & Nicobar Islands', zone: 'Island Zone', eta: '6–8 Business Days', cod: false },
};

const NSZ_EXACT_PINS = new Set(['000000', '999999', '111111', '123456']);

function resolvePostalPrefix(cleanPin) {
  if (EXACT_PINCODE_MAP[cleanPin]) {
    return EXACT_PINCODE_MAP[cleanPin];
  }

  const p2 = parseInt(cleanPin.slice(0, 2), 10);
  const p3 = parseInt(cleanPin.slice(0, 3), 10);

  if (p3 >= 520 && p3 <= 523) {
    return { city: 'Vijayawada / Krishna', state: 'Andhra Pradesh', zone: 'Local Atelier Hub', eta: '1–2 Business Days', cod: true };
  }
  if (p3 >= 500 && p3 <= 509) {
    return { city: 'Hyderabad', state: 'Telangana', zone: 'Regional Express', eta: '1–2 Business Days', cod: true };
  }
  if (p3 === 194) {
    return { city: 'Leh', state: 'Ladakh', zone: 'High-Altitude Remote', eta: '6–8 Business Days', cod: false };
  }
  if (p3 === 744) {
    return { city: 'Port Blair', state: 'Andaman & Nicobar Islands', zone: 'Island Zone', eta: '6–8 Business Days', cod: false };
  }
  if (p3 === 682 && cleanPin.startsWith('6825')) {
    return { city: 'Kavaratti', state: 'Lakshadweep', zone: 'Island Zone', eta: '6–8 Business Days', cod: false };
  }
  if (p2 === 11) return { city: 'New Delhi', state: 'Delhi', zone: 'NCR Express', eta: '2–3 Business Days', cod: true };
  if (p2 === 12 || p2 === 13) return { city: 'Gurugram / Haryana', state: 'Haryana', zone: 'North Express', eta: '3–4 Business Days', cod: true };
  if (p2 >= 14 && p2 <= 16) return { city: 'Chandigarh / Ludhiana', state: 'Punjab', zone: 'North Express', eta: '3–4 Business Days', cod: true };
  if (p2 === 17) return { city: 'Shimla', state: 'Himachal Pradesh', zone: 'Hill Zone', eta: '4–6 Business Days', cod: p3 < 175 };
  if (p2 === 18 || p2 === 19) return { city: 'Srinagar / Jammu', state: 'Jammu & Kashmir', zone: 'Hill / Remote Zone', eta: '5–7 Business Days', cod: false };
  if (p2 >= 20 && p2 <= 28) return { city: 'Lucknow / Noida', state: 'Uttar Pradesh', zone: 'North Surface/Air', eta: '3–5 Business Days', cod: true };
  if (p2 >= 30 && p2 <= 34) return { city: 'Jaipur / Udaipur', state: 'Rajasthan', zone: 'West Express', eta: '3–5 Business Days', cod: true };
  if (p2 >= 36 && p2 <= 39) return { city: 'Ahmedabad / Surat', state: 'Gujarat', zone: 'West Express', eta: '3–4 Business Days', cod: true };
  if (p2 >= 40 && p2 <= 44) return { city: 'Mumbai / Pune', state: 'Maharashtra', zone: 'West Metro', eta: '2–3 Business Days', cod: true };
  if (p2 >= 45 && p2 <= 49) return { city: 'Indore / Raipur', state: 'Madhya Pradesh', zone: 'Central Express', eta: '3–5 Business Days', cod: true };
  if (p2 === 50) return { city: 'Warangal / Hyderabad', state: 'Telangana', zone: 'Regional Express', eta: '2–3 Business Days', cod: true };
  if (p2 >= 51 && p2 <= 53) return { city: 'Visakhapatnam / Guntur', state: 'Andhra Pradesh', zone: 'State Express', eta: '1–3 Business Days', cod: true };
  if (p2 >= 56 && p2 <= 59) return { city: 'Bengaluru / Mysuru', state: 'Karnataka', zone: 'South Express', eta: '2–3 Business Days', cod: true };
  if (p2 >= 60 && p2 <= 64) return { city: 'Chennai / Coimbatore', state: 'Tamil Nadu', zone: 'South Express', eta: '2–3 Business Days', cod: true };
  if (p2 >= 67 && p2 <= 69) return { city: 'Kochi / Thiruvananthapuram', state: 'Kerala', zone: 'South Express', eta: '2–4 Business Days', cod: true };
  if (p2 >= 70 && p2 <= 74) return { city: 'Kolkata / Siliguri', state: 'West Bengal', zone: 'East Metro', eta: '3–4 Business Days', cod: true };
  if (p2 >= 75 && p2 <= 77) return { city: 'Bhubaneswar / Cuttack', state: 'Odisha', zone: 'East Express', eta: '2–4 Business Days', cod: true };
  if (p2 === 78) return { city: 'Guwahati', state: 'Assam', zone: 'North-East Air', eta: '4–6 Business Days', cod: true };
  if (p2 === 79) return { city: 'Shillong / Imphal', state: 'North-East India', zone: 'North-East Air', eta: '5–7 Business Days', cod: false };
  if (p2 >= 80 && p2 <= 85) return { city: 'Patna / Ranchi', state: 'Bihar / Jharkhand', zone: 'East Surface/Air', eta: '4–5 Business Days', cod: true };

  return null;
}

export async function checkDelhiveryServiceability(pincode) {
  const cleanPin = String(pincode || '').replace(/\D/g, '').slice(0, 6);

  if (cleanPin.length !== 6) {
    return {
      serviceable: false,
      isNsz: false,
      pincode: cleanPin,
      city: '',
      state: '',
      zone: '',
      codAvailable: false,
      prepaidOnly: false,
      estimatedDays: '',
      rates: [],
      message: 'Enter a valid 6-digit Indian pincode.',
      mode: 'simulation',
    };
  }

  // Serverless Proxy Pattern (Vercel / Supabase Edge Function)
  const useProxy = import.meta.env?.VITE_USE_DELHIVERY_PROXY === 'true';
  if (useProxy) {
    try {
      const res = await fetch(`/api/delhivery?action=serviceability&pincode=${cleanPin}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Delhivery proxy unreachable, falling back to All-India simulation:', err);
    }
  }

  const firstDigit = cleanPin[0];
  if (NSZ_EXACT_PINS.has(cleanPin) || firstDigit === '0' || firstDigit === '9') {
    return {
      serviceable: false,
      isNsz: true,
      pincode: cleanPin,
      city: '',
      state: '',
      zone: 'Non-Serviceable Zone (NSZ)',
      codAvailable: false,
      prepaidOnly: false,
      estimatedDays: '',
      rates: [],
      message:
        'Standard courier unavailable for this pincode — Click below to arrange Speed Post / Custom Courier via WhatsApp.',
      mode: 'simulation',
    };
  }

  const info = resolvePostalPrefix(cleanPin);
  if (!info) {
    return {
      serviceable: false,
      isNsz: true,
      pincode: cleanPin,
      city: '',
      state: '',
      zone: 'Non-Serviceable Zone (NSZ)',
      codAvailable: false,
      prepaidOnly: false,
      estimatedDays: '',
      rates: [],
      message:
        'Standard courier unavailable for this pincode — Click below to arrange Speed Post / Custom Courier via WhatsApp.',
      mode: 'simulation',
    };
  }

  const isLocal = info.state === 'Andhra Pradesh' || info.state === 'Telangana';
  return {
    serviceable: true,
    isNsz: false,
    pincode: cleanPin,
    city: info.city,
    state: info.state,
    zone: info.zone,
    codAvailable: info.cod,
    prepaidOnly: !info.cod,
    estimatedDays: info.eta,
    rates: [
      { courier: 'Delhivery Express', rate: isLocal ? 90 : 140, eta: info.eta },
      { courier: 'BlueDart Air', rate: isLocal ? 130 : 195, eta: info.eta },
    ],
    message: info.cod
      ? `Delhivery Serviceable (${info.city}, ${info.state}) • Est. ${info.eta}`
      : `Only Prepaid UPI/Card delivery is supported by Delhivery for ${info.city}, ${info.state}.`,
    mode: 'simulation',
  };
}

export async function createDelhiveryWaybill(order) {
  const useProxy = import.meta.env?.VITE_USE_DELHIVERY_PROXY === 'true';
  if (useProxy) {
    try {
      const res = await fetch('/api/delhivery?action=create-waybill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          name: order.customerName,
          phone: order.whatsappNumber,
          address: order.address,
          city: order.city,
          state: order.state || '',
          pincode: order.pincode || '520015',
          paymentMode: order.paymentStatus.includes('COD') ? 'COD' : 'Prepaid',
          totalAmount: order.totalAmount,
          codAmount: order.codBalanceDue || 0,
          ewayBillNumber: order.ewayBillNumber || '',
        }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Delhivery proxy waybill failed, using local simulation:', err);
    }
  }

  const randomDigits = Math.floor(1000000000 + Math.random() * 8999999999);
  const awbNumber = `DLV-${randomDigits}`;
  return {
    awbNumber,
    courierPartner: 'Delhivery Express',
    trackingUrl: `https://www.delhivery.com/track/package/${awbNumber}`,
    ewayBillNumber: order.ewayBillNumber || undefined,
    mode: 'simulation',
  };
}
