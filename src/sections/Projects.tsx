import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import ProjectCard from "../components/ProjectCard";

gsap.registerPlugin(ScrollTrigger);

const projects = [
	{
		id: 0,
		name: "Портфолио сторисмейкера anievayy",
		description: "Стильное легковесное портфолио с разными видами работ сортироваными в виде папок. Подключена CRM-система Sanity",
		imgs: [
			"/projects/project-3.1.png",
			"/projects/project-3.2.png",
			"/projects/project-3.3.png",
			"/projects/project-3.4.png",
			"/projects/project-3.5.png",
			"/projects/project-3.6.png",
			"/projects/project-3.7.png",
		],
		link: 'https://anievayy.vercel.app',
		stack: ['Astro', 'React', 'TailwindCSS', 'RadixUI', 'Sanity'],
		type: 'Frontend',
	},
	{
		id:1,
		name: "Веб приложение для брони Chubook",
		description: "Веб система бронирования и администрирования залов в храме. Присылает уведомления и бесшовное обновление заявок. Работает как мобильное приложение. Fullstack разработка в команде с ИИ",
		imgs: [
			"/projects/project-4.1.png",
			"/projects/project-4.2.png",
			"/projects/project-4.3.png",
			"/projects/project-4.4.png",
		],
		link: 'https://chubook.ru',
		stack: ['React', "Expressjs", 'SQLite'],
		type: "Fullstack"

	},
	{
		id:2,
		name: "Интернет магазин",
		description: "Реализация интернет магазина на NextJS, FastAPI, SQLAlchemy",
		imgs: [
			"/projects/project-1.1.png",
			"/projects/project-1.2.png",
		],
		link:"...",
		stack: ["React", "NextJS", "FastAPI", "SQLAlchemy", "Python"],
		type:"Fullstack",
	},
];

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
		const cards = gsap.utils.toArray<HTMLElement>(".project-card");

		if (!ball || !cards.length || !sidebar || !section || !sticky) return;

		const mm = gsap.matchMedia();

		mm.add("(min-width: 1024px)", () => {
			const ctx = gsap.context(() => {
				ScrollTrigger.create({
					trigger: section,
					start: "top top",
					end: "bottom bottom",
					pin: sticky,
				});

				cards.forEach((card, index) => {
					ScrollTrigger.create({
						trigger: card,
						start: "top center",
						end: "bottom center",
						onEnter: () => {
							gsap.to(ball, {
								y: index * 120,
								duration: 0.4,
							});
						},
						onEnterBack: () => {
							gsap.to(ball, {
								y: index * 120,
								duration: 0.4,
							});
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
			className="m-4 min-h-screen rounded-3xl p-4 md:m-6 md:p-6"
		>
			{/* Mobile h2 */}
			<div className="mb-10 lg:hidden">
				<h2 className="text-5xl font-bold text-(--surface) md:text-7xl">
					Проекты
				</h2>
			</div>

				<div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
				{/* Desktop sidebar + h1 (pinned) */}
				<div ref={stickyRef} className="hidden lg:block">
					<h2 className="mb-20 text-9xl font-bold text-(--surface)">
						Проекты
					</h2>

					<aside ref={sidebarRef} className="relative">
						<div className="absolute left-4 top-0 h-full w-[2px] bg-(--surface)" />

						<div
							ref={ballRef}
							className="absolute left-0 top-0 h-8 w-8 rounded-full bg-(--surface)"
						/>

						<div className="space-y-20">
							{projects.map((project) => (
								<div
									key={project.name}
									className="pl-14 text-3xl text-(--surface)"
								>
									{project.name}
								</div>
							))}
						</div>
					</aside>
				</div>

					<main className="min-w-0">
					{projects.map((project) => (
						<ProjectCard key={project.id} id={project.id} name={project.name} description={project.description} imgs={project.imgs} link={project.link} stack={project.stack} type={project.type}/>
					))}
				</main>
			</div>
		</section>
	);
};

export default Projects;
