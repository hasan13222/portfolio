import { siteName, socialLinks } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-zinc-500 sm:flex-row">
        <p>&copy; {new Date().getFullYear()} {siteName}</p>
        <ul className="flex gap-4">
          {socialLinks.map(({ href, label, Icon }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="transition hover:text-zinc-900 dark:hover:text-zinc-100">
                <Icon size={16} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
