import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import ProjectCard from "../components/ProjectCard";
import { projects } from "../data/projects";

gsap.registerPlugin(ScrollTrigger);


const Projects = () => {
	const ballRef = useRef<HTMLDivElement>(null);
	const sidebarRef = useRef<HTMLElement>(null);
	const sectionRef = useRef<HTMLElement>(null);
	const stickyRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const ball = ballRef.current;
		const sidebar = sidebarRef.current;
		const section = sectionRef.current;
		const sticky = stickyRef.current;
		const cards = gsap.utils.toArray<HTMLElement>(".project-card", section);

		if (!ball || !cards.length || !sidebar || !section || !sticky) return;

		const mm = gsap.matchMedia();
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		mm.add("(min-width: 1024px)", () => {
			const ctx = gsap.context(() => {
				const labels = sidebar.querySelectorAll<HTMLElement>("[data-project-label]");
				const moveBall = (index: number) => {
					const label = labels[index];
					if (!label) return;
					gsap.to(ball, {
						y: label.offsetTop,
						duration: reduceMotion ? 0 : 0.4,
						overwrite: true,
					});

				};
				ScrollTrigger.create({
					trigger: sticky,
					start: "top 24px",
					endTrigger: cards[cards.length - 1],
					end: () => `bottom ${sticky.offsetHeight + 24}px`,
					invalidateOnRefresh: true,
					pin: sticky,
					pinSpacing: false,
				});

				cards.forEach((card, index) => {
					ScrollTrigger.create({
						trigger: card,
						start: "top center",
						end: "bottom center",
						onEnter: () => {
							moveBall(index);
						},
						onEnterBack: () => {
							moveBall(index);
						},
					});
				});
			});

			return () => ctx.revert();
		});

		return () => mm.revert();
	}, []);

	return (
		<section
			ref={sectionRef}
			id="projects"
			className="m-4 min-h-screen rounded-3xl p-4 md:m-6 md:p-6 max-md:m-0 max-md:rounded-none max-md:px-5 max-md:py-8"
		>
			{/* Mobile h2 */}
			<div className="mb-10 lg:hidden max-md:mb-6">
				<h2 className="text-5xl font-bold text-(--surface) md:text-7xl">
					Проекты
				</h2>
			</div>

				<div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
				{/* Desktop sidebar + h1 (pinned) */}
				<div ref={stickyRef} className="hidden lg:block lg:self-start">
					<h2 className="mb-[clamp(1rem,4vh,2.5rem)] text-[clamp(2.5rem,5vw,5rem)] font-bold leading-tight text-(--surface)">
						Проекты
					</h2>

					<aside ref={sidebarRef} className="relative">
						<div className="absolute left-3 top-0 h-full w-[2px] bg-(--surface)" />

						<div
							ref={ballRef}
							className="absolute left-0 top-0 h-6 w-6 rounded-full bg-(--surface)"
						/>

						<div className="flex flex-col gap-[clamp(0.5rem,2.2vh,1.5rem)]">
							{projects.map((project) => (
								<div
									key={project.name}
									data-project-label
									className="min-w-0 break-words pl-10 text-[clamp(1rem,1.65vw,1.5rem)] leading-snug text-(--surface)"
								>
									{project.name}
								</div>
							))}
						</div>
					</aside>
				</div>

					<main className="min-w-0 [&>.project-card:last-of-type]:mb-0">
					{projects.map((project) => (
						<ProjectCard key={project.id} id={project.id} name={project.name} description={project.description} imgs={project.imgs} link={project.link} type={project.type} linkLabel={project.linkLabel} secondaryLink={project.secondaryLink} secondaryLinkLabel={project.secondaryLinkLabel} highlights={project.highlights}/>
					))}
				</main>
			</div>
		</section>
	);
};

export default Projects;
