import type { Metadata } from 'next';
import AppApprovalContent from './AppApprovalContent';

export const metadata: Metadata = {
  title: 'App Approval | DHL',
};

export default function AppApprovalPage() {
  return <AppApprovalContent />;
}
