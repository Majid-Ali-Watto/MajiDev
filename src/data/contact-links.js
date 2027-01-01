import { devArticles, devEmail, devGithub, devPhone, devPortfolio, hireMeLink } from "./generic-data";
import { companyData } from "./company-data";

// Serializable so it can be stored in Firestore as-is. Icon names resolve through ./contactIcons.
// action: "link" opens `href`; "printResume" prints the on-page resume (href is ignored).
export const contactLinks = [
  { title: "LinkedIn", action: "link", href: devPortfolio, icon: "FaLinkedin", visible: true },
  { title: "Github", action: "link", href: devGithub, icon: "FaGithub", visible: true },
  { title: "Email", action: "link", href: "mailto:" + devEmail, icon: "FaEnvelope", visible: true },
  { title: "Whatsapp", action: "link", href: "https://wa.me/" + devPhone, icon: "FaWhatsapp", visible: true },
  { title: "Medium", action: "link", href: devArticles, icon: "FaMedium", visible: true },
  { title: "Upwork", action: "link", href: hireMeLink, icon: "TbBrandUpwork", visible: true },
  { title: "Resume", action: "printResume", href: "", icon: "TbFileCv", visible: true },
  { title: companyData.name, action: "link", href: companyData.link, icon: "FaBuilding", visible: true },
];
