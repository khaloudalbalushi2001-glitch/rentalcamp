import React, { useEffect, useState, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { jsPDF } from 'jspdf';
import { Bar } from 'react-chartjs-2';
import Swal from 'sweetalert2';
import 'chart.js/auto';
import { useSelector } from 'react-redux';

const BillingReport = () => {
  const [rentals, setRentals] = useState([]);
  const [filteredRentals, setFilteredRentals] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showChart, setShowChart] = useState(false);

  const user = useSelector((state) => state.users.user);
  const API_URL = process.env.REACT_APP_SERVER_URL;

  const fetchBillingData = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/rentals/owner/${user._id}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      const approvedRentals = list.filter(
        (rental) => (rental.status || '').toLowerCase() === 'approved'
      );
      setRentals(approvedRentals);
      setFilteredRentals(approvedRentals);
    } catch (error) {
      console.error('Error fetching billing data:', error);
      Swal.fire('Error', 'Could not fetch billing data.', 'error');
    }
  }, [API_URL, user]);

  useEffect(() => {
    if (user?.role === 'owner') {
      fetchBillingData();
    }
  }, [user, fetchBillingData]);

  const handleFilter = () => {
    if (!fromDate || !toDate) {
      Swal.fire('Missing dates', 'Please select both From and To dates!', 'warning');
      return;
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);
    to.setHours(23, 59, 59, 999);

    const filtered = rentals.filter((rental) => {
      const rentalDate = new Date(rental.rentalDate);
      return rentalDate >= from && rentalDate <= to;
    });

    setFilteredRentals(filtered);
  };

  const calculateTotalEarnings = () =>
    filteredRentals.reduce(
      (total, rental) => total + Number(rental.totalCost || 0),
      0
    );

  const totalEarnings = calculateTotalEarnings();
  const totalCount = filteredRentals.length;

  const handleDownloadPDF = () => {
    if (filteredRentals.length === 0) {
      Swal.fire('No data', 'There are no rentals in the selected range.', 'info');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Billing Report', 10, 12);

    doc.setFontSize(11);
    doc.text(`Owner: ${user?.name || 'N/A'}`, 10, 20);
    if (fromDate && toDate) {
      doc.text(`Period: ${fromDate} to ${toDate}`, 10, 26);
    }

    let y = 36;
    filteredRentals.forEach((rental, index) => {
      const line = `${index + 1}. ${rental.equipmentName} | ${
        Number(rental.totalCost || 0).toFixed(2)
      } OMR | ${new Date(rental.rentalDate).toLocaleDateString()}`;
      doc.text(line, 10, y);
      y += 8;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

    doc.setFontSize(12);
    doc.text(
      `Total Earnings: ${totalEarnings.toFixed(2)} OMR`,
      10,
      y + 8 > 280 ? 280 : y + 8
    );
    doc.save('billing_report.pdf');

    Swal.fire('Downloaded!', 'Billing Report PDF has been saved.', 'success');
  };

  const chartData = {
    labels: filteredRentals.map((rental) => rental.equipmentName),
    datasets: [
      {
        label: 'Earnings (OMR)',
        data: filteredRentals.map((rental) =>
          Number(rental.totalCost || 0).toFixed(2)
        ),
        backgroundColor: 'rgba(37, 99, 235, 0.45)',
        borderColor: 'rgba(37, 99, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          font: { size: 12 },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  // Guard: only owners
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
          {/* Header */}
          <header style={styles.header}>
            <div>
              <h1 style={styles.heading}>Billing Report</h1>
              <p style={styles.subtitle}>
                View confirmed earnings from approved rentals and export them for your
                records.
              </p>
            </div>
          </header>

          {/* Summary cards */}
          <section style={styles.cardsGrid}>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Approved Rentals</h3>
              <div style={styles.metric}>{rentals.length}</div>
            </div>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Filtered Rentals</h3>
              <div style={styles.metric}>{totalCount}</div>
            </div>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Total Earnings</h3>
              <div style={styles.metric}>OMR {totalEarnings.toFixed(2)}</div>
            </div>
            <div style={styles.card}>
              <h3 style={styles.cardLabel}>Average per Rental</h3>
              <div style={styles.metric}>
                {totalCount > 0 ? (totalEarnings / totalCount).toFixed(2) : '0.00'} OMR
              </div>
            </div>
          </section>

          {/* Filter + actions panel */}
          <section style={styles.panel}>
            <div style={styles.filterRow}>
              <div>
                <label style={styles.label}>From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  style={styles.dateInput}
                />
              </div>

              <div>
                <label style={styles.label}>To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  style={styles.dateInput}
                />
              </div>

              <button style={styles.primaryBtn} onClick={handleFilter}>
                Apply Filter
              </button>

              <div style={styles.actionsRight}>
                <button
                  style={styles.chartBtn}
                  onClick={() => setShowChart(true)}
                  type="button"
                >
                  Show Chart
                </button>
              </div>
            </div>
          </section>

          {/* Earnings total line */}
          <div style={styles.totalBox}>
            <span style={styles.totalLabel}>Total Earnings (current view):</span>
            <span style={styles.totalValue}>OMR {totalEarnings.toFixed(2)}</span>
          </div>

          {/* Rentals Table */}
          <section style={styles.panel}>
            <h2 style={styles.panelTitle}>Approved Rentals</h2>
            <p style={styles.panelSubtitle}>
              Only rentals with status <strong>Approved</strong> are included in this
              billing report.
            </p>

            {filteredRentals.length === 0 ? (
              <div style={styles.emptyState}>
                <p style={styles.emptyTitle}>No approved rentals in selected range</p>
                <p style={styles.emptyText}>
                  Try adjusting the date range or wait until more rentals are approved.
                </p>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Equipment</th>
                      <th style={styles.th}>Customer</th>
                      <th style={styles.th}>Total Cost</th>
                      <th style={styles.th}>Rental Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRentals.map((rental, index) => (
                      <tr
                        key={index}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = '#f9fafb')
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor = 'white')
                        }
                      >
                        <td style={styles.td}>{rental.equipmentName}</td>
                        <td style={styles.td}>{rental.customerName}</td>
                        <td style={styles.tdCenter}>
                          OMR {Number(rental.totalCost || 0).toFixed(2)}
                        </td>
                        <td style={styles.tdCenter}>
                          {new Date(rental.rentalDate).toLocaleDateString()}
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

      {/* Chart Modal */}
      {showChart && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHead}>
              <h3 style={styles.modalTitle}>Earnings Chart</h3>
              <button
                style={styles.modalClose}
                type="button"
                onClick={() => setShowChart(false)}
              >
                ✕
              </button>
            </div>
            <div style={styles.modalBody}>
              {filteredRentals.length === 0 ? (
                <p style={styles.emptyText}>
                  No data to display. Try changing the filter dates.
                </p>
              ) : (
                <Bar data={chartData} options={chartOptions} />
              )}
            </div>
            <div style={styles.modalFoot}>
              <button
                style={styles.secondaryBtn}
                type="button"
                onClick={() => setShowChart(false)}
              >
                Close
              </button>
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
  },
  heading: {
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
    // border: '1px solid '#e5e7eb',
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

  // Panel + filter row
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '16px',
    boxShadow: '0 6px 12px rgba(15,23,42,0.06)',
    marginBottom: '20px',
  },
  filterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  label: {
    display: 'block',
    marginBottom: '4px',
    fontSize: '0.8rem',
    color: '#475569',
    fontWeight: 600,
  },
  dateInput: {
    padding: '8px 10px',
    borderRadius: '10px',
    border: '1px solid #dbe2f0',
    fontSize: '0.9rem',
    outline: 'none',
  },
  actionsRight: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  primaryBtn: {
    padding: '9px 16px',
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
  chartBtn: {
    padding: '9px 16px',
    borderRadius: '999px',
    border: 'none',
    background: 'linear-gradient(135deg,#0ea5e9,#0369a1)',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '0.9rem',
    cursor: 'pointer',
  },

  // Panel titles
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

  // Total box
  totalBox: {
    margin: '10px 0 18px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e0ebff',
    borderRadius: '12px',
    padding: '10px 14px',
  },
  totalLabel: {
    fontSize: '0.9rem',
    color: '#1d4ed8',
    fontWeight: 600,
  },
  totalValue: {
    fontSize: '1.05rem',
    fontWeight: 800,
    color: '#1d4ed8',
  },

  // Table
  tableWrapper: {
    width: '100%',
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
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

  // Modal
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
    width: 'min(640px, 100%)',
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
    justifyContent: 'space-between',
    alignItems: 'center',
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
    padding: '16px',
  },
  modalFoot: {
    padding: '12px 16px',
    borderTop: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'flex-end',
  },
};

export default BillingReport;
