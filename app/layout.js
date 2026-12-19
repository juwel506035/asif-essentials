import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata = {
  title: "ASIF Essentials | Hand-ground masala & spices",
  description: "Garam, meat and biryani masala made in small batches, so every dish tastes like home.",
  icons: { icon: "/brandin-logo-mark.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={poppins.className}>{children}</body>
    </html>
  );
}
