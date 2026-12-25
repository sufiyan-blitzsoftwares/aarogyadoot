import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { CFormInput } from '@coreui/react';

const LockUnlock = () => {
  const [status, setStatus] = useState(null);
  const [password, setPassword] = useState('');
  const API_URL = `${import.meta.env.VITE_API_URL}lock-unlock.php`;

  const fetchStatus = async () => {
    try {
      const response = await axios.get(API_URL, { params: { action: 'status' } });
      setStatus(response.data.status);
    } catch (error) {
      console.error('Error fetching status:', error);
    }
  };

  const handleLockUnlock = async (action) => {
    if (password !== 'admin@1234') {
      alert('Incorrect password!');
      return;
    }
    try {
      const response = await axios.get(API_URL, {
        params: { action, password },
      });
      alert(response.data.message);
      fetchStatus();
    } catch (error) {
      console.error(`Error performing ${action}:`, error);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  return (
    <div className='container-lg px-4'>
      <div className='row'>
        <div className='col-md-4'><br /></div>
        <div className='col-md-4 '>
          <br />
          <br />
          <br />
          <br />

          <div className='card card-body '>

            <h2>Master Control</h2>
            <br />
            {status && (
              <div className='input-group'>
                <CFormInput
                  type="password"
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {status === 'locked' ? (
                  <button
                    className="btn btn-primary"
                    onClick={() => handleLockUnlock('unlock')}
                  >
                    Unlock
                  </button>
                ) : (
                  <button
                    className="btn btn-danger"
                    onClick={() => handleLockUnlock('lock')}
                  >
                    Lock
                  </button>
                )}
              </div>
            )}

            <br />

          </div>
        </div>
      </div>
    </div>
  );
};

export default LockUnlock;
