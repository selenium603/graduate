import "./globals.css";
import { VoyageProvider } from "../game/Voyage";
import { getPublicIndustries } from "../game/catalog";
export const metadata = {
  title: "知海航图 · 像素职业探索",
  description: "跟随看山航行，登上职业岛，体验从业者的一天。",
};
const openSeas = getPublicIndustries().filter(sea => sea.status === "open");
const openSeaIds = openSeas.map(sea => sea.id);
const openCareerIds = openSeas.flatMap(sea => sea.careers.filter(career => career.experienceAvailable).map(career => career.careerId));
export default function Layout({ children }) {
  return (
    <html lang="zh-CN">
      <head><link rel="stylesheet" href="/dialog-frames/frames.css" /><link rel="stylesheet" href="/voyage-theme.css" /></head>
      <body>
        <VoyageProvider openSeaIds={openSeaIds} openCareerIds={openCareerIds}>{children}</VoyageProvider>
      </body>
    </html>
  );
}
