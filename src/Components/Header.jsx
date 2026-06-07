import { styles } from "../styles/themes";

export default function Header({ title, right }) {
  return (
    <div style={styles.header}>
      <div style={styles.headerTitle}>{title}</div>
      {right && <div>{right}</div>}
    </div>
  );
}