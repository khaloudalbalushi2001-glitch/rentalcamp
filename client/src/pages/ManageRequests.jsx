// src/pages/ManageRequests.jsx

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Swal from 'sweetalert2';
import { useSelector } from 'react-redux';

const ManageRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');

  const user = useSelector((state) => state.users.user);
  const API_URL = process.env.REACT_APP_SERVER_URL;

  useEffect(() => {
    if (user?.role === 'owner') {
      fetchRequests();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchRequests = async () => {
    try {
      const res = await fetch(`${API_URL}/api/rentals/owner/${user._id}`);
      const data = await res.json();
      const arr = Array.isArray(data) ? data : [];
      setRequests(arr);
      setFilteredRequests(arr);
    } catch (error) {
      console.error('Error fetching rental requests:', error);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `You want to ${newStatus} this request!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#d33',
      confirmButtonText: `Yes, ${newStatus}!`,
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${API_URL}/api/rentals/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        });

        const data = await res.json();
        if (res.ok) {
          Swal.fire('Success!', 'Rental request updated successfully.', 'success');
          fetchRequests();
        } else {
          Swal.fire('Error!', data.message || 'Error updating rental request.', 'error');
        }
      } catch (error) {
        console.error('Error updating rental request:', error);
        Swal.fire('Error!', 'Error updating rental request.', 'error');
      }
    }
  };

  const handleFilterChange = (e) => {
    const status = e.target.value;
    setFilterStatus(status);

    if (status === 'all') {
      setFilteredRequests(requests);
    } else {
      setFilteredRequests(
        requests.filter((req) => (req.status || '').toLowerCase() === status)
      );
    }
  };

  const getStatusBadgeStyle = (statusRaw) => {
    const status = (statusRaw || '').toLowerCase();
    if (status === 'approved') {
      return { ...styles.badge, ...styles.badgeApproved };
    }
    if (status === 'rejected') {
      return { ...styles.badge, ...styles.badgeRejected };
    }
    return { ...styles.badge, ...styles.badgePending };
  };

  const formatStatus = (statusRaw) => {
    if (!statusRaw) return 'Pending';
    return statusRaw.charAt(0).toUpperCase() + statusRaw.slice(1).toLowerCase();
  };

  const total = requests.length;
  const pendingCount = requests.filter(
    (r) => (r.status || '').toLowerCase() === 'pending'
  ).length;
  const approvedCount = requests.filter(
    (r) => (r.status || '').toLowerCase() === 'approved'
  ).length;
  const rejectedCount = requests.filter(
    (r) => (r.status || '').toLowerCase() === 'rejected'
  ).length;

  // If not logged in or not owner
  if (!user || user.role !== 'owner') {
    return (
      <>
        <Navbar />
        <div style={styles.page}>
          <div style={styles.wrapper}>
            <div style={styles.noticeBox}>
              <h2 style={styles.noticeTitle}>Owner Access Required</h2>
              <p style={styles.noticeText}>
                This page is only available for equipment owners. Please log in with an
                owner account.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div style={styles.page}>
        <div style={styles.wrapper}>
          {/* Header row */}
          <header style={styles.header}>
            <div>
              <h1 style={styles.title}>Manage Rental Requests</h1>
              <p style={styles.subtitle}>
                Review and approve customer bookings for your camping equipment.
              </p>
            </div>

            {/* Filter */}
            <div style={styles.filterBox}>
              <label style={styles.filterLabel}>Filter by status:</label>
              <select
                style={styles.select}
                value={filterStatus}
                onChange={handleFilterChange}
              >
                <option value="all">All</option>
                <option value="approved">Already Rented (Approved)</option>
                <option value="pending">Want to Rent (Pending)</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </header>

          {/* Small summary cards */}
          <section style={styles.cardsGrid}>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Total Requests</h3>
              <div style={styles.metric}>{total}</div>
            </div>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Pending</h3>
              <div style={styles.metric}>{pendingCount}</div>
            </div>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Approved</h3>
              <div style={styles.metric}>{approvedCount}</div>
            </div>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Rejected</h3>
              <div style={styles.metric}>{rejectedCount}</div>
            </div>
          </section>

          {/* Table panel */}
          <section style={styles.panel}>
            <h2 style={styles.panelTitle}>Rental Requests</h2>
            <p style={styles.panelSubtitle}>
              Accepting or rejecting a request will notify the customer about the decision.
            </p>

            {filteredRequests.length === 0 ? (
              <div style={styles.emptyState}>
                <p style={styles.emptyTitle}>No rental requests yet</p>
                <p style={styles.emptyText}>
                  Once customers start booking your equipment, their requests will appear
                  here.
                </p>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Equipment</th>
                      <th style={styles.th}>Customer</th>
                      <th style={styles.th}>Duration</th>
                      <th style={styles.th}>Total Cost</th>
                      <th style={styles.th}>Status</th>
                      <th style={styles.th}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((req) => (
                      <tr
                        key={req._id}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = '#f9fafb')
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor = 'white')
                        }
                      >
                        <td style={styles.td}>{req.equipmentName}</td>
                        <td style={styles.td}>{req.customerName}</td>
                        <td style={styles.tdCenter}>{req.rentalDuration}</td>
                        <td style={styles.tdCenter}>{req.totalCost} OMR</td>
                        <td style={styles.tdCenter}>
                          <span style={getStatusBadgeStyle(req.status)}>
                            {formatStatus(req.status)}
                          </span>
                        </td>
                        <td style={styles.tdCenter}>
                          {(req.status || '').toLowerCase() === 'pending' ? (
                            <>
                              <button
                                style={{ ...styles.smallBtn, ...styles.smallBtnApprove }}
                                type="button"
                                onClick={() => handleUpdateStatus(req._id, 'Approved')}
                              >
                                Approve
                              </button>
                              <button
                                style={{ ...styles.smallBtn, ...styles.smallBtnReject }}
                                type="button"
                                onClick={() => handleUpdateStatus(req._id, 'Rejected')}
                              >
                                Reject
                              </button>
                            </>
                          ) : (req.status || '').toLowerCase() === 'approved' ? (
                            <span style={styles.statusIcon}>✔️</span>
                          ) : (
                            <span style={{ ...styles.statusIcon, color: '#b91c1c' }}>
                              ❌
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f6f8ff',
  },
  wrapper: {
    maxWidth: '1120px',
    margin: '0 auto',
    padding: '24px 16px 40px',
  },
  header: {
    marginBottom: '18px',
    display: 'flex',
    justifyContent: 'space-between',
    gap: '16px',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  title: {
    margin: 0,
    fontSize: '26px',
    fontWeight: 800,
    color: '#0f172a',
  },
  subtitle: {
    marginTop: '6px',
    fontSize: '0.9rem',
    color: '#64748b',
  },
  filterBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  filterLabel: {
    fontSize: '0.85rem',
    color: '#64748b',
  },
  select: {
    padding: '8px 10px',
    borderRadius: '999px',
    border: '1px solid #dbe2f0',
    backgroundColor: '#ffffff',
    fontSize: '0.85rem',
    outline: 'none',
  },

  // Cards
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '14px',
    marginBottom: '20px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '16px',
    boxShadow: '0 6px 12px rgba(15,23,42,0.06)',
  },
  cardLabel: {
    margin: 0,
    marginBottom: '6px',
    fontSize: '0.85rem',
    color: '#64748b',
    fontWeight: 600,
  },
  metric: {
    fontSize: '1.6rem',
    fontWeight: 900,
    color: '#0f172a',
  },

  // Panel + table
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '16px',
    boxShadow: '0 6px 12px rgba(15,23,42,0.06)',
  },
  panelTitle: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: 700,
    color: '#0f172a',
  },
  panelSubtitle: {
    marginTop: '4px',
    marginBottom: '12px',
    fontSize: '0.85rem',
    color: '#64748b',
  },
  tableWrapper: {
    width: '100%',
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#ffffff',
  },
  th: {
    textAlign: 'left',
    padding: '12px',
    fontSize: '0.85rem',
    color: '#64748b',
    borderBottom: '1px solid #e5e7eb',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px',
    fontSize: '0.9rem',
    color: '#0f172a',
    borderBottom: '1px solid #e5e7eb',
    verticalAlign: 'middle',
  },
  tdCenter: {
    padding: '12px',
    fontSize: '0.9rem',
    color: '#0f172a',
    borderBottom: '1px solid #e5e7eb',
    verticalAlign: 'middle',
    textAlign: 'center',
  },

  // Badges
  badge: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '0.78rem',
    fontWeight: 700,
  },
  badgePending: {
    backgroundColor: '#fefce8',
    color: '#854d0e',
  },
  badgeApproved: {
    backgroundColor: '#ecfdf5',
    color: '#166534',
  },
  badgeRejected: {
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
  },

  // Buttons
  smallBtn: {
    padding: '6px 12px',
    borderRadius: '999px',
    border: '1px solid transparent',
    fontSize: '0.8rem',
    fontWeight: 700,
    cursor: 'pointer',
    marginRight: '6px',
  },
  smallBtnApprove: {
    background:
      'linear-gradient(135deg,rgba(22,163,74,0.1),rgba(22,163,74,0.2))',
    borderColor: '#bbf7d0',
    color: '#166534',
  },
  smallBtnReject: {
    background:
      'linear-gradient(135deg,rgba(239,68,68,0.1),rgba(239,68,68,0.18))',
    borderColor: '#fecaca',
    color: '#b91c1c',
  },
  statusIcon: {
    fontSize: '1.4rem',
    color: '#16a34a',
  },

  // Empty + notice
  emptyState: {
    padding: '22px 10px 10px',
    textAlign: 'center',
  },
  emptyTitle: {
    margin: 0,
    fontWeight: 700,
    color: '#0f172a',
    fontSize: '1rem',
  },
  emptyText: {
    marginTop: '6px',
    fontSize: '0.85rem',
    color: '#64748b',
  },
  noticeBox: {
    maxWidth: '520px',
    margin: '60px auto 0',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '24px 20px',
    textAlign: 'center',
    boxShadow: '0 10px 24px rgba(15,23,42,0.12)',
  },
  noticeTitle: {
    margin: 0,
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#0f172a',
  },
  noticeText: {
    marginTop: '8px',
    fontSize: '0.9rem',
    color: '#64748b',
  },
};

export default ManageRequests;
