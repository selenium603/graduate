import "./globals.css";
// The compass is lazy-loaded; the career brief styles belong to the initial page.
import "../game/CareerBriefDialog.module.css";
import { VoyageProvider } from "../game/Voyage";
import { getPublicIndustries } from "../game/catalog";
export const metadata = {
  applicationName: "知业解惑",
  openGraph: { siteName: "知业解惑", title: "知业解惑 · 像素职业探索" },
  title: "知业解惑 · 像素职业探索",
  description: "跟随看山航行，登上职业岛，体验从业者的一天。",
};
const publicIndustries = getPublicIndustries();
const openSeas = publicIndustries.filter(sea => sea.status === "open");
const openSeaIds = openSeas.map(sea => sea.id);
const openCareerIds = openSeas.flatMap(sea => sea.careers.filter(career => career.experienceAvailable).map(career => career.careerId));
export default function Layout({ children }) {
  return (
    <html lang="zh-CN">
      <head><link rel="stylesheet" href="/dialog-frames/frames.css" /><link rel="stylesheet" href="/voyage-theme.css" /></head>
      <body>
        <VoyageProvider publicIndustries={publicIndustries} openSeaIds={openSeaIds} openCareerIds={openCareerIds}>{children}</VoyageProvider>
      </body>
    </html>
  );
}
