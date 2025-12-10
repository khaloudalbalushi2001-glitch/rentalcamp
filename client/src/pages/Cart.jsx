// src/pages/Cart.js

import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, clearCart } from '../Store/cartSlice';
import Navbar from '../components/Navbar';
import Swal from 'sweetalert2';

const Cart = () => {
  const cartItems = useSelector((state) => state.cart.cartItems);
  const user = useSelector((state) => state.users.user);
  const dispatch = useDispatch();

  const [selectedItem, setSelectedItem] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);

  const getDaysFromDuration = (duration) => {
    if (duration === '1 Day') return 1;
    if (duration === '3 Days') return 3;
    if (duration === '1 Week') return 7;
    return 1;
  };

  const calculateTotal = (item) => {
    return item.price * getDaysFromDuration(item.rentalDuration);
  };

  // Overall cart totals
  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + calculateTotal(item),
        0
      ),
    [cartItems]
  );

  const handleCheckout = (item) => {
    setSelectedItem(item);
    setShowSummary(true);
  };

  const handleProceed = () => {
    setShowSummary(false);
    setShowPayment(true);
  };

  const handleDeleteItem = (itemId) => {
    Swal.fire({
      title: 'Remove this item?',
      text: 'You are removing this item from your cart.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, remove it',
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(removeFromCart(itemId));
        Swal.fire('Removed', 'Item has been removed from your cart.', 'success');
      }
    });
  };

  const handleClearCart = () => {
    if (!cartItems.length) return;
    Swal.fire({
      title: 'Clear entire cart?',
      text: 'This will remove all items from your cart.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, clear it',
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(clearCart());
        Swal.fire('Cleared', 'Your cart is now empty.', 'success');
      }
    });
  };

  const handleConfirmRental = async () => {
    if (!selectedItem) return;

    // 🔹 Ensure totalCost is always stored with 2 decimals
    const totalCost = Number(calculateTotal(selectedItem).toFixed(2));

    try {
      const res = await fetch(`${process.env.REACT_APP_SERVER_URL}/api/rentals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipmentId: selectedItem.equipmentId,
          equipmentName: selectedItem.name,
          image: selectedItem.image,
          ownerId: selectedItem.ownerId,
          customerId: user._id,
          rentalDuration: selectedItem.rentalDuration,
          totalCost, // already fixed to 2 decimals
        }),
      });

      if (res.ok) {
        dispatch(removeFromCart(selectedItem.equipmentId));
        setShowPayment(false);
        setShowThankYou(true);
      } else {
        throw new Error('Rental failed');
      }
    } catch (error) {
      console.error('Error saving rental:', error);
      Swal.fire('Error', 'Failed to confirm rental. Please try again.', 'error');
    }
  };

  return (
    <>
      <Navbar />
      <div style={styles.page}>
        <main style={styles.wrapper}>
          <div style={styles.headerRow}>
            <div>
              <h2 style={styles.heading}>Your Cart</h2>
              <p style={styles.subHeading}>
                Review your camping equipment rental before confirming.
              </p>
            </div>
            {cartItems.length > 0 && (
              <button style={styles.clearBtn} onClick={handleClearCart}>
                Clear Cart
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <div style={styles.emptyBox}>
              <p style={styles.emptyText}>Your cart is empty. Add some camping gear!</p>
              <button
                style={styles.backBtn}
                onClick={() => (window.location.href = '/home')}
              >
                ← Back to Equipment
              </button>
            </div>
          ) : (
            <div style={styles.grid}>
              {/* LEFT: Items */}
              <section style={styles.listPanel}>
                {cartItems.map((item, index) => (
                  <div key={item.equipmentId || index} style={styles.itemRow}>
                    <div style={styles.thumbWrap}>
                      <img
                        src={`${process.env.REACT_APP_SERVER_URL}/assets/images/${item.image}`}
                        alt={item.name}
                        style={styles.thumb}
                      />
                    </div>
                    <div style={styles.itemInfo}>
                      <div style={styles.itemHeader}>
                        <div>
                          <h3 style={styles.itemTitle}>{item.name}</h3>
                          <div style={styles.itemMeta}>
                            <span style={styles.badge}>
                              {item.rentalDuration || 'Duration not set'}
                            </span>
                          </div>
                        </div>
                        <div style={styles.itemPriceBlock}>
                          <div style={styles.itemPriceLabel}>Total</div>
                          <div style={styles.itemPrice}>
                            OMR {calculateTotal(item).toFixed(2)}
                          </div>
                        </div>
                      </div>

                      <div style={styles.rowActions}>
                        <button
                          style={styles.checkoutBtn}
                          onClick={() => handleCheckout(item)}
                        >
                          Checkout
                        </button>
                        <button
                          style={styles.removeBtn}
                          onClick={() => handleDeleteItem(item.equipmentId)}
                        >
                          🗑 Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </section>

              {/* RIGHT: Summary */}
              <aside style={styles.summarySide}>
                <div style={styles.summaryCard}>
                  <h3 style={styles.summaryTitle}>Order Summary</h3>

                  <div style={styles.summaryRow}>
                    <span>Items</span>
                    <span>{cartItems.length}</span>
                  </div>

                  <div style={styles.summaryRow}>
                    <span>Subtotal</span>
                    <strong>OMR {cartSubtotal.toFixed(2)}</strong>
                  </div>

                  <div style={styles.summaryRow}>
                    <span>Estimated Shipping</span>
                    <span>OMR 0.00</span>
                  </div>

                  <div style={{ ...styles.summaryRow, ...styles.summaryTotalRow }}>
                    <span>Total</span>
                    <strong>OMR {cartSubtotal.toFixed(2)}</strong>
                  </div>

                  <button
                    style={styles.summaryPrimaryBtn}
                    onClick={() => {
                      if (!cartItems.length) return;
                      if (!selectedItem) {
                        setSelectedItem(cartItems[0]);
                        setShowSummary(true);
                      } else {
                        setShowSummary(true);
                      }
                    }}
                  >
                    Proceed to Checkout
                  </button>

                  <button
                    style={styles.summarySecondaryBtn}
                    onClick={() => (window.location.href = '/home')}
                  >
                    ← Continue browsing
                  </button>
                </div>
              </aside>
            </div>
          )}
        </main>

        {/* === Summary Modal === */}
        {showSummary && selectedItem && (
          <div style={styles.modalOverlay}>
            <div style={styles.modal}>
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>Rental Summary</h3>
                <button
                  style={styles.modalClose}
                  onClick={() => setShowSummary(false)}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <p style={styles.modalText}>
                <strong>{selectedItem.name}</strong>
              </p>
              <p style={styles.modalText}>
                Duration:{' '}
                <span style={styles.modalChip}>{selectedItem.rentalDuration}</span>
              </p>
              <p style={styles.modalText}>
                Total:{' '}
                <strong>OMR {calculateTotal(selectedItem).toFixed(2)}</strong>
              </p>

              <button style={styles.modalPrimaryBtn} onClick={handleProceed}>
                Confirm & Continue
              </button>
            </div>
          </div>
        )}

        {/* === Payment Modal === */}
        {showPayment && selectedItem && (
          <div style={styles.modalOverlay}>
            <div style={styles.modal}>
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>Confirm Rental & Payment</h3>
                <button
                  style={styles.modalClose}
                  onClick={() => setShowPayment(false)}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <p style={styles.modalText}>
                {selectedItem.name} – {selectedItem.rentalDuration}
              </p>
              <p style={styles.modalText}>
                <strong>Payment:</strong> Cash on Delivery
              </p>
              <p style={styles.modalText}>
                <strong>Total:</strong> OMR {calculateTotal(selectedItem).toFixed(2)}
              </p>

              <button style={styles.modalPrimaryBtn} onClick={handleConfirmRental}>
                Confirm Rental
              </button>
            </div>
          </div>
        )}

        {/* === Thank You Modal === */}
        {showThankYou && selectedItem && (
          <div style={styles.modalOverlay}>
            <div style={styles.thankYouCard}>
              <h2 style={styles.thankYouTitle}>✅ Rental Confirmed!</h2>
              <p style={styles.thankYouText}>
                You booked <strong>{selectedItem.name}</strong> for{' '}
                <strong>{selectedItem.rentalDuration}</strong>.
              </p>
              <p style={styles.thankYouText}>
                Total:{' '}
                <strong>OMR {calculateTotal(selectedItem).toFixed(2)}</strong>
              </p>

              <button
                style={styles.thankYouBtn}
                onClick={() => {
                  setShowThankYou(false);
                  setSelectedItem(null);
                  window.location.href = '/home';
                }}
              >
                Back to Equipment
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

// styles object unchanged …
const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f6f8ff', // match HTML bg
  },
  wrapper: {
    maxWidth: '1140px',
    margin: '0 auto',
    padding: '28px 20px 40px',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '18px',
  },
  heading: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 800,
    color: '#0f172a',
  },
  subHeading: {
    margin: '4px 0 0',
    fontSize: '13px',
    color: '#6b7280',
  },
  clearBtn: {
    padding: '8px 14px',
    borderRadius: '999px',
    border: '1px solid #bfdbfe',
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 0.9fr)',
    gap: '20px',
  },
  listPanel: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 12px 24px rgba(15, 23, 42, 0.08)',
    padding: '10px 10px 4px',
  },
  itemRow: {
    display: 'flex',
    gap: '14px',
    padding: '10px 8px 12px',
    borderBottom: '1px solid #e5e7eb',
  },
  thumbWrap: {
    flex: '0 0 90px',
  },
  thumb: {
    width: '90px',
    height: '90px',
    borderRadius: '12px',
    objectFit: 'cover',
    border: '1px solid #e5e7eb',
    backgroundColor: '#f3f4f6',
  },
  itemInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '8px',
  },
  itemTitle: {
    margin: 0,
    fontSize: '15px',
    fontWeight: 700,
    color: '#111827',
  },
  itemMeta: {
    marginTop: '4px',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '999px',
    fontSize: '11px',
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    fontWeight: 600,
  },
  itemPriceBlock: {
    textAlign: 'right',
    minWidth: '110px',
  },
  itemPriceLabel: {
    fontSize: '11px',
    color: '#6b7280',
    marginBottom: '2px',
  },
  itemPrice: {
    fontSize: '14px',
    fontWeight: 800,
    color: '#111827',
  },
  rowActions: {
    marginTop: '8px',
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  checkoutBtn: {
    padding: '7px 14px',
    borderRadius: '999px',
    border: 'none',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: '#ffffff',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  removeBtn: {
    padding: '7px 12px',
    borderRadius: '999px',
    border: '1px solid #fecaca',
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  summarySide: {
    position: 'sticky',
    top: '76px',
    alignSelf: 'flex-start',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 12px 24px rgba(15, 23, 42, 0.08)',
    padding: '18px 18px 16px',
  },
  summaryTitle: {
    margin: '0 0 10px',
    fontSize: '16px',
    fontWeight: 800,
    color: '#111827',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '6px 0',
    fontSize: '13px',
    borderBottom: '1px dashed #e5e7eb',
    color: '#4b5563',
  },
  summaryTotalRow: {
    fontWeight: 800,
    color: '#111827',
  },
  summaryPrimaryBtn: {
    width: '100%',
    marginTop: '14px',
    padding: '11px',
    borderRadius: '999px',
    border: 'none',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: '#ffffff',
    fontWeight: 800,
    fontSize: '13px',
    cursor: 'pointer',
    boxShadow: '0 14px 30px rgba(37, 99, 235, 0.4)',
  },
  summarySecondaryBtn: {
    width: '100%',
    marginTop: '8px',
    padding: '9px',
    borderRadius: '999px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    color: '#374151',
    fontWeight: 600,
    fontSize: '13px',
    cursor: 'pointer',
  },
  emptyBox: {
    marginTop: '40px',
    backgroundColor: '#e0ecff',
    borderRadius: '16px',
    padding: '24px',
    textAlign: 'center',
    border: '1px dashed #bfdbfe',
  },
  emptyText: {
    margin: 0,
    fontSize: '14px',
    color: '#1e3a8a',
  },
  backBtn: {
    marginTop: '14px',
    padding: '9px 16px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontWeight: 700,
    cursor: 'pointer',
  },
  modalOverlay: {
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
    maxWidth: '380px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '18px 18px 16px',
    boxShadow: '0 20px 40px rgba(15, 23, 42, 0.45)',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    marginBottom: '8px',
  },
  modalTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 800,
    color: '#111827',
  },
  modalClose: {
    border: 'none',
    background: 'transparent',
    fontSize: '20px',
    cursor: 'pointer',
    color: '#6b7280',
  },
  modalText: {
    margin: '6px 0',
    fontSize: '13px',
    color: '#4b5563',
  },
  modalChip: {
    display: 'inline-block',
    padding: '3px 8px',
    borderRadius: '999px',
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    fontSize: '11px',
    fontWeight: 600,
  },
  modalPrimaryBtn: {
    width: '100%',
    marginTop: '14px',
    padding: '10px',
    borderRadius: '999px',
    border: 'none',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: '#ffffff',
    fontWeight: 800,
    fontSize: '13px',
    cursor: 'pointer',
  },
  thankYouCard: {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: '#eff6ff',
    borderRadius: '16px',
    padding: '24px 22px 20px',
    textAlign: 'center',
    border: '1px solid #bfdbfe',
    boxShadow: '0 20px 40px rgba(30, 64, 175, 0.35)',
  },
  thankYouTitle: {
    margin: '0 0 10px',
    fontSize: '20px',
    fontWeight: 800,
    color: '#1e3a8a',
  },
  thankYouText: {
    margin: '4px 0',
    fontSize: '14px',
    color: '#1e40af',
  },
  thankYouBtn: {
    marginTop: '18px',
    padding: '10px 18px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#1f2937',
    color: '#f9fafb',
    fontWeight: 700,
    cursor: 'pointer',
  },
};

export default Cart;
