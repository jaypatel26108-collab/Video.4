export const metadata = { title: "Leo Video Agent" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0b0b0f", color: "#eee", fontFamily: "system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}
