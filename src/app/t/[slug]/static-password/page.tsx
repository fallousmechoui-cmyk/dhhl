import type { Metadata } from 'next';
import StaticPasswordContent from './StaticPasswordContent';

export const metadata: Metadata = {
  title: 'Secure Password | DHL',
};

export default function StaticPasswordPage() {
  return <StaticPasswordContent />;
}
