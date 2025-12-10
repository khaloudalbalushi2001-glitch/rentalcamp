// src/components/EquipmentCard.jsx

import React from 'react';

const EquipmentCard = ({ image, name, price, onRentNowClick }) => {
  const API_URL = process.env.REACT_APP_SERVER_URL;

  return (
    <div style={styles.card}>
      {/* Image */}
      <div style={styles.imageBox}>
        <img
          src={`${API_URL}/assets/images/${image}`}
          alt={name}
          style={styles.image}
        />
      </div>

      {/* Bottom content */}
      <div style={styles.bottom}>
        <h3 style={styles.title}>{name}</h3>

        <p style={styles.price}>
          <span style={styles.amount}>{price}</span>
          <span style={styles.unit}> OMR / day</span>
        </p>

        <button style={styles.btn} onClick={onRentNowClick}>
          Rent Now
        </button>
      </div>
    </div>
  );
};

const styles = {
  card: {
    width: "100%",
    maxWidth: "280px",      // ⭐ fix width
    background: "#1e293b",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 12px 24px rgba(0,0,0,0.15)",
    transition: "0.2s",
    margin: "0 auto",        // ⭐ center when single item exists
  },

  imageBox: {
    width: "100%",
    height: "180px",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  bottom: {
    padding: "16px",
    textAlign: "center",
  },

  title: {
    margin: "0 0 8px",
    fontSize: "16px",
    fontWeight: "700",
    color: "#fff",
  },

  price: {
    margin: "0 0 12px",
    fontSize: "15px",
  },

  amount: {
    color: "#4ade80",
    fontWeight: "900",
  },

  unit: {
    color: "#fff",
    opacity: 0.75,
  },

btn: {
  width: "100%",
  padding: "10px 0",
  background: "linear-gradient(135deg, #2563eb, #1d4ed8)", // BLUE THEME
  borderRadius: "999px",
  border: "none",
  fontWeight: "700",
  color: "#fff",
  cursor: "pointer",
  marginTop: "6px",
  boxShadow: "0 8px 20px rgba(37, 99, 235, 0.35)", // blue shadow
  transition: "0.2s",
},

};

export default EquipmentCard;
