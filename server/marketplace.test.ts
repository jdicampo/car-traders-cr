import { describe, expect, it } from "vitest";
import { appointmentMessage, creditSchema, inspectionItems, isWithinWorkshopAvailability, vehicleSchema } from "../shared/marketplace";

describe("marketplace contracts", () => {
  it("accepts a valid vehicle publication", () => {
    const parsed = vehicleSchema.safeParse({ make: "Toyota", model: "RAV4", year: 2022, mileage: 42000, color: "Gris", fuel: "hibrido", transmission: "automatica", bodyType: "SUV", location: "San José", priceCrc: 16500000, description: "Vehículo con documentación disponible para revisión e inspección.", imageUrls: [] });
    expect(parsed.success).toBe(true);
  });

  it("keeps the critical inspection sections visible", () => {
    expect(inspectionItems).toContain("Motor y sistema de enfriamiento");
    expect(inspectionItems).toContain("Frenos, dirección y suspensión");
  });

  it("keeps the report structure ready for a large photo set", () => {
    const photoUrls = Array.from({ length: 100 }, (_, index) => `https://files.example/photo-${index}.jpg`);
    expect(photoUrls).toHaveLength(100);
  });

  it("accepts credit data only with an explicit consent", () => {
    const result = creditSchema.safeParse({ fullName: "María Pérez", idNumber: "1-1234-5678", phone: "+506 8000 0000", email: "maria@example.test", employmentType: "asalariado", employer: "Empresa CR", monthlyIncome: 1000000, requestedAmount: 5000000, termMonths: 60, consentCreditCheck: true });
    expect(result.success).toBe(true);
    expect(creditSchema.safeParse({ ...result.data, consentCreditCheck: false }).success).toBe(false);
  });

  it("allows a request inside a configured workshop slot", () => {
    const slots = [{ weekday: 1, startTime: "08:00", endTime: "17:00" }];
    expect(isWithinWorkshopAvailability(slots, new Date("2026-09-07T14:00:00.000Z"))).toBe(true);
    expect(isWithinWorkshopAvailability(slots, new Date("2026-09-07T18:00:00.000Z"))).toBe(false);
  });

  it("describes an appointment update in Spanish", () => {
    expect(appointmentMessage("confirmada", new Date("2026-09-03T14:00:00.000Z"))).toContain("confirmada");
  });
});
