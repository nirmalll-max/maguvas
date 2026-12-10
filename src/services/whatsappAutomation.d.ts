import { Order } from '../types';

export interface AutomatedWhatsAppResult {
  dispatched: boolean;
  mode: 'webhook' | 'demo';
  to: string;
  message: string;
  timestamp: string;
}

export function buildAutoOrderConfirmedMessage(order: Order): string;

export function sendAutomatedWhatsAppConfirmation(
  order: Order
): Promise<AutomatedWhatsAppResult>;
