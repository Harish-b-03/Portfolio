import { aboutURL, blogURL, resumeURL, workURL } from "@/utils/constants";
import Link from "next/link";
import Button from "./button";
import data from "@/data/portfolio.json";
import ScrollLink from "./atomic/scroll-link";
import { CurrentPageType } from "@/containers/layout";

interface HeaderLinksProps {
	isMobile?: boolean;
	currentPage?: CurrentPageType;
}

const HeaderLinks = ({ isMobile = false, currentPage } : HeaderLinksProps) => {
	const isHome = currentPage == "Home";

	return (
		<nav
			aria-label="Primary navigation"
			className={
				isMobile
					? "flex flex-col items-stretch gap-1"
					: "flex flex-row items-center gap-1 laptop:gap-2"
			}
		>
			{!isHome && (
				<Link href="/" passHref className={isMobile ? "w-full" : "inline-flex items-center"}>
					<Button classes={isMobile ? "w-full justify-start" : ""}>
						Home
					</Button>
				</Link>
			)}
			{isHome && (
				<ScrollLink href={workURL} passHref className={isMobile ? "w-full" : "inline-flex items-center"}>
					<Button classes={isMobile ? "w-full justify-start" : ""}>
						Work
					</Button>
				</ScrollLink>
			)}
			{isHome && (
				<ScrollLink href={blogURL} passHref className={isMobile ? "w-full" : "inline-flex items-center"}>
					<Button classes={isMobile ? "w-full justify-start" : ""}>
						Blog
					</Button>
				</ScrollLink>
			)}
			{isHome && (
				<ScrollLink href={aboutURL} passHref className={isMobile ? "w-full" : "inline-flex items-center"}>
					<Button classes={isMobile ? "w-full justify-start" : ""}>
						About
					</Button>
				</ScrollLink>
			)}
			{currentPage != "Resume" && (
				<Link href={resumeURL} passHref className={isMobile ? "w-full" : "inline-flex items-center"}>
					<Button classes={isMobile ? "w-full justify-start" : ""}>
						Resume
					</Button>
				</Link>
			)}
			<Button
				onClick={() => window.open(`mailto:${data.email}`)}
				classes={isMobile ? "w-full justify-start" : ""}
			>
				Contact
			</Button>
		</nav>
	);
};

export default HeaderLinks;