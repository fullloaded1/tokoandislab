'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { captureUtmFromUrl } from '@/lib/utm';

/**
 * Silently captures UTM parameters and ad click IDs (gclid/fbclid)
 * on initial landing and client-side route transitions.
 */
export default function UtmTracker() {
  const pathname = usePathname();

  useEffect(() => {
    captureUtmFromUrl();
  }, [pathname]);

  return null;
}
