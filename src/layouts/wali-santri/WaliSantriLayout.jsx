import { Outlet } from 'react-router-dom';
import PortalLayout from '../PortalLayout';
import { WaliSantriNavbar, WaliSantriSidebar } from '@/layouts';

export default function WaliSantriLayout() {
  return (
    <PortalLayout
      Sidebar={WaliSantriSidebar}
      Navbar={WaliSantriNavbar}
      mainClassName="bg-background-super-admin p-4 sm:p-6 lg:p-8"
    >
      <Outlet />
    </PortalLayout>
  );
}
  