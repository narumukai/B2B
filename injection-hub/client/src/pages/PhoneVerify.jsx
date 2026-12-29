import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { sendOtp, verifyOtp } from "../services/api.js";

export default function PhoneVerify({ onVerified }) {
  const navigate = useNavigate();
  //const location = useLocation();

  const [step, setStep] = useState("phone"); // phone | otp
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const location = useLocation();
  const from = location.state?.from?.pathname || location.state?.from || "";
  const [role, setRole] = useState(from === "/sell" ? "seller" : "buyer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return setError("சரியான 10 இலக்க மொபைல் நம்பர் கொடுங்கள்");
    }
    setLoading(true);
    try {
      await sendOtp(phone, role);
      setStep("otp");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token } = await verifyOtp(phone, otp);
      localStorage.setItem("authToken", token);
      onVerified?.();
      const next =
        role === "seller" ? "/sell"
          : from && from !== "/" ? location.state.from
            : "/machines";
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 420 }}>
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h3 className="mb-1">Register / Login</h3>
            <p className="text-muted">
              Please verify your mobile number to {role === "seller" ? "sell your machine" : "view the machine details"}.
            </p>

            {error && <div className="alert alert-danger py-2">{error}</div>}

            {step === "phone" ? (
              <form onSubmit={handleSend}>
                <div className="btn-group w-100 mb-3">
                  <button type="button"
                    className={`btn ${role === "buyer" ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setRole("buyer")}>Buyer</button>
                  <button type="button"
                    className={`btn ${role === "seller" ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setRole("seller")}>Seller</button>
                </div>

                <label className="form-label">Mobile Number</label>
                <div className="input-group mb-3">
                  <span className="input-group-text">+91</span>
                  <input type="tel" className="form-control" maxLength={10}
                    inputMode="numeric" placeholder="10 digit number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
                </div>
                <button className="btn btn-primary w-100" disabled={loading}>
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerify}>
                <p className="small">OTP sent to: +91 {phone}
                  <button type="button" className="btn btn-link btn-sm"
                    onClick={() => { setStep("phone"); setOtp(""); }}>Change</button>
                </p>
                <input type="text" className="form-control text-center fs-4 mb-3"
                  maxLength={6} inputMode="numeric" placeholder="______"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
                <button className="btn btn-success w-100" disabled={loading || otp.length !== 6}>
                  {loading ? "Verifying..." : "Verify & Continue"}
                </button>
                <button type="button" className="btn btn-link w-100 mt-2" onClick={handleSend}>
                  Resend OTP
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}