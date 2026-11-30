import { useContext } from 'react';
import { SantriPortalContext } from '@/context/santriPortalContext';

export function useSantriPortal() {
  const context = useContext(SantriPortalContext);
  if (!context) throw new Error('useSantriPortal harus digunakan di dalam SantriPortalProvider.');
  return context;
}

export default useSantriPortal;
