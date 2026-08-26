import { z } from "zod";

export const vehicleSchema = z.object({
  make: z.string().min(2).max(64),
  model: z.string().min(1).max(80),
  year: z.number().int().min(1980).max(new Date().getFullYear() + 1),
  mileage: z.number().int().min(0).max(2_000_000),
  color: z.string().min(2).max(32),
  fuel: z.enum(["gasolina", "diesel", "hibrido", "electrico"]),
  transmission: z.enum(["automatica", "manual"]),
  bodyType: z.string().min(2).max(40),
  location: z.string().min(2).max(120),
  priceCrc: z.number().int().min(1),
  description: z.string().min(20).max(2_000),
  imageUrls: z.array(z.string().max(512)).max(24).default([]),
});

export const inspectionSchema = z.object({
  listingId: z.number().int().positive().optional(),
  vehicleLabel: z.string().min(3).max(160),
  vin: z.string().min(6).max(32),
  plate: z.string().min(3).max(16),
  odometer: z.number().int().min(0),
  inspectionDate: z.number().int().positive(),
  mechanicName: z.string().min(3).max(160),
  overallStatus: z.enum(["aprobado", "requiere_atencion", "no_recomendado"]),
  checklist: z.record(z.string(), z.enum(["ok", "atencion", "critico", "no_aplica"])),
  notes: z.string().max(4_000).default(""),
  imageUrls: z.array(z.string().max(512)).default([]),
});

export const workshopSchema = z.object({
  workshopName: z.string().min(3).max(160),
  contactName: z.string().min(3).max(160),
  phone: z.string().min(8).max(24),
  email: z.string().email().max(320),
  location: z.string().min(5).max(300),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  photoUrl: z.string().max(512).optional(),
  description: z.string().max(1_000).default(""),
});

export const appointmentSchema = z.object({
  workshopId: z.number().int().positive(),
  listingId: z.number().int().positive().optional(),
  appointmentAt: z.number().int().positive(),
  notes: z.string().max(600).default(""),
});

export const creditSchema = z.object({
  listingId: z.number().int().positive().optional(),
  fullName: z.string().min(5).max(180),
  idNumber: z.string().min(6).max(32),
  phone: z.string().min(8).max(24),
  email: z.string().email().max(320),
  employmentType: z.enum(["asalariado", "independiente", "pensionado"]),
  employer: z.string().min(2).max(180),
  monthlyIncome: z.number().int().min(1),
  requestedAmount: z.number().int().min(1),
  termMonths: z.number().int().min(12).max(96),
  consentCreditCheck: z.literal(true),
  sugefAuthorizationUrl: z.string().max(512).optional(),
  idCardUrl: z.string().max(512).optional(),
  incomeProofUrl: z.string().max(512).optional(),
});

export type VehicleInput = z.infer<typeof vehicleSchema>;
export type InspectionInput = z.infer<typeof inspectionSchema>;
export type WorkshopInput = z.infer<typeof workshopSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type CreditInput = z.infer<typeof creditSchema>;

export const inspectionItems = [
  "Identificación VIN y placa",
  "Carrocería y pintura",
  "Chasis y corrosión inferior",
  "Motor y sistema de enfriamiento",
  "Transmisión y tracción",
  "Frenos, dirección y suspensión",
  "Llantas y alineación",
  "Luces y sistema eléctrico",
  "Aire acondicionado y accesorios",
  "Prueba de ruta y seguridad",
] as const;

export function appointmentMessage(status: "solicitada" | "confirmada" | "reprogramada" | "cancelada", when: Date) {
  const timestamp = new Intl.DateTimeFormat("es-CR", { dateStyle: "long", timeStyle: "short" }).format(when);
  const verbs = {
    solicitada: "Se solicitó una cita de inspección",
    confirmada: "Tu cita de inspección fue confirmada",
    reprogramada: "Tu cita de inspección fue actualizada",
    cancelada: "Tu cita de inspección fue cancelada",
  };
  return `${verbs[status]} para ${timestamp}.`;
}

export function isWithinWorkshopAvailability(slots: Array<{ weekday: number; startTime: string; endTime: string }>, appointmentAt: Date) {
  const localTime = appointmentAt.toISOString().slice(11, 16);
  return slots.some(slot => slot.weekday === appointmentAt.getUTCDay() && localTime >= slot.startTime && localTime < slot.endTime);
}
