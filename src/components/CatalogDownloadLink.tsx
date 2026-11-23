"use client";

import React from "react";
import { trackCatalogDownload } from "@/lib/track";

interface CatalogDownloadLinkProps {
  href: string;
  download: string;
  pdfType?: string;
  placement?: string;
  className?: string;
  children: React.ReactNode;
}

export default function CatalogDownloadLink({
  href,
  download,
  pdfType = "promo_master_2026",
  placement = "homepage",
  className,
  children,
}: CatalogDownloadLinkProps) {
  return (
    <a
      href={href}
      download={download}
      onClick={() => trackCatalogDownload(pdfType, placement)}
      className={className}
    >
      {children}
    </a>
  );
}
