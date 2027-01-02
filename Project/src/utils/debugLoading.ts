/** 주소 뒤에 ?loading 붙이면 로딩 상태 유지 (개발 서버에서만) */
export const debugLoading =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has("loading");

export const debugEmpty =
import.meta.env.DEV && new URLSearchParams(window.location.search).has("empty");
