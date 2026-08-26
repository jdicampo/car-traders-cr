import { ArrowRight, BadgeCheck, CarFront, CheckCircle2, ChevronRight, CircleDollarSign, FileCheck2, Search, ShieldCheck, Wrench } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { CarTradersBrand } from "@/components/CarTradersBrand";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { VehicleCard, type VehiclePreview } from "@/components/VehicleCard";

const previewVehicles: VehiclePreview[] = [
  { id: 1, make: "Toyota", model: "RAV4 Hybrid", year: 2022, mileage: 42000, transmission: "Automática", location: "San José", priceCrc: 18500000, featured: true },
  { id: 2, make: "Mazda", model: "CX-5 Grand Touring", year: 2021, mileage: 51000, transmission: "Automática", location: "Heredia", priceCrc: 16950000 },
  { id: 3, make: "Hyundai", model: "Tucson GLS", year: 2022, mileage: 38000, transmission: "Automática", location: "Alajuela", priceCrc: 15990000 },
];

const intentCards = [
  { icon: Search, title: "Encontrá tu próximo auto", text: "Explorá opciones con información clara y una inspección que podés revisar.", cta: "Ver vehículos", href: "/vehiculos", tone: "cream" },
  { icon: CircleDollarSign, title: "Vendé con respaldo", text: "Publicá tu vehículo y elegí cuándo avanzar con una inspección profesional.", cta: "Publicar vehículo", href: "/vender", tone: "emerald" },
  { icon: FileCheck2, title: "Financiá con orden", text: "Centralizá requisitos y documentos para enviar tu solicitud de crédito.", cta: "Solicitar crédito", href: "/credito", tone: "navy" },
];

export default function Home() {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const submitSearch = (event: React.FormEvent) => { event.preventDefault(); navigate(`/vehiculos?buscar=${encodeURIComponent(query)}`); };
  return <div className="site-shell"><SiteHeader />
    <main>
      <section className="home-hero">
        <img src="/manus-storage/car-traders-hero_780b44ff.jpg" alt="Vehículo en una ruta de Costa Rica" className="home-hero-image" />
        <div className="home-hero-overlay" />
        <div className="container hero-content">
          <div className="hero-copy"><p className="eyebrow light"><span className="pulse-dot" /> Mercado vehicular en Costa Rica</p><h1>Tu próximo auto.<br /><em>Con más claridad.</em></h1><p className="hero-description">Comprar, vender e inspeccionar vehículos debería sentirse seguro desde el primer paso.</p></div>
          <form className="hero-search" onSubmit={submitSearch}>
            <div className="search-heading"><Search size={19} /><span>¿Qué auto estás buscando?</span></div>
            <div className="search-fields"><label><span>Marca o modelo</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Ej. Toyota RAV4" /></label><label className="search-select"><span>Tipo</span><select defaultValue="todos"><option value="todos">Todos</option><option>SUV</option><option>Sedán</option><option>Pickup</option><option>Hatchback</option></select></label><button aria-label="Buscar vehículos" type="submit"><Search size={21} /></button></div>
            <div className="search-quick"><span>Explorar:</span>{["SUV", "Automáticos", "Híbridos", "Menos de ₡15M"].map(item => <button type="button" key={item} onClick={() => { setQuery(item); navigate(`/vehiculos?buscar=${encodeURIComponent(item)}`); }}>{item}</button>)}</div>
          </form>
        </div>
        <div className="hero-trustbar"><div className="container"><span><ShieldCheck /> Información centralizada</span><span><BadgeCheck /> Inspecciones documentadas</span><span><CheckCircle2 /> Citas con talleres</span></div></div>
      </section>

      <section className="intent-section container"><div className="section-heading split-heading"><div><span className="eyebrow">Una sola ruta, a tu manera</span><h2>Elegí cómo querés avanzar.</h2></div><p>Car Traders reúne las decisiones importantes de una transacción vehicular en una experiencia simple y trazable.</p></div><div className="intent-grid">{intentCards.map(({ icon: Icon, title, text, cta, href, tone }) => <Link className={`intent-card ${tone}`} key={title} href={href}><Icon strokeWidth={1.75} /><div><h3>{title}</h3><p>{text}</p></div><span className="intent-link">{cta} <ArrowRight size={17} /></span></Link>)}</div></section>

      <section className="inventory-section"><div className="container"><div className="section-heading inventory-heading"><div><span className="eyebrow">Inventario con prioridad en la información</span><h2>Autos que vale la pena conocer.</h2></div><Link href="/vehiculos" className="text-link">Ver todos los vehículos <ArrowRight size={17} /></Link></div><p className="preview-note">La vista previa muestra el formato de publicación. El inventario real aparece al aprobarse las publicaciones.</p><div className="vehicle-grid">{previewVehicles.map(vehicle => <VehicleCard key={vehicle.id} vehicle={vehicle} preview />)}</div></div></section>

      <section className="verification-section"><div className="container verification-grid"><div className="verification-copy"><span className="eyebrow light">Transparencia que se puede revisar</span><h2>Antes de comprar, conocé lo que importa.</h2><p>El reporte de inspección organiza el estado de motor, transmisión, frenos, chasis, carrocería y sistemas clave con evidencia fotográfica.</p><Link href="/inspecciones" className="light-outline-button">Conocer el reporte <ArrowRight size={18} /></Link></div><div className="report-card"><div className="report-card-head"><div className="report-mark"><FileCheck2 /></div><div><span>REPORTE VERIFICADO</span><strong>Inspección 360°</strong></div><BadgeCheck className="report-verified" /></div><div className="report-lines">{["Motor y enfriamiento", "Frenos y suspensión", "Chasis y carrocería", "Eléctrico y accesorios"].map((item, index) => <div key={item}><span>{item}</span><span className={index === 2 ? "status-attention" : "status-ok"}>{index === 2 ? "Atención" : "Revisado"}</span></div>)}</div><div className="report-foot">Fotos de respaldo y dictamen del mecánico</div></div></div></section>

      <section className="how-section container"><div className="section-heading"><span className="eyebrow">Diseñado para que avances sin perder el control</span><h2>Así funciona Car Traders.</h2></div><div className="steps-grid"><div><span className="step-number">01</span><CarFront /><h3>Explorá o publicá</h3><p>Buscá por tipo, marca o presupuesto; o registrá los datos base de tu propio vehículo.</p></div><div><span className="step-number">02</span><Wrench /><h3>Verificá con un taller</h3><p>Elegí un taller, consultá ubicación y solicitá una cita para la revisión.</p></div><div><span className="step-number">03</span><ShieldCheck /><h3>Decidí con respaldo</h3><p>Revisá el informe, reuní documentación financiera y avanzá cuando estés listo.</p></div></div></section>

      <section className="cta-strip"><div className="container"><div><span className="eyebrow light">¿Listo para empezar?</span><h2>Tu vehículo tiene una próxima historia.</h2></div><Link href="/vender" className="cta-button">Publicar mi vehículo <ChevronRight size={18} /></Link></div></section>
    </main><SiteFooter /></div>;
}
