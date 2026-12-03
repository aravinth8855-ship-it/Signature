import {useLanguage} from "../../context/LanguageContext";
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import OtpInput from "./OtpInput";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;
const EXPIRY_MINUTES = 10;

function maskEmail(email) {
  const [user = "", domain = ""] = email.split("@");
  const shown = user.slice(0, Math.min(2, user.length));
  return `${shown}${"•".repeat(Math.max(2, user.length - shown.length))}@${domain}`;
}

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * OTP entry screen.
 *  - onVerify(code): resolve when accepted, throw { message, status } when not
 *  - onResend():     ask the API to send a fresh code
 *  - initialSeconds: resend cool-down (use 0 to allow resending immediately)
 *  - intro:          optional notice shown above the code boxes
 */
export default function OtpStep({ email, onVerify, onResend, onChangeEmail, initialSeconds = RESEND_SECONDS, intro, changeLabel = "Change email" }) {
  const {t}=useLanguage();
  const length = OTP_LENGTH;
  const resendSeconds = RESEND_SECONDS;
  const expiryMinutes = EXPIRY_MINUTES;
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [shake, setShake] = useState(false);
  const [seconds, setSeconds] = useState(initialSeconds);
  const [errorStatus, setErrorStatus] = useState(null);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const submit = useCallback(
    async (value) => {
      if (busy || value.length !== length) return;
      setBusy(true);
      setError(null);
      setErrorStatus(null);
      setNotice(null);
      try {
        await onVerify(value);
      } catch (err) {
        setError((err && err.message) || "Verification failed. Please try again.");
        setErrorStatus(err && err.status);
        setShake(true);
        setCode("");
        setTimeout(() => setShake(false), 500);
      } finally {
        setBusy(false);
      }
    },
    [busy, length, onVerify]
  );

  // Verify automatically as soon as the last digit is entered.
  useEffect(() => {
    if (code.length === length) submit(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const resend = async () => {
    setResending(true);
    setError(null);
    setNotice(null);
    try {
      await onResend();
      setCode("");
      setSeconds(resendSeconds);
      setNotice("A new code is on its way.");
    } catch (err) {
      setError((err && err.message) || "Could not resend the code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="otp-step">
      <div className="otp-step__icon" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="10" width="38" height="28" rx="2" />
          <path d="M6 12l18 15L42 12" />
        </svg>
      </div>
      <h2 className="otp-step__title">{t("auth.ui.26")}</h2>
      {intro && <p className="otp-step__intro">{intro}</p>}
      <p className="otp-step__sub">
        {t("auth.otp.sent").replace("{n}",length)} <strong>{maskEmail(email)}</strong>.
        <br />{t("auth.otp.expiry").replace("{n}",expiryMinutes)}
      </p>

      <div className={shake ? "otp-shake" : ""}>
        <OtpInput length={length} value={code} onChange={setCode} disabled={busy} invalid={!!error} />
      </div>

      <div className="otp-step__status" aria-live="polite">
        {error && (
          <p className="otp-step__error">
            {error}
            {errorStatus === 409 && (
              <>
                {" "}
                <Link to="/login" className="otp-link">{t("auth.ui.6")}</Link>
              </>
            )}
          </p>
        )}
        {!error && notice && <p className="otp-step__notice">{notice}</p>}
      </div>

      <button
        type="button"
        className="btn btn-accent otp-step__verify"
        disabled={busy || code.length !== length}
        onClick={() => submit(code)}
      >
        {busy ? (
          <>
            <span className="otp-spinner" aria-hidden="true" /> {t("auth.ui.27")}
          </>
        ) : (
          t("auth.ui.28")
        )}
      </button>

      <div className="otp-step__resend">
        {seconds > 0 ? (
          <span>
            {t("auth.otp.resendIn")} <strong>{mmss(seconds)}</strong>
          </span>
        ) : (
          <button type="button" className="otp-link" onClick={resend} disabled={resending || busy}>
            {resending ? t("auth.ui.29") : t("auth.ui.30")}
          </button>
        )}
        <span className="otp-step__dot" aria-hidden="true">·</span>
        <button type="button" className="otp-link otp-link--muted" onClick={onChangeEmail} disabled={busy}>
          {changeLabel === "Change email" ? t("auth.ui.31") : changeLabel}
        </button>
      </div>

    </div>
  );
}
