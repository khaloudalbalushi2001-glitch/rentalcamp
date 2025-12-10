import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useSelector } from 'react-redux';

const RentalHistory = () => {
  const [rentals, setRentals] = useState([]);
  const user = useSelector((state) => state.users.user);
  const API_URL = process.env.REACT_APP_SERVER_URL;

  useEffect(() => {
    if (!user) return;

    const fetchRentals = async () => {
      try {
        const res = await fetch(`${API_URL}/api/rentals/customer/${user._id}`);
        const data = await res.json();
        setRentals(data);
      } catch (error) {
        console.error('Error fetching rentals:', error);
      }
    };

    fetchRentals();
  }, [user, API_URL]);

  const formatStatus = (status) => {
    if (!status) return 'Pending';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getStatusStyle = (status) => {
    const s = status?.toLowerCase();
    if (s === 'approved' || s === 'completed') return styles.statusApproved;
    if (s === 'rejected' || s === 'cancelled') return styles.statusRejected;
    return styles.statusPending;
  };

  const isApproved = (status) =>
    (status || '').toLowerCase() === 'approved';

  return (
    <>
      <Navbar />

      <div style={styles.wrapper}>
        <h2 style={styles.heading}>My Rental History</h2>

        {rentals.length === 0 ? (
          <div style={styles.emptyBox}>
            <p style={styles.emptyText}>📭 You have no rental history yet.</p>
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Item</th>
                <th style={styles.th}>Duration</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>

            <tbody>
              {rentals.map((r, index) => (
                <tr key={index} style={styles.row}>
                  <td style={styles.cell}>
                    <div style={styles.itemCell}>
                      <img
                        src={`${API_URL}/assets/images/${r.image}`}
                        alt={r.equipmentName}
                        style={styles.image}
                      />
                      <span>{r.equipmentName}</span>
                    </div>
                  </td>

                  <td style={styles.cell}>{r.rentalDuration}</td>

                  <td style={styles.cell}>
                    {new Date(r.rentalDate).toLocaleDateString()}
                  </td>

                  <td style={styles.cell}>
                    <strong>
                      {Number(r.totalCost || 0).toFixed(2)} OMR
                    </strong>
                  </td>

                  <td style={styles.cell}>
                    <div style={styles.statusCellInner}>
                      <span style={getStatusStyle(r.status)}>
                        {formatStatus(r.status)}
                      </span>

                      {/* ✅ Extra message after approval */}
                      {isApproved(r.status) && (
                        <div style={styles.statusMessage}>
                          your order is being prepared pay when you arrive
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

const styles = {
  wrapper: {
    padding: '40px',
    backgroundColor: '#f6f8ff',
    minHeight: '100vh',
  },

  heading: {
    textAlign: 'center',
    marginBottom: '30px',
    fontSize: '28px',
    fontWeight: '800',
    color: '#0f172a',
  },

  emptyBox: {
    textAlign: 'center',
    padding: '40px',
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    maxWidth: '500px',
    margin: '40px auto',
    border: '1px solid #e5e7eb',
    boxShadow: '0 10px 24px rgba(15,23,42,0.08)',
  },

  emptyText: {
    fontSize: '18px',
    color: '#6b7280',
  },

  table: {
    width: '100%',
    maxWidth: '1000px',
    margin: '0 auto',
    borderCollapse: 'separate',
    borderSpacing: 0,
    overflow: 'hidden',
    borderRadius: '14px',
    backgroundColor: '#ffffff',
    boxShadow: '0 10px 24px rgba(15,23,42,0.08)',
    border: '1px solid #e5e7eb',
  },

  th: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    padding: '16px',
    fontSize: '15px',
    textAlign: 'center',
    fontWeight: '700',
  },

  row: {
    transition: '0.25s',
  },

  cell: {
    textAlign: 'center',
    padding: '16px',
    borderBottom: '1px solid #e5e7eb',
    fontSize: '14px',
    color: '#1f2937',
  },

  itemCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    justifyContent: 'center',
  },

  image: {
    width: '60px',
    height: '60px',
    borderRadius: '8px',
    objectFit: 'cover',
    border: '1px solid #d1d5db',
  },

  // Status cell wrapper
  statusCellInner: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
  },

  statusMessage: {
    fontSize: '12px',
    color: '#0f766e',
    backgroundColor: '#ecfdf5',
    padding: '4px 10px',
    borderRadius: '999px',
    fontWeight: '600',
  },

  // STATUS BADGES
  statusPending: {
    padding: '6px 12px',
    borderRadius: '999px',
    backgroundColor: '#fff7ed',
    color: '#b45309',
    fontWeight: '700',
    fontSize: '12px',
  },

  statusApproved: {
    padding: '6px 12px',
    borderRadius: '999px',
    backgroundColor: '#ecfdf5',
    color: '#065f46',
    fontWeight: '700',
    fontSize: '12px',
  },

  statusRejected: {
    padding: '6px 12px',
    borderRadius: '999px',
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    fontWeight: '700',
    fontSize: '12px',
  },
};

export default RentalHistory;
