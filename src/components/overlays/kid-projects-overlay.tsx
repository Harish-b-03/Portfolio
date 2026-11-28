import { useState } from "react";
import { useTheme } from "@/contexts/theme-context";

const KidProjectsOverlay = () => {
	const [dismissed, setDismissed] = useState(false);
	const { theme } = useTheme();

	if (dismissed) return null;

	return (
		<div
			className={`absolute inset-0 z-20 flex items-center justify-center rounded-xl p-4 backdrop-blur-sm transition-opacity duration-300 ${
				theme === "dark"
					? "bg-black/80 text-amber-100"
					: "bg-white/75 text-amber-950"
			}`}
		>
			<div
				className={`max-w-md rounded-2xl border p-5 text-center shadow-lg ${
					theme === "dark"
						? "border-amber-500/40 bg-slate-900/90"
						: "border-amber-400/70 bg-amber-50/95"
				}`}
			>
				<div className="text-sm font-semibold tracking-wide">
					⚠️ Ancient Artifact Alert
				</div>
				<p
					className={`mt-2 text-xs tablet:text-sm leading-relaxed ${
						theme === "dark" ? "text-amber-200/90" : "text-amber-900/90"
					}`}
				>
                    Warning: These projects were built when I was basically a kid - before handling real 
                    production traffic, distributed systems, or knowing anything better. 
                    View at your own risk. 🙂
				</p>
				<button
					type="button"
					onClick={() => setDismissed(true)}
					className={`mt-4 inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs tablet:text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
						theme === "dark"
							? "bg-amber-400 text-black hover:bg-amber-300"
							: "bg-amber-900 text-white hover:bg-amber-800"
					}`}
				>
					Show Projects Anyway
				</button>
			</div>
		</div>
	);
};

export default KidProjectsOverlay;