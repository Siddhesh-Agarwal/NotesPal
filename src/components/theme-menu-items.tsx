import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import {
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { isTheme } from "@/lib/theme";

const menuItemClass =
  "cursor-pointer gap-2 rounded-lg py-2 pr-2.5 pl-8 text-sm focus:bg-[#f3e7ca] focus:text-[#2f2a22] dark:focus:bg-[#2a241b] dark:focus:text-[#f6ecd6]";

const iconClass = "size-4 text-[#7d5508] dark:text-[#f2c14e]";

export function ThemeMenuItems() {
  const { theme, setTheme } = useTheme();

  return (
    <>
      <DropdownMenuSeparator className="bg-[#e6d7b8] dark:bg-[#3a3124]" />
      <DropdownMenuLabel className="px-2.5 py-1 text-xs font-medium tracking-wide text-[#665946] uppercase dark:text-[#c9baa0]">
        Theme
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={theme}
        onValueChange={(value) => {
          if (isTheme(value)) {
            setTheme(value);
          }
        }}
      >
        <DropdownMenuRadioItem value="system" className={menuItemClass}>
          <MonitorIcon aria-hidden="true" className={iconClass} />
          System
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="light" className={menuItemClass}>
          <SunIcon aria-hidden="true" className={iconClass} />
          Light
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="dark" className={menuItemClass}>
          <MoonIcon aria-hidden="true" className={iconClass} />
          Dark
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </>
  );
}
