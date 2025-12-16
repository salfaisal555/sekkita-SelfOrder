// self-order-admin/src/pages/ReportsPage.jsx

import { useState } from "react";
import {
  Container,
  Button,
  Spinner,
  Alert,
  Form,
  Row,
  Col,
  Card,
  Table,
} from "react-bootstrap";
import axios from "axios";
import { Printer } from "react-bootstrap-icons";

// Fungsi helper untuk format tanggal (YYYY-MM-DD)
const getTodayDate = () => {
  return new Date().toISOString().split("T")[0];
};

export const ReportsPage = ({ token }) => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState(getTodayDate());
  const [endDate, setEndDate] = useState(getTodayDate());

  const api = axios.create({
    baseURL: "https://api.sekkita.my.id/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const handleGenerateReport = async () => {
    setLoading(true);
    setError(null);
    setReportData(null);
    try {
      const response = await api.get("/orders/sales-report", {
        params: { startDate, endDate },
      });
      setReportData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil laporan.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Container>
      {/* Bagian Filter Tanggal (d-print-none) */}
      <div className="d-print-none">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="mb-0">Laporan Penjualan</h2>
          <Button
            onClick={handlePrint}
            variant="outline-secondary"
            disabled={!reportData}
          >
            <Printer className="me-2" /> Cetak Laporan
          </Button>
        </div>
        {error && (
          <Alert variant="danger" onClose={() => setError(null)} dismissible>
            {error}
          </Alert>
        )}
        <Card className="shadow-sm mb-4">
          <Card.Body>
            <Row className="g-3 align-items-end">
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Tanggal Awal</Form.Label>
                  <Form.Control
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Tanggal Akhir</Form.Label>
                  <Form.Control
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Button
                  onClick={handleGenerateReport}
                  disabled={loading}
                  className="w-100"
                >
                  {loading ? (
                    <Spinner as="span" size="sm" />
                  ) : (
                    "Tampilkan Laporan"
                  )}
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>

      {/* Area Hasil Laporan */}
      {reportData && (
        <div id="report-content">
          <h3 className="text-center">Laporan Penjualan (Completed)</h3>
          <p className="text-center text-muted">
            Periode: {startDate} s/d {endDate}
          </p>
          {/* Kartu Ringkasan Omzet & Pesanan */}
          <Row className="g-3 mb-3">
            <Col md={6}>
              <Card className="bg-success text-white">
                <Card.Body>
                  <Card.Title>Total Omzet</Card.Title>
                  <Card.Text className="fs-3 fw-bold">
                    Rp {reportData.totalRevenue.toLocaleString("id-ID")}
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="bg-info text-white">
                <Card.Body>
                  <Card.Title>Total Pesanan Selesai</Card.Title>
                  <Card.Text className="fs-3 fw-bold">
                    {reportData.totalOrders} Pesanan
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          <h4 className="mt-4">Rincian Pesanan Selesai</h4>
          <Table striped bordered hover responsive>
            {/* --- PERBAIKAN DI SINI --- */}
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Nama Pelanggan</th>
                <th>Tipe Order</th>
                <th>Metode Bayar</th>
                <th>Total Bayar</th>
              </tr>
              {/* Pastikan tidak ada spasi atau teks lain antara </tr> dan </thead> */}
            </thead>
            {/* --- AKHIR PERBAIKAN --- */}
            <tbody>
              {reportData.orders.map((order) => (
                <tr key={order._id}>
                  <td>{new Date(order.createdAt).toLocaleString("id-ID")}</td>
                  <td>{order.customer.name}</td>
                  <td>{order.orderType}</td>
                  <td>{order.paymentMethod}</td>
                  <td>Rp {order.totalAmount.toLocaleString("id-ID")}</td>
                </tr>
              ))}
              {/* Tambahkan baris jika tidak ada data */}
              {reportData.orders.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center text-muted">
                    Tidak ada pesanan completed pada periode ini.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      )}
    </Container>
  );
};
