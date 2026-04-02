import { Link } from "react-router-dom";
import styles from "./index.module.css";

export function NotFound() {
  return (
    <div className={styles.root}>
      <div className={styles.code}>404</div>
      <div className={styles.desc}>页面不存在</div>
      <Link className={styles.link} to="/">
        返回首页
      </Link>
    </div>
  );
}
