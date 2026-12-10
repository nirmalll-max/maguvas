import { Order } from '../types';

export interface DelhiveryRateOption {
  courier: string;
  rate: number;
  eta: string;
}

export interface DelhiveryServiceabilityResult {
  serviceable: boolean;
  isNsz: boolean;
  pincode: string;
  city: string;
  state: string;
  zone: string;
  codAvailable: boolean;
  prepaidOnly: boolean;
  estimatedDays: string;
  rates: DelhiveryRateOption[];
  message: string;
  mode: 'proxy' | 'simulation';
}

export interface DelhiveryWaybillResult {
  awbNumber: string;
  courierPartner: string;
  trackingUrl: string;
  ewayBillNumber?: string;
  mode: 'proxy' | 'simulation';
}

export function checkDelhiveryServiceability(
  pincode: string
): Promise<DelhiveryServiceabilityResult>;

export function createDelhiveryWaybill(order: Order): Promise<DelhiveryWaybillResult>;
