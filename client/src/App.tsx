import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Credit from "./pages/Credit";
import Home from "./pages/Home";
import Inspection from "./pages/Inspection";
import NotFound from "./pages/NotFound";
import SellVehicle from "./pages/SellVehicle";
import Vehicles from "./pages/Vehicles";
import VehicleDetail from "./pages/VehicleDetail";
import WorkshopDashboard from "./pages/WorkshopDashboard";
import WorkshopRegistration from "./pages/WorkshopRegistration";
import Workshops from "./pages/Workshops";

function Router() { return <Switch>
  <Route path="/" component={Home} />
  <Route path="/vehiculos/:id" component={VehicleDetail} />
  <Route path="/vehiculos" component={Vehicles} />
  <Route path="/vender" component={SellVehicle} />
  <Route path="/inspecciones" component={Inspection} />
  <Route path="/talleres" component={Workshops} />
  <Route path="/talleres/registro" component={WorkshopRegistration} />
  <Route path="/talleres/dashboard" component={WorkshopDashboard} />
  <Route path="/credito" component={Credit} />
  <Route path="/404" component={NotFound} />
  <Route component={NotFound} />
</Switch>; }

export default function App() { return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>; }
