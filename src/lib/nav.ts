export function updateActiveNavLinks(): void {
    const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
    const navLinks = document.querySelectorAll<HTMLAnchorElement>("[data-navLink]");

    navLinks.forEach((link) => {
        const href = (link.getAttribute("href") || "").replace(/\/+$/, "") || "/";
        if (href === currentPath) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}
