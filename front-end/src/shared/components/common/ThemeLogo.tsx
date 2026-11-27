import type { ImgHTMLAttributes } from "react";
import { useTheme } from "@/app/providers/ThemeContext";

type ThemeLogoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src">;

export function ThemeLogo(props: ThemeLogoProps) {
  const { isDark } = useTheme();

  return <img {...props} src={isDark ? "/LogoDark.jpg" : "/LogoLight.jpg"} />;
}
