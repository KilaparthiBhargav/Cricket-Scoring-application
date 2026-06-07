import { styles, COLORS } from "../styles/themes";

export default function PlayerSelectModal({ title, titleColor = COLORS.gold, players, onSelect }) {
  return (
    <div style={styles.modal}>
      <div style={styles.modalBox}>
        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: titleColor,
            marginBottom: 16,
          }}
        >
          {title}
        </div>
        {players.map((p) => (
          <button
            key={p.idx}
            style={styles.playerBtn(false)}
            onClick={() => onSelect(p.idx)}
          >
            <span>{p.name}</span>
            {p.stats && (
              <span
                style={{
                  fontSize: 11,
                  color: COLORS.grayLight,
                  marginLeft: 8,
                }}
              >
                {p.stats}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}