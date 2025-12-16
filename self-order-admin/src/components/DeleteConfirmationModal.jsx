// self-order-admin/src/components/DeleteConfirmationModal.jsx

import { Modal, Button } from "react-bootstrap";

export const DeleteConfirmationModal = ({
  show,
  onHide,
  onConfirm,
  menuName,
}) => {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Konfirmasi Hapus</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Apakah Anda yakin ingin menghapus menu: <strong>{menuName}</strong>?
        Tindakan ini tidak dapat dibatalkan.
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Batal
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          Ya, Hapus
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
