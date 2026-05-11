import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PAKKT – Smart Delivery Solutions",
  description: "PAKKT delivery management platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/* Application-Layer Honeypot. Dumb crawlers will click this and get their IP blackholed. */}
        <a href="/api/hidden/admin" style={{ display: 'none' }} aria-hidden="true" tabIndex={-1}>Administrator Login</a>
        {children}
      </body>
    </html>
  );
}
