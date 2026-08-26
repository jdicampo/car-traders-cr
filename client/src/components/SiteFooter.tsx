import { CarTradersBrand } from "./CarTradersBrand";

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div><CarTradersBrand inverted /><p>Un mercado vehicular pensado para avanzar con claridad, respaldo e información verificable.</p></div>
      <div className="footer-links"><span>Compra segura</span><span>Inspección verificada</span><span>Financiamiento</span><span>Talleres aliados</span></div>
      <div className="footer-contact"><strong>¿Necesitás ayuda?</strong><a href="tel:+50640001234">+506 4000 1234</a><a href="mailto:hola@cartraders.cr">hola@cartraders.cr</a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Car Traders Costa Rica</span><span>Privacidad · Términos · Uso responsable de datos</span></div>
  </footer>;
}
