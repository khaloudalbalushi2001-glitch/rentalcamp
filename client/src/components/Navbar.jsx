import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../Store/usersSlice';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.users.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <nav style={styles.navbar}>
      {/* Brand */}
      <div style={styles.brand} onClick={() => navigate('/home')}>
        <div style={styles.brandIcon} aria-hidden="true">
          ⛺
        </div>
        <div>
          <div style={styles.brandTitle}>Camping Rental System</div>
          <div style={styles.brandSub}>Rent camping tools & outdoor equipment</div>
        </div>
      </div>

      {/* Links */}
      <div style={styles.navLinks}>
        {user?.role === 'customer' && (
          <>
            <span style={styles.link} onClick={() => navigate('/home')}>Home</span>
            <span style={styles.link} onClick={() => navigate('/cart')}>Cart</span>
            <span style={styles.link} onClick={() => navigate('/rental-history')}>Rental History</span>
            <span style={styles.link} onClick={() => navigate('/profile')}>Profile</span>
          </>
        )}

        {user?.role === 'owner' && (
          <>
            <span style={styles.link} onClick={() => navigate('/admin-dashboard')}>Dashboard</span>
            <span style={styles.link} onClick={() => navigate('/add-equipment')}>Add Equipment</span>
            <span style={styles.link} onClick={() => navigate('/manage-requests')}>Manage Rentals</span>
            <span style={styles.link} onClick={() => navigate('/billing-report')}>Billing Report</span>
            <span style={styles.link} onClick={() => navigate('/profile')}>Profile</span>
          </>
        )}

        {user && (
          <span style={{ ...styles.link, ...styles.logout }} onClick={handleLogout}>
            Logout
          </span>
        )}
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    position: 'sticky',
    top: 0,
    zIndex: 50,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
  },
  brandIcon: {
    width: '34px',
    height: '34px',
    borderRadius: '999px',
    display: 'grid',
    placeItems: 'center',
    backgroundColor: '#dcfce7', // light green outdoor vibe
    color: '#166534', // deep green
    fontSize: '18px',
  },
  brandTitle: {
    fontSize: '17px',
    fontWeight: 800,
    color: '#1e293b', // slate-800
    letterSpacing: '0.3px',
  },
  brandSub: {
    fontSize: '11px',
    color: '#64748b', // slate-500
  },
  navLinks: {
    display: 'flex',
    gap: '18px',
    alignItems: 'center',
    fontSize: '14px',
  },
  link: {
    cursor: 'pointer',
    color: '#374151',
    fontWeight: 600,
    padding: '6px 10px',
    borderRadius: '999px',
    transition: 'background-color 0.15s ease, color 0.15s ease',
  },
  logout: {
    color: '#b91c1c',
    border: '1px solid #fecaca',
    backgroundColor: '#fef2f2',
  },
};

export default Navbar;
