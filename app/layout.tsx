import type { Metadata } from "next";
import "./globals.css";
import MobileFrame from "@/components/MobileFrame";
import { UserProvider } from "@/context/UserContext";

export const metadata: Metadata = {
  title: "91 Club Sim",
  description: "Gaming Platform Simulation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-100">
        <UserProvider>
          <MobileFrame>{children}</MobileFrame>
        </UserProvider>
      </body>
    </html>
  );
}
