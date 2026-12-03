import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import toast from "react-hot-toast";

import Success from "../assets/Icons/success.svg?react";

interface UseCopyHexOptions {
  resetDelay?: number;
  stopPropagation?: boolean;
  toastMessage?: (hex: string) => string;
}

export function useCopyHex(options?: UseCopyHexOptions) {
  const {
    resetDelay = 1500,
    stopPropagation = true,
    toastMessage = (hex: string) => `Copied! ${hex}`,
  } = options ?? {};

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearExistingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const copyHex = useCallback(
    async (
      text: string,
      keyId?: string,
      e?: MouseEvent<HTMLElement>
    ): Promise<boolean> => {
      if (stopPropagation && e) {
        e.stopPropagation();
      }

      const targetKey = keyId ?? text;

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

        clearExistingTimer();
        setCopiedKey(targetKey);

        timerRef.current = window.setTimeout(() => {
          setCopiedKey((prev) => (prev === targetKey ? null : prev));
          timerRef.current = null;
        }, resetDelay);

        toast(toastMessage(text), {
            icon: (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Success />
              </span>
            ),
            className: "custom-copy-toast",
        });

        return true;
      } catch {
        toast.error("copy failed!");
        return false;
      }
    },
    [clearExistingTimer, resetDelay, stopPropagation, toastMessage]
  );

  const isCopied = useCallback(
    (keyId: string) => copiedKey === keyId,
    [copiedKey]
  );

  useEffect(() => {
    return () => {
      clearExistingTimer();
    };
  }, [clearExistingTimer]);

  return {
    copiedKey,
    isCopied,
    copyHex,
  };
}