import { Order } from '../types';

export interface CourierRateOption {
  courier: string;
  rate: number;
  eta: string;
}

export interface PincodeServiceabilityResult {
  serviceable: boolean;
  pincode: string;
  codAvailable: boolean;
  estimatedDays: string;
  rates: CourierRateOption[];
  mode?: 'live' | 'demo';
}

export interface CourierShipmentResult {
  awbNumber: string;
  courierPartner: string;
  trackingUrl: string;
  mode: 'live' | 'demo';
}

export function checkPincodeServiceability(
  pincode: string
): Promise<PincodeServiceabilityResult>;

export function createCourierShipment(order: Order): Promise<CourierShipmentResult>;
