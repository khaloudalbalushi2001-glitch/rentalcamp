// src/pages/Profile.js

import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Swal from 'sweetalert2';

const Profile = () => {
  const storedUser = JSON.parse(localStorage.getItem('user'));
  const user = storedUser || null;

  const [name, setName] = useState(user?.name || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const API_URL = process.env.REACT_APP_SERVER_URL;

  const handleUpdateName = async () => {
    if (!user) return;

    try {
      const res = await fetch(`${API_URL}/api/users/${user._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();

      if (res.ok) {
        const updatedUser = { ...user, name };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        Swal.fire('Success!', data.message || 'Name updated successfully.', 'success');
      } else {
        Swal.fire('Error', data.message || 'Could not update name', 'error');
      }
    } catch (error) {
      console.error('Error:', error);
      Swal.fire('Error', 'Something went wrong', 'error');
    }
  };

  const handleChangePassword = async () => {
    if (!user) return;

    if (newPassword !== confirmPassword) {
      return Swal.fire('Warning', 'New passwords do not match', 'warning');
    }

    try {
      const res = await fetch(`${API_URL}/api/users/${user._id}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        Swal.fire('Success!', data.message || 'Password updated successfully.', 'success');
      } else {
        Swal.fire('Error', data.message || 'Password change failed', 'error');
      }
    } catch (error) {
      console.error('Error:', error);
      Swal.fire('Error', 'Something went wrong', 'error');
    }
  };

  if (!user) {
    return (
      <>
        <Navbar />
        <div style={styles.page}>
          <div style={styles.centerBox}>
            <h2 style={styles.centerTitle}>Profile</h2>
            <p style={styles.centerText}>Please log in to view and update your profile.</p>
          </div>
        </div>
      </>
    );
  }

  const initials =
    (user.name || '')
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0]?.toUpperCase())
      .slice(0, 2)
      .join('') || 'U';

  return (
    <>
      <Navbar />
      <div style={styles.page}>
        <main style={styles.wrap}>
          <div style={styles.header}>
            <div>
              <h1 style={styles.heading}>Your Profile</h1>
              <p style={styles.muted}>Update your account information and password.</p>
            </div>
          </div>

          <div style={styles.grid}>
            {/* Sidebar card */}
            <aside style={{ ...styles.card, ...styles.sidebar }}>
              <h3 style={styles.sideTitle}>Account</h3>

              <div style={styles.avatar} aria-label="User avatar">
                <span style={styles.avatarText}>{initials}</span>
              </div>

              <div style={styles.userInfoBlock}>
                <div style={styles.userName}>{user.name}</div>
                {user.email && <div style={styles.userEmail}>{user.email}</div>}
                {user.role && <div style={styles.roleBadge}>{user.role}</div>}
              </div>
            </aside>

            {/* Main content card */}
            <section style={styles.card}>
              {/* Update name section */}
              <div id="info">
                <h3 style={styles.sectionTitle}>Profile Info</h3>
                <p style={styles.sectionHint}>Change the display name shown on your account.</p>

                <label style={styles.label}>Full Name</label>
                <input
                  type="text"
                  style={styles.input}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                />

                {user.email && (
                  <>
                    <label style={styles.label}>Email (read-only)</label>
                    <input
                      type="email"
                      style={{ ...styles.input, backgroundColor: '#f9fafb' }}
                      value={user.email}
                      readOnly
                    />
                  </>
                )}

                <div style={styles.actions}>
                  <button
                    type="button"
                    style={styles.ghostBtn}
                    onClick={() => setName(user.name || '')}
                  >
                    Reset
                  </button>
                  <button type="button" style={styles.primaryBtn} onClick={handleUpdateName}>
                    Save Changes
                  </button>
                </div>
              </div>

              <hr style={styles.divider} />

              {/* Change password section */}
              <div id="security" style={{ marginTop: '8px' }}>
                <h3 style={styles.sectionTitle}>Password</h3>
                <p style={styles.sectionHint}>Use a strong password you haven’t used elsewhere.</p>

                <label style={styles.label}>Old Password</label>
                <input
                  type="password"
                  style={styles.input}
                  placeholder="Current password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />

                <div style={styles.row}>
                  <div>
                    <label style={styles.label}>New Password</label>
                    <input
                      type="password"
                      style={styles.input}
                      placeholder="New password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={styles.label}>Confirm New Password</label>
                    <input
                      type="password"
                      style={styles.input}
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div style={styles.actions}>
                  <button
                    type="button"
                    style={styles.ghostBtn}
                    onClick={() => {
                      setOldPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                    }}
                  >
                    Reset
                  </button>
                  <button type="button" style={styles.primaryBtn} onClick={handleChangePassword}>
                    Update Password
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f6f8ff', // blue theme background
  },
  wrap: {
    maxWidth: '1180px',
    margin: '24px auto 32px',
    padding: '0 20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: '16px',
    gap: '12px',
  },
  heading: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 800,
    color: '#0f172a',
  },
  muted: {
    margin: '4px 0 0',
    fontSize: '13px',
    color: '#6b7280',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '280px minmax(0, 1fr)',
    gap: '18px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '18px 18px 16px',
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.08)',
  },
  sidebar: {
    alignSelf: 'flex-start',
  },
  sideTitle: {
    margin: '0 0 10px',
    fontSize: '14px',
    fontWeight: 700,
    color: '#64748b',
  },
  avatar: {
    width: '96px',
    height: '96px',
    borderRadius: '999px',
    backgroundImage: 'linear-gradient(135deg, #93c5fd, #2563eb)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '10px',
    color: '#ffffff',
    fontWeight: 800,
    fontSize: '32px',
  },
  avatarText: {
    lineHeight: 1,
  },
  userInfoBlock: {
    marginTop: '4px',
  },
  userName: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#0f172a',
  },
  userEmail: {
    fontSize: '12px',
    color: '#6b7280',
    marginTop: '3px',
  },
  roleBadge: {
    display: 'inline-block',
    marginTop: '8px',
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '11px',
    fontWeight: 700,
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    textTransform: 'capitalize',
  },
  sectionTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 800,
    color: '#111827',
  },
  sectionHint: {
    margin: '4px 0 10px',
    fontSize: '13px',
    color: '#6b7280',
  },
  label: {
    display: 'block',
    marginTop: '10px',
    marginBottom: '6px',
    fontSize: '13px',
    color: '#64748b',
    fontWeight: 500,
  },
  input: {
    width: '100%',
    height: '44px',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    padding: '0 12px',
    fontSize: '14px',
    outline: 'none',
    display: 'block',
    boxSizing: 'border-box', // <-- keeps inputs inside card border
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    marginTop: '2px',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '16px',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    height: '44px',
    minWidth: '140px',
    padding: '0 18px',
    borderRadius: '999px',
    border: 'none',
    backgroundImage: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: '#ffffff',
    fontWeight: 800,
    fontSize: '13px',
    cursor: 'pointer',
    boxShadow: '0 12px 24px rgba(37, 99, 235, 0.3)',
  },
  ghostBtn: {
    height: '44px',
    minWidth: '110px',
    padding: '0 16px',
    borderRadius: '999px',
    border: '1px solid #2563eb',
    backgroundColor: 'transparent',
    color: '#2563eb',
    fontWeight: 700,
    fontSize: '13px',
    cursor: 'pointer',
  },
  divider: {
    margin: '16px 0',
    border: 'none',
    borderTop: '1px dashed #e5e7eb',
  },
  centerBox: {
    maxWidth: '460px',
    margin: '60px auto 0',
    textAlign: 'center',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '24px 22px',
    boxShadow: '0 14px 30px rgba(15, 23, 42, 0.12)',
  },
  centerTitle: {
    margin: 0,
    fontSize: '22px',
    fontWeight: 800,
    color: '#0f172a',
  },
  centerText: {
    marginTop: '10px',
    fontSize: '14px',
    color: '#6b7280',
  },
};

export default Profile;
