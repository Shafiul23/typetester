import { Button, Toast } from "@shafiul23/atoms";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./Register.module.css";
import Loading from "../../components/Loading/Loading";
import { useValidation } from "../../hooks/useValidation";
import { readPendingScore } from "../../utils/pendingScore";
import useSubmitScore from "../../hooks/useSubmitScore";

const Register: React.FC = () => {
  const { register, login } = useAuth();
  const { validationError, validateInputs } = useValidation();
  const { submitScore } = useSubmitScore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [openToast, setOpenToast] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setBackendError(null);

    if (!validateInputs(username, password, confirmPassword)) {
      setLoading(false);
      return;
    }

    try {
      const registerRes = await register(username, password);
      if (!registerRes?.success) {
        setBackendError(registerRes?.message || "Registration failed");
        setOpenToast(true);
        return;
      }

      const loginRes = await login(username, password);
      if (!loginRes?.success) {
        setBackendError(loginRes?.message || "Login failed");
        setOpenToast(true);
        navigate("/login");
        return;
      }

      const token = loginRes.token || localStorage.getItem("token");
      if (token) {
        localStorage.setItem("token", token);
      } else {
        setBackendError("Authentication token not found.");
        setOpenToast(true);
        return;
      }

      const pending = readPendingScore();
      if (pending) {
        const saved = await submitScore(pending.score, pending.duration_seconds);
        if (!saved) return;
        localStorage.removeItem("pendingScore");
        navigate("/profile");
      } else {
        navigate("/");
      }
    } catch (err) {
      setBackendError("An unexpected error occurred.");
      setOpenToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseToast = () => {
    setOpenToast(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Create Account</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="username" className={styles.label}>
              Username
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              required
              className={styles.input}
            />
          </div>
          <div className={styles.requirements}>
            Username must contain:
            <ul>
              <li>At least 3 characters</li>
              <li>Only letters and numbers</li>
            </ul>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <input
              type="password"
              id="password"
              data-testid="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={styles.input}
            />
          </div>
          <div className={styles.requirements}>
            Password must contain:
            <ul>
              <li>At least 6 characters</li>
              <li>At least 1 lowercase letter</li>
              <li>At least 1 number</li>
            </ul>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="confirmPassword" className={styles.label}>
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className={styles.input}
            />
          </div>
          {validationError && (
            <div className={styles.errorMessage}>{validationError}</div>
          )}

          <div className={styles.buttonGroup}>
            <Button
              type="submit"
              disabled={loading}
              fullWidth
            >
              Register
            </Button>
          </div>
          {loading && <Loading />}

          <div className={styles.loginRedirect}>
            <p>
              Already have an account?{" "}
              <Link to="/login" className={styles.link}>
                Login
              </Link>
            </p>
          </div>
        </form>
      </div>

      {openToast && (
        <div className="notifications">
          <Toast tone="negative" duration={6000} onDismiss={handleCloseToast}>
            {backendError || "Something went wrong"}
          </Toast>
        </div>
      )}
    </div>
  );
};

export default Register;
