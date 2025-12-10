// src/pages/Home.js

import React, { useState, useEffect } from 'react';
import EquipmentCard from '../components/EquipmentCard';
import Navbar from '../components/Navbar';
import Swal from 'sweetalert2';
import { useSelector, useDispatch } from 'react-redux';
import { addToCart } from '../Store/cartSlice';
import useLocation from '../utils/useLocation';

const Home = () => {
  const [equipmentList, setEquipmentList] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [rentalDuration, setRentalDuration] = useState('');
  const { placeInfo, error: locationError } = useLocation();
  const user = useSelector((state) => state.users.user);
  const dispatch = useDispatch();
  const API_URL = process.env.REACT_APP_SERVER_URL;

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        const res = await fetch(`${API_URL}/api/equipment`);
        const data = await res.json();
        setEquipmentList(data);
      } catch (error) {
        console.error('Error fetching equipment:', error);
      }
    };

    fetchEquipment();
  }, [API_URL]);

  const handleRentNow = (item) => {
    if (!user || user.role !== 'customer') {
      Swal.fire({
        icon: 'info',
        title: 'Login required',
        text: 'Please login as a customer to rent equipment.',
        confirmButtonColor: '#2563eb',
      });
      return;
    }

    setSelectedEquipment(item);
    setRentalDuration('');
  };

  const handleAddToCart = () => {
    if (!rentalDuration) {
      Swal.fire({
        icon: 'warning',
        title: 'Please select rental duration',
        confirmButtonColor: '#2563eb',
      });
      return;
    }

    const cartItem = {
      name: selectedEquipment.name,
      price: selectedEquipment.price,
      image: selectedEquipment.image,
      rentalDuration,
      equipmentId: selectedEquipment._id,
      ownerId: selectedEquipment.ownerId,
    };

    dispatch(addToCart(cartItem));

    Swal.fire({
      icon: 'success',
      title: 'Added to Cart!',
      text: `${selectedEquipment.name} has been added.`,
      confirmButtonColor: '#2563eb',
    });

    setSelectedEquipment(null);
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.container}>
        <header style={styles.headerRow}>
          <div>
            <h2 style={styles.heading}>Browse Equipment</h2>
            <p style={styles.subHeading}>
              Find the right tools and heavy equipment for your next job or adventure.
            </p>
          </div>

          {user?.role === 'customer' && (
            <div style={styles.badge}>
              Logged in as <strong style={{ marginLeft: 4 }}>{user.email}</strong>
            </div>
          )}
        </header>

        {placeInfo && (
          <div style={styles.locationBox}>
            <p style={styles.locationText}>
              📍 You’re browsing from:{' '}
              <strong>
                {placeInfo.city}, {placeInfo.region}, {placeInfo.country}
              </strong>
            </p>
          </div>
        )}

        {locationError && (
          <div style={{ ...styles.locationBox, backgroundColor: '#fee2e2', borderColor: '#fecaca' }}>
            <p style={{ ...styles.locationText, color: '#b91c1c' }}>
              ⚠️ Location error: {locationError}
            </p>
          </div>
        )}

        {/* GRID SECTION */}
        <section style={styles.gridSection}>
          {equipmentList.length === 0 ? (
            <div style={styles.emptyState}>
              <h3 style={{ marginBottom: 8 }}>No equipment yet</h3>
              <p style={{ margin: 0, color: '#6b7280' }}>
                Once owners add equipment, it will appear here.
              </p>
            </div>
          ) : (
            <div style={styles.cardGridWrapper}>
              <div style={styles.cardGrid}>
                {equipmentList.map((item) => (
                  <EquipmentCard
                    key={item._id || item.name}
                    name={item.name}
                    price={item.price}
                    image={item.image}
                    onRentNowClick={() => handleRentNow(item)}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* MODAL */}
      {selectedEquipment && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>{selectedEquipment.name}</h3>

            <img
              src={`${API_URL}/assets/images/${selectedEquipment.image}`}
              alt={selectedEquipment.name}
              style={styles.modalImage}
            />

            <p style={styles.modalMeta}>
              <strong>Price:</strong> {selectedEquipment.price} OMR/day
            </p>

            {selectedEquipment.description && (
              <p style={styles.modalDescription}>
                <strong>Description:</strong> {selectedEquipment.description}
              </p>
            )}

            <div style={{ marginTop: '16px', textAlign: 'left' }}>
              <label style={styles.label}>Select Rental Duration</label>
              <select
                style={styles.select}
                value={rentalDuration}
                onChange={(e) => setRentalDuration(e.target.value)}
              >
                <option value="">Select rental duration</option>
                <option value="1 Day">1 Day</option>
                <option value="3 Days">3 Days</option>
                <option value="1 Week">1 Week</option>
              </select>
            </div>

            <button style={styles.primaryButton} onClick={handleAddToCart}>
              Add to Cart
            </button>

            <button
              style={styles.secondaryButton}
              onClick={() => setSelectedEquipment(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ======================
   BLUE THEME STYLES
   ====================== */

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#eef4ff',
  },

  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px 20px 40px',
  },

  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px',
  },

  heading: {
    margin: 0,
    fontSize: '26px',
    fontWeight: '800',
    color: '#1e3a8a',
  },

  subHeading: {
    marginTop: '4px',
    marginBottom: 0,
    fontSize: '14px',
    color: '#475569',
  },

  badge: {
    fontSize: '12px',
    padding: '6px 12px',
    borderRadius: '999px',
    backgroundColor: '#dbeafe',
    border: '1px solid #bfdbfe',
    color: '#1e40af',
    whiteSpace: 'nowrap',
  },

  locationBox: {
    backgroundColor: '#dbeafe',
    padding: '10px 14px',
    marginBottom: '18px',
    borderRadius: '10px',
    border: '1px solid #bfdbfe',
    textAlign: 'center',
  },

  locationText: {
    margin: 0,
    fontSize: '14px',
    color: '#1e3a8a',
  },

  gridSection: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '18px 18px 22px',
    boxShadow: '0 10px 30px rgba(30, 64, 175, 0.12)',
  },

  cardGridWrapper: {
    display: "flex",
    justifyContent: "center",
    width: "100%",
  },

  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    justifyContent: "center",
    gap: "24px",
    width: "100%",
    maxWidth: "1000px",
  },

  emptyState: {
    textAlign: 'center',
    padding: '30px 10px',
  },

  /* MODAL */
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    zIndex: 1000,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
  },

  modal: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#ffffff',
    padding: '22px 20px 20px',
    borderRadius: '16px',
    textAlign: 'center',
    boxShadow: '0 20px 40px rgba(30, 64, 175, 0.35)',
  },

  modalTitle: {
    margin: '0 0 10px',
    fontSize: '20px',
    fontWeight: 700,
    color: '#1e3a8a',
  },

  modalImage: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
    borderRadius: '10px',
    marginBottom: '10px',
  },

  modalMeta: {
    margin: '4px 0',
    fontSize: '14px',
    color: '#1e3a8a',
  },

  modalDescription: {
    margin: '4px 0',
    fontSize: '13px',
    color: '#475569',
  },

  label: {
    fontWeight: '600',
    display: 'block',
    marginBottom: '6px',
    fontSize: '13px',
    color: '#1e3a8a',
  },

  select: {
    width: '100%',
    padding: '9px 10px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    marginBottom: '14px',
    fontSize: '14px',
  },

  primaryButton: {
    width: '100%',
    padding: '11px',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    border: 'none',
    borderRadius: '999px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '4px',
    color: '#ffffff',
    boxShadow: '0 8px 20px rgba(37, 99, 235, 0.35)',
  },

  secondaryButton: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#ffffff',
    borderRadius: '999px',
    border: '1px solid #2563eb',
    color: '#2563eb',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '8px',
  },
};

export default Home;
