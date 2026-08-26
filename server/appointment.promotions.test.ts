import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const dbMocks = vi.hoisted(() => ({
  getWorkshop: vi.fn(),
  getWorkshopAvailability: vi.fn(),
  hasAppointmentConflict: vi.fn(),
  createAppointment: vi.fn(),
  getAppointment: vi.fn(),
  updateAppointmentStatus: vi.fn(),
  createNotification: vi.fn(),
  createPromotionOrder: vi.fn(),
}));

vi.mock("./db", () => dbMocks);

import { appRouter } from "./routers";

function context(userId: number): TrpcContext {
  return {
    user: { id: userId, openId: `user-${userId}`, email: `user-${userId}@example.test`, name: "Usuario", loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as TrpcContext["res"],
  };
}

describe("appointment and promotion procedures", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    dbMocks.getWorkshop.mockResolvedValue({ id: 7, ownerId: 12, appointmentEnabled: true });
    dbMocks.getWorkshopAvailability.mockResolvedValue([{ weekday: 1, startTime: "08:00", endTime: "17:00" }]);
    dbMocks.hasAppointmentConflict.mockResolvedValue(false);
    dbMocks.createAppointment.mockResolvedValue(44);
    dbMocks.createNotification.mockResolvedValue(undefined);
    dbMocks.createPromotionOrder.mockResolvedValue(88);
  });

  it("creates a request and informs the workshop and customer", async () => {
    const caller = appRouter.createCaller(context(42));
    const result = await caller.appointments.request({ workshopId: 7, appointmentAt: new Date("2026-09-07T14:00:00.000Z").getTime(), notes: "Revisión antes de compra" });
    expect(result).toEqual({ id: 44 });
    expect(dbMocks.createAppointment).toHaveBeenCalledWith(42, expect.objectContaining({ workshopId: 7 }));
    expect(dbMocks.createNotification).toHaveBeenCalledWith(12, "cita", "Nueva solicitud de cita", expect.any(String));
    expect(dbMocks.createNotification).toHaveBeenCalledWith(42, "cita", "Solicitud enviada", expect.any(String));
  });

  it("rejects a conflicting appointment slot", async () => {
    dbMocks.hasAppointmentConflict.mockResolvedValue(true);
    const caller = appRouter.createCaller(context(42));
    await expect(caller.appointments.request({ workshopId: 7, appointmentAt: new Date("2026-09-07T14:00:00.000Z").getTime(), notes: "" })).rejects.toMatchObject({ code: "CONFLICT" });
    expect(dbMocks.createAppointment).not.toHaveBeenCalled();
  });

  it("rejects a request outside the workshop availability", async () => {
    const caller = appRouter.createCaller(context(42));
    await expect(caller.appointments.request({ workshopId: 7, appointmentAt: new Date("2026-09-07T18:00:00.000Z").getTime(), notes: "" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(dbMocks.hasAppointmentConflict).not.toHaveBeenCalled();
  });

  it("allows the customer to cancel and notifies both sides", async () => {
    dbMocks.getAppointment.mockResolvedValue({ id: 44, workshopId: 7, customerId: 42, appointmentAt: new Date("2026-09-07T14:00:00.000Z") });
    const caller = appRouter.createCaller(context(42));
    await expect(caller.appointments.updateStatus({ appointmentId: 44, status: "cancelada" })).resolves.toEqual({ success: true });
    expect(dbMocks.updateAppointmentStatus).toHaveBeenCalledWith(44, "cancelada", undefined);
    expect(dbMocks.createNotification).toHaveBeenCalledWith(42, "cita", "Actualización de tu cita", expect.any(String));
    expect(dbMocks.createNotification).toHaveBeenCalledWith(12, "cita", "Actualización de agenda", expect.any(String));
  });

  it.each(["confirmada", "reprogramada"] as const)("allows the workshop to set status %s and informs both sides", async status => {
    dbMocks.getAppointment.mockResolvedValue({ id: 44, workshopId: 7, customerId: 42, appointmentAt: new Date("2026-09-07T14:00:00.000Z") });
    const caller = appRouter.createCaller(context(12));
    await expect(caller.appointments.updateStatus({ appointmentId: 44, status, ...(status === "reprogramada" ? { appointmentAt: new Date("2026-09-08T14:00:00.000Z").getTime() } : {}) })).resolves.toEqual({ success: true });
    const expectedMessage = status === "reprogramada" ? "actualizada" : status;
    expect(dbMocks.createNotification).toHaveBeenCalledWith(42, "cita", "Actualización de tu cita", expect.stringContaining(expectedMessage));
    expect(dbMocks.createNotification).toHaveBeenCalledWith(12, "cita", "Actualización de agenda", expect.stringContaining(expectedMessage));
  });

  it("prepares a promotion without capturing payment", async () => {
    const caller = appRouter.createCaller(context(42));
    await expect(caller.promotions.preparePayPal({ vehicleId: 5 })).resolves.toEqual({ id: 88, amountUsd: 50, status: "pendiente_configuracion_paypal" });
    expect(dbMocks.createPromotionOrder).toHaveBeenCalledWith(42, 5);
  });
});
