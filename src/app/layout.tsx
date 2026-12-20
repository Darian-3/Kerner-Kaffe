import "./globals.css";

export const metadata = {
  title: "KERNER – Premium Coffee & Coffee Machines",
  description: "Hochwertige Kaffeemaschinen, Kaffeebohnen und Zubehör von KERNER.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
