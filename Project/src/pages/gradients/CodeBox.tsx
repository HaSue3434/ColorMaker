import { useEffect, useRef, type CSSProperties } from "react";
import toast from "react-hot-toast";
import CopyIcon from "../../assets/icons/copy.svg?react";
import { useAnimatedPresence } from "../../hooks/useAnimatedPresence";

import "../../styles/gradients/codebox.css";

import CssIcon from "../../assets/icons/css.svg?react";
import ScssIcon from "../../assets/icons/scss.svg?react";
import TailwindIcon from "../../assets/icons/tailwind.svg?react";
import ImgSave from "../../assets/icons/img_save.svg?react";
import Export from "../../assets/icons/exportArrow.svg?react";


interface CodeBoxProps {
    /** linear-gradient(...) 같은 CSS 값 */
    gradient: string;
}

/** 그라디언트 문자열 → 색칠된 조각들 */
function highlight(value: string) {
    const re = /(#[0-9a-fA-F]{3,8})|(-?\d+(?:\.\d+)?(?:deg|%|px)?)|([a-z-]+(?=\())|([a-z-]+)|([(),])|(\s+)/g;
    const parts: { text: string; type: string }[] = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(value))) {
      const type = m[1] ? "hex" : m[2] ? "num" : m[3] ? "fn" : m[4] ? "kw" : m[5] ? "punc" : "space";
      parts.push({ text: m[0], type });
    }
    return parts;
}

export default function CodeBox({ gradient }: CodeBoxProps) {
    // 드롭다운 열기/닫기 (애니메이션)
    const {
      ref: menuRef,
      isOpen: menuOpen,
      isMounted: menuMounted,
      isVisible: menuVisible,
      dataState: menuState,
      close: closeMenu,
      toggle: toggleMenu,
    } = useAnimatedPresence<HTMLUListElement>();
    const wrapRef = useRef<HTMLDivElement>(null);

    const formats = [
      { label: "CSS", value: `background: ${gradient};`, icon: CssIcon },
      { label: "SCSS", value: `$gradient: ${gradient};`, icon: ScssIcon },
      { label: "Tailwind", value: `bg-[${gradient.replace(/\s+/g, "_")}]`, icon: TailwindIcon },
    ];

    const copy = async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        toast.success(`${label} Copied!`);
      } catch {
        toast.error("복사하지 못했습니다.");
      }
      closeMenu();
    };

    // 바깥 클릭 / ESC 로 메뉴 닫기
    useEffect(() => {
      if (!menuOpen) return;
      const onDown = (e: MouseEvent) => {
        if (!wrapRef.current?.contains(e.target as Node)) closeMenu();
      };
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
      document.addEventListener("mousedown", onDown);
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("mousedown", onDown);
        document.removeEventListener("keydown", onKey);
      };
    }, [menuOpen, closeMenu]);

  return (
    <div className="codebox">
      <p className="code-line" title={formats[0].value}>
        <span className="code-prop">background</span>
        <span className="code-punc">: </span>
        {highlight(gradient).map((p, i) => (
          <span key={i} className={`code-${p.type}`}>
            {p.text}
          </span>
        ))}
        <span className="code-punc">;</span>
      </p>

      <button
        type="button"
        className="code-copy"
        onClick={() => copy(formats[0].value, "CSS")}
        aria-label="CSS 복사"
      >
        <CopyIcon />
      </button>

      <div className="copy-as" ref={wrapRef}>
        <button
          type="button"
          className="copy-as-btn"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
        >
          Export
          <span className={`copy-as-arrow${menuOpen ? " open" : ""}`}><Export/></span>
        </button>

        {menuMounted && (
          <ul
            ref={menuRef}
            className={`copy-as-menu${menuVisible ? " is-open" : ""}`}
            data-state={menuState}
          >
            {formats.map((f, i) => {
              const Icon = f.icon;
              return (
                <li key={f.label} style={{ "--i": i } as CSSProperties}>
                  <button type="button" onClick={() => copy(f.value, f.label)}>
                    <span className="copy-as-icon"><Icon /></span>
                    <span className="copy-as-label">{f.label}</span>
                  </button>
                </li>
              );
            })}

            <li className="copy-as-hr" aria-hidden="true"></li>
        
            {/* Save: 기능은 나중에 */}
            <li style={{ "--i": formats.length } as CSSProperties}>
              <button type="button" className="copy-as-save">
                <span className="copy-as-icon"><ImgSave /></span>
                <span className="copy-as-label">Save</span>
              </button>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}