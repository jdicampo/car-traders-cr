import { ChevronDown, Filter, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearch } from "wouter";
import { PageHero } from "@/components/PageHero";
import { SiteFooter } from "@/components/SiteFooter";
import { VehicleCard, type VehiclePreview } from "@/components/VehicleCard";
import { trpc } from "@/lib/trpc";

const preview: VehiclePreview[] = [
  { id: 101, make: "Toyota", model: "RAV4 Hybrid", year: 2022, mileage: 42000, transmission: "Automática", location: "San José", priceCrc: 18500000, featured: true },
  { id: 102, make: "Mazda", model: "CX-5 Grand Touring", year: 2021, mileage: 51000, transmission: "Automática", location: "Heredia", priceCrc: 16950000 },
  { id: 103, make: "Hyundai", model: "Tucson GLS", year: 2022, mileage: 38000, transmission: "Automática", location: "Alajuela", priceCrc: 15990000 },
  { id: 104, make: "Honda", model: "CR-V Touring", year: 2020, mileage: 61000, transmission: "Automática", location: "Cartago", priceCrc: 15200000 },
  { id: 105, make: "Kia", model: "Sportage EX", year: 2021, mileage: 48000, transmission: "Automática", location: "San José", priceCrc: 14800000 },
  { id: 106, make: "Nissan", model: "X-Trail Exclusive", year: 2020, mileage: 58000, transmission: "Automática", location: "Heredia", priceCrc: 13900000 },
];

function toPreview(v: { id: number; make: string; model: string; year: number; mileage: number; transmission: string; location: string; priceCrc: number; isFeatured: boolean; imageUrls: string[] }): VehiclePreview { return { ...v, transmission: v.transmission === "automatica" ? "Automática" : "Manual", featured: v.isFeatured }; }

export default function Vehicles() {
  const searchQuery = new URLSearchParams(useSearch()).get("buscar") || "";
  const [query, setQuery] = useState(searchQuery);
  const [type, setType] = useState("Todos");
  const [openFilters, setOpenFilters] = useState(false); const [sort, setSort] = useState("relevancia");
  const { data, isLoading, isError } = trpc.marketplace.listVehicles.useQuery();
  const inventory = data?.length ? data.map(toPreview) : preview;
  const filtered = useMemo(() => inventory.filter(v => (`${v.make} ${v.model} ${v.location}`).toLowerCase().includes(query.toLowerCase()) && (type === "Todos" || v.model.toLowerCase().includes(type.toLowerCase()))).sort((a, b) => sort === "precio_asc" ? a.priceCrc - b.priceCrc : sort === "precio_desc" ? b.priceCrc - a.priceCrc : sort === "anio" ? b.year - a.year : Number(Boolean(b.featured)) - Number(Boolean(a.featured))), [inventory, query, type, sort]);
  return <div className="site-shell"><PageHero eyebrow="Comprar vehículos usados" title="Elegí con información a la vista." description="Explorá publicaciones y priorizá las que cuenten con respaldo documental e inspección verificable." /><main className="catalog-main container"><div className="catalog-toolbar"><div className="catalog-search"><Search size={19} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Marca, modelo o ubicación" /></div><button className="filter-button" onClick={() => setOpenFilters(!openFilters)}><SlidersHorizontal size={18} /> Filtros</button></div>{openFilters && <div className="filters-panel"><label>Tipo<select value={type} onChange={e => setType(e.target.value)}><option>Todos</option><option>SUV</option><option>Sedán</option><option>Pickup</option></select></label><label>Año<select defaultValue="all"><option value="all">Cualquier año</option><option>2024-2026</option><option>2020-2023</option><option>2015-2019</option></select></label><label>Presupuesto<select defaultValue="all"><option value="all">Cualquier precio</option><option>Hasta ₡10 M</option><option>₡10 M — ₡20 M</option><option>Más de ₡20 M</option></select></label></div>}<div className="catalog-meta"><span>{isLoading ? "Cargando inventario…" : `${filtered.length} vehículos para explorar`}</span><label className="sort-control">Ordenar <select value={sort} onChange={e => setSort(e.target.value)}><option value="relevancia">Por relevancia</option><option value="precio_asc">Menor precio</option><option value="precio_desc">Mayor precio</option><option value="anio">Más recientes</option></select><ChevronDown size={16} /></label></div>{isError && <div className="catalog-error">No se pudo consultar el inventario actual. Mostramos referencias visuales mientras el servicio se restablece.</div>}{!data?.length && <div className="data-notice"><Filter size={16} /> Estás viendo publicaciones de referencia mientras se aprueba el inventario real.</div>}<div className="vehicle-grid catalog-grid">{filtered.map(vehicle => <VehicleCard key={vehicle.id} vehicle={vehicle} preview={!data?.length} />)}</div>{filtered.length === 0 && <div className="empty-state"><h2>No encontramos coincidencias.</h2><p>Probá otra marca, modelo o eliminá algunos filtros.</p></div>}</main><SiteFooter /></div>;
}
