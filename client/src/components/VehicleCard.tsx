import { Gauge, GitCompareArrows, Heart, MapPin, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

export type VehiclePreview = { id: number; make: string; model: string; year: number; mileage: number; transmission: string; location: string; priceCrc: number; featured?: boolean; imageUrls?: string[] };

function price(value: number) { return new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", maximumFractionDigits: 0 }).format(value); }

export function VehicleCard({ vehicle, preview = false }: { vehicle: VehiclePreview; preview?: boolean }) {
  const image = vehicle.imageUrls?.[0] || "/manus-storage/car-traders-hero_780b44ff.jpg";
  return <article className="vehicle-card">
    <div className="vehicle-image-wrap">
      <img className="vehicle-image" src={image} alt={`${vehicle.make} ${vehicle.model}`} />
      <div className="vehicle-badges">{vehicle.featured && <span className="featured-pill">Destacado</span>}{preview && <span className="preview-pill">Vista previa</span>}</div>
      <button className="heart-button" aria-label="Guardar vehículo"><Heart size={19} /></button>
    </div>
    <div className="vehicle-content">
      <div className="vehicle-topline"><span>{vehicle.make}</span><span className="verified-mini"><ShieldCheck size={14} /> Verificable</span></div>
      <h3>{vehicle.model}</h3><p className="vehicle-price">{price(vehicle.priceCrc)}</p>
      <div className="vehicle-meta"><span><Gauge size={15} /> {new Intl.NumberFormat("es-CR").format(vehicle.mileage)} km</span><span><GitCompareArrows size={15} /> {vehicle.transmission}</span></div>
      <p className="vehicle-location"><MapPin size={15} /> {vehicle.location}</p>
      <Link className="card-link" href={`/vehiculos/${vehicle.id}`}>Ver detalle <span>→</span></Link>
    </div>
  </article>;
}
