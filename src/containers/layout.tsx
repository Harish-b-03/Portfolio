// Local Data
import { useTheme } from "@/contexts/theme-context";
import Header from "./header";

const Layout = ({ children, showBlogHeader = false }: any) => {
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
				<Header isBlog={showBlogHeader} />
				{children}
			</div>
		</main>
	);
};

export default Layout;