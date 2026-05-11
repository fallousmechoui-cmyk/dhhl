import type { Metadata } from 'next';
import BrowserCheckContent from './BrowserCheckContent';

export const metadata: Metadata = {
  title: 'Verifying Your Connection',
};

export default function BrowserCheckPage() {
  return <BrowserCheckContent />;
}
