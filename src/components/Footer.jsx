import Tooltip from "@/components/Tooltip";
import { fullName, newTabNote, role, socialLinks } from "@/lib/site";
import { raisedCircle } from "@/lib/ui";

export default function Footer() {
  return (
    <footer>
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-5 px-6 pb-12 pt-6 text-sm text-muted sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} <span className="font-semibold text-ink">{fullName}</span> · {role}
        </p>
        <ul className="flex gap-4">
          {socialLinks.map(({ href, label, Icon }) => (
            <li key={href} className="group relative">
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${label} ${newTabNote}`}
                className={`${raisedCircle} h-11 w-11`}
              >
                <Icon size={15} />
              </a>
              <Tooltip label={label} above />
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
