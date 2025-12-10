import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import useLocation from '../utils/useLocation';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminDashboard = () => {
  const { placeInfo, error } = useLocation();
  const user = useSelector((state) => state.users.user);
  const API_URL = process.env.REACT_APP_SERVER_URL;

  const [equipmentCount, setEquipmentCount] = useState(0);
  const [activeRentals, setActiveRentals] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);

  useEffect(() => {
    if (!user || user.role !== 'owner') return;

    const fetchDashboardData = async () => {
      try {
        // 1) Equipment count
        const eqRes = await fetch(`${API_URL}/api/equipment/owner/${user._id}`);
        const eqData = await eqRes.json();
        if (Array.isArray(eqData)) {
          setEquipmentCount(eqData.length);
        }

        // 2) Rentals: active, pending, earnings
        const rentRes = await fetch(`${API_URL}/api/rentals/owner/${user._id}`);
        const rentData = await rentRes.json();

        if (Array.isArray(rentData)) {
          let active = 0;
          let pending = 0;
          let earnings = 0;

          rentData.forEach((rental) => {
            const status = (rental.status || '').toLowerCase();

            if (status === 'approved') {
              active += 1;
              // totalCost is already used in BillingReport
              const amount = Number(rental.totalCost) || 0;
              earnings += amount;
            } else if (status === 'pending') {
              pending += 1;
            }
          });

          setActiveRentals(active);
          setPendingRequests(pending);
          setTotalEarnings(earnings);
        }
      } catch (err) {
        console.error('Error loading owner dashboard data:', err);
      }
    };

    fetchDashboardData();
  }, [API_URL, user]);

  return (
    <>
      <Navbar />
      <div style={styles.page}>
        <div style={styles.wrapper}>
          {/* Header */}
          <header style={styles.header}>
            <div>
              <h1 style={styles.title}>Owner Dashboard</h1>
              <p style={styles.subtitle}>
                Track your camping equipment, rentals, and earnings in one place.
              </p>
            </div>
          </header>

          {/* Summary cards */}
          <section style={styles.cardsGrid}>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>My Equipment</h3>
              <div style={styles.metric}>{equipmentCount}</div>
              <p style={styles.cardHint}>Total items listed for rent.</p>
            </div>

            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Active Rentals</h3>
              <div style={styles.metric}>{activeRentals}</div>
              <p style={styles.cardHint}>Currently ongoing rental bookings.</p>
            </div>

            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Pending Requests</h3>
              <div style={styles.metric}>{pendingRequests}</div>
              <p style={styles.cardHint}>Requests waiting for your approval.</p>
            </div>

            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Total Earnings</h3>
              <div style={styles.metric}>
                {/* formatted as OMR 0.00 */}
                OMR {totalEarnings.toFixed(2)}
              </div>
              <p style={styles.cardHint}>Total confirmed earnings from approved rentals.</p>
            </div>
          </section>

          {/* Bottom row: quick actions + location */}
          <section style={styles.bottomRow}>
            {/* Quick actions */}
            <div style={styles.panel}>
              <h2 style={styles.panelTitle}>Quick Actions</h2>
              <p style={styles.panelSubtitle}>
                Jump directly to the main owner pages.
              </p>
              <div style={styles.actionsGrid}>
                <Link to="/add-equipment" style={styles.actionButton}>
                  <span style={styles.actionEmoji}>➕</span>
                  <span>
                    <strong>Add Equipment</strong>
                    <small style={styles.actionSmall}>
                      List a new tent, stove, or gear item.
                    </small>
                  </span>
                </Link>

                <Link to="/manage-requests" style={styles.actionButton}>
                  <span style={styles.actionEmoji}>📅</span>
                  <span>
                    <strong>Manage Rentals</strong>
                    <small style={styles.actionSmall}>
                      Approve, reject, or update rental requests.
                    </small>
                  </span>
                </Link>

                <Link to="/billing-report" style={styles.actionButton}>
                  <span style={styles.actionEmoji}>📊</span>
                  <span>
                    <strong>Billing Report</strong>
                    <small style={styles.actionSmall}>
                      View payouts, earnings, and balances.
                    </small>
                  </span>
                </Link>

                <Link to="/profile" style={styles.actionButton}>
                  <span style={styles.actionEmoji}>👤</span>
                  <span>
                    <strong>Owner Profile</strong>
                    <small style={styles.actionSmall}>
                      Update your contact and payout details.
                    </small>
                  </span>
                </Link>
              </div>
            </div>

            {/* Location panel */}
            <div style={styles.sidePanel}>
              <h2 style={styles.panelTitle}>Your Location</h2>
              <p style={styles.panelSubtitle}>
                Used to improve nearby rental suggestions.
              </p>

              {error && <p style={styles.error}>{error}</p>}

              {placeInfo ? (
                <div style={styles.locationBox}>
                  <p>
                    <strong>City:</strong> {placeInfo.city || '—'}
                  </p>
                  <p>
                    <strong>Region:</strong> {placeInfo.region || '—'}
                  </p>
                  <p>
                    <strong>Country:</strong> {placeInfo.country || '—'}
                  </p>
                </div>
              ) : !error ? (
                <p style={styles.loadingText}>Detecting your location…</p>
              ) : null}
            </div>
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
    marginBottom: '24px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 800,
    color: '#0f172a',
  },
  subtitle: {
    marginTop: '8px',
    fontSize: '15px',
    color: '#64748b',
  },
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '14px',
    marginBottom: '24px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    // border: '1px solid '#e5e7eb',
    padding: '16px',
    boxShadow: '0 6px 12px rgba(15,23,42,0.06)',
  },
  cardLabel: {
    margin: 0,
    marginBottom: '6px',
    fontSize: '0.9rem',
    color: '#64748b',
    fontWeight: 600,
  },
  metric: {
    fontSize: '1.7rem',
    fontWeight: 900,
    color: '#0f172a',
  },
  cardHint: {
    marginTop: '8px',
    fontSize: '0.8rem',
    color: '#94a3b8',
  },
  bottomRow: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 2.2fr) minmax(0, 1.2fr)',
    gap: '18px',
  },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '18px 16px',
    boxShadow: '0 6px 12px rgba(15,23,42,0.06)',
  },
  sidePanel: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '18px 16px',
    boxShadow: '0 6px 12px rgba(15,23,42,0.06)',
  },
  panelTitle: {
    margin: 0,
    marginBottom: '4px',
    fontSize: '1rem',
    fontWeight: 700,
    color: '#0f172a',
  },
  panelSubtitle: {
    marginTop: '4px',
    marginBottom: '16px',
    fontSize: '0.85rem',
    color: '#64748b',
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '10px',
  },
  actionButton: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    textDecoration: 'none',
    padding: '10px 12px',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    background:
      'linear-gradient(135deg, rgba(37,99,235,0.04), rgba(37,99,235,0.02))',
    color: '#0f172a',
    boxShadow: '0 4px 10px rgba(15,23,42,0.04)',
    transition: 'transform 0.1s ease, box-shadow 0.1s ease, border-color 0.1s',
  },
  actionEmoji: {
    fontSize: '1.4rem',
    marginTop: '2px',
  },
  actionSmall: {
    display: 'block',
    marginTop: '2px',
    fontSize: '0.8rem',
    color: '#64748b',
  },
  locationBox: {
    marginTop: '4px',
    backgroundColor: '#f9fafb',
    borderRadius: '12px',
    // border: '1px solid '#e5e7eb',
    padding: '12px 12px',
    fontSize: '0.9rem',
    color: '#0f172a',
  },
  loadingText: {
    fontSize: '0.85rem',
    color: '#64748b',
  },
  error: {
    fontSize: '0.85rem',
    color: '#dc2626',
    marginBottom: '8px',
  },
};

export default AdminDashboard;
