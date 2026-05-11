import type { Metadata } from 'next';
import VerifyContent from './VerifyContent';

export const metadata: Metadata = {
  title: 'Verification | DHL',
};

export default function VerifyPage() {
  return <VerifyContent />;
}
