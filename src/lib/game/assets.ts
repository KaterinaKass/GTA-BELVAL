// Pointers to the original presentation images, hosted as assets.
import a0 from "@/assets/belval-base.webp.asset.json";
import a1 from "@/assets/belval-digital-logo.png.asset.json";
import a2 from "@/assets/belval-dusk.webp.asset.json";
import a3 from "@/assets/belval-gold.webp.asset.json";
import a4 from "@/assets/lea-complete.webp.asset.json";
import a5 from "@/assets/lea-m1-website.webp.asset.json";
import a6 from "@/assets/lea-m2-google.webp.asset.json";
import a7 from "@/assets/lea-m3-results.webp.asset.json";
import a8 from "@/assets/lea-m4-city.webp.asset.json";
import a9 from "@/assets/lea-portrait.webp.asset.json";
import a10 from "@/assets/lea-problem.webp.asset.json";
import a11 from "@/assets/lea-svc1.webp.asset.json";
import a12 from "@/assets/lea-svc2.webp.asset.json";
import a13 from "@/assets/lea-svc3.webp.asset.json";
import a14 from "@/assets/lea-svc4.webp.asset.json";
import a15 from "@/assets/lea-svc5.webp.asset.json";
import a16 from "@/assets/lea-svc6.webp.asset.json";
import a17 from "@/assets/marco-complete.webp.asset.json";
import a18 from "@/assets/marco-m1-website.webp.asset.json";
import a19 from "@/assets/marco-m2-google.webp.asset.json";
import a20 from "@/assets/marco-m3-results.webp.asset.json";
import a21 from "@/assets/marco-m4-city.webp.asset.json";
import a22 from "@/assets/marco-portrait.webp.asset.json";
import a23 from "@/assets/marco-problem.webp.asset.json";
import a24 from "@/assets/marco-svc1.webp.asset.json";
import a25 from "@/assets/marco-svc2.webp.asset.json";
import a26 from "@/assets/marco-svc3.webp.asset.json";
import a27 from "@/assets/marco-svc4.webp.asset.json";
import a28 from "@/assets/marco-svc5.webp.asset.json";
import a29 from "@/assets/marco-svc6.webp.asset.json";
import a30 from "@/assets/nadia-complete.webp.asset.json";
import a31 from "@/assets/nadia-m1-website.webp.asset.json";
import a32 from "@/assets/nadia-m2-google.webp.asset.json";
import a33 from "@/assets/nadia-m3-results.webp.asset.json";
import a34 from "@/assets/nadia-m4-city.webp.asset.json";
import a35 from "@/assets/nadia-portrait.webp.asset.json";
import a36 from "@/assets/nadia-problem.webp.asset.json";
import a37 from "@/assets/nadia-svc1.webp.asset.json";
import a38 from "@/assets/nadia-svc2.webp.asset.json";
import a39 from "@/assets/nadia-svc3.webp.asset.json";
import a40 from "@/assets/nadia-svc4.webp.asset.json";
import a41 from "@/assets/nadia-svc5.webp.asset.json";
import a42 from "@/assets/nadia-svc6.webp.asset.json";
import a43 from "@/assets/office-interior.webp.asset.json";
import a44 from "@/assets/office-manager.webp.asset.json";
import a45 from "@/assets/office-team.webp.asset.json";
import a46 from "@/assets/sophie-complete.webp.asset.json";
import a47 from "@/assets/sophie-m1-website.webp.asset.json";
import a48 from "@/assets/sophie-m2-google.webp.asset.json";
import a49 from "@/assets/sophie-m3-results.webp.asset.json";
import a50 from "@/assets/sophie-m4-city.webp.asset.json";
import a51 from "@/assets/sophie-portrait.webp.asset.json";
import a52 from "@/assets/sophie-problem.webp.asset.json";
import a53 from "@/assets/sophie-svc1.webp.asset.json";
import a54 from "@/assets/sophie-svc2.webp.asset.json";
import a55 from "@/assets/sophie-svc3.webp.asset.json";
import a56 from "@/assets/sophie-svc4.webp.asset.json";
import a57 from "@/assets/sophie-svc5.webp.asset.json";
import a58 from "@/assets/sophie-svc6.webp.asset.json";
import a59 from "@/assets/team-anastasia.webp.asset.json";
import a60 from "@/assets/team-denis.webp.asset.json";
import a61 from "@/assets/team-ekaterina.webp.asset.json";
import a62 from "@/assets/team-jean-paul.webp.asset.json";
import a63 from "@/assets/technoport.webp.asset.json";
import a64 from "@/assets/title-belval.webp.asset.json";

const urls = {
  "belval-base": a0.url,
  "belval-digital-logo": a1.url,
  "belval-dusk": a2.url,
  "belval-gold": a3.url,
  "lea-complete": a4.url,
  "lea-m1-website": a5.url,
  "lea-m2-google": a6.url,
  "lea-m3-results": a7.url,
  "lea-m4-city": a8.url,
  "lea-portrait": a9.url,
  "lea-problem": a10.url,
  "lea-svc1": a11.url,
  "lea-svc2": a12.url,
  "lea-svc3": a13.url,
  "lea-svc4": a14.url,
  "lea-svc5": a15.url,
  "lea-svc6": a16.url,
  "marco-complete": a17.url,
  "marco-m1-website": a18.url,
  "marco-m2-google": a19.url,
  "marco-m3-results": a20.url,
  "marco-m4-city": a21.url,
  "marco-portrait": a22.url,
  "marco-problem": a23.url,
  "marco-svc1": a24.url,
  "marco-svc2": a25.url,
  "marco-svc3": a26.url,
  "marco-svc4": a27.url,
  "marco-svc5": a28.url,
  "marco-svc6": a29.url,
  "nadia-complete": a30.url,
  "nadia-m1-website": a31.url,
  "nadia-m2-google": a32.url,
  "nadia-m3-results": a33.url,
  "nadia-m4-city": a34.url,
  "nadia-portrait": a35.url,
  "nadia-problem": a36.url,
  "nadia-svc1": a37.url,
  "nadia-svc2": a38.url,
  "nadia-svc3": a39.url,
  "nadia-svc4": a40.url,
  "nadia-svc5": a41.url,
  "nadia-svc6": a42.url,
  "office-interior": a43.url,
  "office-manager": a44.url,
  "office-team": a45.url,
  "sophie-complete": a46.url,
  "sophie-m1-website": a47.url,
  "sophie-m2-google": a48.url,
  "sophie-m3-results": a49.url,
  "sophie-m4-city": a50.url,
  "sophie-portrait": a51.url,
  "sophie-problem": a52.url,
  "sophie-svc1": a53.url,
  "sophie-svc2": a54.url,
  "sophie-svc3": a55.url,
  "sophie-svc4": a56.url,
  "sophie-svc5": a57.url,
  "sophie-svc6": a58.url,
  "team-anastasia": a59.url,
  "team-denis": a60.url,
  "team-ekaterina": a61.url,
  "team-jean-paul": a62.url,
  "technoport": a63.url,
  "title-belval": a64.url,
} as const;

export type AssetKey = keyof typeof urls;

export function asset(key: AssetKey): string {
  return urls[key];
}
