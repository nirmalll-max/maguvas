const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

/**
 * Dynamically loads the official Razorpay Checkout script once.
 */
export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Launches live Razorpay Checkout in INR if VITE_RAZORPAY_KEY_ID is configured;
 * otherwise invokes `onFallbackDemo()` so client demos complete seamlessly.
 */
export async function launchRazorpayCheckout({
  amountInr,
  customerName,
  customerPhone,
  description,
  onSuccess,
  onDismiss,
  onFallbackDemo,
}) {
  const keyId = import.meta.env?.VITE_RAZORPAY_KEY_ID;
  if (!keyId) {
    onFallbackDemo();
    return;
  }

  const loaded = await loadRazorpayScript();
  if (!loaded || typeof window === 'undefined' || !window.Razorpay) {
    onFallbackDemo();
    return;
  }

  const digits = String(customerPhone || '').replace(/\D/g, '').slice(-10);

  const options = {
    key: keyId,
    amount: Math.round(Number(amountInr) * 100), // paise
    currency: 'INR',
    name: "Maguva's Designing Hub",
    description: description || 'Bespoke Indian Ethnic Couture',
    handler: function (response) {
      onSuccess({
        razorpayPaymentId: response.razorpay_payment_id || `pay_${Date.now()}`,
      });
    },
    prefill: {
      name: customerName || '',
      contact: digits ? `+91${digits}` : '',
    },
    notes: {
      atelier: 'Vijayawada Boutique',
    },
    theme: {
      color: '#9A6B42',
    },
    modal: {
      ondismiss: () => {
        if (onDismiss) onDismiss();
      },
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.open();
}
