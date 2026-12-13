import { FaFacebookF, FaGithub, FaLinkedinIn } from "react-icons/fa";

export const siteName = "Jamil";

// Order matches the page: the work comes first.
export const navLinks = [
  { href: "#projects", label: "Projects" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

// `inHero`: professional channels shown beside the hero actions. Everything is in the footer.
export const socialLinks = [
  { href: "https://github.com/hasan13222", label: "GitHub", Icon: FaGithub, inHero: true },
  { href: "https://www.linkedin.com/in/jamil-butex42/", label: "LinkedIn", Icon: FaLinkedinIn, inHero: true },
  { href: "https://www.facebook.com/jamil.butex42/", label: "Facebook", Icon: FaFacebookF, inHero: false },
];

export const cvPath = "/jamil_full_stack_dev.pdf";
export const cvLabel = "Download CV (PDF)";
