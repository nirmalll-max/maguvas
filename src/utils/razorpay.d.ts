export function loadRazorpayScript(): Promise<boolean>;

export interface RazorpayLaunchParams {
  amountInr: number;
  customerName: string;
  customerPhone: string;
  description?: string;
  onSuccess: (res: { razorpayPaymentId: string }) => void;
  onDismiss?: () => void;
  onFallbackDemo: () => void;
}

export function launchRazorpayCheckout(params: RazorpayLaunchParams): Promise<void>;
