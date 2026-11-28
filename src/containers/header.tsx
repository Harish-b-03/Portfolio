import { Popover } from "@headlessui/react";
import HeaderLinks from "../components/header-links";
import DarkModeButton from "../components/atomic/dark-mode-button";
import { useTheme } from "@/contexts/theme-context";
import Image from "next/image";
import { CurrentPageType } from "./layout";
import Logo from "@/components/atomic/logo";

interface HeaderProps {
	currentPage?: CurrentPageType;
}

const Header = ({ currentPage = "Home" }: HeaderProps) => {
	const { theme } = useTheme();

	return (
		<div className="container mx-auto mt-6 flex justify-between items-center">
			<Logo />
			<Popover className="relative block tablet:hidden">
				{({ open }) => (
					<>
						<div className="flex items-center justify-end gap-2 py-1">
							<DarkModeButton />

							<Popover.Button
								aria-label="Toggle navigation menu"
								className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
									theme === "dark"
										? "hover:bg-slate-700"
										: "hover:bg-slate-100"
								}`}
							>
								<Image
									className="h-5 w-5 object-contain"
									width={20}
									height={20}
									src={`/images/${
										!open
											? theme === "dark"
												? "menu-white.svg"
												: "menu.svg"
											: theme === "light"
											? "cancel.svg"
											: "cancel-white.svg"
									}`}
									alt="menu"
								/>
							</Popover.Button>
						</div>

						<Popover.Panel
							className={`absolute right-0 mt-2 z-20 w-64 p-2 ${
								theme === "dark"
									? "bg-slate-800 text-white border border-slate-700"
									: "bg-white text-gray-900 border border-slate-200"
							} shadow-lg rounded-xl`}
						>
							<HeaderLinks
								isMobile={true}
								currentPage={currentPage}
							/>
						</Popover.Panel>
					</>
				)}
			</Popover>

			<header className="hidden tablet:flex flex-row items-center justify-end gap-2 py-2">
				<HeaderLinks currentPage={currentPage} />
				<DarkModeButton />
			</header>
		</div>
	);
};

export default Header;