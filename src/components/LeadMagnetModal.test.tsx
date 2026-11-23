import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import LeadMagnetModal from "./LeadMagnetModal";
import { useLeadMagnetStore } from "@/store/useLeadMagnetStore";

describe("LeadMagnetModal Component Tests (Hooks Safety & Lead Capture)", () => {
  beforeEach(() => {
    useLeadMagnetStore.setState({ isOpen: false });
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("toggles cleanly from closed to open without violating React Rules of Hooks", () => {
    const { rerender } = render(<LeadMagnetModal />);
    expect(screen.queryByRole("dialog")).toBeNull();

    // Open modal -> previously crashed due to useState declared after early return
    useLeadMagnetStore.setState({ isOpen: true });
    rerender(<LeadMagnetModal />);

    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getByText(/Unduh e-Katalog Alat Lab 2026/i)).toBeDefined();
  });

  it("submits lead info, logs beacon, and displays master 1.6MB PDF download success state", () => {
    const sendBeaconMock = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, "sendBeacon", {
      value: sendBeaconMock,
      configurable: true,
    });

    useLeadMagnetStore.setState({ isOpen: true });
    render(<LeadMagnetModal />);

    fireEvent.change(screen.getByPlaceholderText("Budi Santoso"), {
      target: { value: "Andi Pratama" },
    });
    fireEvent.change(screen.getByPlaceholderText("Universitas Indonesia"), {
      target: { value: "ITB Bandung" },
    });
    fireEvent.change(screen.getByPlaceholderText("08123456789"), {
      target: { value: "081234567890" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Unduh Katalog PDF Sekarang/i }));

    expect(sendBeaconMock).toHaveBeenCalledWith(
      "/api/wa-redirect",
      expect.any(Blob)
    );
    expect(screen.getByText(/Katalog Siap Diunduh!/i)).toBeDefined();
    expect(screen.getByText(/Unduh Ulang PDF \(1\.6 MB\)/i)).toBeDefined();
  });
});
