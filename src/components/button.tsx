import { useTheme } from "@/contexts/theme-context";

const Button = ({ children, type, onClick = () => {}, classes = "" }: any) => {
	const { theme } = useTheme();

	if (type === "primary") {
		return (
			<button
				onClick={onClick}
				type="button"
				className={`inline-flex items-center justify-center shrink-0 whitespace-nowrap text-sm tablet:text-base px-4 py-2 rounded-lg ${
					theme === "dark"
						? "bg-white text-black"
						: "bg-black text-white"
				} transition-all duration-300 ease-out hover:scale-105 active:scale-100 cursor-pointer link ${classes}`}
			>
				{children}
			</button>
		);
	}

	return (
		<button
			onClick={onClick}
			type="button"
			className={`inline-flex items-center justify-center shrink-0 whitespace-nowrap text-sm tablet:text-base px-3 py-1.5 rounded-lg transition-all ease-out duration-300 ${
				theme === "dark"
					? "hover:bg-slate-600 text-white"
					: "hover:bg-slate-100"
			} hover:scale-105 active:scale-100 cursor-pointer link ${classes}`}
		>
			{children}
		</button>
	);
};

export default Button;