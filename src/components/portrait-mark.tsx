import styles from "./portrait-mark.module.css";

/** The navigation supplies --nav-progress (0 to 1) and its own accessible label. */
export function PortraitMark() {
  return <span aria-hidden="true" className={styles.mark} />;
}
