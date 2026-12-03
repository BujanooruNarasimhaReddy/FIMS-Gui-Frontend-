import React from 'react';

const FranchiseCommission = () => {
  const handleOtpsuccessChange = (event) => {
    event.preventDefault();

  };

  return (
    <div className='card me-3 ms-4 mt-4' style={{ background: 'lightgray', border: '1px solid #fc692a' }}>
      <div className='heading-wallet'>
        <h4 style={{ backgroundColor: '#fc692a', color: '#fff', textAlign: 'center', padding: '5px' }}>
          Franchise Commission
        </h4>
      </div>
      <form onSubmit={handleOtpsuccessChange}>
        <div className='row m-2'>

            <label className='form-label col-4'>
              <input className='form-radio ms-5' type='radio' required />
              All Sub-Franchise
            </label>
    
            <label className='form-label col-4'>
              <input className='form-radio ms-5' type='radio' required />
              All Retailer
            </label>
        </div>
        <div className='row m-2'>
          <div className='col'>
            <button className='border-0 rounded px-3 py-1 text-white mt-5 ms-2 mb-3' type='submit' style={{ backgroundColor: '#fc692a' }}>
              Go
            </button>
            <button className='border-0 rounded px-3 py-1 text-white mt-5 ms-2 mb-2' type='button' style={{ backgroundColor: '#fc692a' }}>
              Reset
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default FranchiseCommission;
