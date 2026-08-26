import { and, desc, eq, gte, lt, ne } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  appointments,
  creditApplications,
  inspectionReports,
  InsertUser,
  notifications,
  promotionOrders,
  users,
  vehicles,
  workshopAvailability,
  workshops,
} from "../drizzle/schema";
import type { AppointmentInput, CreditInput, InspectionInput, VehicleInput, WorkshopInput } from "../shared/marketplace";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); } catch (error) { console.warn("[Database] Failed to connect:", error); }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId, lastSignedIn: new Date() };
  const updateSet: Record<string, unknown> = { lastSignedIn: new Date() };
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  }
  values.role = user.role ?? (user.openId === ENV.ownerOpenId ? "admin" : "user");
  updateSet.role = values.role;
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function listVehicles() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vehicles).where(eq(vehicles.status, "publicado")).orderBy(desc(vehicles.isFeatured), desc(vehicles.createdAt));
}

export async function getVehicleById(vehicleId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(vehicles).where(and(eq(vehicles.id, vehicleId), eq(vehicles.status, "publicado"))).limit(1);
  return rows[0];
}

export async function createVehicle(ownerId: number, input: VehicleInput) {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible");
  const result = await db.insert(vehicles).values({ ownerId, ...input, status: "publicado" });
  return Number(result[0].insertId);
}

export async function createInspection(ownerId: number, input: InspectionInput, workshopId?: number) {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible");
  const result = await db.insert(inspectionReports).values({ ...input, ownerId, workshopId, inspectionDate: new Date(input.inspectionDate) });
  return Number(result[0].insertId);
}

export async function listInspectionReports(ownerId: number, isAdmin: boolean) {
  const db = await getDb();
  if (!db) return [];
  return isAdmin ? db.select().from(inspectionReports).orderBy(desc(inspectionReports.createdAt)) : db.select().from(inspectionReports).where(eq(inspectionReports.ownerId, ownerId)).orderBy(desc(inspectionReports.createdAt));
}

export async function listWorkshops() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workshops).where(eq(workshops.appointmentEnabled, true)).orderBy(desc(workshops.createdAt));
}

export async function createWorkshop(ownerId: number, input: WorkshopInput) {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible");
  const result = await db.insert(workshops).values({ ...input, ownerId, latitude: String(input.latitude), longitude: String(input.longitude) });
  return Number(result[0].insertId);
}

export async function setWorkshopAvailability(workshopId: number, weekday: number, startTime: string, endTime: string, isEnabled: boolean) {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible");
  await db.insert(workshopAvailability).values({ workshopId, weekday, startTime, endTime, isEnabled });
}

export async function getWorkshop(workshopId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(workshops).where(eq(workshops.id, workshopId)).limit(1);
  return rows[0];
}

export async function getWorkshopByOwner(ownerId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(workshops).where(eq(workshops.ownerId, ownerId)).limit(1);
  return rows[0];
}

export async function getPublishedVehicle(vehicleId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(vehicles).where(and(eq(vehicles.id, vehicleId), eq(vehicles.status, "publicado"))).limit(1);
  return rows[0];
}

export async function getWorkshopAvailability(workshopId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workshopAvailability).where(and(eq(workshopAvailability.workshopId, workshopId), eq(workshopAvailability.isEnabled, true)));
}

export async function hasAppointmentConflict(workshopId: number, appointmentAt: Date) {
  const db = await getDb();
  if (!db) return false;
  const rangeStart = new Date(appointmentAt.getTime() - 29 * 60 * 1000);
  const rangeEnd = new Date(appointmentAt.getTime() + 30 * 60 * 1000);
  const rows = await db.select({ id: appointments.id }).from(appointments).where(and(eq(appointments.workshopId, workshopId), ne(appointments.status, "cancelada"), gte(appointments.appointmentAt, rangeStart), lt(appointments.appointmentAt, rangeEnd))).limit(1);
  return rows.length > 0;
}

export async function createAppointment(customerId: number, input: AppointmentInput) {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible");
  const result = await db.insert(appointments).values({ ...input, customerId, appointmentAt: new Date(input.appointmentAt) });
  return Number(result[0].insertId);
}

export async function getAppointment(appointmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(appointments).where(eq(appointments.id, appointmentId)).limit(1);
  return rows[0];
}

export async function updateAppointmentStatus(appointmentId: number, status: "confirmada" | "reprogramada" | "cancelada", appointmentAt?: number) {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible");
  await db.update(appointments).set({ status, ...(appointmentAt ? { appointmentAt: new Date(appointmentAt) } : {}) }).where(eq(appointments.id, appointmentId));
}

export async function createNotification(recipientUserId: number, type: "cita" | "inspeccion" | "credito" | "promocion", title: string, content: string) {
  const db = await getDb();
  if (!db) return;
  await db.insert(notifications).values({ recipientUserId, type, title, content });
}

export async function listNotifications(recipientUserId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications).where(eq(notifications.recipientUserId, recipientUserId)).orderBy(desc(notifications.createdAt));
}

export async function createCreditApplication(userId: number, input: CreditInput) {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible");
  const result = await db.insert(creditApplications).values({ ...input, userId });
  return Number(result[0].insertId);
}

export async function listCreditApplicationsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(creditApplications).where(eq(creditApplications.userId, userId)).orderBy(desc(creditApplications.createdAt));
}

export async function createPromotionOrder(userId: number, vehicleId: number) {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible");
  const result = await db.insert(promotionOrders).values({ userId, vehicleId, amountUsd: 50 });
  return Number(result[0].insertId);
}
