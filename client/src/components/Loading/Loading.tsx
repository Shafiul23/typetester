import { Spinner } from "@shafiul23/atoms";
import React from "react";
import styles from "./Loading.module.css";

const Loading: React.FC = () => {
  return (
    <div className={styles.loadingContainer}>
      <Spinner size="large" />
      <div aria-hidden="true" className={styles.loadingText}>Loading...</div>
      <div className={styles.text}>
        If the server hasn't been used in a while, then it could take a minute
        to spin up again
      </div>
    </div>
  );
};

export default Loading;
