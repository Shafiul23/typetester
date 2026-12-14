import { Button, Toast, EmptyState } from "@shafiul23/atoms";
import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import styles from "./Profile.module.css";
import { useNavigate } from "react-router-dom";
import Loading from "../../components/Loading/Loading";

interface Score {
  score_id: number;
  user_id: number;
  username: string;
  score: number;
  duration_seconds: number | null;
  created: string;
}

const Profile: React.FC = () => {
  const { username, logout } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [orderBy, setOrderBy] = useState<string>("created");
  const [openToast, setOpenToast] = useState(false);

  const navigate = useNavigate();

  const deleteProfile = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete your profile? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_API_URL}/auth/delete`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete profile.");
      }

      logout();
      navigate("/login");
    } catch (err: any) {
      setErrorMessage(err.message);
      setOpenToast(true);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setScores([]);
    const fetchScores = async () => {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_BACKEND_API_URL}/auth/personal?order_by=${orderBy}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch personal scores.");
        }

        const data = await response.json();
        if (active) setScores(data.personal);
      } catch (err: any) {
        if (!active) return;
        setErrorMessage(err.message);
        setOpenToast(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchScores();
    return () => { active = false; };
  }, [orderBy]);

  const handleCloseToast = () => {
    setOpenToast(false);
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <Loading />
      </div>
    );
  }

  return (
    <div className={styles.profileContainer}>
      {username && (
        <h1 className={styles.username}>{`Welcome, ${username}`}</h1>
      )}


      <div className={styles.tableContainer}>
        <div className={styles.tableTitleContainer}>
          <h2 className={styles.tableTitle}>Your Scores</h2>
          {orderBy === "created" ? (
            <Button
              size="small" className={styles.sortButton}
              onClick={() => setOrderBy("score")}
            >
              Sort by Score
            </Button>
          ) : (
            <Button
              size="small" className={styles.sortButton}
              onClick={() => setOrderBy("created")}
            >
              Sort by Date
            </Button>
          )}
        </div>
        {scores.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Score / wpm</th>
                <th>Duration</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((score) => (
                <tr key={score.score_id}>
                  <td>{score.score}</td>
                  <td>{score.duration_seconds == null ? "Unknown" : `${score.duration_seconds} s`}</td>
                  <td>
                    {new Date(score.created).toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: false,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No scores to display." />
        )}
      </div>
      <Button
        onClick={deleteProfile}
        variant="secondary"
        className={styles.deleteButton}
        data-testid="delete-button"
      >
        Delete Profile
      </Button>

      {openToast && (
        <div className="notifications">
          <Toast tone="negative" duration={6000} onDismiss={handleCloseToast}>
            {errorMessage || "Something went wrong"}
          </Toast>
        </div>
      )}
    </div>
  );
};

export default Profile;
