import type { Metadata } from 'next';
import HomeContent from './HomeContent';

export const metadata: Metadata = {
  title: 'PAKKT – Smart Delivery Solutions',
};

export default function Home() {
  return <HomeContent />;
}
