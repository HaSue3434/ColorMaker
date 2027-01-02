import { useEffect, useRef, useState, type ElementType } from "react";

/** 랜덤으로 칠할 색상 (한 글자에 한 색씩) */
const TITLE_COLORS = ["#E46344", "#AC1DFF", "#16AA27", "#1C86FF", "#D2691E"];

/** 색상이 고정되는 글자 */
const FIXED_CHAR_COLORS: Record<string, string> = { "!": "#E46344" };

interface RandomColorTitleProps {
  /** 줄 단위 텍스트 (줄마다 <br />) */
  lines: string[];
  /** 감싸는 태그 (기본 h2) */
  as?: ElementType;
  className?: string;
}

interface Pick {
  line: number;
  index: number;
  /** 칠할 글자 수 (1 또는 2) */
  length: number;
  color: string;
}

/** 색을 칠할 수 있는 글자인지 (영문/숫자/한글, 고정 색 글자 제외) */
const isPaintable = (ch: string) => !FIXED_CHAR_COLORS[ch] && /[0-9A-Za-z가-힣]/.test(ch);

/** 색 글자가 날아 들어오는 애니메이션 설정 */
const FLY_DURATION = 900; // ms
const FLY_STAGGER = 70; // 글자마다 시작 간격 (ms)
const FLY_DISTANCE = [40, 110]; // 출발 거리 범위 (px)

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** 글자 하나의 출발 상태: 랜덤 방향 / 거리, 절반쯤은 크게 회전 */
const randomStart = () => {
  const angle = rand(0, Math.PI * 2);
  const distance = rand(FLY_DISTANCE[0], FLY_DISTANCE[1]);
  const spin = Math.random() < 0.5 ? rand(-30, 30) : (Math.random() < 0.5 ? -1 : 1) * rand(180, 540);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    rotate: spin,
    scale: rand(0.3, 1.8),
  };
};

const shuffle = <T,>(list: T[]) => [...list].sort(() => Math.random() - 0.5);
const randomOf = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/**
 * 서로 다른 단어에서 글자를 골라 색상을 하나씩 배정
 * 그중 하나는 이어진 두 글자를 칠함
 */
function pickLetters(lines: string[]): Pick[] {
  const words: { line: number; start: number; end: number }[] = [];
  lines.forEach((text, line) => {
    for (const m of text.matchAll(/\S+/g)) {
      words.push({ line, start: m.index, end: m.index + m[0].length });
    }
  });

  let remaining = shuffle(words);
  const picks: Pick[] = [];

  shuffle(TITLE_COLORS).forEach((color, i) => {
    const length = i === 0 ? 2 : 1; // 첫 번째 색은 두 글자

    // 이 길이만큼 이어서 칠할 수 있는 단어 찾기
    for (const word of remaining) {
      const text = lines[word.line];
      const starts: number[] = [];
      for (let s = word.start; s + length <= word.end; s++) {
        if ([...text.slice(s, s + length)].every(isPaintable)) starts.push(s);
      }
      if (starts.length === 0) continue;

      picks.push({ line: word.line, index: randomOf(starts), length, color });
      remaining = remaining.filter((w) => w !== word);
      return;
    }
  });
  return picks;
}

/**
 * 페이지에 들어올 때마다 글자 색이 랜덤하게 바뀌는 제목
 *
 * <RandomColorTitle lines={["Build bold new", "brand palettes", "in seconds!"]} className="hero-title" />
 */
export default function RandomColorTitle({ lines, as: Tag = "h2", className }: RandomColorTitleProps) {
  // 처음 그릴 때 한 번만 정함 (다시 렌더링돼도 색이 바뀌지 않음)
  const [picks] = useState(() => pickLetters(lines));
  const rootRef = useRef<HTMLElement>(null);

  // 페이지에 들어올 때 색 글자들이 각기 다른 방향에서 회전하며 제자리로 날아옴
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const letters = shuffle([...root.querySelectorAll<HTMLElement>(".title-accent")]);
    const animations = letters.map((el, i) => {
      const from = randomStart();
      return el.animate(
        [
          {
            opacity: 0,
            transform: `translate(${from.x}px, ${from.y}px) rotate(${from.rotate}deg) scale(${from.scale})`,
          },
          { opacity: 1, transform: "translate(0, 0) rotate(0deg) scale(1)" },
        ],
        {
          duration: FLY_DURATION,
          delay: i * FLY_STAGGER,
          easing: "cubic-bezier(0.22, 1.3, 0.36, 1)", // 살짝 지나쳤다가 제자리
          fill: "backwards", // 시작 전까지 안 보이게
        },
      );
    });
    return () => animations.forEach((a) => a.cancel());
  }, []);

  return (
    <Tag ref={rootRef} className={className} aria-label={lines.join(" ")}>
      {lines.map((text, line) => (
        <span key={line} className="title-line" aria-hidden="true">
          {[...text].map((ch, index) => {
            const color =
              FIXED_CHAR_COLORS[ch] ??
              picks.find((p) => p.line === line && index >= p.index && index < p.index + p.length)?.color;
            return color ? (
              <span key={index} className="title-accent" style={{ color, display: "inline-block" }}>
                {ch}
              </span>
            ) : (
              ch
            );
          })}
          {line < lines.length - 1 && <br />}
        </span>
      ))}
    </Tag>
  );
}
