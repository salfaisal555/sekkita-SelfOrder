// self-order-frontend/src/components/PaymentPage.jsx

import { useState, useEffect } from "react";
import {
  Container,
  Button,
  Card,
  Row,
  Col,
  Spinner,
  Alert,
  Image,
  Modal,
  Badge,
  ListGroup,
} from "react-bootstrap";
import {
  ArrowLeft,
  CashCoin,
  QrCode,
  CheckCircleFill,
} from "react-bootstrap-icons";
import axios from "axios";

export const PaymentPage = ({
  orderDetails: initialOrderDetails,
  onBack,
  onPaymentSuccess,
}) => {
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showQrModal, setShowQrModal] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(initialOrderDetails);
  const orderStatus = currentOrder?.status || "PENDING";

  // --- Logika Polling Status Order ---
  useEffect(() => {
    let intervalId = null;
    let isActive = true;
    const fetchCurrentOrderDetails = async () => {
      if (!currentOrder?._id || !isActive) {
        if (intervalId) clearInterval(intervalId);
        return;
      }
      try {
        const response = await axios.get(
          `https://api.sekkita.my.id/api/orders/${currentOrder._id}`
        );
        const updatedOrder = response.data.data.order;
        if (
          isActive &&
          updatedOrder &&
          updatedOrder.status !== currentOrder.status
        ) {
          setCurrentOrder(updatedOrder);
          if (updatedOrder.status !== "PENDING") {
            if (intervalId) clearInterval(intervalId);
            setShowQrModal(false);
            if (
              updatedOrder.status === "PAID" ||
              updatedOrder.status === "COMPLETED"
            ) {
              onPaymentSuccess();
            }
          }
        } else if (isActive && updatedOrder) {
          setCurrentOrder(updatedOrder);
        }
      } catch (err) {
        console.error("(Polling) Gagal:", err.message);
        if (
          isActive &&
          err.response &&
          (err.response.status === 404 || err.response.status === 400)
        ) {
          setError(err.response.data.message || "Error saat cek status.");
          if (intervalId) clearInterval(intervalId);
        }
      }
    };
    if (paymentMethod && orderStatus === "PENDING") {
      fetchCurrentOrderDetails();
      intervalId = setInterval(fetchCurrentOrderDetails, 7000);
    }
    return () => {
      isActive = false;
      if (intervalId) clearInterval(intervalId);
    };
  }, [paymentMethod, orderStatus, currentOrder?._id, onPaymentSuccess]);

  const handleQrisPayment = async () => {
    setPaymentMethod("QRIS");
    setLoading(true);
    setError("");
    setShowQrModal(true);
    setQrCodeUrl("");
    try {
      const response = await axios.post(
        "https://api.sekkita.my.id/api/payments/charge-qris",
        { orderId: currentOrder._id }
      );
      setQrCodeUrl(response.data.qrCodeUrl);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal membuat QR Code.");
      setShowQrModal(false);
      setPaymentMethod(null);
    } finally {
      setLoading(false);
    }
  };
  const handleCashPayment = () => {
    setPaymentMethod("CASH");
  };

  // --- Tampilan Kondisional ---

  if (!currentOrder) {
    return (
      <Container className="mt-5 text-center">
        {" "}
        <Alert variant="danger">
          Error: Detail pesanan tidak ditemukan.
        </Alert>{" "}
        <Button variant="secondary" onClick={onBack}>
          Kembali
        </Button>{" "}
      </Container>
    );
  }

  // 1. Tampilan Sukses (PAID / COMPLETED) --> Struk Digital
  if (orderStatus === "PAID" || orderStatus === "COMPLETED") {
    const subtotal = currentOrder.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const tax = currentOrder.totalAmount - subtotal;
    return (
      <Container
        fluid
        className="p-0"
        style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}
      >
        <div className="d-flex align-items-center justify-content-between p-3 bg-white shadow-sm">
          <div></div> {/* Spacer */}
          <h5 className="mb-0 fw-bold text-success">
            <CheckCircleFill className="me-2" />
            Pembayaran Berhasil
          </h5>
          <Button
            variant="link"
            onClick={onBack}
            className="p-0 text-secondary"
          >
            Selesai
          </Button>
        </div>
        <Container className="py-4" id="receipt-content">
          <Card className="shadow-sm border-0">
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <Image
                  src="https://iili.io/KUXKHxe.png" // Ganti dengan URL logo Anda
                  className="mb-2"
                  style={{ width: "70px", height: "70px" }}
                />
                <h5 className="fw-bold mb-1">Sekkita Hut</h5>
                <p className="text-muted small mb-0">Terima kasih!</p>
              </div>
              <Row className="mb-3">
                <Col xs={6}>
                  <small className="text-muted d-block">Nama</small>
                  <span className="fw-bold">{currentOrder.customer.name}</span>
                </Col>
                <Col xs={6} className="text-end">
                  <small className="text-muted d-block">Tanggal</small>
                  <span className="fw-bold">
                    {new Date(currentOrder.createdAt).toLocaleString("id-ID")}
                  </span>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col xs={6}>
                  <small className="text-muted d-block">Order ID</small>
                  <span className="fw-bold">{currentOrder._id}</span>
                </Col>
                <Col xs={6} className="text-end">
                  <small className="text-muted d-block">Metode</small>
                  <span className="fw-bold">
                    {currentOrder.paymentMethod || "N/A"}
                  </span>
                </Col>
              </Row>
              <hr />
              <h6 className="fw-bold mb-3">Rincian:</h6>
              <ListGroup variant="flush" className="mb-3">
                {currentOrder.items.map((item, index) => (
                  <ListGroup.Item
                    key={index}
                    className="d-flex justify-content-between px-0 py-1 border-0"
                  >
                    <span>
                      {item.quantity}x {item.name}
                    </span>
                    <span>
                      Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                    </span>
                  </ListGroup.Item>
                ))}
              </ListGroup>
              <hr />
              <div className="d-flex justify-content-between text-muted mb-1">
                <span>Subtotal</span>
                <span>Rp {subtotal.toLocaleString("id-ID")}</span>
              </div>
              <div className="d-flex justify-content-between text-muted mb-2">
                <span>Pajak</span>
                <span>Rp {tax.toLocaleString("id-ID")}</span>
              </div>
              <div className="d-flex justify-content-between fw-bold fs-5 mt-2">
                <span>Total</span>
                <span style={{ color: "var(--primary-color)" }}>
                  Rp {currentOrder.totalAmount.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="text-center mt-4 text-success fw-bold fs-5">
                LUNAS
              </div>
            </Card.Body>
          </Card>
          <div className="mt-4 text-center">
            <Button variant="primary" onClick={onBack}>
              {" "}
              Pesan Lagi{" "}
            </Button>
          </div>
        </Container>
      </Container>
    );
  }

  // 2. Tampilan Gagal / Dibatalkan (CANCELLED)
  if (orderStatus === "CANCELLED") {
    return (
      <Container className="mt-5 text-center">
        <QrCode size={80} className="text-danger mb-4" />{" "}
        {/* Pertimbangkan ikon lain jika perlu */}
        <h1 className="display-5 text-danger">Pembayaran Gagal/Dibatalkan</h1>
        <p className="lead">Silakan coba lagi atau hubungi kasir.</p>
        <p>
          Nomor Order: <strong>{currentOrder._id}</strong>
        </p>
        <p>
          Status: <Badge bg="danger">{orderStatus}</Badge>
        </p>
        <Button variant="secondary" onClick={onBack} className="mt-3">
          Kembali ke Menu
        </Button>
      </Container>
    );
  }

  // 3. Tampilan Instruksi Tunai
  if (paymentMethod === "CASH") {
    return (
      <Container
        fluid
        className="p-0"
        style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}
      >
        <div className="d-flex align-items-center p-3 bg-white shadow-sm sticky-top">
          <Button
            variant="link"
            onClick={() => setPaymentMethod(null)}
            className="p-0 me-2 text-dark"
          >
            <ArrowLeft size={24} />
          </Button>
          <h5 className="mb-0 fw-bold">Bayar di Kasir</h5>
        </div>
        <Container className="py-4 text-center">
          <CashCoin size={60} className="text-success mb-3" />
          <h2 className="fw-bold">Instruksi Bayar Tunai</h2>
          <p className="lead mb-4">
            Silakan tunjukkan detail pesanan di bawah ini kepada kasir.
          </p>
          <Card
            className="shadow-sm border-0 d-inline-block p-4 mt-2"
            style={{ maxWidth: "400px", textAlign: "left" }}
          >
            <div className="mb-2">
              <small className="text-muted d-block">Nama:</small>
              <h5 className="fw-bold">{currentOrder.customer.name}</h5>
            </div>
            <div className="mb-3">
              <small className="text-muted d-block">Order ID:</small>
              <h6 className="fw-bold">{currentOrder._id}</h6>
            </div>
            <hr />
            <div className="d-flex justify-content-between mb-3">
              <span className="fw-bold">Total:</span>
              <span className="fw-bold fs-5 text-success">
                Rp {currentOrder.totalAmount.toLocaleString("id-ID")}
              </span>
            </div>
            <Alert variant="warning" className="text-center">
              Status: <strong>{orderStatus}</strong> <br />
              {orderStatus === "PENDING" && (
                <>
                  <Spinner animation="grow" size="sm" /> Menunggu konfirmasi...
                </>
              )}
            </Alert>
          </Card>
          <Button variant="outline-secondary" onClick={onBack} className="mt-4">
            Kembali ke Menu (Bayar Nanti)
          </Button>
        </Container>
      </Container>
    );
  }

  // --- KODE JSX UNTUK TAMPILAN AWAL / QRIS (YANG SEBELUMNYA HILANG) ---
  // 4. Tampilan Awal (Pilih Metode) atau Menampilkan Modal QRIS
  return (
    <Container
      fluid
      className="p-0"
      style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}
    >
      {/* Header */}
      <div className="d-flex align-items-center p-3 bg-white shadow-sm sticky-top">
        <Button variant="link" onClick={onBack} className="p-0 me-2 text-dark">
          <ArrowLeft size={24} />
        </Button>
        <h5 className="mb-0 fw-bold">Pembayaran</h5>
      </div>

      <Container className="py-4">
        {/* Card Ringkasan */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="text-center bg-white border-0 pt-3">
            <h3 className="fw-bold">Ringkasan Pesanan</h3>
          </Card.Header>
          <Card.Body>
            <Card.Title className="text-muted">Total Tagihan:</Card.Title>
            <h1
              className="display-5 fw-bold mb-3"
              style={{ color: "var(--primary-color)" }}
            >
              Rp {currentOrder.totalAmount.toLocaleString("id-ID")}
            </h1>
            <p className="text-muted mb-1">
              A/N: <strong>{currentOrder.customer.name}</strong>
            </p>
            <p className="text-muted">
              Order ID: <strong>{currentOrder._id}</strong>
            </p>
          </Card.Body>
        </Card>

        {/* Alert Error */}
        {error && (
          <Alert variant="danger" className="mt-3">
            {error}
          </Alert>
        )}

        {/* Pilihan Metode Pembayaran (Hanya tampil jika belum dipilih & tidak loading) */}
        {!paymentMethod && !loading && (
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h5 className="fw-bold mb-3 text-center">
                Pilih Metode Pembayaran:
              </h5>
              <Row className="g-3">
                <Col xs={6}>
                  <Button
                    variant="outline-primary"
                    className="w-100 p-3 d-flex flex-column align-items-center"
                    onClick={handleQrisPayment}
                    disabled={loading}
                    style={{
                      borderColor: "var(--primary-color)",
                      color: "var(--primary-color)",
                    }}
                  >
                    <QrCode size={30} className="mb-2" />
                    <br />
                    <span className="fw-bold">QRIS</span>
                  </Button>
                </Col>
                <Col xs={6}>
                  <Button
                    variant="outline-success"
                    className="w-100 p-3 d-flex flex-column align-items-center"
                    onClick={handleCashPayment}
                    disabled={loading}
                  >
                    <CashCoin size={30} className="mb-2" />
                    <br />
                    <span className="fw-bold">Tunai</span>
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        )}

        {/* Spinner Loading Awal (jika perlu) */}
        {loading && !showQrModal && (
          <div className="text-center mt-3">
            <Spinner style={{ color: "var(--primary-color)" }} />
          </div>
        )}

        {/* Modal QR Code */}
        <Modal
          show={showQrModal}
          onHide={() => {
            setShowQrModal(false);
            setPaymentMethod(null);
            setError("");
          }}
          centered
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title>Scan QRIS untuk Membayar</Modal.Title>
          </Modal.Header>
          <Modal.Body className="text-center">
            {loading && !qrCodeUrl && (
              <Spinner
                animation="border"
                style={{ color: "var(--primary-color)" }}
                className="my-3"
              />
            )}
            {qrCodeUrl && !loading && (
              <Image src={qrCodeUrl} fluid className="mb-3 border rounded" />
            )}
            {error && !loading && <Alert variant="danger">{error}</Alert>}
            <h5 className="fw-bold">
              Total: Rp {currentOrder.totalAmount.toLocaleString("id-ID")}
            </h5>
            {!error && (
              <Alert
                variant={orderStatus === "PENDING" ? "info" : "success"}
                className="mt-3"
              >
                Status: <strong>{orderStatus}</strong> <br />
                {orderStatus === "PENDING" && !loading && (
                  <>
                    <Spinner animation="grow" size="sm" /> Menunggu
                    pembayaran...
                  </>
                )}
                {(orderStatus === "PAID" || orderStatus === "COMPLETED") &&
                  "Pembayaran diterima!"}
              </Alert>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => {
                setShowQrModal(false);
                setPaymentMethod(null);
                setError("");
              }}
            >
              {error ? "Coba Lagi / Ganti Metode" : "Batal"}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </Container>
  );
  // --- AKHIR PERBAIKAN ---
};
