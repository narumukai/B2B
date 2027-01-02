import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Services from "./pages/Services.jsx";
import Machines from "./pages/Machines.jsx";
import SellMachine from "./pages/SellMachine.jsx";
import PhoneVerify from "./pages/PhoneVerify.jsx";
import Admin from "./pages/Admin.jsx";
import MachineDetail from "./pages/MachineDetail.jsx";
import Help from "./components/Help.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/machines" element={<Machines />} />
          <Route path="/machines/:slug" element={<MachineDetail />} />
          <Route path="/verify" element={<PhoneVerify />} />
          <Route path="/admin" element={<Admin />} />
          <Route
            path="/sell"
            element={
              <RequireAuth>
                <SellMachine />
              </RequireAuth>
            }
          />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
      <Footer />
      <Help />
    </div>
  );
}