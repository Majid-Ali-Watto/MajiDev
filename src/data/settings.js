import { devFullName, devPost } from "./generic-data";

export const settings = {
  // Developer's name: intro heading, footer, page title and printed resume
  devName: devFullName,
  // Rotating headline under the name; the first one is also the resume title
  roles: [devPost, "AI Tools & MCP Developer", "Python & FastAPI Backend Engineer", "Vue, Nuxt & React Developer", "Desktop App & Extension Developer", "DevOps & Automation"],
  // Logo text in the header
  brandName: "<Majid />",
  // Theme for visitors who haven't used the toggle: "dark" | "light"
  defaultTheme: "light",
  // Data URL of a custom favicon; empty keeps the static one from /public
  favicon: "",
};
