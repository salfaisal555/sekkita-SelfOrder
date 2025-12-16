// self-order-admin/src/pages/AdminHomePage.jsx

import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Spinner, Alert } from "react-bootstrap";
import axios from "axios";
import { Bar } from "react-chartjs-2"; // Import komponen grafik Bar
// Import elemen-elemen Chart.js yang dibutuhkan
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Daftarkan elemen Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const AdminHomePage = ({ token }) => {
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const api = axios.create({
    baseURL: "https://api.sekkita.my.id/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get("/dashboard/summary");
        setSummaryData(response.data.data);
      } catch (err) {
        setError("Gagal memuat data dashboard.");
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [token]); // Tambahkan token sebagai dependency

  // Konfigurasi untuk Chart.js
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Pendapatan 7 Hari Terakhir",
      },
    },
    scales: {
      y: {
        ticks: {
          // Format angka di sumbu Y sebagai Rupiah
          callback: function (value, index, values) {
            return "Rp " + value.toLocaleString("id-ID");
          },
        },
      },
    },
  };

  // Data untuk Chart.js (diambil dari summaryData)
  const chartData = {
    labels: summaryData?.last7DaysSales?.map((d) => d.date) || [],
    datasets: [
      {
        label: "Pendapatan (Rp)",
        data: summaryData?.last7DaysSales?.map((d) => d.revenue) || [],
        backgroundColor: "rgba(106, 27, 154, 0.6)", // Warna ungu semi-transparan
        borderColor: "rgba(106, 27, 154, 1)",
        borderWidth: 1,
      },
    ],
  };

  if (loading)
    return (
      <div className="text-center p-5">
        <Spinner animation="border" style={{ color: "var(--primary-color)" }} />
      </div>
    );

  return (
    <Container>
      {error && <Alert variant="danger">{error}</Alert>}

      <h2 className="mb-4">Dashboard</h2>

      {summaryData && (
        <>
          {/* Kartu Ringkasan */}
          <Row className="g-4 mb-4">
            <Col md={6}>
              <Card className="shadow-sm border-0 text-center">
                <Card.Body>
                  <Card.Title className="text-muted">
                    Pendapatan Hari Ini
                  </Card.Title>
                  <Card.Text
                    className="fs-2 fw-bold"
                    style={{ color: "var(--primary-color)" }}
                  >
                    Rp {summaryData.todaysRevenue.toLocaleString("id-ID")}
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm border-0 text-center">
                <Card.Body>
                  <Card.Title className="text-muted">
                    Total Pesanan Hari Ini
                  </Card.Title>
                  <Card.Text className="fs-2 fw-bold">
                    {summaryData.todaysTotalOrders}
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Grafik Penjualan */}
          <Card className="shadow-sm border-0">
            <Card.Body>
              <Bar options={chartOptions} data={chartData} />
            </Card.Body>
          </Card>
        </>
      )}
    </Container>
  );
};
