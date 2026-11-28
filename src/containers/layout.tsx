// Local Data
import { useTheme } from "@/contexts/theme-context";
import Header from "./header";

export type CurrentPageType = "Home" | "Resume";

interface LayoutProps {
	children: any;
	currentPage?: CurrentPageType;
}

const Layout = ({ children, currentPage }: LayoutProps) => {
	const { theme } = useTheme();

	return (
		<main
			className={`relative w-full h-fit ${
				theme === "light"
					? "bg-white text-gray-800"
					: "bg-gray-950 text-gray-300"
			} overflow-hidden scroll-smooth transition-all duration-300`}
		>
			<div className="px-5 laptop:px-20 w-full h-fit overflow-hidden">
				<Header currentPage={currentPage} />
				{children}
			</div>
		</main>
	);
};

export default Layout;