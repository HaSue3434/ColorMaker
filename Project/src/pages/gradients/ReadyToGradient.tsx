import { useEffect, useState } from "react";
import "../../styles/gradients/readyToGradient.css";

/** 화면 너비 → 열 개수 (CSS 브레이크포인트와 맞춤) */
function getColumnCount() {
  if (window.matchMedia("(max-width: 640px)").matches) return 1;
  if (window.matchMedia("(max-width: 1024px)").matches) return 2;
  return 3;
}

function useColumnCount() {
  const [count, setCount] = useState(getColumnCount);
  useEffect(() => {
    const update = () => setCount(getColumnCount());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return count;
}

// 나중에 DB 데이터로 바꾸면 됨 (개수 제한 없음)
const ITEMS = Array.from({ length: 12 }, (_, i) => ({ id: i }));

export default function ReadyToGradient() {
  const columnCount = useColumnCount();

  // 카드를 순서대로 열에 나눠 담기: 0→1열, 1→2열, 2→3열, 3→1열 ...
  const columns = Array.from({ length: columnCount }, () => [] as { item: (typeof ITEMS)[number]; size: "small" | "big" }[]);
  ITEMS.forEach((item, i) => {
    const col = i % columnCount;
    const row = Math.floor(i / columnCount);
    // 바둑판처럼 엇갈리게: (행 + 열)이 짝수면 small, 홀수면 big
    const size = (row + col) % 2 === 0 ? "small" : "big";
    columns[col].push({ item, size });
  });

  return (
    <div className="ready-to-gradient">
      <div className="ready-head">
        <h2 className="ready-title">Ready-to-Use Gradients</h2>
        <p className="ready-sub">Here are some gradients you can use right away!</p>
      </div>

      <div className="curated-gradients">
        <div className="gradient-grid">
          {columns.map((col, c) => (
            <div key={c} className="gradient-column">
              {col.map(({ item, size }) => (
                <div key={item.id} className={`gradient-card ${size}`}>
                    <div className="gradient-frame">
                        <div className="gradient"
                        style={{ background: `linear-gradient(45deg, #2C01ED, #13CFB9)` }}> </div>
                    </div>
                    <div className="card-footer">
                        <div className="gradient-infor">

                            <p className="name">Gradient</p>
                            <div className="attribute">
                               <p className="type">Linear</p>
                            </div>
                            
                        </div>
                        <div className="btn-group">
                            
                        </div>
                    </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}