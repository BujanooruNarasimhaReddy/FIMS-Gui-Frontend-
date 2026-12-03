import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import image3 from "../Images/Bsnllogo.png";
import image2 from "../Images/pyrologo.png";

function MobileHeader({ onMenuClick }) {
  return (
    <div className="d-flex d-md-none justify-content-between align-items-center px-3 py-2 shadow-sm">
      
      {/* Hamburger */}
      <FontAwesomeIcon
        icon={faBars}
        size="lg"
        onClick={onMenuClick}
        style={{ cursor: "pointer" }}
      />

      <img src={image3} height="28" alt="Pyro" />
      <img src={image2} height="34" alt="BSNL" />
    </div>
  );
}

export default MobileHeader;
