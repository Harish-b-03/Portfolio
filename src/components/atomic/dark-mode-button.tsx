import Button from "../button";
import { useTheme } from "@/contexts/theme-context";
import Image from "next/image";

const DarkModeButton = () => {
	const { theme, changeTheme } = useTheme();
	const isDark = theme === "dark";

	return (
		<Button onClick={() => changeTheme(isDark ? "light" : "dark")}>
			<span className="relative flex h-7 w-7 items-center justify-center">
				<Image
					src={`/images/${isDark ? "sun.svg" : "moon.svg"}`}
					alt={isDark ? "Switch to light mode" : "Switch to dark mode"}
					width={isDark ? 20 : 24}
					height={isDark ? 20 : 24}
					className={`transition-all duration-200 ${
						isDark
							? "h-5 w-5 invert brightness-200 text-amber-300"
							: "h-7 w-7 scale-125 text-gray-800"
					}`}
				/>
			</span>
		</Button>
	);
};

export default DarkModeButton;