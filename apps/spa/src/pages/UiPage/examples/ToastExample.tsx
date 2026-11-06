import { Button } from "@components/Button";
import { useToasts } from "@contexts";
import { RotateCcw } from "lucide-react";

export const ToastExample = () => {
  const { addToast } = useToasts();

  const showRetryToast = () => {
    const dismissToast = addToast("error", "Error toast", {
      actions: (
        <Button variant="secondary" onClick={() => dismissToast()}>
          <RotateCcw size={16} aria-hidden="true" />
          Try again
        </Button>
      ),
    });
  };

  return (
    <div className="item">
      <h3>&lt;Toast /&gt;</h3>
      <div className="row">
        <Button onClick={() => addToast("info", "Info toast")}>
          Info Toast
        </Button>
        <Button onClick={() => addToast("success", "Success toast")}>
          Success Toast
        </Button>
        <Button onClick={() => addToast("warning", "Warning toast")}>
          Warning Toast
        </Button>
        <Button onClick={() => addToast("error", "Error toast")}>
          Error Toast
        </Button>
        <Button onClick={showRetryToast}>
          Retry Toast
        </Button>
      </div>
    </div>
  );
};
