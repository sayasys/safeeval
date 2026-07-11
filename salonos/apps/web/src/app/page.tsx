import { tokens } from "@salonos/ui";

/**
 * Owner dashboard shell. S1 replaces this with the live booking view and
 * per-action override; S0 only proves the app builds, serves, and renders
 * Thai correctly on a phone.
 */
export default function DashboardPage() {
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ fontSize: "1.5rem", color: tokens.color.brand }}>SalonOS</h1>
      <p>พนักงาน AI ประจำร้านของคุณ พร้อมรับจองผ่าน LINE ตลอดเวลา</p>
      <p style={{ color: tokens.color.textMuted }}>
        Your salon&rsquo;s AI employee. The LINE receptionist arrives in Slice 1.
      </p>
    </main>
  );
}
