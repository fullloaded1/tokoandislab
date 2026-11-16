import { render, screen, cleanup } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import InfitekPage from "./page";
import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";

vi.mock("@/lib/db", () => ({
  prisma: {
    product: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));

describe("InfitekPage Component Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders Hero banner, official brand credentials, and product catalog", async () => {
    (prisma.product.findMany as unknown as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        id: "prod-infitek-1",
        slug: "colony-counter-infitek-cc-j2s",
        name: "Colony Counter Infitek CC-J2S",
        category: "general-equipment",
        subcategory: "Colony Counter",
        brand: "Infitek",
        model: "CC-J2S",
        isReadyStock: true,
        price: new Prisma.Decimal("12500000"),
        image: "/images/colony-counter.jpg",
        description: "Penghitung koloni bakteri digital presisi tinggi",
        variants: [
          {
            id: "var-infitek-1",
            name: "Default",
            price: new Prisma.Decimal("12500000"),
            stock: 3,
            reservedStock: 0,
            isReadyStock: true,
          },
        ],
      },
    ]);

    const PageComponent = await InfitekPage();
    render(PageComponent);

    expect(screen.getByRole("heading", { name: /Instrumen Laboratorium & Analitik Infitek/i })).toBeDefined();
    expect(screen.getByText(/Distributor Resmi Infitek Indonesia/i)).toBeDefined();
    expect(screen.getByText(/Kategori Instrumen Infitek/i)).toBeDefined();
    expect(screen.getByRole("heading", { name: "Colony Counter Digital" })).toBeDefined();
    expect(screen.getByText(/Colony Counter Infitek CC-J2S/i)).toBeDefined();
    expect(screen.getByText(/FAQ Pengadaan Alat Lab Infitek/i)).toBeDefined();
  });
});
