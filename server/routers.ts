import { TRPCError } from "@trpc/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { appointmentMessage, appointmentSchema, creditSchema, inspectionSchema, isWithinWorkshopAvailability, vehicleSchema, workshopSchema } from "../shared/marketplace";
import * as db from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage";
import { COOKIE_NAME } from "@shared/const";

const uploadSchema = z.object({
  category: z.enum(["vehiculos", "inspecciones", "talleres", "credito"]),
  filename: z.string().min(1).max(120),
  mimeType: z.string().regex(/^(image\/(jpeg|png|webp)|application\/pdf)$/),
  dataUrl: z.string().min(32).max(8_000_000),
});

async function getInspectorAccess(user: { id: number; role: "user" | "admin" }) {
  if (user.role === "admin") return { isAdmin: true, workshop: undefined };
  const workshop = await db.getWorkshopByOwner(user.id);
  if (!workshop) throw new TRPCError({ code: "FORBIDDEN", message: "El dashboard de inspecciones solo está disponible para talleres registrados o administradores." });
  return { isAdmin: false, workshop };
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie(COOKIE_NAME, { ...getSessionCookieOptions(ctx.req), maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  documents: router({
    upload: protectedProcedure.input(uploadSchema).mutation(async ({ ctx, input }) => {
      const encoded = input.dataUrl.split(",")[1];
      if (!encoded) throw new TRPCError({ code: "BAD_REQUEST", message: "Archivo inválido." });
      const extension = input.filename.split(".").pop()?.toLowerCase() || "bin";
      const safeName = `${randomUUID()}.${extension}`;
      const result = await storagePut(`usuarios/${ctx.user.id}/${input.category}/${safeName}`, Buffer.from(encoded, "base64"), input.mimeType);
      return result;
    }),
  }),
  marketplace: router({
    listVehicles: publicProcedure.query(() => db.listVehicles()),
    getVehicle: publicProcedure.input(z.object({ id: z.number().int().positive() })).query(({ input }) => db.getVehicleById(input.id)),
    publishVehicle: protectedProcedure.input(vehicleSchema).mutation(async ({ ctx, input }) => ({ id: await db.createVehicle(ctx.user.id, input) })),
  }),
  inspections: router({
    access: protectedProcedure.query(async ({ ctx }) => {
      const access = await getInspectorAccess(ctx.user);
      return { isAdmin: access.isAdmin, workshop: access.workshop ?? null };
    }),
    dashboardVehicles: protectedProcedure.query(async ({ ctx }) => {
      await getInspectorAccess(ctx.user);
      return db.listVehicles();
    }),
    listReports: protectedProcedure.query(async ({ ctx }) => {
      const access = await getInspectorAccess(ctx.user);
      return db.listInspectionReports(ctx.user.id, access.isAdmin);
    }),
    submit: protectedProcedure.input(inspectionSchema).mutation(async ({ ctx, input }) => {
      const access = await getInspectorAccess(ctx.user);
      const vehicle = await db.getPublishedVehicle(input.listingId);
      if (!vehicle) throw new TRPCError({ code: "NOT_FOUND", message: "El vehículo seleccionado no está disponible para revisión." });
      const reportInput = { ...input, vehicleLabel: `${vehicle.make} ${vehicle.model} ${vehicle.year}` };
      const id = await db.createInspection(ctx.user.id, reportInput, access.workshop?.id);
      await db.createNotification(vehicle.ownerId, "inspeccion", "Reporte de inspección disponible", `El vehículo ${reportInput.vehicleLabel} recibió un reporte de inspección verificable.`);
      return { id, vehicleLabel: reportInput.vehicleLabel };
    }),
  }),
  workshops: router({
    list: publicProcedure.query(() => db.listWorkshops()),
    register: protectedProcedure.input(workshopSchema).mutation(async ({ ctx, input }) => ({ id: await db.createWorkshop(ctx.user.id, input) })),
    setAvailability: protectedProcedure.input(z.object({ workshopId: z.number().int().positive(), weekday: z.number().int().min(0).max(6), startTime: z.string().regex(/^\d{2}:\d{2}$/), endTime: z.string().regex(/^\d{2}:\d{2}$/), isEnabled: z.boolean() })).mutation(async ({ ctx, input }) => {
      const workshop = await db.getWorkshop(input.workshopId);
      if (!workshop || workshop.ownerId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "No puedes editar este taller." });
      await db.setWorkshopAvailability(input.workshopId, input.weekday, input.startTime, input.endTime, input.isEnabled);
      return { success: true };
    }),
  }),
  appointments: router({
    request: protectedProcedure.input(appointmentSchema).mutation(async ({ ctx, input }) => {
      const workshop = await db.getWorkshop(input.workshopId);
      if (!workshop || !workshop.appointmentEnabled) throw new TRPCError({ code: "NOT_FOUND", message: "Este taller no está disponible para citas." });
      const requestedAt = new Date(input.appointmentAt);
      const availability = await db.getWorkshopAvailability(input.workshopId);
      const dayMatches = isWithinWorkshopAvailability(availability, requestedAt);
      if (!dayMatches) throw new TRPCError({ code: "BAD_REQUEST", message: "Elegí un horario habilitado por el taller." });
      if (await db.hasAppointmentConflict(input.workshopId, requestedAt)) throw new TRPCError({ code: "CONFLICT", message: "Este horario acaba de ser reservado. Elegí otro espacio." });
      const id = await db.createAppointment(ctx.user.id, input);
      await db.createNotification(workshop.ownerId, "cita", "Nueva solicitud de cita", appointmentMessage("solicitada", new Date(input.appointmentAt)));
      await db.createNotification(ctx.user.id, "cita", "Solicitud enviada", "Tu solicitud fue enviada al taller. Te avisaremos cuando sea confirmada.");
      return { id };
    }),
    updateStatus: protectedProcedure.input(z.object({ appointmentId: z.number().int().positive(), status: z.enum(["confirmada", "reprogramada", "cancelada"]), appointmentAt: z.number().int().positive().optional() })).mutation(async ({ ctx, input }) => {
      const appointment = await db.getAppointment(input.appointmentId);
      if (!appointment) throw new TRPCError({ code: "NOT_FOUND", message: "No encontramos la cita." });
      const workshop = await db.getWorkshop(appointment.workshopId);
      const isWorkshopOwner = workshop?.ownerId === ctx.user.id;
      const isCustomerCancellation = appointment.customerId === ctx.user.id && input.status === "cancelada";
      if (!workshop || (!isWorkshopOwner && !isCustomerCancellation)) throw new TRPCError({ code: "FORBIDDEN", message: "No puedes modificar esta cita." });
      await db.updateAppointmentStatus(input.appointmentId, input.status, input.appointmentAt);
      const when = new Date(input.appointmentAt ?? appointment.appointmentAt.getTime());
      const message = appointmentMessage(input.status, when);
      await db.createNotification(appointment.customerId, "cita", "Actualización de tu cita", message);
      await db.createNotification(workshop.ownerId, "cita", "Actualización de agenda", message);
      return { success: true };
    }),
  }),
  credit: router({
    mine: protectedProcedure.query(({ ctx }) => db.listCreditApplicationsForUser(ctx.user.id)),
    submit: protectedProcedure.input(creditSchema).mutation(async ({ ctx, input }) => {
      const id = await db.createCreditApplication(ctx.user.id, input);
      await db.createNotification(ctx.user.id, "credito", "Solicitud recibida", "Recibimos tu información. El estudio queda sujeto a revisión de la entidad financiera y de tu documentación.");
      return { id };
    }),
  }),
  promotions: router({
    preparePayPal: protectedProcedure.input(z.object({ vehicleId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const id = await db.createPromotionOrder(ctx.user.id, input.vehicleId);
      return { id, amountUsd: 50, status: "pendiente_configuracion_paypal" as const };
    }),
  }),
  notifications: router({
    mine: protectedProcedure.query(({ ctx }) => db.listNotifications(ctx.user.id)),
  }),
});

export type AppRouter = typeof appRouter;
