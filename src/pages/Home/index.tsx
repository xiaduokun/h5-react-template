import { useNavigate } from "react-router-dom";
import styles from "./index.module.css";
import { useAppStore } from "@/store/app";
import { getRuntimeEnv } from "@/utils/env";

export function Home() {
  const navigate = useNavigate();
  const counter = useAppStore((s) => s.counter);
  const inc = useAppStore((s) => s.inc);

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>首页</h1>
      <div className={styles.card}>
        <div>运行环境: {getRuntimeEnv()}</div>
        <div>构建时间: {__APP_BUILD_TIME__}</div>
      </div>
      <div className={styles.card}>
        <div>counter: {counter}</div>
        <button className={styles.button} onClick={inc} type="button">
          +1
        </button>
      </div>
      <div className={styles.card}>
        <button className={styles.button} onClick={() => navigate("/not-exist")} type="button">
          去 404
        </button>
      </div>
    </div>
  );
}
