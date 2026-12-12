// 전역 success / error / warning / info
import { createContext, useContext, useState, type ReactNode, type SyntheticEvent } from "react";
import { Alert, Snackbar, type AlertColor, type SnackbarCloseReason } from "@mui/material";

export type NotificationSeverity = AlertColor;

export type ShowNotification = (message: string, severity?: NotificationSeverity) => void;

export interface NotificationContextValue {
  showNotification: (message: string, severity?: NotificationSeverity) => void;
}

interface NotificationState {
  open: boolean;
  message: string;
  severity: NotificationSeverity;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

const NOTIFICATION_DURATION: Record<NotificationSeverity, number> = {
  success: 1000,
  info: 1500,
  warning: 2000,
  error: 3000,
};

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notification, setNotification] = useState<NotificationState>({
    open: false,
    message: "",
    severity: "success",
  });

  function showNotification(message: string, severity: NotificationSeverity = "success") {
    setNotification({
      open: true,
      message,
      severity,
    });
  }

  function closeNotification(_event?: Event | SyntheticEvent, reason?: SnackbarCloseReason) {
    if (reason === "clickaway") return;

    setNotification(previous => ({
      ...previous,
      open: false,
    }));
  }

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}

      <Snackbar
        open={notification.open}
        autoHideDuration={NOTIFICATION_DURATION[notification.severity] ?? 1500}
        onClose={closeNotification}
        anchorOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        sx={{
          top: {
            xs: "76px !important",
            sm: "88px !important",
          },
        }}
      >
        <Alert
          onClose={closeNotification}
          severity={notification.severity}
          variant="filled"
          elevation={6}
          sx={{
            width: "100%",
            minWidth: {
              xs: "calc(100vw - 32px)",
              sm: "340px",
            },
            maxWidth: "480px",
            borderRadius: "16px",
            fontFamily: "var(--font-body)",
            fontSize: "14px",
            alignItems: "center",
            boxShadow: "0 12px 32px rgba(64, 41, 31, 0.18)",

            "&.MuiAlert-filledSuccess": {
              backgroundColor: "var(--brand-primary)",
            },

            "&.MuiAlert-filledInfo": {
              backgroundColor: "var(--brand-brown)",
            },
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error("useNotification은 NotificationProvider 내부에서 사용해야 합니다.");
  }

  return context;
}
