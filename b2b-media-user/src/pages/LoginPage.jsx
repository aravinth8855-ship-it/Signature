import {useLanguage} from "../context/LanguageContext";
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../components/Auth/AuthForm.css";

export default function LoginPage() {
  const {t}=useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [accountType,setAccountType]=useState("normal");
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(form.email, form.password, accountType);
      navigate(location.state?.from || (accountType==="business"?"/dashboard":"/account"));
    } catch (err) {
      // 403 "Please verify your email before logging in": send them to the OTP screen
      // (email pre-filled, resend available) instead of showing a plain error.
      if (err.status === 403 && /verify/i.test(err.message || "")) {
        navigate("/verify-email", { state: { email: form.email.trim() } });
        return;
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-shell auth-page">
      <p className="eyebrow">{t("auth.ui.0")}</p>
      <h1>{t("auth.ui.1")}</h1>
      <p className="section-sub">{t("auth.ui.2")}</p>
      {error && <div className="auth-form__error">{error}</div>}
      <form className="auth-form" onSubmit={onSubmit}>
        <div className="account-type-switch">{['normal','business'].map(type=><button type="button" key={type} aria-pressed={accountType===type} onClick={()=>setAccountType(type)}>{type==='normal'?'Normal Login':'Business Login'}</button>)}</div>
        <input required type="email" placeholder={t("auth.ui.3")} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input required type="password" placeholder={t("auth.ui.4")} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="btn btn-accent" disabled={busy} type="submit">{busy ? t("auth.ui.5") : t("auth.ui.6")}</button>
      </form>
      <p><Link to="/forgot-password">Forgot password?</Link></p><p className="auth-page__switch">New here? <Link to={`/register?type=${accountType}`}>{t("auth.ui.8")}</Link></p>
    </div>
  );
}
