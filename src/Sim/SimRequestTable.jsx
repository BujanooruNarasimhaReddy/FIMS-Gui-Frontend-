import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Pagination,  } from "react-bootstrap";
import {getRouterUrl} from '../components/configloader'
import '../components/Loginpage/CtopupLogin.css';

const SimRequestTable = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
const[showPopup,setShowPopup] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [routerUrl, setRouterUrl] = useState("");
  const recordsPerPage = 7;
 

  // useEffect(() => {
    const franMsisdn = localStorage.getItem("ctopupmsisdn")?.replace(/"/g, '');
    // if (!franMsisdn) {
    //   setError("Franchise number not found in localStorage");
    //   setLoading(false);
    //   return;
    // }


   
    
    
     


const fetchSimRequest = async (routerUrl) => {
  try {
    const response = await fetch(
      `${routerUrl}/ctopup-franchise-gui/simrequest?franMsisdn=${franMsisdn}`
    );

    // ✅ Always parse the JSON (even if 404 or not ok)
    const result = await response.json();

    setMessage(result.message);

    if (result.status === 200 && result.data) {
      const formattedData = result.data.map((item, index) => ({
        SNo: index + 1,
        ...item
      }));
      setData(formattedData);
    } else {
      // setShowPopup(true);
    }
  } catch (err) {
    // This only runs if network error / server down
    setError("Something went wrong. Please try again later.");
    setShowPopup(true);
  } finally {
    setLoading(false);
  }
};





  useEffect(() => {
        const fetchRouterUrl = async () => {
          try {
            const url = await getRouterUrl();
            setRouterUrl(url);
            fetchSimRequest(url);
          } catch (error) {
            console.error("Error fetching base URL:", error);
          }
        };
     
        fetchRouterUrl();
      }, []);


  const allocateSim = async (simrequestid, allocatedSims) => {
    const response = await fetch(
      `${routerUrl}/ctopup-franchise-gui/allocate-simrequest?simRequestId=${simrequestid}&allocatedSims=${allocatedSims}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }
    );

    let result = {};
    try {
      result = await response.json();
    } catch {
      // keep empty result if body is not valid JSON
    }

    if (!response.ok || result.status !== 200) {
      const error = new Error(result.message || response.statusText);
      throw error;
    }
    return result;
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setShowModal(true);
  };

const handleSave = async () => {
  try {
    if (!editItem) return;
    const result = await allocateSim(editItem.requestid, editItem.noofsims);

    // Show response popup
    setMessage(result.message);
    setShowPopup(true);

    // Update state and reset modal
    setData(data.map((d) => (d.SNo === editItem.SNo ? editItem : d)));
    setShowModal(false);
    setEditItem(null);
  } catch (err) {
    setMessage(err.message);
    setShowPopup(true);
    setShowModal(false);
  }
};

const handleOkPopup = () => {
  setShowPopup(false);
  window.location.reload();
}
  // Pagination
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = data.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(data.length / recordsPerPage);
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) return <p className="text-center">Loading SIM Request Data...</p>;
  if (error) return <p  className="text-center"style={{ color: "red" }}>Error: {error}</p>;

  return (
    <div className="ms-3 me-5 siminfo">
      {/* {message && <Alert style={{width:'100%',height:"50px",marginLeft:"10px"}} variant="success">{message}</Alert>} */}
{showPopup && (
          <div className="popup mt-5 " style={{width:'370px'}}>
            <div className="popup-content  d-flex justify-content-center align-items-center" style={{ boxShadow: '10px 40px 10px rgba(0, 0, 0, 0.1)', border: '1px solid #fc692a' }}>
              <p>{message}</p>
              <button
                className='border-0 rounded text-white m-3 '
                onClick={handleOkPopup}>OK</button>
            </div>
          </div>
        )}
      {/* Scrollable table wrapper with CSS class */}
<div className="table-scroll-wrapper ms-5 h-100vh" style={{width:"91%"}}>
  <div className="table-inner-scroll">
    <Table striped bordered hover size="sm" className="mb-0">
      <thead>
        <tr>
          <th>Dealer Name</th>
          <th>Dealer Number</th>
          {/* <th>Sim Id</th> */}
          <th>Sim Requested</th>
          <th>Request Date</th>
          <th>Sim Allocated</th>
          <th>Allocated Date</th>
          <th>Zone</th>
          <th>Circle</th>
          <th>SSA</th>
          
          <th>Actions</th>
        </tr>
      </thead>
<tbody>
  {currentRecords.length > 0 ? (
    currentRecords.map((item) => (
      <tr key={item.SNo}>
        <td>{item.name}</td>
        <td>{item.dealernumber}</td>
        {/* <td>{item.simrequestid}</td> */}
        <td>{item.noofsims}</td>
        <td>{new Date(item.requestdate).toLocaleString()}</td>
        <td>{item.noofsimsallocated || 0}</td>
        <td className="text-center">
          {item.allocateddate ? new Date(item.allocateddate).toLocaleString() : "-"}
        </td>
         <td>{item.zonename}</td>
        <td>{item.circlename}</td>
        <td>{item.ssaname}</td>
       
     <td>
  {item.noofsimsallocated === null || item.noofsimsallocated === 0 ? (
    // BEFORE allocation → show Allocate Sims button
    <Button
      variant="primary"
      size="sm"
      onClick={() => handleEdit(item)}
      style={{ fontSize: "0.9rem" }}
    >
      Allocate Sims
    </Button>
  ) : (
    // AFTER allocation → show Allocated button (disabled)
    <Button
      variant="success"
      size="sm"
      disabled
      style={{ fontSize: "0.9rem" }}
    >
      Allocated
    </Button>
  )}
</td>

      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="11" className="text-center text-muted">
        {message || "No Data Found"}
      </td>
    </tr>
  )}
</tbody>

    </Table>
  </div>
</div>





      {/* Pagination */}
      <Pagination className="justify-content-center mt-2">
        {[...Array(totalPages)].map((_, i) => (
          <Pagination.Item
            key={i + 1}
            active={i + 1 === currentPage}
            onClick={() => paginate(i + 1)}
          >
            {i + 1}
          </Pagination.Item>
        ))}
      </Pagination>

      {/* Edit Modal */}
 <Modal
  show={showModal}
  onHide={() => setShowModal(false)}
  centered
  size="sm"
>
  <Modal.Body>
    {editItem && (
      <Form>
   <Form.Group className="mb-0">    {/* remove default bottom space */}
  <Form.Label className="mb-1">Enter No of SIMS</Form.Label> {/* tighter label spacing */}
  <Form.Control
  type="text"
  placeholder="Enter No of SIMS"
  value={editItem.noofsims ?? ""}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, ""); // remove non-digits
    setEditItem({
      ...editItem,
      noofsims: value === "" ? "" : parseInt(value, 10)
    });
  }}
/>
</Form.Group>

      </Form>
    )}
  </Modal.Body>

  <Modal.Footer>
    <Button
      variant="primary"
      onClick={handleSave}
      disabled={!editItem?.noofsims && editItem?.noofsims !== 0} // disables if empty
    >
      Submit
    </Button>
    <Button
      variant="secondary"
      onClick={() => {
        setEditItem(null); // reset form data on cancel
        setShowModal(false);
      }}
    >
      Cancel
    </Button>
  </Modal.Footer>
</Modal>

    </div>
  );
};

export default SimRequestTable;
