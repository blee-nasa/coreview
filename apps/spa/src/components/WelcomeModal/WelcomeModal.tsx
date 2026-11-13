import { useEffect, useState, type RefObject } from "react";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { useDialogAction, useSetSession } from "@contexts";
import { dismissWelcome } from "@services";
import COPY from "./WelcomeModal.json";
import "./WelcomeModal.css";

interface WelcomeModalProps {
  userId: number;
  csrfToken: string;
  navigationRef: RefObject<HTMLButtonElement | null>;
  floating: boolean;
}

export const WelcomeModal = ({ userId, csrfToken, navigationRef, floating }: WelcomeModalProps) => {
  const setSession = useSetSession();
  const { target, busy, error, open, close, run } = useDialogAction(COPY.ERROR);
  const [bounds, setBounds] = useState<DOMRect>();

  useEffect(() => open(true), [open]);

  useEffect(() => {
    if (!target) return;
    const navigation = navigationRef.current;
    if (!navigation) return;
    const measure = () => setBounds(navigation.getBoundingClientRect());
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(navigation);
    navigation.addEventListener("transitionend", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      observer.disconnect();
      navigation.removeEventListener("transitionend", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [target, navigationRef, floating]);

  if (!target) return null;

  return (
    <ConfirmDialog
      title={COPY.TITLE}
      role="dialog"
      confirmVariant="primary"
      confirmLabel={COPY.CONFIRM}
      busyLabel={COPY.BUSY}
      showCancel={false}
      restoreFocusRef={navigationRef}
      busy={busy}
      error={error}
      reserveErrorSpace
      errorPlaceholder={COPY.ERROR}
      onCancel={close}
      onConfirm={() => run(async () => {
        const result = await dismissWelcome(csrfToken);
        if (result?.welcomeDismissed !== true) throw new Error(COPY.ERROR);
        setSession((current) => current?.id === userId ? { ...current, welcomeDismissed: true } : current);
      })}
      decoration={
        <div className="WelcomeModal">
          {bounds && bounds.width > 0 ? (
            <div className="spotlight" style={{ top: bounds.top - 4, left: bounds.left - 4, width: bounds.width + 8, height: bounds.height + 8 }} />
          ) : <div className="shade" />}
        </div>
      }
    >
      <p>{floating ? COPY.FLOATING_DESCRIPTION : COPY.DESCRIPTION}</p>
    </ConfirmDialog>
  );
};