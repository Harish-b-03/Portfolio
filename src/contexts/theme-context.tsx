import { createContext, useState, useContext, useEffect } from "react";
import { defaultTheme } from "@/utils/constants";

const ThemeContext = createContext<{
	theme: string;
	changeTheme: (s: string) => void;
}>({
	theme: defaultTheme,
	changeTheme: () => {},
});

const getSystemTheme = (): string => {
	if (typeof window === "undefined") return defaultTheme;
	return window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
};

export const ThemeProvider = ({ children }: any) => {
	const [theme, setTheme] = useState<string>(defaultTheme);

	useEffect(() => {
		setTheme(getSystemTheme());
	}, []);

	const changeTheme = (s: string) => {
		switch (s.toLowerCase()) {
			case "light":
				setTheme("light");
				break;
			case "dark":
				setTheme("dark");
				break;
			default:
				setTheme(getSystemTheme());
				break;
		}
	};

	return (
		<ThemeContext.Provider value={{ theme, changeTheme }}>
			{children}
		</ThemeContext.Provider>
	);
};

export const useTheme = () => useContext(ThemeContext);