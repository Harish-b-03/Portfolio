import data from "@/data/portfolio.json";

const ResumeActivities = () => {
	const { resume } = data;
	
	return (
		<div className="mt-5">
			<h1 className="text-2xl font-bold">Activites</h1>
			<div className="mt-2 text-sm tablet:text-base opacity-70">
				{resume.activites}
			</div>
		</div>
	);
};

export default ResumeActivities;
