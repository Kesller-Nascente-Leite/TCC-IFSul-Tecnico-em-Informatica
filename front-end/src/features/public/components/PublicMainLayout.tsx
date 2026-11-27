import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";
import PublicNavbar from "@/features/public/components/PublicNavbar";
import { PublicSidebar } from "@/features/public/components/PublicSidebar";
import SharedFooter from "@/features/public/components/SharedFooter";

export function PublicMainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const location = useLocation();

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const sections = Array.from(main.querySelectorAll("section"));
    sections.forEach((section, index) => {
      section.classList.add("public-reveal");
      section.style.setProperty("--reveal-delay", `${Math.min(index * 70, 350)}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("public-reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -8% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-bg-main text-text-primary">
      <PublicSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div className="flex-1 flex flex-col md:pl-64 transition-all duration-300">
        <PublicNavbar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />

        <main
          ref={mainRef}
          className="public-page flex-1 px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-24"
        >
          <Outlet />
        </main>

        <SharedFooter />
      </div>
    </div>
  );
}
