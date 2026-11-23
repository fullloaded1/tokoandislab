import { describe, it, expect, vi, beforeEach } from "vitest";
import { trackWhatsApp, trackCatalogDownload } from "./track";

describe("Lead Tracking Utility (track.ts)", () => {
  const gtagMock = vi.fn();
  const sendBeaconMock = vi.fn().mockReturnValue(true);

  beforeEach(() => {
    vi.clearAllMocks();
    (window as any).gtag = gtagMock;
    Object.defineProperty(navigator, "sendBeacon", {
      value: sendBeaconMock,
      configurable: true,
    });
  });

  it("sends GA4 generate_lead event and /api/wa-redirect beacon without redirecting current tab", () => {
    const initialHref = window.location.href;

    trackWhatsApp(
      "?source=homepage_cta&text=Halo%20AndisLab",
      undefined,
      { productName: "Autoclave LAC-1021SV" }
    );

    expect(gtagMock).toHaveBeenCalledWith(
      "event",
      "generate_lead",
      expect.objectContaining({
        lead_channel: "whatsapp",
        lead_source: "homepage_cta",
        item_name: "Autoclave LAC-1021SV",
      })
    );
    expect(sendBeaconMock).toHaveBeenCalledWith(
      "/api/wa-redirect",
      expect.any(Blob)
    );
    expect(window.location.href).toBe(initialHref);
  });

  it("tracks catalog_pdf_downloaded events cleanly", () => {
    trackCatalogDownload("promo_master_2026", "homepage_ready_stock_banner");

    expect(gtagMock).toHaveBeenCalledWith("event", "catalog_pdf_downloaded", {
      pdf_type: "promo_master_2026",
      placement: "homepage_ready_stock_banner",
    });
  });
});
