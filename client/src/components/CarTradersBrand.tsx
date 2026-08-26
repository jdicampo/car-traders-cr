import { Link } from "wouter";

export function CarTradersBrand({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="Car Traders, inicio">
      <img src="/manus-storage/car-traders-logo_afd7c92c.png" alt="Símbolo Car Traders" className="brand-mark" />
      <span className={inverted ? "brand-type brand-type-inverted" : "brand-type"}>
        <strong>CAR</strong> TRADERS
      </span>
    </Link>
  );
}
