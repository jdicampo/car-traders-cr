import { FileCheck2, LockKeyhole, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { PageHero } from "@/components/PageHero";
import { SiteFooter } from "@/components/SiteFooter";
export default function Inspection() {
  return <div className="site-shell"><PageHero eyebrow="Inspección verificada" title="Información técnica que se puede revisar." description="Los reportes se elaboran desde el dashboard de talleres, con acceso autenticado y vinculados a un vehículo publicado." /><main className="inspection-public container"><section className="inspection-intro"><FileCheck2 /><div><h2>Reporte de condición vehicular</h2><p>La revisión organiza identificación, carrocería, sistemas mecánicos, seguridad y evidencia fotográfica. El informe documenta el estado observado en la fecha de inspección.</p></div></section><div className="inspection-public-grid"><article><ShieldCheck /><h3>Para compradores y vendedores</h3><p>Consultá información de inspección cuando esté disponible para un vehículo y tomá decisiones con mayor contexto.</p></article><article><LockKeyhole /><h3>Para talleres autorizados</h3><p>Ingresá con tu cuenta de Google de Manus para seleccionar vehículos publicados, completar la revisión y descargar el PDF.</p><Link href="/talleres/dashboard" className="primary-button">Ir al dashboard de talleres</Link></article></div></main><SiteFooter /></div>;
}
