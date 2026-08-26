import { boolean, int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const vehicles = mysqlTable("vehicles", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  make: varchar("make", { length: 64 }).notNull(),
  model: varchar("model", { length: 80 }).notNull(),
  year: int("year").notNull(),
  mileage: int("mileage").notNull(),
  color: varchar("color", { length: 32 }).notNull(),
  fuel: mysqlEnum("fuel", ["gasolina", "diesel", "hibrido", "electrico"]).notNull(),
  transmission: mysqlEnum("transmission", ["automatica", "manual"]).notNull(),
  bodyType: varchar("bodyType", { length: 40 }).notNull(),
  location: varchar("location", { length: 120 }).notNull(),
  priceCrc: int("priceCrc").notNull(),
  description: text("description").notNull(),
  imageUrls: json("imageUrls").$type<string[]>().notNull(),
  status: mysqlEnum("status", ["borrador", "publicado", "vendido"]).default("borrador").notNull(),
  isFeatured: boolean("isFeatured").default(false).notNull(),
  featuredUntil: timestamp("featuredUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const inspectionReports = mysqlTable("inspectionReports", {
  id: int("id").autoincrement().primaryKey(),
  listingId: int("listingId"),
  ownerId: int("ownerId").notNull(),
  workshopId: int("workshopId"),
  vehicleLabel: varchar("vehicleLabel", { length: 160 }).notNull(),
  vin: varchar("vin", { length: 32 }).notNull(),
  plate: varchar("plate", { length: 16 }).notNull(),
  odometer: int("odometer").notNull(),
  inspectionDate: timestamp("inspectionDate").notNull(),
  mechanicName: varchar("mechanicName", { length: 160 }).notNull(),
  overallStatus: mysqlEnum("overallStatus", ["aprobado", "requiere_atencion", "no_recomendado"]).notNull(),
  checklist: json("checklist").$type<Record<string, string>>().notNull(),
  notes: text("notes").notNull(),
  imageUrls: json("imageUrls").$type<string[]>().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const workshops = mysqlTable("workshops", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  workshopName: varchar("workshopName", { length: 160 }).notNull(),
  contactName: varchar("contactName", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 24 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  location: varchar("location", { length: 300 }).notNull(),
  latitude: varchar("latitude", { length: 32 }).notNull(),
  longitude: varchar("longitude", { length: 32 }).notNull(),
  photoUrl: varchar("photoUrl", { length: 512 }),
  description: text("description").notNull(),
  appointmentEnabled: boolean("appointmentEnabled").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const workshopAvailability = mysqlTable("workshopAvailability", {
  id: int("id").autoincrement().primaryKey(),
  workshopId: int("workshopId").notNull(),
  weekday: int("weekday").notNull(),
  startTime: varchar("startTime", { length: 5 }).notNull(),
  endTime: varchar("endTime", { length: 5 }).notNull(),
  isEnabled: boolean("isEnabled").default(true).notNull(),
});

export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  workshopId: int("workshopId").notNull(),
  listingId: int("listingId"),
  customerId: int("customerId").notNull(),
  appointmentAt: timestamp("appointmentAt").notNull(),
  status: mysqlEnum("status", ["solicitada", "confirmada", "reprogramada", "cancelada"]).default("solicitada").notNull(),
  notes: text("notes").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  recipientUserId: int("recipientUserId").notNull(),
  type: mysqlEnum("type", ["cita", "inspeccion", "credito", "promocion"]).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  content: text("content").notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const creditApplications = mysqlTable("creditApplications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  listingId: int("listingId"),
  fullName: varchar("fullName", { length: 180 }).notNull(),
  idNumber: varchar("idNumber", { length: 32 }).notNull(),
  phone: varchar("phone", { length: 24 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  employmentType: mysqlEnum("employmentType", ["asalariado", "independiente", "pensionado"]).notNull(),
  employer: varchar("employer", { length: 180 }).notNull(),
  monthlyIncome: int("monthlyIncome").notNull(),
  requestedAmount: int("requestedAmount").notNull(),
  termMonths: int("termMonths").notNull(),
  consentCreditCheck: boolean("consentCreditCheck").notNull(),
  sugefAuthorizationUrl: varchar("sugefAuthorizationUrl", { length: 512 }),
  idCardUrl: varchar("idCardUrl", { length: 512 }),
  incomeProofUrl: varchar("incomeProofUrl", { length: 512 }),
  status: mysqlEnum("status", ["borrador", "en_revision", "documentacion_pendiente", "enviado_a_entidad"]).default("en_revision").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const promotionOrders = mysqlTable("promotionOrders", {
  id: int("id").autoincrement().primaryKey(),
  vehicleId: int("vehicleId").notNull(),
  userId: int("userId").notNull(),
  amountUsd: int("amountUsd").default(50).notNull(),
  paymentProvider: varchar("paymentProvider", { length: 32 }).default("paypal").notNull(),
  providerOrderId: varchar("providerOrderId", { length: 128 }),
  status: mysqlEnum("status", ["pendiente", "pagado", "cancelado", "fallido"]).default("pendiente").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
