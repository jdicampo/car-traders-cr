import { describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const dbMocks = vi.hoisted(() => ({ getVehicleById: vi.fn(), listCreditApplicationsForUser: vi.fn() }));
vi.mock("./db", () => dbMocks);
import { appRouter } from "./routers";

function context(userId = 25): TrpcContext {
  return { user: { id: userId, openId: `open-${userId}`, name: "Cliente", email: "cliente@example.test", loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: { clearCookie: vi.fn() } as TrpcContext["res"] };
}

describe("marketplace persisted reads", () => {
  it("retrieves the selected public vehicle for the detail page", async () => {
    dbMocks.getVehicleById.mockResolvedValue({ id: 71, make: "Toyota", model: "RAV4", imageUrls: ["https://files.example/rav4.jpg"], status: "publicado" });
    const vehicle = await appRouter.createCaller(context()).marketplace.getVehicle({ id: 71 });
    expect(vehicle).toMatchObject({ id: 71, make: "Toyota", imageUrls: ["https://files.example/rav4.jpg"] });
    expect(dbMocks.getVehicleById).toHaveBeenCalledWith(71);
  });

  it("retrieves financing applications only for the authenticated user", async () => {
    dbMocks.listCreditApplicationsForUser.mockResolvedValue([{ id: 9, userId: 25, status: "en_revision" }]);
    const applications = await appRouter.createCaller(context(25)).credit.mine();
    expect(applications).toEqual([{ id: 9, userId: 25, status: "en_revision" }]);
    expect(dbMocks.listCreditApplicationsForUser).toHaveBeenCalledWith(25);
  });
});
