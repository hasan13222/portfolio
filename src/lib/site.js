import { FaFacebookF, FaGithub, FaLinkedinIn } from "react-icons/fa";

export const siteName = "Jamil";
export const fullName = "Md. Jamil Hasan";
export const role = "Full Stack Developer";
// The roles the hero's typewriter types and deletes in turn (Typewriter.jsx). The first one is
// what shows without JavaScript and under reduced motion.
export const rolePhrases = ["Software Engineer", "Full Stack Developer", "Node.js Developer"];

// Where Jamil works from, for visitors in other timezones. The backend address gives only the city.
export const homeBase = { country: "Bangladesh", timezone: "GMT+6" };

// Order matches the page: the work comes first. Each label is the heading of the section it opens.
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

export const cvPath = "/Jamil_Hasan_Full_Stack_Developer.pdf";
export const cvLabel = "Download Resume (PDF)";

// Shown in the hero and Contact when the backend's freelance field says "Available".
export const availabilityLabel = "Open to New Opportunities"

// Screen-reader suffix for links that open in a new tab.
export const newTabNote = "(opens in new tab)";
