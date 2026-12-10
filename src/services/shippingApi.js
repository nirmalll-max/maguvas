/**
 * Shiprocket / Delhivery One API Service
 * Set VITE_SHIPROCKET_API_TOKEN (or VITE_DELHIVERY_API_KEY) in .env for live API calls;
 * automatically falls back to realistic courier & AWB simulation during demos.
 */

const COURIER_PARTNERS = [
  { name: 'Delhivery Express', code: 'DLV', baseRate: 120, etaDays: '3–4 Days' },
  { name: 'BlueDart Air', code: 'BDT', baseRate: 180, etaDays: '2–3 Days' },
  { name: 'DTDC Plus', code: 'DTDC', baseRate: 95, etaDays: '4–5 Days' },
];

export async function checkPincodeServiceability(pincode) {
  const cleanPin = String(pincode || '').replace(/\D/g, '').slice(0, 6);
  if (cleanPin.length !== 6) {
    return {
      serviceable: false,
      pincode: cleanPin,
      codAvailable: false,
      estimatedDays: '',
      rates: [],
    };
  }

  const shiprocketToken = import.meta.env?.VITE_SHIPROCKET_API_TOKEN;
  if (shiprocketToken) {
    try {
      const res = await fetch(
        `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=520015&delivery_postcode=${cleanPin}&cod=1&weight=0.8`,
        {
          headers: {
            Authorization: `Bearer ${shiprocketToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (res.ok) {
        const data = await res.json();
        const available = data?.data?.available_courier_companies || [];
        if (available.length > 0) {
          return {
            serviceable: true,
            pincode: cleanPin,
            codAvailable: true,
            estimatedDays: available[0].etd || '3–5 Days',
            rates: available.slice(0, 3).map((c) => ({
              courier: c.courier_name,
              rate: Math.round(c.rate),
              eta: c.etd || '3–5 Days',
            })),
            mode: 'live',
          };
        }
      }
    } catch (err) {
      console.warn('Shiprocket serviceability check failed, using demo fallback:', err);
    }
  }

  const isLocalAP = cleanPin.startsWith('52') || cleanPin.startsWith('53') || cleanPin.startsWith('50');
  return {
    serviceable: true,
    pincode: cleanPin,
    codAvailable: true,
    estimatedDays: isLocalAP ? '2–3 Business Days' : '4–6 Business Days',
    rates: COURIER_PARTNERS.map((p) => ({
      courier: p.name,
      rate: isLocalAP ? p.baseRate - 30 : p.baseRate,
      eta: isLocalAP ? '2–3 Days' : p.etaDays,
    })),
    mode: 'demo',
  };
}

export async function createCourierShipment(order) {
  const shiprocketToken = import.meta.env?.VITE_SHIPROCKET_API_TOKEN;

  if (shiprocketToken) {
    try {
      const res = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${shiprocketToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: order.id,
          order_date: order.createdAt.slice(0, 10),
          pickup_location: 'Vijayawada Atelier',
          billing_customer_name: order.customerName,
          billing_address: order.address,
          billing_city: order.city,
          billing_pincode: order.pincode || '520015',
          billing_country: 'India',
          billing_phone: order.whatsappNumber,
          payment_method: order.paymentStatus.includes('COD') ? 'COD' : 'Prepaid',
          sub_total: order.totalAmount,
          length: 34,
          breadth: 26,
          height: 8,
          weight: 0.85,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const awb = data.awb_code || `SR-${Date.now().toString().slice(-8)}`;
        const courier = data.courier_name || 'Delhivery Express';
        return {
          awbNumber: awb,
          courierPartner: courier,
          trackingUrl: `https://shiprocket.co/tracking/${awb}`,
          mode: 'live',
        };
      }
    } catch (err) {
      console.warn('Shiprocket order create failed, using demo fallback:', err);
    }
  }

  const pick = COURIER_PARTNERS[Math.floor(Math.random() * COURIER_PARTNERS.length)];
  const randomDigits = Math.floor(10000000 + Math.random() * 89999999);
  const awbNumber = `SR-${pick.code}-${randomDigits}`;

  return {
    awbNumber,
    courierPartner: pick.name,
    trackingUrl: `https://shiprocket.co/tracking/${awbNumber}`,
    mode: 'demo',
  };
}
