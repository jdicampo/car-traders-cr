import { Menu, X, Bell, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { CarTradersBrand } from "./CarTradersBrand";

const navItems = [
  ["Comprar", "/vehiculos"],
  ["Vender", "/vender"],
  ["Inspecciones", "/inspecciones"],
  ["Talleres", "/talleres"],
  ["Soy taller", "/talleres/registro"],
  ["Financiamiento", "/credito"],
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false); const [showNotifications, setShowNotifications] = useState(false);
  const [location] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { data: notifications } = trpc.notifications.mine.useQuery(undefined, { enabled: isAuthenticated });
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <CarTradersBrand />
        <nav className="desktop-nav" aria-label="Navegación principal">
          {navItems.map(([label, href]) => <Link key={href} href={href} className={location === href ? "nav-link active" : "nav-link"}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          <a href="tel:+50640001234" className="header-phone">+506 4000 1234</a>
          {isAuthenticated ? (
            <div className="account-menu">
              <div className="notification-menu"><button className="notification-trigger" onClick={() => setShowNotifications(!showNotifications)} aria-label="Notificaciones"><Bell size={18} />{Boolean(notifications?.length) && <span />}</button>{showNotifications && <div className="notification-popover"><strong>Actualizaciones</strong>{notifications?.length ? notifications.slice(0, 5).map(notification => <div key={notification.id}><b>{notification.title}</b><p>{notification.content}</p></div>) : <p>No tenés notificaciones nuevas.</p>}</div>}</div>
              <button className="account-button" onClick={() => logout()} title="Cerrar sesión">{user?.name?.split(" ")[0] || "Mi cuenta"}<ChevronDown size={15} /></button>
            </div>
          ) : <button className="login-button" onClick={() => startLogin()}>Ingresar</button>}
          <button aria-label={open ? "Cerrar menú" : "Abrir menú"} className="menu-button" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && <nav className="mobile-nav" aria-label="Navegación móvil">
        {navItems.map(([label, href]) => <Link onClick={() => setOpen(false)} key={href} href={href} className="mobile-nav-link">{label}</Link>)}
        <button onClick={() => startLogin()} className="mobile-login">Ingresar a mi cuenta</button>
      </nav>}
    </header>
  );
}
