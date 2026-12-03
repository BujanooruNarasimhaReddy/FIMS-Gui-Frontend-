import React, { useState, useEffect } from 'react';
import Bsnlpic from '../Images/Pasted image.png';
 import { getWalleturl } from '../configloader';
 import { useLocation } from 'react-router-dom';
function Dashboard() {
  const [name, setName] = useState("");
 
  useEffect(() => {
    const firstName = localStorage.getItem("firstname");
    const cleanedName = firstName ? firstName.replace(/"/g, "") : "";
    setName(cleanedName);
  }, []);
  const location = useLocation();
   const [heading, setHeading] = useState('');
   const [balance, setBalance] = useState({
     prepaidBalance: '',
     cbpBalance: '',
   });
 
   const usermsidn = localStorage.getItem('ctopupmsisdn');
   const usermsidn1 = usermsidn ? usermsidn.replace(/"/g, '') : '';
   const category = localStorage.getItem('category');
       const [WalletUrl, setWalletUrl] = useState("");
    useEffect(() => {
       const fetchRouterUrl = async () => {
         try {
           const WalletUrl = await getWalleturl();
      setWalletUrl(WalletUrl);
     
         } catch (error) {
           console.error("Error fetching base URL:", error);
         }
       };
    
       fetchRouterUrl();
     }, []);
 
 
 
   useEffect(() => {
     if (usermsidn1) {
       handleSubmit();
     }
   }, [usermsidn1]);
 
   const handleSubmit = async () => {
     const OPTIONS = {
       method: 'GET',
       headers: { 'Content-Type': 'application/json' },
     };
 
     try {
       const response = await fetch(`${WalletUrl}/wallet-api/balance?msisdn=${usermsidn1}`, OPTIONS);
       const data = await response.json();
       console.log('Balance data:', data);
       if (data.status === 200) {
         setBalance(data.data);
       }
     } catch (error) {
       console.error('Error fetching balance:', error);
     }
   };
  return (

   
    <div className="fmis-dashboard-wrapper">
      <div className="fmis-dashboard-hero">
        <h1 className="fmis-dashboard-title">
          <span className="fmis-dash-navy">Hello {name || 'Test'} 👋 -</span>{' '}
          <span className="fmis-dash-orange">Welcome To FMIS GUI</span>
        </h1>
        <img className="fmis-dashboard-img" src={Bsnlpic} alt="BSNL Logo" />
      </div>
    </div>
  );
}
 
export default Dashboard;
 