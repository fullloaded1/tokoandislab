import { render, screen, cleanup } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import InquiryPage from "./page";
import { useRFQStore } from "@/store/useRFQStore";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));

describe("InquiryPage Component Tests (TDD & Lead Recovery)", () => {
  beforeEach(() => {
    useRFQStore.setState({
      isCartOpen: false,
      cartType: "RFQ",
      items: [
        {
          id: "prod-1",
          productId: "prod-1",
          slug: "autoclave-daihan-60l",
          name: "Autoclave Daihan 60L",
          image: "/images/autoclave.jpg",
          price: 45000000,
          qty: 2,
          category: "daihan-labtech",
          type: "RFQ",
        },
      ],
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("renders step headers, PPN 11%, valid Prisma InstitutionType options, and SLA guarantee box when RFQ items exist", () => {
    render(<InquiryPage />);
    expect(screen.getAllByText(/Langkah 1 dari 2/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Detail Instansi \/ Perusahaan/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Garansi Layanan & SPJ Resmi/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/1x24 jam kerja/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/PPN 11%/i).length).toBeGreaterThan(0);

    // Ensure select options use valid Prisma InstitutionType enum values
    const select = screen.getByRole("combobox") as HTMLSelectElement;
    const optionValues = Array.from(select.options).map((o) => o.value);
    expect(optionValues).toContain("HOSPITAL");
    expect(optionValues).toContain("UNIVERSITY");
    expect(optionValues).toContain("GOVERNMENT");
    expect(optionValues).not.toContain("RUMAH_SAKIT");
  });

  it("renders Custom BoQ RFQ form instead of dead-end empty state when RFQ cart is empty", () => {
    useRFQStore.setState({ items: [] });
    render(<InquiryPage />);
    expect(screen.getAllByText(/Daftar Kebutuhan Alat \/ Spesifikasi \(BoQ\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Mode Pengajuan BoQ Bebas/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Minta SPH Resmi/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Jelajahi Katalog Produk/i).length).toBeGreaterThan(0);
  });
});
