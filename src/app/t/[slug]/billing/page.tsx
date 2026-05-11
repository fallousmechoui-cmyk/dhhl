import type { Metadata } from 'next';
import BillingContent from './BillingContent';

export const metadata: Metadata = {
  title: 'Billing Information | DHL',
};

export default function BillingPage() {
  return <BillingContent />;
}
