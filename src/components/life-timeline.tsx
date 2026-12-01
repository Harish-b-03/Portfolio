import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useTheme } from "@/contexts/theme-context";
import timelineData from "@/data/timeline.json";
import HandwrittenHeading from "./atomic/handwritten-heading";

export interface TimelineItem {
	id: string;
	period: string;
	category: "Career" | "Award" | "Education" | "Projects";
	badge?: string;
	title: string;
	organization: string;
	location?: string;
	summary: string;
	highlights?: string[];
	tags?: string[];
}

const CATEGORIES = ["All", "Career", "Award", "Education", "Projects"] as const;

const CATEGORY_STYLES: Record<
	TimelineItem["category"],
	{ dark: string; light: string; dot: string }
> = {
	Career: {
		dark: "border-sky-500/40 bg-sky-950/50 text-sky-300",
		light: "border-sky-300 bg-sky-50 text-sky-800",
		dot: "bg-sky-400 border-sky-300",
	},
	Award: {
		dark: "border-amber-500/40 bg-amber-950/50 text-amber-300",
		light: "border-amber-300 bg-amber-50 text-amber-800",
		dot: "bg-amber-400 border-amber-300",
	},
	Education: {
		dark: "border-emerald-500/40 bg-emerald-950/50 text-emerald-300",
		light: "border-emerald-300 bg-emerald-50 text-emerald-800",
		dot: "bg-emerald-400 border-emerald-300",
	},
	Projects: {
		dark: "border-violet-500/40 bg-violet-950/50 text-violet-300",
		light: "border-violet-300 bg-violet-50 text-violet-800",
		dot: "bg-violet-400 border-violet-300",
	},
};

interface NodePoint {
	id: string;
	x: number;
	y: number;
}

interface SvgMetrics {
	width: number;
	height: number;
	pathD: string;
	nodePoints: NodePoint[];
}

