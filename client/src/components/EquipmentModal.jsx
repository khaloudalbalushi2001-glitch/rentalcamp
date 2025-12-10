import React, { useState } from 'react';
import Swal from 'sweetalert2';

const EquipmentModal = ({ item, onClose }) => {
  const [rentalDuration, setRentalDuration] = useState('');
  const API_URL = process.env.REACT_APP_SERVER_URL;

  if (!item) return null;

  const handleAddToCart = () => {
    if (!rentalDuration) {
      Swal.fire({
        icon: 'warning',
        title: 'Please select rental duration',
        confirmButtonColor: '#1d4ed8',
      });
      return;
    }

    const cartItem = {
      name: item.name,
      price: item.price,
      image: item.image,
      rentalDuration,
      equipmentId: item._id,
      ownerId: item.ownerId,
    };

    const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
    existingCart.push(cartItem);
    localStorage.setItem('cart', JSON.stringify(existingCart));

    Swal.fire({
      icon: 'success',
      title: 'Added to Cart!',
      text: `${item.name} has been added.`,
      confirmButtonColor: '#1d4ed8',
    });

    onClose();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>{item.name}</h3>
          <button style={styles.closeIconButton} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {/* Image */}
        <img
          src={`${API_URL}/assets/images/${item.image}`}
          alt={item.name}
          style={styles.image}
        />

        {/* Price */}
        <p style={styles.price}>
          <span style={styles.priceStrong}>OMR {item.price}</span>
          <span style={styles.priceUnit}> / day</span>
        </p>

        {/* Description */}
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>Description</h4>
          <p style={styles.sectionText}>
            {item.description || 'No description available.'}
          </p>
        </div>

        {/* Divider */}
        <hr style={styles.divider} />

        {/* Rental duration */}
        <div style={styles.section}>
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

        {/* Buttons */}
        <button style={styles.primaryButton} onClick={handleAddToCart}>
          Add to Cart
        </button>

        <button style={styles.secondaryButton} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '16px',
  },
  modal: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#ffffff',
    borderRadius: '18px',
    padding: '20px 20px 18px',
    boxShadow: '0 20px 40px rgba(15, 23, 42, 0.45)',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    marginBottom: '8px',
  },
  modalTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 700,
    color: '#0f172a',
  },
  closeIconButton: {
    border: 'none',
    background: 'transparent',
    fontSize: '20px',
    cursor: 'pointer',
    lineHeight: 1,
    padding: 0,
    color: '#64748b',
  },
  image: {
    width: '100%',
    height: '210px',
    objectFit: 'cover',
    borderRadius: '12px',
    margin: '10px 0 8px',
  },
  price: {
    textAlign: 'right',
    fontSize: '14px',
    margin: '4px 0 10px',
  },
  priceStrong: {
    fontWeight: 800,
    color: '#065f46',
  },
  priceUnit: {
    color: '#6b7280',
    marginLeft: '2px',
  },
  section: {
    marginBottom: '10px',
  },
  sectionTitle: {
    margin: '0 0 4px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#111827',
  },
  sectionText: {
    margin: 0,
    fontSize: '13px',
    color: '#4b5563',
  },
  divider: {
    border: 0,
    borderTop: '1px solid #e5e7eb',
    margin: '10px 0 14px',
  },
  label: {
    fontWeight: 600,
    fontSize: '13px',
    display: 'block',
    marginBottom: '5px',
    color: '#374151',
  },
  select: {
    width: '100%',
    padding: '9px 10px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    fontSize: '14px',
  },
 primaryButton: {
  width: "100%",
  marginTop: "14px",
  padding: "11px",
  background: "linear-gradient(135deg, #2563eb, #1d4ed8)", // BLUE THEME
  border: "none",
  borderRadius: "999px",
  fontWeight: 700,
  cursor: "pointer",
  color: "#ffffff",
  boxShadow: "0 8px 20px rgba(37, 99, 235, 0.35)", // BLUE SHADOW
  transition: "0.2s",
},

  secondaryButton: {
    width: '100%',
    marginTop: '8px',
    padding: '9px',
    backgroundColor: '#ffffff',
    borderRadius: '999px',
    border: '1px solid #d1d5db',
    fontWeight: 600,
    cursor: 'pointer',
    color: '#374151',
  },
};

export default EquipmentModal;
