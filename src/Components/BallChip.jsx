import { styles } from "../styles/themes";
 
export default function BallChip({ val }) {
  return <span style={styles.ballChip(String(val))}>{val}</span>;
}
 