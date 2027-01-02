import "../../styles/common/paletteLoading.css";

interface PaletteLoadingProps {
  /** 화면에 보여줄 문구 (페이지마다 다르게) */
  message?: string;
  className?: string;
}

export default function PaletteLoading({
  className = "",
}: PaletteLoadingProps) {
  return (
    <>
    
        <div className={`palette-loading ${className}`.trim()} role="status" aria-live="polite">
            <div className="skeleton-palette">
                <div className="skeleton-box">
                    <div className="loading"></div>
                    <div className="loading"></div>
                    <div className="loading"></div>
                </div>
            </div>
            <div className="skeleton-floor">
                <div className="skeleton-left skeleton-foot">
                    <div className="skeleton-name skeleton-infor"></div>
                    <div className="skeleton-tag skeleton-infor"></div>
                </div>
                <div className="skeleton-right skeleton-foot">
                    <div className="skeleton-like skeleton-btn">

                    </div>
                    <div className="skeleton-more skeleton-btn">

                    </div>
                </div>
            </div>
        </div>
        <div className={`palette-loading ${className}`.trim()} role="status" aria-live="polite">
            <div className="skeleton-palette">
                <div className="skeleton-box">
                    
                    <div className="loading"></div>
                    <div className="loading"></div>
                    <div className="loading"></div>
                </div>
            </div>
            <div className="skeleton-floor">
                <div className="skeleton-left skeleton-foot">
                    <div className="skeleton-name skeleton-infor"></div>
                    <div className="skeleton-tag skeleton-infor"></div>
                </div>
                <div className="skeleton-right skeleton-foot">
                    <div className="skeleton-like skeleton-btn"></div>
                    <div className="skeleton-more skeleton-btn"></div>
                </div>
            </div>
        </div>
        <div className={`palette-loading ${className}`.trim()} role="status" aria-live="polite">
            <div className="skeleton-palette">
                <div className="skeleton-box">
                    
                    <div className="loading"></div>
                    <div className="loading"></div>
                    <div className="loading"></div>
                </div>
            </div>
            <div className="skeleton-floor">
                <div className="skeleton-left skeleton-foot">
                    <div className="skeleton-name skeleton-infor"></div>
                    <div className="skeleton-tag skeleton-infor"></div>
                </div>
                <div className="skeleton-right skeleton-foot">
                    <div className="skeleton-like skeleton-btn"></div>
                    <div className="skeleton-more skeleton-btn"></div>
                </div>
            </div>
        </div>
    </>
  );
}