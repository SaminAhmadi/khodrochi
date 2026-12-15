import type { RefObject } from "react";
import { Menu, Plus } from "lucide-react";
import { AccountPlaceholder, BrandMark } from "@/components/ui/atoms/Avatar";
import { Button } from "@/components/ui/atoms/Button";

export type TopbarProps = {
  desktopSidebarOpen: boolean;
  mobileSidebarOpen: boolean;
  mobileMenuButtonRef?: RefObject<HTMLButtonElement | null>;
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
  onNewChat: () => void;
};

export function Topbar({
  desktopSidebarOpen,
  mobileSidebarOpen,
  mobileMenuButtonRef,
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
  onNewChat,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="lg:hidden">
            <Button
              ref={mobileMenuButtonRef}
              variant="secondary"
              size="icon"
              onClick={onOpenMobileSidebar}
              aria-label="باز کردن تاریخچه گفتگوها"
              aria-expanded={mobileSidebarOpen}
              aria-haspopup="dialog"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <div className="hidden lg:block">
            <Button
              variant="secondary"
              size="icon"
              onClick={onToggleDesktopSidebar}
              aria-expanded={desktopSidebarOpen}
              aria-label={
                desktopSidebarOpen
                  ? "بستن نوار گفتگوها"
                  : "باز کردن نوار گفتگوها"
              }
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark size="md" />
            <div className="min-w-0">
              <div className="truncate text-base font-extrabold leading-none text-ink">
                خودروچی
              </div>
              <div className="mt-0.5 hidden truncate text-xs font-semibold text-muted sm:block">
                دستیار هوشمند جستجو و مقایسه خودرو
              </div>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="secondary"
            size="md"
            leadingIcon={<Plus className="h-4 w-4" />}
            onClick={onNewChat}
            className="px-3 sm:px-3.5"
          >
            <span className="hidden sm:inline">گفتگوی جدید</span>
            <span className="sm:hidden">جدید</span>
          </Button>
          <AccountPlaceholder />
        </div>
      </div>
    </header>
  );
}
