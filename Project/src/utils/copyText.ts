import toast from "react-hot-toast";

/** 클립보드에 복사하고 결과를 toast 로 알림 */
export async function copyText(text: string, successMessage: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    toast.success(successMessage);
    return true;
  } catch {
    toast.error("복사하지 못했습니다.");
    return false;
  }
}