const LifeTimeline = () => {
	const { theme } = useTheme();
	const isDark = theme === "dark";

	const [activeCategory, setActiveCategory] = useState<string>("All");
	const [visibleIds, setVisibleIds] = useState<Record<string, boolean>>({});
	const [svgMetrics, setSvgMetrics] = useState<SvgMetrics>({
		width: 1000,
		height: 1200,
		pathD: "",
		nodePoints: [],
	});
	const [scrollProgress, setScrollProgress] = useState(0);
	const [pathLength, setPathLength] = useState(0);

	const containerRef = useRef<HTMLDivElement | null>(null);
	const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
	const pathRef = useRef<SVGPathElement | null>(null);

	const items = useMemo(
		() =>
			(timelineData as TimelineItem[]).filter((item) =>
				activeCategory === "All" ? true : item.category === activeCategory
			),
		[activeCategory]
	);

	// 1. Build responsive winding S-curve SVG path connecting every milestone node
	const recalculateRoadmap = useCallback(() => {
		const container = containerRef.current;
		if (!container) return;

		const rect = container.getBoundingClientRect();
		const width = Math.round(rect.width);
		const height = Math.round(container.scrollHeight);
		const isDesktop = width >= 768;

		const points: NodePoint[] = [];

		items.forEach((item, index) => {
			const el = itemRefs.current[item.id];
			if (!el) return;
			const elRect = el.getBoundingClientRect();
			const relativeY = Math.round(elRect.top - rect.top + 36);

			const x = isDesktop
				? Math.round(width * 0.5 + (index % 2 === 0 ? -42 : 42))
				: Math.round(18 + (index % 2 === 0 ? -5 : 5));

			points.push({ id: item.id, x, y: relativeY });
		});

		if (points.length === 0) {
			setSvgMetrics((prev) =>
				prev.pathD === "" && prev.width === width && prev.height === height
					? prev
					: { width, height, pathD: "", nodePoints: [] }
			);
			return;
		}

		const startY = Math.max(0, points[0].y - 40);
		let d = `M ${points[0].x} ${startY} L ${points[0].x} ${points[0].y}`;

		for (let i = 0; i < points.length - 1; i++) {
			const curr = points[i];
			const next = points[i + 1];
			const midY = Math.round((curr.y + next.y) / 2);
			d += ` C ${curr.x} ${midY}, ${next.x} ${midY}, ${next.x} ${next.y}`;
		}

		const last = points[points.length - 1];
		const endY = Math.min(height, last.y + 50);
		d += ` L ${last.x} ${endY}`;

		setSvgMetrics((prev) => {
			const samePoints =
				prev.nodePoints.length === points.length &&
				prev.nodePoints.every(
					(p, idx) =>
						p.id === points[idx].id &&
						p.x === points[idx].x &&
						p.y === points[idx].y
				);

			if (
				prev.width === width &&
				prev.height === height &&
				prev.pathD === d &&
				samePoints
			) {
				return prev;
			}

			return { width, height, pathD: d, nodePoints: points };
		});
	}, [items]);

	useEffect(() => {
		recalculateRoadmap();

		const container = containerRef.current;
		if (!container) return;

		const resizeObserver = new ResizeObserver(() => {
			recalculateRoadmap();
		});
		resizeObserver.observe(container);

		window.addEventListener("resize", recalculateRoadmap);
		return () => {
			resizeObserver.disconnect();
			window.removeEventListener("resize", recalculateRoadmap);
		};
	}, [recalculateRoadmap]);

	// Measure total SVG stroke length whenever pathD updates
	useEffect(() => {
		if (pathRef.current && svgMetrics.pathD) {
			const len = pathRef.current.getTotalLength();
			setPathLength((prev) => (Math.abs(prev - len) < 0.5 ? prev : len));
		} else {
			setPathLength(0);
		}
	}, [svgMetrics.pathD]);

	// 2. Smooth scroll-progress calculation to draw the curvy SVG path
	useEffect(() => {
		let rafId = 0;

		const updateProgress = () => {
			rafId = 0;
			const container = containerRef.current;
			if (!container) return;

			const rect = container.getBoundingClientRect();
			const viewportHeight = window.innerHeight;

			const startTrigger = viewportHeight * 0.75;
			const totalDistance = rect.height + viewportHeight * 0.25;
			const scrolled = startTrigger - rect.top;
			const progress =
				totalDistance > 0
					? Math.min(1, Math.max(0, scrolled / totalDistance))
					: 0;

			setScrollProgress((prev) =>
				Math.abs(prev - progress) < 0.002 ? prev : progress
			);
		};

		const onScroll = () => {
			if (!rafId) {
				rafId = window.requestAnimationFrame(updateProgress);
			}
		};

		updateProgress();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll, { passive: true });
		return () => {
			if (rafId) window.cancelAnimationFrame(rafId);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, [items.length]);

	// 3. Reveal milestone cards smoothly as they scroll into view
	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				setVisibleIds((prev) => {
					let changed = false;
					const next = { ...prev };

					entries.forEach((entry) => {
						if (entry.isIntersecting) {
							const id = entry.target.getAttribute("data-milestone-id");
							if (id && !next[id]) {
								next[id] = true;
								changed = true;
							}
						}
					});

					return changed ? next : prev;
				});
			},
			{ threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
		);

		items.forEach((item) => {
			const el = itemRefs.current[item.id];
			if (el) observer.observe(el);
		});

		return () => observer.disconnect();
	}, [items]);

	const dashOffset = pathLength * (1 - scrollProgress);

	return (
		<section id="timeline" className="mt-16 tablet:mt-24 pb-24">
			{/* Section Header + Category Filters */}
			    <HandwrittenHeading title="My Journey" />
			<div className="flex flex-col tablet:flex-row tablet:items-center justify-between gap-4 mb-12">				
                <p className={`mt-6 text-sm tablet:text-base max-w-xl ${
                        isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                >
                    School, degrees, internships, promotions, awards, and the systems built along the way.
                </p>

				<div className="flex flex-wrap gap-2">
					{CATEGORIES.map((category) => {
						const active = activeCategory === category;
						return (
							<button
								key={category}
								type="button"
								onClick={() => setActiveCategory(category)}
								className={`px-3.5 py-1.5 rounded-full text-xs tablet:text-sm font-medium transition-all duration-300 cursor-pointer ${
									active
										? isDark
											? "bg-white text-black shadow-sm"
											: "bg-black text-white shadow-sm"
										: isDark
										? "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
										: "bg-slate-100 text-slate-700 hover:bg-slate-200"
								}`}
							>
								{category}
							</button>
						);
					})}
				</div>
			</div>

			{/* Winding SVG Roadmap Container */}
			<div ref={containerRef} className="relative">
				{/* Curvy Background + Scroll-Drawn Foreground SVG */}
				{svgMetrics.pathD && (
					<svg
						aria-hidden="true"
						width={svgMetrics.width}
						height={svgMetrics.height}
						viewBox={`0 0 ${svgMetrics.width} ${svgMetrics.height}`}
						className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
					>
						<defs>
							<linearGradient
								id="roadmapGradient"
								x1="0%"
								y1="0%"
								x2="0%"
								y2="100%"
							>
								<stop offset="0%" stopColor="#38bdf8" />
								<stop offset="35%" stopColor="#fbbf24" />
								<stop offset="70%" stopColor="#34d399" />
								<stop offset="100%" stopColor="#a78bfa" />
							</linearGradient>
						</defs>

						{/* Subtle dashed guide track */}
						<path
							d={svgMetrics.pathD}
							fill="none"
							stroke={isDark ? "#1e293b" : "#e2e8f0"}
							strokeWidth="3"
							strokeDasharray="6 8"
							strokeLinecap="round"
						/>

						{/* Scroll-animated glowing gradient curve */}
						<path
							ref={pathRef}
							d={svgMetrics.pathD}
							fill="none"
							stroke="url(#roadmapGradient)"
							strokeWidth="3.5"
							strokeLinecap="round"
							style={{
								strokeDasharray: pathLength || 1,
								strokeDashoffset: dashOffset,
								transition: "stroke-dashoffset 120ms ease-out",
							}}
						/>

						{/* Waypoint Nodes positioned directly on the curve */}
						{svgMetrics.nodePoints.map((pt, idx) => {
							const item = items[idx];
							if (!item) return null;
							const isVisible = !!visibleIds[item.id];
							const style = CATEGORY_STYLES[item.category];

							return (
								<g
									key={pt.id}
									style={{
										transform: `translate(${pt.x}px, ${pt.y}px) scale(${
											isVisible ? 1 : 0.4
										})`,
										transformOrigin: "0px 0px",
										opacity: isVisible ? 1 : 0.2,
										transition: "transform 450ms ease-out, opacity 450ms ease-out",
									}}
								>
									<circle
										r="12"
										fill={isDark ? "#020617" : "#ffffff"}
										stroke={isDark ? "#334155" : "#cbd5e1"}
										strokeWidth="2"
									/>
									<circle
										r="5.5"
										className={style.dot}
										fill="currentColor"
									/>
								</g>
							);
						})}
					</svg>
				)}

				{/* Alternating Roadmap Cards */}
				<div className="relative space-y-10 tablet:space-y-14">
					{items.map((item, index) => {
						const isEven = index % 2 === 0;
						const isVisible = !!visibleIds[item.id];
						const categoryStyle = CATEGORY_STYLES[item.category];

						return (
							<div
								key={item.id}
								ref={(el) => {
									itemRefs.current[item.id] = el;
								}}
								data-milestone-id={item.id}
								data-timeline-node={item.id}
								className={`relative flex items-start pl-10 tablet:pl-0 ${
									isEven ? "tablet:justify-start" : "tablet:justify-end"
								}`}
							>
								<article
									style={{
										transitionDelay: `${Math.min(index % 3, 2) * 80}ms`,
									}}
									className={`w-full tablet:w-[44%] rounded-2xl border p-5 tablet:p-6 transition-all duration-700 ease-out ${
										isVisible
											? "opacity-100 translate-y-0 scale-100"
											: `opacity-0 translate-y-8 scale-[0.97] ${
													isEven
														? "tablet:-translate-x-4"
														: "tablet:translate-x-4"
											  }`
									} ${
										isDark
											? "border-slate-800/90 bg-slate-950/85 hover:border-slate-700 shadow-lg shadow-black/40"
											: "border-slate-200/90 bg-white/95 hover:border-slate-300 shadow-sm hover:shadow-md"
									} backdrop-blur-sm`}
								>
									{/* Top Metadata Row */}
									<div className="flex flex-wrap items-center justify-between gap-2">
										<span
											className={`text-xs font-semibold tracking-wide px-2.5 py-0.5 rounded-md ${
												isDark
													? "bg-slate-900 text-slate-300 border border-slate-800"
													: "bg-slate-100 text-slate-700"
											}`}
										>
											{item.period}
										</span>

										{item.badge && (
											<span
												className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
													isDark
														? categoryStyle.dark
														: categoryStyle.light
												}`}
											>
												{item.badge}
											</span>
										)}
									</div>

									{/* Title & Organization */}
									<h3 className="mt-3 text-lg tablet:text-xl font-semibold leading-snug">
										{item.title}
									</h3>
									<p
										className={`mt-0.5 text-xs tablet:text-sm font-medium ${
											isDark ? "text-slate-300" : "text-slate-700"
										}`}
									>
										{item.organization}
										{item.location ? ` • ${item.location}` : ""}
									</p>

									{/* Summary */}
									<p
										className={`mt-3 text-xs tablet:text-sm leading-relaxed ${
											isDark ? "text-slate-400" : "text-slate-600"
										}`}
									>
										{item.summary}
									</p>

									{/* Key Achievements */}
									{item.highlights && item.highlights.length > 0 && (
										<ul
											className={`mt-3 space-y-1.5 text-xs tablet:text-sm list-disc pl-4 ${
												isDark ? "text-slate-300" : "text-slate-700"
											}`}
										>
											{item.highlights.map((point, idx) => (
												<li key={idx}>{point}</li>
											))}
										</ul>
									)}

									{/* Skill / Tech Tags */}
									{item.tags && item.tags.length > 0 && (
										<div className="mt-4 flex flex-wrap gap-1.5">
											{item.tags.map((tag) => (
												<span
													key={tag}
													className={`text-[11px] px-2.5 py-0.5 rounded-md ${
														isDark
															? "bg-slate-900 text-slate-300 border border-slate-800"
															: "bg-slate-100 text-slate-700"
													}`}
												>
													{tag}
												</span>
											))}
										</div>
									)}
								</article>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
};

export default LifeTimeline;