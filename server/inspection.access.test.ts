import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const dbMocks = vi.hoisted(() => ({
  getWorkshopByOwner: vi.fn(),
  listVehicles: vi.fn(),
  listInspectionReports: vi.fn(),
  getPublishedVehicle: vi.fn(),
  createInspection: vi.fn(),
  createNotification: vi.fn(),
}));

vi.mock("./db", () => dbMocks);
import { appRouter } from "./routers";

function context(id: number, role: "user" | "admin" = "user"): TrpcContext {
  return { user: { id, openId: `open-${id}`, name: "Mecánico", email: "mecanico@example.test", loginMethod: "manus", role, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: { clearCookie: vi.fn() } as TrpcContext["res"] };
}

const reportInput = { listingId: 19, vehicleLabel: "No usado", vin: "1HGBH41JXMN109186", plate: "ABC123", odometer: 40000, inspectionDate: Date.now(), mechanicName: "Mecánico", overallStatus: "aprobado" as const, checklist: { "Motor y sistema de enfriamiento": "ok" as const }, notes: "Sin observaciones", imageUrls: [] };

describe("workshop inspection access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    dbMocks.getWorkshopByOwner.mockResolvedValue({ id: 8, ownerId: 4, workshopName: "Taller Norte" });
    dbMocks.getPublishedVehicle.mockResolvedValue({ id: 19, ownerId: 55, make: "Toyota", model: "RAV4", year: 2022 });
    dbMocks.createInspection.mockResolvedValue(77);
    dbMocks.createNotification.mockResolvedValue(undefined);
  });

  it("allows the registered workshop owner to view the inspection access", async () => {
    const result = await appRouter.createCaller(context(4)).inspections.access();
    expect(result).toMatchObject({ isAdmin: false, workshop: { id: 8, workshopName: "Taller Norte" } });
  });

  it("allows an administrator without a workshop profile", async () => {
    const result = await appRouter.createCaller(context(1, "admin")).inspections.access();
    expect(result).toEqual({ isAdmin: true, workshop: null });
    expect(dbMocks.getWorkshopByOwner).not.toHaveBeenCalled();
  });

  it("denies an ordinary account without a registered workshop", async () => {
    dbMocks.getWorkshopByOwner.mockResolvedValue(undefined);
    await expect(appRouter.createCaller(context(17)).inspections.dashboardVehicles()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("binds a report to a listed vehicle and notifies its owner", async () => {
    const result = await appRouter.createCaller(context(4)).inspections.submit(reportInput);
    expect(result).toEqual({ id: 77, vehicleLabel: "Toyota RAV4 2022" });
    expect(dbMocks.createInspection).toHaveBeenCalledWith(4, expect.objectContaining({ listingId: 19, vehicleLabel: "Toyota RAV4 2022" }), 8);
    expect(dbMocks.createNotification).toHaveBeenCalledWith(55, "inspeccion", "Reporte de inspección disponible", expect.any(String));
  });
});
