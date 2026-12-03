import React, { useState, useEffect } from 'react';
import { getRouterUrl } from '../components/configloader';
import '../components/Loginpage/CtopupLogin.css';
import '../components/SelfCare/Dealerstatus.css';

const SimInventory = () => {
  const usermsidn = localStorage.getItem('ctopupmsisdn');
  const mobileNumber = usermsidn ? usermsidn.replace(/"/g, '') : '';

  const [show, setShow] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [message, setMessage] = useState('');
  const [sims, setSims] = useState([]);
  const [errors, setErrors] = useState({});
  const [routerUrl, setRouterUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTable1, setShowTable1] = useState(false);

  // Get today's date for max input
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yyyy = today.getFullYear();
  const mm = (today.getMonth() + 1).toString().padStart(2, '0');
  const dd = today.getDate().toString().padStart(2, '0');
  const maxDateForInput = `${yyyy}-${mm}-${dd}`;

  const [inputs, setInputs] = useState({
    simRequestType: '',
    fromDate: "",
    toDate: "",
    src_msisdn: mobileNumber,
  });

  // Fetch router URL
  useEffect(() => {
    const fetchRouterUrl = async () => {
      try {
        const url = await getRouterUrl();
        setRouterUrl(url);
      } catch (error) {
        console.error('Error fetching base URL:', error);
      }
    };
    fetchRouterUrl();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs({ ...inputs, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setShowPopup(false);
    setSims([]);

    // Format input dates to dd-mm-yyyy
    const [fromYear, fromMonth, fromDay] = inputs.fromDate.split('-');
    const fromDateFormatted = `${fromDay}-${fromMonth}-${fromYear}`;
    const [toYear, toMonth, toDay] = inputs.toDate.split('-');
    const toDateFormatted = `${toDay}-${toMonth}-${toYear}`;

    const requestBody = {
      simRequestType: inputs.simRequestType,
      fromDate: fromDateFormatted,
      toDate: toDateFormatted,
      src_msisdn: mobileNumber,
    };

    try {
      const response = await fetch(`${routerUrl}/ctopup-franchise-gui/simInventoryReport`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      setMessage(data.message || '');

      if (data.status === 200 && Array.isArray(data.data) && data.data.length > 0) {
        setShowPopup(false);
        setSims(data.data);
        setShow(false);
        setShowTable1(true);
      } else {
        setSims([]);
      }

      setShowPopup(true);
    } catch (error) {
      console.error('Error fetching data:', error);
      setMessage('Something went wrong! Please try again.');
      setShowPopup(true);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = () => {
    window.location.reload();
  };

const handleOkPopup = (status) => {
  if (status === 200) {
    // Success case
    setShowPopup(false);

  } else {
    // Failure case
    setShowPopup(false);
   setInputs({
          fromDate:"",
      toDate:"",
      simRequestType:"",
   })
  }
};


  const handleCancel = () => {
    window.location.reload();
  };

  // CSV export function
  const exporttocsv = () => {
    if (!sims || sims.length === 0) {
      setMessage("No data available to export.");
      setShowPopup(true);
      return;
    }

    // Extract headers dynamically
    const headers = Object.keys(sims[0]);
    const csvRows = [];

    // Add header row
    csvRows.push(headers.join(','));

    // Add data rows
    sims.forEach((item, index) => {
      const values = headers.map(header => {
        let val = item[header];
        if (typeof val === 'string') {
          val = val.replace(/"/g, '""'); // escape quotes
          return `"${val}"`;
        }
        return val;
      });
      csvRows.push(values.join(','));
    });

    // Add total count row
    // csvRows.push(`"Total Records",${sims.length}`);

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `sim_inventory_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShow(true);
    setShowTable1(false)
    setInputs({
      fromDate:"",
      toDate:"",
      simRequestType:"",
      
    })
  };

  return (
    <div className="main ms-3" style={{ marginLeft: '5px' }}>
      <div
        className="card me-3 ms-5 mt-4"
        style={{ backgroundColor: 'lightgray', border: '0px solid #fc692a', width: '87.5%' }}
      >
        <div className="heading-wallet mb-2 m-2">
          <h4 style={{ color: '#000', textAlign: 'left', padding: '5px' }}>Sim Inventory</h4>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="row m-3">
            <label className="form-label col-md-4 col-10">
              Request Type<span style={{ color: '#fc692a' }}>*</span>
              <select
                className="form-select"
                value={inputs.simRequestType}
                name="simRequestType"
                required
                onChange={handleChange}
              >
                <option value="">--Select--</option>
                <option value="Sold">Sold</option>
                <option value="Unsold">UnSold</option>
              </select>
              {errors.simRequestType && <p style={{ color: '#fc692a' }}>{errors.simRequestType}</p>}
            </label>

            <label className="form-label col-md-4 col-10">
              From date <span style={{ color: '#fc692a' }}>*</span>
              <input
                className="form-input form-control"
                type="date"
                name="fromDate"
                value={inputs.fromDate}
                onChange={handleChange}
                required
                max={maxDateForInput}
              />
            </label>

            <label className="form-label col-md-4 col-10">
              To date <span style={{ color: '#fc692a' }}>*</span>
              <input
                className="form-input form-control"
                type="date"
                name="toDate"
                value={inputs.toDate}
                onChange={handleChange}
                required
                max={maxDateForInput}
              />
            </label>
          </div>

          {show && (
            <div className="row m-1">
              <div className="col ms-1 mt-3">
                <button
                  className="border-0 rounded px-2 py-1 text-white m-1 mb-5"
                  style={{ fontSize: '0.9rem' }}
                  type="submit"
                  disabled={showPopup}
                >
                  Submit
                </button>
                <button
                  className="border-0 rounded px-2 py-1 text-white m-1 ms-3"
                  style={{ fontSize: '0.9rem' }}
                  type="button"
                  onClick={handleClick}
                  disabled={showPopup}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </form>



        {showPopup && (
          <div className="popup mt-5" style={{ width: '370px' }}>
            <div
              className="popup-content d-flex justify-content-center align-items-center"
              style={{ boxShadow: '10px 40px 10px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}
            >
              <p>{message}</p>
              <button className="border-0 rounded text-white m-3" onClick={handleOkPopup}>
                OK
              </button>
            </div>
          </div>
        )}

        {showTable1 && (
          <div className="sales-export mb-3 mt-3">
            <div className="row justify-content-md-start justify-content-center">
              <div className="col-auto text-md-start text-center ">
                <button
                  className="border-0 rounded px-2 py-1 text-white m-1 me-2 mb-3 responsive-button"
                  style={{ fontSize: '0.9rem' }}
                  type="button"
                  onClick={exporttocsv}
                >
                  Export to CSV
                </button>

                <button
                  className="border-0 rounded px-2 py-1 text-white m-1 ms-2"
                  style={{ fontSize: '0.9rem' }}
                  type="button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {loading && (
                    <div className="loading-overlay">
                      <div className="loading-popup">
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        <span>Please wait, Processing</span>
                      </div>
                    </div>

                  )}
      </div>
    </div>
  );
};

export default SimInventory;
