import { useEffect, useRef } from "react";

function UserInfoModal({ user, onClose }) {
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

  if (!user) return null;

  return (
    <div
      className="user-info-modal"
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
        <h3>{user.full_name}</h3>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        <p>
          <strong>Телефон:</strong> {user.phone}
        </p>
        <button onClick={onClose}>Закрыть</button>
      </div>
    </div>
  );
}

export default UserInfoModal;
