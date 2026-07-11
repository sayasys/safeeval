import type { Metadata, Viewport } from "next";
import { tokens } from "@salonos/ui";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "SalonOS",
  description: "พนักงาน AI ประจำร้านของคุณ — AI employee for your salon",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th">
      <body
        style={{
          margin: 0,
          fontFamily: tokens.font.family,
          lineHeight: tokens.font.lineHeight,
          background: tokens.color.background,
          color: tokens.color.text,
        }}
      >
        {children}
      </body>
    </html>
  );
}
