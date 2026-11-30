import Badge from '@/components/ui/Badge';

export default function PortalStatus({ children }) {
  return <Badge variant={children}>{children}</Badge>;
}
