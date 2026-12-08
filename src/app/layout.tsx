import * as React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { GuestSessionGuard } from "@/components/auth/guest-session-guard";
import { RouteTransitionProvider } from "@/components/layout/RouteTransitionProvider";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WealthGrid — Precision Indian Financial Calculators",
    template: "%s | WealthGrid",
  },
  description:
    "Precision Indian financial calculators for Fixed Deposits (FD), Systematic Investment Plans (SIP), and Loans & EMIs with interactive projections and saved portfolios.",
  openGraph: {
    title: "WealthGrid — Precision Indian Financial Calculators",
    description:
      "Calculate Fixed Deposits, SIP wealth growth, and Loan EMIs with interactive charts and saved plans.",
    type: "website",
    siteName: "WealthGrid",
    locale: "en_IN",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('wealthgrid-theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}var p=location.pathname;var pub=p==='/login'||p==='/signup'||p==='/forgot-password'||p==='/reset-password'||p.indexOf('/auth/callback')===0;if(!pub&&document.cookie.split(';').some(function(c){return c.trim()==='wealthgrid_guest=1';})&&sessionStorage.getItem('wealthgrid_guest_tab')!=='1'){document.documentElement.classList.add('wg-guest-redirecting');}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`${inter.className} min-h-full flex flex-col font-sans`}>
        <ThemeProvider>
          <GuestSessionGuard>
            <RouteTransitionProvider>{children}</RouteTransitionProvider>
          </GuestSessionGuard>
        </ThemeProvider>
      </body>
    </html>
  );
}
