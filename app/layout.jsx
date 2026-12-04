import "./globals.css";
import { VoyageProvider } from "../game/Voyage";
export const metadata = {
  title: "知海航图 · 像素职业探索",
  description: "跟随看山航行，登上职业岛，体验从业者的一天。",
};
export default function Layout({ children }) {
  return (
    <html lang="zh-CN">
      <head><link rel="stylesheet" href="/dialog-frames/frames.css" /></head>
      <body>
        <VoyageProvider>{children}</VoyageProvider>
      </body>
    </html>
  );
}
