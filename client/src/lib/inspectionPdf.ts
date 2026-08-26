import { jsPDF } from "jspdf";

type InspectionPdfData = {
  id: number;
  vehicleLabel: string;
  vin: string;
  plate: string;
  odometer: number;
  inspectionDate: Date | string;
  mechanicName: string;
  overallStatus: "aprobado" | "requiere_atencion" | "no_recomendado";
  checklist: Record<string, string>;
  notes: string;
};

const statusLabel = { aprobado: "Aprobado", requiere_atencion: "Requiere atención", no_recomendado: "No recomendado" };
const checkLabel: Record<string, string> = { ok: "Correcto", atencion: "Atención", critico: "Crítico", no_aplica: "No aplica" };

export function downloadInspectionPdf(report: InspectionPdfData) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 17;
  let y = 20;
  const write = (text: string, size = 10, color: [number, number, number] = [34, 57, 58]) => {
    pdf.setFontSize(size); pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(text || "—", 175);
    pdf.text(lines, margin, y); y += lines.length * (size * 0.52) + 2;
  };
  const pageBreak = (required = 16) => { if (y > 280 - required) { pdf.addPage(); y = 20; } };
  pdf.setFillColor(15, 60, 67); pdf.rect(0, 0, 210, 38, "F");
  pdf.setTextColor(255, 255, 255); pdf.setFontSize(20); pdf.text("CAR TRADERS", margin, 17);
  pdf.setFontSize(9); pdf.text("REPORTE DE INSPECCIÓN VEHICULAR", margin, 26);
  y = 49; write(`Reporte #${report.id}  ·  Estado general: ${statusLabel[report.overallStatus]}`, 13, [9, 116, 91]);
  write(`Vehículo: ${report.vehicleLabel}`, 14, [16, 43, 52]);
  write(`VIN / Chasis: ${report.vin}     |     Placa: ${report.plate}`, 10);
  write(`Kilometraje observado: ${new Intl.NumberFormat("es-CR").format(report.odometer)} km`, 10);
  write(`Mecánico responsable: ${report.mechanicName}`, 10);
  write(`Fecha de inspección: ${new Intl.DateTimeFormat("es-CR", { dateStyle: "long" }).format(new Date(report.inspectionDate))}`, 10);
  y += 4; pdf.setDrawColor(208, 220, 214); pdf.line(margin, y, 193, y); y += 9;
  write("Puntos de revisión", 14, [16, 43, 52]);
  Object.entries(report.checklist).forEach(([item, status]) => { pageBreak(); pdf.setFillColor(status === "ok" ? 228 : status === "atencion" ? 252 : 248, status === "ok" ? 243 : status === "atencion" ? 239 : 228, status === "ok" ? 235 : status === "atencion" ? 213 : 226); pdf.roundedRect(margin, y - 4, 176, 8, 1, 1, "F"); write(`${item}: ${checkLabel[status] ?? status}`, 9); });
  pageBreak(34); y += 5; write("Notas y hallazgos", 14, [16, 43, 52]); write(report.notes || "Sin observaciones adicionales registradas.", 10);
  pageBreak(20); y += 8; pdf.setDrawColor(208, 220, 214); pdf.line(margin, y, 193, y); y += 7; write("Este documento describe el estado observado en la fecha de inspección. No constituye garantía de condición o rendimiento futuro.", 8, [93, 111, 108]);
  pdf.save(`car-traders-reporte-${report.id}.pdf`);
}
