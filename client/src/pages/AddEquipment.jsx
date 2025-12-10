// src/pages/AddEquipment.jsx

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Swal from 'sweetalert2';
import { useSelector } from 'react-redux';

const AddEquipment = () => {
  const [equipments, setEquipments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentEquipment, setCurrentEquipment] = useState(null);

  const [newEquipment, setNewEquipment] = useState({
    name: '',
    price: '',
    description: '',
    imageFile: null,
  });

  const user = useSelector((state) => state.users.user);
  const API_URL = process.env.REACT_APP_SERVER_URL;

  useEffect(() => {
    if (user?.role === 'owner') {
      fetchEquipments();
    }
  }, [user]);

  const fetchEquipments = async () => {
    try {
      const res = await fetch(`${API_URL}/api/equipment/owner/${user._id}`);
      const data = await res.json();
      setEquipments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching equipment:', error);
    }
  };

  const handleEdit = (item) => {
    setCurrentEquipment(item);
    setEditModalOpen(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this equipment!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${API_URL}/api/equipment/${id}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (res.ok) {
          Swal.fire('Deleted!', 'Equipment has been deleted.', 'success');
          fetchEquipments();
        } else {
          Swal.fire('Error!', data.message || 'Error deleting equipment', 'error');
        }
      } catch (error) {
        console.error('Error deleting equipment:', error);
        Swal.fire('Error!', 'Error deleting equipment', 'error');
      }
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/equipment/${currentEquipment._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: currentEquipment.name,
          price: currentEquipment.price,
          description: currentEquipment.description,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        Swal.fire('Success!', 'Equipment updated successfully.', 'success');
        setEditModalOpen(false);
        fetchEquipments();
      } else {
        Swal.fire('Error!', data.message || 'Error updating equipment', 'error');
      }
    } catch (error) {
      console.error('Error updating equipment:', error);
      Swal.fire('Error!', 'Error updating equipment', 'error');
    }
  };

  const handleFileChange = (e) => {
    setNewEquipment({ ...newEquipment, imageFile: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newEquipment.imageFile) {
      Swal.fire('Warning!', 'Please upload an image.', 'warning');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', newEquipment.name);
      formData.append('price', newEquipment.price);
      formData.append('description', newEquipment.description);
      formData.append('ownerId', user._id);
      formData.append('image', newEquipment.imageFile);

      const res = await fetch(`${API_URL}/api/equipment`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        Swal.fire('Success!', 'Equipment added successfully.', 'success');
        setShowModal(false);
        setNewEquipment({
          name: '',
          price: '',
          description: '',
          imageFile: null,
        });
        fetchEquipments();
      } else {
        Swal.fire('Error!', data.message || 'Error adding equipment', 'error');
      }
    } catch (error) {
      console.error('Error adding equipment:', error);
      Swal.fire('Error!', 'Error adding equipment', 'error');
    }
  };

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
                This page is only available for equipment owners. Please log in with an owner
                account.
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
          {/* Header + button */}
          <header style={styles.header}>
            <div>
              <h1 style={styles.title}>My Equipment</h1>
              <p style={styles.subtitle}>
                Add, edit, and manage all the camping equipment you rent out.
              </p>
            </div>
            <button style={styles.addBtn} onClick={() => setShowModal(true)}>
              <span style={styles.addBtnIcon}>＋</span>
              <span>Add Equipment</span>
            </button>
          </header>

          {/* Table panel */}
          <section style={styles.panel}>
            <h2 style={styles.panelTitle}>Equipment List</h2>
            <p style={styles.panelSubtitle}>
              These items will be visible to customers when they search for rentals.
            </p>

            {equipments.length === 0 ? (
              <div style={styles.emptyState}>
                <p style={styles.emptyTitle}>No equipment added yet</p>
                <p style={styles.emptyText}>
                  Click <strong>&ldquo;Add Equipment&rdquo;</strong> to create your first item.
                </p>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Image</th>
                      <th style={styles.th}>Name</th>
                      <th style={styles.th}>Price (OMR/day)</th>
                      <th style={styles.th}>Description</th>
                      <th style={styles.th}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipments.map((item) => (
                      <tr
                        key={item._id}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f9fafb')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                      >
                        <td style={styles.tdCenter}>
                          <div style={styles.imageShell}>
                            {item.image && (
                              <img
                                src={`${API_URL}/assets/images/${item.image}`}
                                alt={item.name}
                                style={styles.image}
                              />
                            )}
                          </div>
                        </td>
                        <td style={styles.td}>{item.name}</td>
                        <td style={styles.tdCenter}>{item.price}</td>
                        <td style={styles.descriptionCell}>
  {item.description?.length > 40
    ? item.description.slice(0, 40) + "..."
    : item.description}
</td>

                        <td style={styles.tdCenter}>
                          <button
                            style={styles.smallBtn}
                            type="button"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            style={{ ...styles.smallBtn, ...styles.smallBtnDanger }}
                            type="button"
                            onClick={() => handleDelete(item._id)}
                          >
                            Delete
                          </button>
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

      {/* Add Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHead}>
              <h3 style={styles.modalTitle}>Add New Equipment</h3>
              <button
                type="button"
                style={styles.modalClose}
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>
            <div style={styles.modalBody}>
              <form onSubmit={handleSubmit}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Family Tent (6P)"
                    value={newEquipment.name}
                    onChange={(e) =>
                      setNewEquipment({ ...newEquipment, name: e.target.value })
                    }
                    style={styles.input}
                    required
                  />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Price per day (OMR)</label>
                  <input
                    type="number"
                    placeholder="e.g. 15"
                    value={newEquipment.price}
                    onChange={(e) =>
                      setNewEquipment({ ...newEquipment, price: e.target.value })
                    }
                    style={styles.input}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Description</label>
                  <textarea
                    placeholder="Short description of the equipment"
                    value={newEquipment.description}
                    onChange={(e) =>
                      setNewEquipment({ ...newEquipment, description: e.target.value })
                    }
                    style={{ ...styles.input, height: '90px', resize: 'vertical' }}
                    required
                  />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Image</label>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    style={styles.input}
                    accept="image/*"
                    required
                  />
                  <p style={styles.hint}>
                    Tip: Use a clear photo of the item so customers can recognise it easily.
                  </p>
                </div>

                <div style={styles.modalFoot}>
                  <button type="button" style={styles.secondaryBtn} onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" style={styles.primaryBtn}>
                    Add Equipment
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && currentEquipment && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHead}>
              <h3 style={styles.modalTitle}>Edit Equipment</h3>
              <button
                type="button"
                style={styles.modalClose}
                onClick={() => setEditModalOpen(false)}
              >
                ✕
              </button>
            </div>
            <div style={styles.modalBody}>
              <form onSubmit={handleUpdate}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Name</label>
                  <input
                    type="text"
                    value={currentEquipment.name}
                    onChange={(e) =>
                      setCurrentEquipment({
                        ...currentEquipment,
                        name: e.target.value,
                      })
                    }
                    style={styles.input}
                    required
                  />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Price per day (OMR)</label>
                  <input
                    type="number"
                    value={currentEquipment.price}
                    onChange={(e) =>
                      setCurrentEquipment({
                        ...currentEquipment,
                        price: e.target.value,
                      })
                    }
                    style={styles.input}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Description</label>
                  <textarea
                    value={currentEquipment.description}
                    onChange={(e) =>
                      setCurrentEquipment({
                        ...currentEquipment,
                        description: e.target.value,
                      })
                    }
                    style={{ ...styles.input, height: '90px', resize: 'vertical' }}
                    required
                  />
                </div>

                <div style={styles.modalFoot}>
                  <button
                    type="button"
                    style={styles.secondaryBtn}
                    onClick={() => setEditModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" style={styles.primaryBtn}>
                    Update Equipment
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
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
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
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
  addBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '10px 16px',
    borderRadius: '999px',
    border: 'none',
    cursor: 'pointer',
    background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
    color: '#fff',
    fontWeight: 700,
    boxShadow: '0 10px 18px rgba(37,99,235,0.25)',
    fontSize: '0.9rem',
    whiteSpace: 'nowrap',
  },
  addBtnIcon: {
    fontSize: '1.2rem',
    marginTop: '-1px',
  },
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
    borderRadius: '12px',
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
    verticalAlign: 'top',
  },
  tdCenter: {
    padding: '12px',
    fontSize: '0.9rem',
    color: '#0f172a',
    borderBottom: '1px solid #e5e7eb',
    textAlign: 'center',
    verticalAlign: 'middle',
  },
  imageShell: {
    width: '64px',
    height: '64px',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    overflow: 'hidden',
    backgroundColor: '#f9fafb',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  smallBtn: {
    padding: '6px 12px',
    borderRadius: '999px',
    border: '1px solid #dbe2f0',
    backgroundColor: '#eff4ff',
    color: '#1d4ed8',
    fontWeight: 700,
    fontSize: '0.8rem',
    cursor: 'pointer',
    marginRight: '6px',
  },
  smallBtnDanger: {
    background:
      'linear-gradient(135deg,rgba(239,68,68,0.1),rgba(248,113,113,0.12))',
    borderColor: '#fecaca',
    color: '#b91c1c',
  },

  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15,23,42,0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '12px',
  },
  modal: {
    width: 'min(480px, 100%)',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 24px 60px rgba(15,23,42,0.35)',
    overflow: 'hidden',
  },
  modalHead: {
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  modalTitle: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: 700,
    color: '#0f172a',
  },
  modalClose: {
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    fontSize: '1rem',
    color: '#64748b',
  },
  modalBody: {
    padding: '14px 16px 12px',
  },
  modalFoot: {
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
  },
  fieldGroup: {
    marginBottom: '12px',
  },
  label: {
    display: 'block',
    marginBottom: '4px',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#475569',
  },
  input: {
    width: '100%',
    padding: '9px 10px',
    borderRadius: '10px',
    border: '1px solid #dbe2f0',
    fontSize: '0.9rem',
    outline: 'none',
  },
  hint: {
    marginTop: '4px',
    fontSize: '0.78rem',
    color: '#94a3b8',
  },
  primaryBtn: {
    padding: '9px 18px',
    borderRadius: '999px',
    border: 'none',
    background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  secondaryBtn: {
    padding: '9px 16px',
    borderRadius: '999px',
    border: '1px solid #dbe2f0',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  emptyState: {
    padding: '24px 12px 10px',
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

export default AddEquipment;
