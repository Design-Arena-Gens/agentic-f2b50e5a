import "../styles/globals.css";
import React from "react";

export const metadata = {
  title: "Agentic Affiliate",
  description: "Automated affiliate marketing agent",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <div className="brand">Agentic Affiliate</div>
            <nav className="nav">
              <a href="/" className="link">Dashboard</a>
            </nav>
          </header>
          <main>{children}</main>
          <footer className="footer">? {new Date().getFullYear()} Agentic Affiliate</footer>
        </div>
      </body>
    </html>
  );
}
