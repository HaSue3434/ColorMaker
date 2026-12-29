import "../../styles/common/paletteLoading.css";

interface PaletteLoadingProps {
  /** 보여줄 카드 개수 */
  count?: number;
  /** 화면에는 안 보이고 스크린리더에만 읽히는 문구 */
  label?: string;
}

/**
 * 팔레트 불러오는 중 (스켈레톤 카드)
 * .palette-explore 안에 넣으면 실제 카드 자리에 그대로 들어감
 *
 * <PaletteLoading count={6} />
 */
export default function PaletteLoading({ count = 6, label = "팔레트를 불러오는 중입니다" }: PaletteLoadingProps) {
  return (
    <div className="palette-loading" role="status" aria-label={label}>
        {Array.from({ length: count }, (_, i) => (
            <div key={i} className="palette-skeleton" aria-hidden="true">
                <div className="skeleton-palette">
                    {Array.from({ length: 5 }, (_, c) => (
                        <div key={c} className="skeleton-color" />
                    ))}
                </div>
                <div className="skeleton-footer">
                    <div className="skeleton-info">
                        <div className="skeleton-line skeleton-name" />
                        <div className="skeleton-line skeleton-tag" />
                    </div>
                    <div className="skeleton-actions">
                        <div className="skeleton-box" />
                        <div className="skeleton-box" />
                    </div>
                </div>
            </div>
        ))}
    </div>
  );
}