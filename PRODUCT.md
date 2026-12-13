# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally (confirmed):

- **Hiring managers and recruiters** evaluating Jamil for a full-time or remote developer role. They skim fast, check the projects and experience, and download the CV.
- **Freelance clients** (founders, small businesses) deciding whether to hire Jamil to build their app. They want to see shipped, working products and a clear way to get in touch.

Both arrive with one job: decide in a few minutes whether Jamil can build what they need, then act (contact, download the CV, open a live project or its source).

## Product Purpose

The personal portfolio of Md. Jamil Hasan, a full stack web developer. It shows who he is, what he has built and what he works with, and turns interest into contact through the contact form, the email link, the CV download, or the social links (GitHub, LinkedIn, Facebook).

Success is a visitor who leaves convinced he can deliver a whole product, and who sends a message or downloads the CV.

## Positioning

**Ships complete apps** (confirmed). Jamil builds whole products end to end, not just screens: authentication, booking and payment flows, coupons, filtering, and admin dashboards for managing data. The projects (Bike Rental Service, Fairmarriage, and others) show this, and each one links to a live site and its source code.

## Operating Context

- Visitors usually arrive from a link in a CV, a job application, LinkedIn, GitHub, or a freelance proposal, on desktop or phone.
- They compare him with other candidates, so they scan quickly and check projects against live links and GitHub.
- The CV download (`public/jamil_full_stack_dev.pdf`) is a key artifact, especially for hiring managers.

## Capabilities and Constraints

- **One page (binding):** the site stays a single scrolling page with Hero, About, Skills, Projects and Contact sections, reached by anchor links. The old routes are permanent redirects.
- **Content from an API (current state, not marked binding):** profile, about details, education, experience, skills and projects come from `https://portfolio-project-server.vercel.app/api/...`. `getData()` returns `null` on failure, so every section needs a fallback. Whether future work may hardcode content was left open.
- **Contact form** POSTs to a separate email backend and shows inline success and error states.
- **Project details** open in a native `<dialog>` with a live link, a source link and a feature list. In the API, features are one string separated by `_b`.
- **Light and dark themes** exist today and follow the system setting. They were not marked binding.
- **Skill icons** are local PNGs at `public/techs/<title>.png`, with an initials fallback.
- **About facts (decided 2026-12-13):** show only location or timezone, availability and email. Don't display the phone number, home address, age, nationality or interests, even though the API returns them.

## Brand Commitments

- Name: **Md. Jamil Hasan**, "Jamil" for short. Role title: **Full Stack Developer**.
- Voice in existing copy: first person, friendly and direct ("Have a project in mind or just want to say hello?").

## Evidence on Hand

- Portrait: `https://i.ibb.co.com/pvR1Zsm/jamil.jpg`, with a local copy at `public/images/jamil.jpg`.
- Project screenshots, served from the API and also in `public/images/` (bike rental, fairmarriage, pet care, real estate, sports shop, travel and others), each with live and code links.
- Experience: Software Developer at FreelanceHub (BD) Ltd. (May 2024 to now); Front End Developer at Business Partner Group (Dec 2023 to Apr 2024); Front End Developer on Freelancer.com (Aug 2020 to Apr 2021).
- Education: B.Sc. in Textile Engineering, Bangladesh University of Textiles; Programming Hero's Complete Web Development and Next Level Web Development courses.
- Skills with icons: HTML, CSS, JavaScript, React, Next.js, Node.js, MongoDB, PostgreSQL, Prisma, Firebase, Tailwind, Sass, Bootstrap.
- CV: `public/jamil_full_stack_dev.pdf`.
- **Absent, do not fabricate:** testimonials, client logos, metrics, user numbers, revenue figures, or press.

## Product Principles

1. **Prove it with shipped work.** Every claim of "full stack" is backed by a live project, its source code, and the features it implements.
2. **Serve both audiences with one page.** Recruiters can reach the CV and experience quickly, and clients can reach projects and contact quickly. Neither path hides the other.
3. **Make the next step obvious.** Contact, the CV download, and the project links are always within easy reach.
4. **Degrade gracefully.** Content comes from an external API, so every section has to read well when data is missing or fails to load.
