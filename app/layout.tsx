import type { Metadata } from "next";
import "./effects.css";

export const metadata: Metadata = {
  title: "Dapper - Men's Salon in Bengaluru",
  description: "Dapper barbershop on MG Road, Bengaluru: services, prices in rupees, reviews and contact.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><head><link rel="preload" href="/assets/HI_OiY8KO6hCsQSoAPmtMYebvpA.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head>
    <body>{children}</body></html>;
}
