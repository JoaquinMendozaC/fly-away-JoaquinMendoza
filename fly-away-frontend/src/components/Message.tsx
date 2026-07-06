import { ReactNode } from "react";

interface MessageProps {
  type: "success" | "error" | "info";
  children: ReactNode;
}

export function Message({ type, children }: MessageProps) {
  return (
    <div className={`message message-${type}`} role={type === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}
