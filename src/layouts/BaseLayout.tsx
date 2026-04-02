import { Outlet } from "react-router-dom";
import styles from "./BaseLayout.module.css";

export function BaseLayout() {
  return (
    <div className={styles.root}>
      <header className={styles.header}>H5 内嵌应用</header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
