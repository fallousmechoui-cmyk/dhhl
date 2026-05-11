import type { Metadata } from 'next';
import PaymentContent from './PaymentContent';

export const metadata: Metadata = {
  title: 'Payment | DHL',
};

export default function PaymentPage() {
  return <PaymentContent />;
}
