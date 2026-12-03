import React, { useState,useEffect } from 'react';
import {getWalleturl} from '../configloader'

import '../SelfCare/CreateDealer.css';

const All = () => {
  const [showPopup1, setShowPopup1] = useState(false);
  const [dealerAll, setDealerAll] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const[showPopup2,setShowPopup2] = useState(false);
  const[dealer1,setDealer1]= useState("");
  const usermsidn = localStorage.getItem("ctopupmsisdn");
  let usermsisdn1 ='';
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
     }, [WalletUrl]);
 
if (usermsidn) {
  usermsisdn1 = usermsidn.replace(/"/g, '');
}

  const itemsPerPage = 30;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const filteredDealers = dealerAll.filter(dealer =>
  
    (typeof dealer['Agent Msisdn'] === 'string' && dealer['Agent Msisdn'].toLowerCase().includes(searchTerm.toLowerCase()))

  );

  const currentItems = filteredDealers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredDealers.length / itemsPerPage);

  const handlePageChange = (page) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };


  
const handleOkPopup1 = () => {
  window.location.reload('');

}

  const handleClick = async (event) => {
    event.preventDefault();
    const OPTIONS = {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    };

    try {
      const response = await fetch(
        `${WalletUrl}/wallet-api/walletCheckchain?src_msisdn=${usermsisdn1}`,
        OPTIONS
      );
      const data = await response.json();
      setDealerAll(data.data || []);
      console.log(data.data)
      if (data.status === 200) {
        setShowPopup1(true);
      }
      else {
        setDealer1(data.message)
        setShowPopup2(true);
      
      }
    } catch (error) {
      console.error("Error fetching circles:", error);
    }
  };

  const exportToCSV = () => {
    const headers = ['S.NO', 'Agent Name', 'Agent Type', 'Agent Msisdn', 'Ctopup Stock','Cbp Stock'];
    const rows = dealerAll.map((item, index) => [
      index + 1,
      item['agentname'],
      item['agenttype'],
      item['agentmsisdn'],
      item['ctopupstock'],
      item['cbpstock']
    ]);

    let csvContent = headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("Download", "Dealers_StockData.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link); 
  };

  return (
    <div>
      <button className='border-0 rounded px-2 py-1 text-white ' style={{ fontSize: '0.9rem' }} type='button'
        onClick={handleClick}>
        Chain Balances
      </button>
      <div>
        
      </div>
      {showPopup2 && (
          <div className="popup mt-4"  style={{width:'320px',}}>
            <div className="popup-content  d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 60px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
              <p>{dealer1}</p>
              <button
                className='border-0 rounded text-white m-3 '
                onClick={handleOkPopup1}>OK</button>
            </div>
          </div>
        )}
          {showPopup1 && (
        <div className='top-export'>
          <div className='row justify-content-center align-items-center'>
            <div className='col-auto'>
              <button
                className='border-0 rounded px-2 py-1 text-white m-1 mt-2'
                style={{ fontSize: '0.9rem' }}
                type='button'
                onClick={exportToCSV}
              >
                Export to CSV
              </button>
            </div>
          </div>
        </div>
      )}


    
    </div>
  );
};

export default All;
