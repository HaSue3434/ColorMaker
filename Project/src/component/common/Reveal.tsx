import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "../../styles/common/reveal.css";

interface RevealProps {
  children: ReactNode;
  /** 나타날 때 지연(ms) */
  delay?: number;
  className?: string;
}

/** 화면에 들어오면 fade in, 나가면 fade out */
export default function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.15,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal${visible ? " is-visible" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}