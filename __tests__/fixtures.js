// Small stand-ins for the backend's `data` payloads, keyed the way page.js requests them.

export const summary = {
  title: "Jamil Hasan",
  subtitle: "Full Stack Developer",
  description: "I build fast, accessible web apps.",
  picture: "https://i.ibb.co.com/portrait.jpg",
};

export const personal = {
  name: "Jamil",
  title: "MERN stack developer",
  description: "A developer who likes clean code.",
  birthDate: "1995-06-15",
  nationality: "Bangladeshi",
  address: "Dhaka",
  email: "hello@example.com",
  phone: "",
  study: null,
  degree: undefined,
  interest: "Open source",
  freelance: "Available",
};

export const education = [
  {
    _id: "edu1",
    institution: "Example University",
    course: "BSc in Engineering",
    start_date: "2014-01-01",
    end_date: "2018-12-31",
  },
];

export const experience = [
  {
    _id: "exp1",
    company: "Acme Corp",
    designation: "Frontend Developer",
    start_date: "2022-03-01",
    end_date: null,
  },
];

export const skills = [
  { _id: "s1", title: "React", type: "programming", description: "UI library" },
  { _id: "s2", title: "Node.js", type: "programming", description: "Runtime" },
  { _id: "s3", title: "Teamwork", type: "soft", description: "Collaboration" },
];

export const projects = [
  {
    _id: "p1",
    name: "Shop App",
    description: "An online store.",
    picture: "https://i.ibb.co.com/shop.png",
    live_link: "https://shop.example.com",
    code_link: "https://github.com/example/shop",
    features: "Cart and checkout_b Stripe payments_b Admin dashboard",
  },
  {
    _id: "p2",
    name: "Notes",
    description: "A note-taking app.",
  },
];

export const apiData = {
  "dashboard/summary": summary,
  "about/personal-details": personal,
  education,
  experience,
  skills,
  projects,
};
