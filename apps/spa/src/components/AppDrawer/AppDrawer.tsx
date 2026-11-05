import "./AppDrawer.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router";
import { NavLink } from "react-router";
import { useMetadata, useSetSession, useToasts } from "@contexts";
import { destroySession, SessionError } from "@services";
import {
    Archive,
    ClipboardList,
    FileCheck,
    FilePlus,
    FlaskConical,
    FolderTree,
    Home,
    ListChecks,
    LogOut,
    MessageSquarePlus,
    ScrollText,
    Settings,
    Tags,
    User,
    UserPlus,
    Users,
    X,
    type LucideIcon,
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
        ],
    },
    {
        label: "Documents",
        items: [
            { label: "Submit New Document", to: "/new", icon: FilePlus },
            { label: "In Review", to: "/in-review", icon: ClipboardList },
            { label: "Completed", to: "/complete", icon: FileCheck },
            { label: "Archived", to: "/archive", icon: Archive },
        ],
    },
    {
        label: "Branch Manager",
        items: [
            { label: "Invite Users", to: "/invite", icon: UserPlus },
            { label: "Assign Reviewers", to: "/assign", icon: ListChecks },
        ],
    },
    {
        label: "Administrator",
        items: [
            { label: "Manage Users", to: "/users/", icon: Users },
            { label: "Manage Subjects", to: "/subjects", icon: Tags },
            { label: "Manage Groups", to: "/groups", icon: FolderTree },
            { label: "Application Settings", to: "/app-settings", icon: Settings },
            { label: "UI Test Page", to: "/ui", icon: FlaskConical },
        ],
    },
];
const bottomItems = [
    { label: "Change Log", to: "/changelog", icon: ScrollText },
    { label: "Request Features", to: "/request", icon: MessageSquarePlus },
];
export const AppDrawer = ({
    open,
    onClose,
    onLoggingOutChange,
    className,
}: AppDrawerProps) => {
    const { branchNameShort } = useMetadata();
    const setSession = useSetSession();
    const { addToast } = useToasts();
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);
    const drawerRef = useRef<HTMLElement>(null);
    const logOut = async () => {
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
            addToast(
                "error",
                error instanceof SessionError
                    ? `${error.status}: ${error.message}`
                    : "Could not log out. Check your connection and try again.",
            );
        } finally {
            setLoggingOut(false);
            onLoggingOutChange(false);
        }
    };
    useEffect(() => {
        if (!open) return;
        const previousFocus = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        const previousPaddingRight = document.body.style.paddingRight;
        const scrollbarWidth =
            window.innerWidth - document.documentElement.clientWidth;
        if (scrollbarWidth > 0) {
            const bodyPaddingRight = Number.parseFloat(
                window.getComputedStyle(document.body).paddingRight,
            ) || 0;
            document.body.style.paddingRight = `${bodyPaddingRight + scrollbarWidth}px`;
        }
        document.body.style.overflow = "hidden";
        drawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
        return () => {
            document.body.style.overflow = previousOverflow;
            document.body.style.paddingRight = previousPaddingRight;
            previousFocus?.focus();
        };
    }, [open]);
    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === "Escape") {
            event.preventDefault();
            onClose();
        }
        if (event.key !== "Tab") return;
        const controls =
            drawerRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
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
    };
    const renderItem = (item: {
        label: string;
        to: string;
        icon: LucideIcon;
    }) => {
        const Icon = item.icon;
        return (
            <NavLink
                key={item.to}
                to={item.to}
                end
                onClick={onClose}
                className={({ isActive }) =>
                    ["link", isActive ? "activeLink" : "idleLink"].join(" ")
                }
            >
                <Icon className="icon" aria-hidden="true" />
                <span>{item.label}</span>
            </NavLink>
        );
    };
    return (
        <div className="AppDrawer">
            <div
                aria-hidden="true"
                onClick={onClose}
                className={["backdrop", open ? "open" : ""].join(" ")}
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
                className={["drawer", open ? "open" : "", className]
                    .filter(Boolean)
                    .join(" ")}
            >
                <div className={"header"}>
                    <span className="title">CoReview · {branchNameShort}</span>
                    <button
                        type="button"
                        className={"close"}
                        onClick={onClose}
                        aria-label="Close navigation"
                        title="Close navigation"
                    >
                        <X className="icon" aria-hidden="true" />
                    </button>
                </div>
                <nav aria-label="Main" className={"navigation"}>
                    {sections.map((section) => (
                        <div
                            key={section.label ?? "Home"}
                            className={section.label ? "section" : ""}
                        >
                            {section.label && <h2>{section.label}</h2>}
                            {section.items.map(renderItem)}
                        </div>
                    ))}
                    <div className={"bottom"}>
                        <button
                            type="button"
                            className={"logout"}
                            disabled={loggingOut}
                            onClick={logOut}
                        >
                            <LogOut className="icon" aria-hidden="true" />
                            <span>Log Out</span>
                        </button>
                        <div className={"bottomLinksSeparated"}>
                            {bottomItems.map(renderItem)}
                        </div>
                    </div>
                </nav>
            </aside>
        </div>
    );
};
