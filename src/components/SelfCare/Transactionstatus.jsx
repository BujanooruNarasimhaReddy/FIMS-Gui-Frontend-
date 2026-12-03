import React, { useState ,useEffect} from 'react';
// import { Baseurl } from '../Baseurl';
import '../SelfCare/Dealerstatus.css';
import { getRouterUrl } from '../configloader';
const Transactionstatus = () => {
  const [transaction, setTransaction] = useState(null);
  const [transactionId, settransactionId] = useState('');
  const [msisdn, setMsisdn] = useState('');
  const [wallet_type, setwallet_type] = useState('');
  const [errors, setErrors] = useState({});
  const [showTable1, setShowTable1] = useState(false);
  const [showTable2, setShowTable2] = useState(false);
  const [showTable3, setShowTable3] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
    const [showTransId, setShowTransId] = useState(false);
      const [showMsisdn, setShowMsisdn] = useState(false);
   
  const [message, setMessage] = useState("");
 

  const [currentPage, setCurrentPage] = useState(1);
const itemsPerPage = 15;

const lastIndex = currentPage * itemsPerPage;
const firstIndex = lastIndex - itemsPerPage;
const currentData = Array.isArray(transaction) ? transaction.slice(firstIndex, lastIndex) : [];


  const handleClick = () => {
    window.location.reload();
  };

  
const [routerUrl, setRouterUrl] = useState("");
   
    
    
      useEffect(() => {
        const fetchRouterUrl = async () => {
          try {
            const url = await getRouterUrl();
            setRouterUrl(url);
          
          } catch (error) {
            console.error("Error fetching base URL:", error);
          }
        };
     
        fetchRouterUrl();
      }, []);
  const usermsidn = localStorage.getItem('ctopupmsisdn');
  let usermsisdn1 = '';
  if (usermsidn) {
    usermsisdn1 = usermsidn.replace(/"/g, '');
  }

  const handleTransaction = (e) => {
    const { value } = e.target;
    let processedValue = value.replace(/\D/g, "").slice(0, 10);
    settransactionId(processedValue);
    setErrors({ ...errors, transactionId: '' });
  };
    const handleMsisdn = (e) => {
    const { value } = e.target;
    let processedValue = value.replace(/\D/g, "").slice(0, 10);
    setMsisdn(processedValue);
    setErrors({ ...errors, msisdn: '' });
  };
  

  const handleChange1 = (e) => {
    setTransaction(null);
    const { value } = e.target;
    setwallet_type(value);
    setErrors({ ...errors, wallet_type: '' });
  };

  const hamdleRequestChange = (e) => {
      setTransaction(null);
    const { value } = e.target;
   if (value == 1){
    setMsisdn("");
setShowTransId(true);
setShowMsisdn(false);
   }
   else if (value == 2) {
    settransactionId("");
setShowMsisdn(true);
setShowTransId(false);
   }
   else {
setShowMsisdn(false);
setShowTransId(false);
   }
    setErrors({ ...errors, wallet_type: '' });
  };

  

  const handleOkPopup = () => {
    window.location.reload("");
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    let formIsValid = true;
    const newErrors = {};


// Accept ANY ONE: transactionId or msisdn
if (!transactionId && !msisdn) {
  newErrors.transactionId = "Enter Transaction ID or MSISDN";
  newErrors.msisdn = "Enter Transaction ID or MSISDN";
  formIsValid = false;
}

if (!wallet_type) {
  newErrors.wallet_type = "Transaction Type is Required";
  formIsValid = false;
}

setErrors(newErrors);

if (!formIsValid) {
  return;
}

const OPTIONS = {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    wallet_type,
    transactionId,
    msisdn,
    src_msisdn:usermsisdn1
  }),
};

try {
  const response = await fetch(
    `${routerUrl}/ctopup-franchise-gui/chainTransactionStatus`,
    OPTIONS
  );
  const data = await response.json();

  if (data.status === 200) {
    setTransaction(data.data);

    if (wallet_type === "1") {
      setShowTable1(true);
      setShowTable2(false);
      setShowTable3(false);
    } else if (wallet_type === "2") {
      setShowTable1(false);
      setShowTable2(true);
      setShowTable3(false);
    } else if (wallet_type === "3") {
      setShowTable1(false);
      setShowTable2(false);
      setShowTable3(true);
    }

  } else {
    setTransaction("");
    setShowTable1(false);
    setShowTable2(false);
    setShowTable3(false);
    setMessage(data.message);
    setShowPopup(true);
  }
} catch (error) {
  console.error("Error fetching transaction status:", error);
  setShowTable1(false);
  setShowTable2(false);
  setShowTable3(false);
  setShowPopup(true);
}

  };


  return (

    <div className='main ms-3 ' style={{ marginLeft: "5px" }}>
      <div className='card  me-3 ms-5 mt-4 ' style={{ background: 'lightgray', border: '0px solid #fc692a', width: "87.5%" }}>

        <div className='heading-wallet  mb-2 m-2 '>
          <strong>    <h4 style={{ color: "#000", textAlign: 'left', padding: "5px", marginLeft: "2px" }}>Transaction Status</h4></strong>
        </div>
        <form onSubmit={handleSubmit}>
         <div className="row m-2">
<div className="col-md-4 col-10 ">
  <label className="form-label">
    Transaction Type <span style={{ color: '#fc692a' }}>*</span>
  </label>
  <select
    className="form-select"
    onChange={handleChange1}
    value={wallet_type}
    name="wallet_type"
    disabled={showPopup}
  >
    <option value="">--Select--</option>
    <option value="1">Prepaid</option>
    <option value="2">Postpaid</option>
    <option value="3">Landline</option>
  </select>
  {errors.wallet_type && (
    <p style={{ color: '#fc692a' }}>{errors.wallet_type}</p>
  )}
</div>
{/* Request Type */}
<div className="col-md-4 col-10">
  <label className="form-label">Request Type</label>
  <select className="form-select" onChange={hamdleRequestChange}>
    <option value="">Select Request Type</option>
    <option value="2">Msisdn</option>
    <option value="1">Transaction Id</option>
  </select>
</div>

{/* Shared Column for TransId / Msisdn */}
<div className="col-md-4 col-10">

  {/* Transaction ID Input */}
  {showTransId && (
    <>
      <label className="form-label col-md-8 col-10 ">
        Transaction Id <span style={{ color: '#fc692a' }}>*</span>
   
      <input
        type="tel"
        placeholder="Enter Transaction Id"
        className="form-input w-100"
        name="transactionId"
        maxLength={15}
        onChange={handleTransaction}
        value={transactionId}
        disabled={showPopup}
      />
         </label>
      {errors.transactionId && (
        <p style={{ color: '#fc692a' }}>{errors.transactionId}</p>
      )}
    </>
  )}

  {/* Msisdn Input */}
  {showMsisdn && (
    <>
      <label className="form-label col-md-8 col-10">
        Subscriber Msisdn <span style={{ color: '#fc692a' }}>*</span>
   
      <input
        type="tel"
        placeholder="Enter Subscriber Msisdn"
        className="form-input w-100"
        name="msisdn"
        maxLength={13}
        onChange={handleMsisdn}
        value={msisdn}
        disabled={showPopup}
      />
         </label>
      {errors.msisdn && (
        <p style={{ color: '#fc692a' }}>{errors.msisdn}</p>
      )}
    </>
  )}

</div>

{/* Transaction Type */}



</div>


          <div className='row m-2 '>
            <div className='col ms-2'>
              <button
                className='border-0 rounded px-2 py-1 text-white m-1 my-3'
                style={{ fontSize: '0.9rem' }}
                type='submit'
disabled={showPopup}
              >
                Submit
              </button>
              <button
                className='border-0 rounded px-2 py-1 text-white m-1'
                style={{ fontSize: '0.9rem' }}
                type='submit'
                onClick={handleClick}
disabled={showPopup}
              >
                Cancel
              </button>
            </div>
          </div>

        
        </form>
          {showPopup && (
            <div className="popup mt-4" style={{ width: '370px' }}>
              <div className="popup-content  d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 10px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
                <p>{message}</p>
                <button
                  className='border-0 rounded text-white m-3 '
                  onClick={handleOkPopup}>OK</button>
              </div>
            </div>
          )
          }

          {showTable1 && (

            <div className='table-responsive m-3' style={{ overflowY: "auto", maxHeight: "450px" }}>
              <table className='table table-bordered'>
                <thead className='bordered-row' style={{ fontSize: '0.9rem' }}>
                  <tr  >


                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }} >S.NO</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Source Msisdn</th>
                    {/* <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Source Circle</th> */}
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Destination Msisdn</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }} >Circle</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Amount</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', textAlign: 'left', minWidth: '150px', whiteSpace: 'nowrap', paddingLeft: '10px', color: 'white' }}>Transaction Id</th>
                    <th style={{ backgroundColor: '#fc692a', textAlign: 'left', minWidth: '150px', whiteSpace: 'nowrap', paddingLeft: '10px', color: 'white' }}>
                      Transaction Date & Time
                    </th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }} >Status</th>


                  </tr>
                </thead>
               <tbody>
  {Array.isArray(transaction) && transaction.length > 0 ? (
    transaction.map((item, index) => (
      <tr key={index}>
        <td>{index + 1}</td>
        <td>{item.srcmsisdn}</td>
        {/* <td>{item.srccircle}</td> */}
        <td>{item.destmsisdn}</td>
        <td>{item.destCircle}</td>
        <td>{item.amount}</td>
        <td>{item.tid}</td>
        <td>{item.cdt}</td>
        <td>{item.status}</td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="9" style={{ textAlign: "center" }}>
        No Data Found
      </td>
    </tr>
  )}
</tbody>

              </table>
            </div>

      

          )}

          {showTable2 && (
            <div className='table-responsive m-3' style={{ overflowY: "auto", maxHeight: "450px" }}>
              <table className='table table-bordered'>
                <thead className='bordered-row' style={{ fontSize: '0.9rem' }}>
                  <tr>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>S.NO</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }} >Source Msisdn</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Destination Msisdn</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Amount</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Bill Id</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Transaction Id</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Circle</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', textAlign: 'left', minWidth: '150px', whiteSpace: 'nowrap', paddingLeft: '10px', color: 'white' }}>Transcation Date&Time</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
{Array.isArray(transaction) && transaction.length > 0 ? (
  transaction.map((item, index) => (
    <tr key={index}>
      <td>{index + 1}</td>
      <td>{item.srcmsisdn}</td>
      <td>{item.destmsisdn}</td>
      <td>{item.amount}</td>
      <td>{item.billId}</td>
      <td>{item.tId}</td>
      <td>{item.circle}</td>
      <td>{item.cdt}</td>
      <td>{item.status}</td>
    </tr>
  ))
) : (
  <tr>
    <td colSpan="9" style={{ textAlign: "center" }}>
      No Data Found
    </td>
  </tr>
)}

                </tbody>
              </table>
            </div>
          )}

          {showTable3 && (
            <div className='table-responsive m-3' style={{ overflowY: "auto", maxHeight: "450px" }}>
              <table className='table table-bordered'>
                <thead className='bordered-row' style={{ fontSize: '0.9rem' }}>
                  <tr>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>S.NO</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Source Msisdn</th>
                  
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Destination Msisdn</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}> Circle</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Amount</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', textAlign: 'left', minWidth: '150px', whiteSpace: 'nowrap', color: 'white', paddingLeft: '10px' }}>Transcation Id</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', textAlign: 'left', minWidth: '150px', whiteSpace: 'nowrap', paddingLeft: '10px', color: 'white' }} >Transcation Date&Time</th>
                    <th className='col' style={{ backgroundColor: '#fc692a', color: 'white' }}>Status</th>



                  </tr>
                </thead>
                <tbody>
{Array.isArray (transaction) && transaction.length > 0 ?(
  transaction.map((item , index) =>(

               <tr key = {index}>
                    <td>{index+1}</td>
                    <td>{item.srcmsisdn}</td>
                  
                    <td>{item.destmsisdn}</td>
                    <td>{item.destCircle}</td>
                    <td>{item.amount}</td>
                    <td>{item.transactionId}</td>
                    <td>{item.transactionDate}</td>
                    <td>{item.status}</td>
                  </tr>
 )
)
):(
   <tr>
    <td colSpan="9" style={{ textAlign: "center" }}>
      No Data Found
    </td>
  </tr>
)}
    
                </tbody>
              </table>
            </div>
          )}
          



      </div>
      
    </div>


  );
};

export default Transactionstatus;
