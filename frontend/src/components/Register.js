import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../api";
import { IMaskInput } from "react-imask";
import Layout from "./Layout";

function Register() {
  const [form, setForm] = useState({
    username: "",
    password: "",
    repeatPassword: "",
    full_name: "",
    email: "",
    phone: "",
  });

  const [error, setError] = useState("");
  const [touched, setTouched] = useState({});
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const isFieldEmpty = (name) => !form[name]?.trim();
  const isValidEmail = (email) =>
    /^[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(email);
  const isValidPhone = (phone) =>
    /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(phone);

  useEffect(() => {
    API.get("/auth/profile")
      .then((res) => {
        if (res.data.role !== "admin") {
          navigate("/dashboard");
        } else {
          setLoading(false);
        }
      })
      .catch(() => navigate("/dashboard"));
  }, []);

  if (loading) return <p>Загрузка...</p>;

  const handleRegister = async (e) => {
    e.preventDefault();
    setTouched({
      username: true,
      password: true,
      repeatPassword: true,
      full_name: true,
      email: true,
      phone: true,
    });

    if (form.password !== form.repeatPassword) {
      return setError("Пароли не совпадают");
    }

    if (
      Object.values(form).some((v) => !v.trim()) ||
      !isValidEmail(form.email) ||
      !isValidPhone(form.phone)
    ) {
      return setError("Пожалуйста, заполните все поля корректно");
    }

    try {
      const { repeatPassword, ...payload } = form;
      await API.post("/auth/register", payload);
      alert("Пользователь зарегистрирован");
    } catch (err) {
      setError(
        "Ошибка при регистрации. Возможно, пользователь уже существует."
      );
    }
  };

  const inputStyle = (name, condition = true) =>
    touched[name] && condition ? { border: "1px solid red" } : undefined;

  return (
    <Layout>
      <div style={{ padding: "2rem" }}>
        <h2>Добавление пользователя</h2>
        <form onSubmit={handleRegister}>
          <div>
            <label>Логин:</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              style={inputStyle("username", isFieldEmpty("username"))}
            />
          </div>
          <div>
            <label>Пароль:</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              style={inputStyle("password", isFieldEmpty("password"))}
            />
          </div>
          <div>
            <label>Повторите пароль:</label>
            <input
              type="password"
              name="repeatPassword"
              value={form.repeatPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              style={inputStyle(
                "repeatPassword",
                form.password !== form.repeatPassword
              )}
            />
          </div>
          <div>
            <label>ФИО:</label>
            <input
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              style={inputStyle("full_name", isFieldEmpty("full_name"))}
            />
          </div>
          <div>
            <label>Email:</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="example@domain.com"
              required
              style={inputStyle("email", !isValidEmail(form.email))}
            />
          </div>
          <div>
            <label>Телефон:</label>
            <IMaskInput
              mask="+7 (000) 000-00-00"
              name="phone"
              value={form.phone}
              onAccept={(value) => setForm((prev) => ({ ...prev, phone: value }))}
              onBlur={handleBlur}
              required
              placeholder="+7 (___) ___-__-__"
              style={inputStyle("phone", !isValidPhone(form.phone))}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: "1rem" }}>
            <button type="submit">Добавить</button>
          </div>
          {error && <p style={{ color: "red" }}>{error}</p>}
        </form>
        <div style={{ display: "flex", justifyContent: "center", marginTop: "1rem" }}>
          <button onClick={() => navigate("/dashboard")}>
            Назад
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Register;