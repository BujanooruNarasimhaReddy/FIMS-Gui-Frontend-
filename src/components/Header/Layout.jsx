import React, { useState } from "react";
import MobileHeader from "./MobileHeader";
import MobileSidebar from "./MobileSidebar";

const MobileLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <MobileHeader onMenuClick={() => setSidebarOpen(true)} />
      <MobileSidebar
        isOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />
      {children}
    </>
  );
};

export default MobileLayout;
