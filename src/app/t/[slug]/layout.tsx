import "@/styles/bootstrap.css";
import "@/styles/posta.css";
import IdentityGuard from "@/components/IdentityGuard";
import LanguageManager from "@/components/LanguageManager";

export const metadata = {
  title: "Login to Customer Portals and Tools | DHL |",
  description: "DHL Tracking Portal",
  icons: {
    icon: '/images/favicon.ico',
    apple: '/images/favicon.ico',
  },
};

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.5.0/font/bootstrap-icons.css"
      />
      <link
        rel="stylesheet"
        href="https://stackpath.bootstrapcdn.com/font-awesome/4.7.0/css/font-awesome.min.css"
      />
      <style dangerouslySetInnerHTML={{ __html: `
        @font-face {
          font-family: 'Delivery';
          src: url('/font/Delivery_W_Lt.woff2') format('woff2');
          font-weight: 300;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'Delivery';
          src: url('/font/Delivery_W_LtIt.woff2') format('woff2');
          font-weight: 300;
          font-style: italic;
          font-display: swap;
        }
        @font-face {
          font-family: 'Delivery';
          src: url('/font/Delivery_W_Rg.woff2') format('woff2');
          font-weight: 400;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'Delivery';
          src: url('/font/Delivery_W_It.woff2') format('woff2');
          font-weight: 400;
          font-style: italic;
          font-display: swap;
        }
        @font-face {
          font-family: 'Delivery';
          src: url('/font/Delivery_W_Bd.woff2') format('woff2');
          font-weight: 700;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'Delivery';
          src: url('/font/Delivery_W_BdIt.woff2') format('woff2');
          font-weight: 700;
          font-style: italic;
          font-display: swap;
        }
        @font-face {
          font-family: 'Delivery Condensed';
          src: url('/font/Delivery_W_CdLt.woff2') format('woff2');
          font-weight: 300;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'Delivery Condensed';
          src: url('/font/Delivery_W_CdBlk.woff2') format('woff2');
          font-weight: 800;
          font-style: normal;
          font-display: swap;
        }
        :root {
          --base-path: '';
          --hero-bg-url: url('/images/titiza.png');
        }
      `}} />
      <LanguageManager />
      <IdentityGuard>{children}</IdentityGuard>
    </>
  );
}
