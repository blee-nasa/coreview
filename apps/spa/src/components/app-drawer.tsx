import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router";
import { NavLink } from "react-router";
import { useMetadata, useSetSession, useToasts } from "@contexts";
import { destroySession, SessionError } from "@services";
import {
  Archive, ClipboardList, FileCheck, FilePlus, FolderTree, Home,
  ListChecks, LogOut, MessageSquarePlus, ScrollText, Settings, Tags,
  User, UserPlus, Users, X, type LucideIcon,
} from "lucide-react";

interface AppDrawerProps {
  open: boolean;
  onClose: () => void;
  onLoggingOutChange: (loggingOut: boolean) => void;
  className?: string;
}

const sections = [
  {
    items: [
      { label: "Home", to: "/", icon: Home },
      { label: "Profile", to: "/profile", icon: User },
    ]
  },
  {
    label: "Documents", items: [
      { label: "Submit New Document", to: "/new", icon: FilePlus },
      { label: "In Review", to: "/in-review", icon: ClipboardList },
      { label: "Completed", to: "/complete", icon: FileCheck },
      { label: "Archived", to: "/archive", icon: Archive },
    ]
  },
  {
    label: "Branch Manager", items: [
      { label: "Invite Users", to: "/invite", icon: UserPlus },
      { label: "Assign Reviewers", to: "/assign", icon: ListChecks },
    ]
  },
  {
    label: "Administrator", items: [
      { label: "Manage Users", to: "/users/", icon: Users },
      { label: "Manage Subjects", to: "/subjects", icon: Tags },
      { label: "Manage Groups", to: "/groups", icon: FolderTree },
      { label: "Application Settings", to: "/app-settings", icon: Settings },
    ]
  },
];

const bottomItems = [
  { label: "Change Log", to: "/changelog", icon: ScrollText },
  { label: "Request Features", to: "/request", icon: MessageSquarePlus },
];

export const AppDrawer = ({ open, onClose, onLoggingOutChange, className }: AppDrawerProps) => {
  const { branchNameShort } = useMetadata();
  const setSession = useSetSession();
  const { addToast } = useToasts();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);

  async function logOut() {
    if (loggingOut) return;
    setLoggingOut(true);
    onLoggingOutChange(true);
    onClose();
    try {
      await destroySession();
      setSession(null);
      navigate("/", { replace: true });
      addToast("success", "You have been logged out.");
    } catch (error) {
      addToast("error", error instanceof SessionError ? `${error.status}: ${error.message}` : "Could not log out. Check your connection and try again.");
    } finally {
      setLoggingOut(false);
      onLoggingOutChange(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open]);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
    if (event.key !== "Tab") return;
    const controls = drawerRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
    if (!controls?.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function renderItem(item: { label: string; to: string; icon: LucideIcon }) {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end
        onClick={onClose}
        className={({ isActive }) => [classes.link, isActive ? classes.activeLink : classes.idleLink].join(" ")}
      >
        <Icon className="size-5 shrink-0" aria-hidden="true" />
        <span>{item.label}</span>
      </NavLink>
    );
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={[classes.backdrop, open ? "visible opacity-100" : "invisible opacity-0"].join(" ")}
      />
      <aside
        id="app-drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="App navigation"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={handleKeyDown}
        className={[classes.drawer, open ? "translate-x-0 shadow-xl" : "-translate-x-full", className].filter(Boolean).join(" ")}
      >
        <div className={classes.header}>
          <span className="font-heading font-bold">CoReview · {branchNameShort}</span>
          <button type="button" className={classes.close} onClick={onClose} aria-label="Close navigation" title="Close navigation">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Main" className={classes.navigation}>
          {sections.map((section) => (
            <div key={section.label ?? "Home"} className={section.label ? classes.section : ""}>
              {section.label && <h2 className={classes.heading}>{section.label}</h2>}
              {section.items.map(renderItem)}
            </div>
          ))}
          <div className={classes.bottom}>
            <button type="button" className={classes.logout} disabled={loggingOut} onClick={logOut}>
              <LogOut className="size-5 shrink-0" aria-hidden="true" />
              <span>Log Out</span>
            </button>
            <div className={classes.bottomLinksSeparated}>{bottomItems.map(renderItem)}</div>
          </div>
        </nav>
      </aside>
    </>
  );
};

const classes = {
  backdrop: ["fixed", "inset-0", "z-30", "bg-base/40", "transition-[opacity,visibility]", "duration-200", "ease-out", "motion-reduce:transition-none"].join(" "),
  drawer: ["fixed", "inset-y-0", "left-0", "z-40", "flex", "flex-col", "w-80", "max-w-[calc(100vw-2rem)]", "bg-white", "text-base", "transition-transform", "duration-200", "ease-out", "motion-reduce:transition-none"].join(" "),
  header: ["flex", "items-center", "justify-between", "shrink-0", "border-b", "border-gray-lighter", "px-4", "py-3"].join(" "),
  close: ["flex", "size-10", "items-center", "justify-center", "rounded", "cursor-pointer", "hover:bg-gray-lightest", "focus-visible:outline-primary"].join(" "),
  navigation: ["flex", "flex-col", "flex-1", "min-h-0", "overflow-y-auto", "p-3", "gap-3"].join(" "),
  section: ["border-t", "border-gray-lighter", "pt-3"].join(" "),
  heading: ["px-3", "pb-1", "text-xs", "font-semibold", "text-gray"].join(" "),
  link: ["flex", "items-center", "gap-3", "px-3", "py-2", "rounded", "text-sm", "font-medium", "no-underline", "focus-visible:outline-primary"].join(" "),
  activeLink: "bg-primary-alt-lightest text-primary-darker",
  idleLink: "text-base hover:bg-gray-lightest",
  bottom: ["mt-auto"].join(" "),
  logout: ["flex", "w-full", "items-center", "gap-3", "px-3", "py-2", "rounded", "text-sm", "font-semibold", "italic", "cursor-pointer", "hover:bg-gray-lightest", "focus-visible:outline-primary", "disabled:cursor-wait"].join(" "),
  bottomLinksSeparated: ["mt-1", "border-t", "border-gray-lighter", "pt-3"].join(" "),
};