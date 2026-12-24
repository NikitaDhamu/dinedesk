import "./globals.css";
export const metadata = {
  title: "DineDesk — good food, good feeling",
  description: "A table full of your favourites, made fresh and delivered with care.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
