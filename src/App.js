import React, { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import "./App.css";
import Header from "./components/Header/Header";
import Sidebar from "./components/Sidebar/Sidebar";
import Dashboard from "./components/Dashboard/Dashboard";
import SalesReports from "./components/Reports/SalesReports";
import Transactionstatus from "./components/SelfCare/Transactionstatus";
import Dealerwalletstock from "./components/SelfCare/Dealerwalletstock";
import DealerMpinReset from "./components/SelfCare/DealerMpinReset";
import Recharge from "./components/Recharge/Recharge";
import Ctopuplogin from "./components/Loginpage/CtopupLogin";
import CommissionReports from "./components/Reports/CommissionReports";
import StockReports from "./components/Reports/StockReports";
import Changempin from "./components/Reports/Changempin";
import FranchiseCommission from "./components/SelfCare/FranchiseCommission";
import SubHeader from "./components/Header/SubHeader";
import ChatPopup from "./components/Chatbox/ChatPopup";
import SimRequestInfo from "./Sim/SimRequestInfo";
import SimInventory from "./Sim/SimInventory";
import VanitySale from "./Sim/VanitySale";
import RegisterAutoRefill from "./Sim/RegisterAutoRefill";
import LowBalanceReport from "./components/Reports/LowBalanceReport";
import StockPurchase from "./components/Wallet/StockPurchase";
import StatusCheck from "./components/Wallet/StockCheck";
import PaymentReceipt from "./components/Wallet/PaymentReceipt";
import Forgotpassword from "./components/Loginpage/Forgotpassword";
import Choosenum from "./components/ChooseUrNum/Choosenum";
import MobileSidebar from "./components/Sidebar/MobileSidebar";
import MobileHeader from "./components/Header/Mobileheader";
import DifferApprovals from "./components/CommissionApprovals/DifferApprovals";
import MnpApprovals from "./components/CommissionApprovals/MnpApprovals";
import Frcstv from "./components/CommissionApprovals/Frcstv";
import Simupgrade from "./components/CommissionApprovals/Simupgrade";
import Cbp from "./components/CommissionApprovals/Cbp";
import CAF from './components/CommissionApprovals/CAF';
import FOS from './components/CommissionApprovals/FOS';
import Footer from "./components/Footer/Footer";

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ✅ Check login state once
  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    setIsLoggedIn(loggedIn === "true");
  }, []);
  console.log(isLoggedIn);

  // ✅ Idle timeout
  // useEffect(() => {
  //   if (!isLoggedIn) return;

  //   let idleTime = 0;

  //   const resetIdleTime = () => {
  //     idleTime = 0;
  //   };

  //   // Add listeners once
  //   window.addEventListener('mousemove', resetIdleTime);
  //   window.addEventListener('mousedown', resetIdleTime);
  //   window.addEventListener('keypress', resetIdleTime);
  //   window.addEventListener('scroll', resetIdleTime);
  //   window.addEventListener('touchstart', resetIdleTime);

  //   const idleInterval = setInterval(() => {
  //     idleTime++;
  //     if (idleTime > 5 * 60) { // 5 minutes
  //       localStorage.removeItem("isLoggedIn");
  //       window.location.href = "/";
  //     }
  //   }, 1000);

  //   return () => {
  //     clearInterval(idleInterval);
  //     window.removeEventListener('mousemove', resetIdleTime);
  //     window.removeEventListener('mousedown', resetIdleTime);
  //     window.removeEventListener('keypress', resetIdleTime);
  //     window.removeEventListener('scroll', resetIdleTime);
  //     window.removeEventListener('touchstart', resetIdleTime);
  //   };
  // }, [isLoggedIn]);

  // 🔒 Disable Inspect Element / View Source / DevTools
  useEffect(() => {
    const disableRightClick = (e) => e.preventDefault();
    document.addEventListener("contextmenu", disableRightClick);

    const blockKeys = (e) => {
      if (
        e.keyCode === 123 || // F12
        (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74)) || // Ctrl+Shift+I / Ctrl+Shift+J
        (e.ctrlKey && e.keyCode === 85) // Ctrl + U
      ) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener("keydown", blockKeys);

    return () => {
      document.removeEventListener("contextmenu", disableRightClick);
      document.removeEventListener("keydown", blockKeys);
    };
  }, []);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  // Synchronize Dark / Light mode across the entire portal
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('fmis_theme') || 'light';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('fmis_theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <BrowserRouter>
      {isLoggedIn ? (
        <div className="fmis-app-shell" data-theme={theme}>
          {/* Responsive Header for all devices */}
          <Header
            toggleSidebar={toggleSidebar}
            isSidebarOpen={isSidebarOpen}
            theme={theme}
            toggleTheme={toggleTheme}
          />

          {/* Offcanvas Drawer for Mobile & Tablet screens */}
          <MobileSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

          <div className="fmis-app-body">
            {/* Desktop & Laptop Fixed Sidebar */}
            <aside className="fmis-app-sidebar-wrap">
              <Sidebar />
            </aside>

            {/* Main Content Column (starts AFTER the sidebar!) */}
            <div className="fmis-app-main-column">
              {/* Only this body content viewport scrolls! */}
              <main className="fmis-app-scroll-body">
                <SubHeader />
                <div className="fmis-app-page-container">
                  <Routes>
                    <Route path="/Dashboard" element={<Dashboard />} />
                    <Route path="/SalesReports" element={<SalesReports />} />
                    <Route
                      path="/CommissionReports"
                      element={<CommissionReports />}
                    />
                    <Route path="/StockReports" element={<StockReports />} />
                    <Route
                      path="/TransactionStatus"
                      element={<Transactionstatus />}
                    />
                    <Route
                      path="/Dealerwalletstock"
                      element={<Dealerwalletstock />}
                    />
                    <Route
                      path="/DealerMpinReset"
                      element={<DealerMpinReset />}
                    />
                    <Route
                      path="/FranchiseCommission"
                      element={<FranchiseCommission />}
                    />
                    <Route path="/Recharge" element={<Recharge />} />
                    <Route path="/Changempin" element={<Changempin />} />
                    <Route path="/SimRequestInfo" element={<SimRequestInfo />} />
                    <Route path="/StockCheck" element={<StatusCheck />} />
                    <Route path="/Choosenum" element={<Choosenum />} />
                    <Route path="/SimInventory" element={<SimInventory />} />
                    <Route path="/VanitySale" element={<VanitySale />} />
                    <Route
                      path="/LowBalanceReport"
                      element={<LowBalanceReport />}
                    />
                    <Route path="/CAF" element={<CAF />} />
                    <Route
                      path="/RegisterAutoRefill"
                      element={<RegisterAutoRefill />}
                    />
                    <Route path="/StockPurchase" element={<StockPurchase />} />
                    <Route path="/PaymentReceipt" element={<PaymentReceipt />} />
                    <Route
                      path="/DifferApprovals"
                      element={<DifferApprovals />}
                    />
                    <Route path="/MnpApprovals" element={<MnpApprovals />} />
                    <Route path="/Frcstv" element={<Frcstv />} />
                    <Route path="/Simupgrade" element={<Simupgrade />} />
                    <Route path="/Cbp" element={<Cbp />} />
                    <Route path="/FOS" element={<FOS />} />
                    <Route path="/" element={<Navigate to="/Dashboard" />} />
                  </Routes>
                </div>
              </main>

              {/* Fixed Footer: Pinned at bottom, starting horizontally AFTER sidebar */}
              <Footer />
            </div>
          </div>
        </div>
      ) : (
        <div>
          <Routes>
            <Route path="/" element={<Ctopuplogin />} />
            <Route path="/Forgotpassword" element={<Forgotpassword />} />
            <Route path="/ForgotPassword" element={<Forgotpassword />} />
          </Routes>
        </div>
      )}
    </BrowserRouter>
  );
};

export default App;
