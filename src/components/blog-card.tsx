import { useTheme } from "@/contexts/theme-context";
import Image from "next/image";

const BlogCard = ({ img, name, link, loading = false }: any) => {
	const { theme } = useTheme();

	return (
		<div
			className={`overflow-hidden rounded-lg first:ml-0 link bg-gradient-to-br ${
				theme === "light"
					? "from-gray-200 to-pink-50"
					: "text-white bg-white/10"
			} h-fit tablet:h-[350px] tablet:min-h-fit cursor-pointer hover:scale-105 hover:z-20 transition-all duration-300`}
		>
			{!loading ? (
				<a
					href={link}
					target="_blank"
					rel="noopener noreferrer"
					className="w-full p-2 laptop:p-5 h-full block"
				>
					<div className="w-full h-3/5 max-h-[180px] desktop:max-h-max px-2 laptop:px-5 relative rounded-lg overflow-hidden flex justify-center items-center transition-all ease-out duration-300">
						<div className="relative w-full h-full">
							<Image
								src={img}
								alt={name}
								fill
								sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
								className="object-cover transition-all ease-out duration-300"
							/>
						</div>
					</div>
					<div className="w-full px-2 laptop:px-5 flex flex-col justify-center items-center">
						<div className="w-full">
							<h1 className="mt-5 text-lg tablet:text-xl font-medium">
								{name ? name : "Blog Title"}
							</h1>
						</div>
					</div>
				</a>
			) : (
				<div className="w-full h-full animate-pulse bg-gray-600"></div>
			)}
		</div>
	);
};

export default BlogCard;