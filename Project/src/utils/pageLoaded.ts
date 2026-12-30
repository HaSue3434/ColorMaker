/** 페이지 로딩(이미지, 폰트 포함)이 끝날 때까지 기다림 */
export const whenPageLoaded = () =>
  new Promise<void>((resolve) => {
    const done = () => {
      document.fonts.ready.then(() => resolve());
    };
    if (document.readyState === "complete") done();
    else window.addEventListener("load", done, { once: true });
  });

/* 로딩 화면이 걷히는 순간 (PageLoader 가 알려줌) → 그때 페이지 fade in 시작 */
let reveal: () => void = () => {};
const revealed = new Promise<void>((resolve) => {
  reveal = resolve;
});

/** 로딩 화면이 사라지기 시작할 때 호출 (PageLoader 에서) */
export const revealPage = () => reveal();

/** 로딩 화면이 걷힐 때까지 기다림 */
export const whenPageRevealed = () => revealed;
