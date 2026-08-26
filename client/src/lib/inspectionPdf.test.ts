import { describe, expect, it, vi } from "vitest";

const pdfMocks = vi.hoisted(() => ({
  save: vi.fn(), text: vi.fn(), splitTextToSize: vi.fn((text: string) => [text]), setFillColor: vi.fn(), rect: vi.fn(), setTextColor: vi.fn(), setFontSize: vi.fn(), addPage: vi.fn(), setDrawColor: vi.fn(), line: vi.fn(), roundedRect: vi.fn(),
}));

vi.mock("jspdf", () => ({ jsPDF: vi.fn(() => pdfMocks) }));
import { downloadInspectionPdf } from "./inspectionPdf";

describe("inspection PDF", () => {
  it("generates a downloadable report with inspection data", () => {
    downloadInspectionPdf({ id: 27, vehicleLabel: "Toyota RAV4 2022", vin: "1HGBH41JXMN109186", plate: "ABC123", odometer: 40000, inspectionDate: new Date("2026-09-07T14:00:00.000Z"), mechanicName: "Ana Mecánica", overallStatus: "aprobado", checklist: { "Motor y sistema de enfriamiento": "ok" }, notes: "Sin observaciones relevantes." });
    expect(pdfMocks.text).toHaveBeenCalled();
    expect(pdfMocks.save).toHaveBeenCalledWith("car-traders-reporte-27.pdf");
  });
});
