import { describe, it, expect, vi, beforeEach } from "vitest";
import { trackWhatsApp, trackCatalogDownload } from "./track";

describe("Lead Tracking Utility (track.ts)", () => {
  const gtagMock = vi.fn();
  const sendBeaconMock = vi.fn().mockReturnValue(true);

  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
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

  it("attaches stored UTM attribution to generate_lead GA4 event and WA beacon", async () => {
    const { captureUtmFromUrl } = await import("./utm");
    window.history.replaceState(
      {},
      "",
      "/ready-stock?utm_source=google&utm_medium=cpc&utm_campaign=ready_stock_q4"
    );
    captureUtmFromUrl(Date.now());

    trackWhatsApp("?source=ready_stock_cta&text=Halo", undefined, {
      productName: "Daihan LDO-060E",
    });

    expect(gtagMock).toHaveBeenCalledWith(
      "event",
      "generate_lead",
      expect.objectContaining({
        lead_channel: "whatsapp",
        lead_source: "ready_stock_cta",
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "ready_stock_q4",
      })
    );
    expect(sendBeaconMock).toHaveBeenCalledWith(
      "/api/wa-redirect",
      expect.any(Blob)
    );
  });
});
