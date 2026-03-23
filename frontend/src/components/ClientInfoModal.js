import { useEffect, useRef } from "react";

function ClientInfoModal({ client, onClose }) {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose();
      }
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  if (!client) return null;

  return (
    <div
      className="client-info-modal"
      style={{
        position: "fixed",
        top: "20%",
        left: "30%",
        width: "40%",
        backgroundColor: "white",
        border: "1px solid #ccc",
        padding: "1rem",
        zIndex: 1000,
      }}
    >
      <div ref={modalRef}>
        <h3>{client.name}</h3>
        <p>
          <strong>Телефон:</strong> {client.phone}
        </p>
        <button onClick={onClose}>Закрыть</button>
      </div>
    </div>
  );
}

export default ClientInfoModal;
