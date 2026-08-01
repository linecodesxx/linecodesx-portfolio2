import { useRef, useState } from "react";
import Modal from "./Modal";

interface ProjectCardProps {
	id: number;
	name: string;
	description: string;
	imgs: string[];
	link: string;
	stack: string[];
	type: string;
}

const ProjectCard = ({ name, description, imgs, link, stack, type }: ProjectCardProps) => {
	const [modalIndex, setModalIndex] = useState<number | null>(null);
	const [activeImage, setActiveImage] = useState(0);
	const galleryRef = useRef<HTMLDivElement>(null);
	const imageRefs = useRef<Array<HTMLButtonElement | null>>([]);

	const updateActiveImage = () => {
		const gallery = galleryRef.current;
		if (!gallery) return;
		const galleryCenter = gallery.scrollLeft + gallery.clientWidth / 2;
		let closestIndex = 0;
		let closestDistance = Number.POSITIVE_INFINITY;
		imageRefs.current.forEach((image, index) => {
			if (!image) return;
			const imageCenter = image.offsetLeft - gallery.offsetLeft + image.offsetWidth / 2;
			const distance = Math.abs(galleryCenter - imageCenter);
			if (distance < closestDistance) {
				closestDistance = distance;
				closestIndex = index;
			}
		});
		setActiveImage(closestIndex);
	};

	const scrollToImage = (index: number) => {
		const gallery = galleryRef.current;
		const image = imageRefs.current[index];
		if (!gallery || !image) return;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		gallery.scrollTo({
			left: image.offsetLeft - gallery.offsetLeft - (gallery.clientWidth - image.offsetWidth) / 2,
			behavior: reduceMotion ? "auto" : "smooth",
		});
		setActiveImage(index);
	};

	return (
		<>
				<article className="project-card mb-10 min-h-[300px] rounded-3xl bg-(--card) p-4 shadow-xl md:mb-20 md:min-h-[400px] md:p-10">
					<p className="mb-2 text-sm font-bold uppercase tracking-wider text-(--accent)">{type}</p>
					<h2 className="text-3xl font-bold text-(--text) md:text-5xl">{name}</h2>
					<p className="mt-3 text-base text-(--text) md:mt-5 md:text-lg">{description}</p>
					<div className="mt-4 flex flex-wrap gap-2">
						{stack.map((item) => (
							<span key={item} className="rounded-full bg-(--background) px-3 py-1 text-sm text-(--text)">{item}</span>
						))}
					</div>

					{imgs.length > 0 && (
						<>
							<div
							ref={galleryRef}
							onScroll={updateActiveImage}
							aria-label={`Скриншоты проекта ${name}`}
							className="mt-6 flex max-w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-3 pr-[12%] md:mt-8 md:gap-4 md:pr-20"
						>
							{imgs.map((src, i) => (
								<button
									key={i}
									ref={(element) => { imageRefs.current[i] = element; }}
									onClick={() => setModalIndex(i)}
									className="w-[88%] max-w-[300px] shrink-0 snap-start rounded-xl md:w-[450px] md:max-w-[85%]"
									aria-label={`Открыть скриншот ${i + 1} из ${imgs.length}`}
							>
								<img
									src={src}
									alt={`${name} screenshot ${i + 1}`}
										loading="lazy"
										decoding="async"
										className="h-[200px] w-full rounded-xl object-cover transition-transform hover:scale-[1.02] md:h-[300px]"
								/>
							</button>
							))}
						</div>

							{imgs.length > 1 && (
							<div className="mt-2 flex items-center justify-center gap-2" aria-label="Выбор скриншота">
								{imgs.map((_, index) => (
									<button
										key={index}
										type="button"
										onClick={() => scrollToImage(index)}
										aria-label={`Показать скриншот ${index + 1} из ${imgs.length}`}
										aria-current={activeImage === index ? "true" : undefined}
										className="flex h-11 w-11 items-center justify-center rounded-full"
									>
										<span className={`block h-2.5 rounded-full transition-[width,background-color] ${activeImage === index ? "w-7 bg-(--accent)" : "w-2.5 bg-(--text-secondary)"}`} />
									</button>
								))}
							</div>
							)}
						</>
					)}

					{link !== "..." && (
						<a href={link} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-(--primary) px-5 font-bold text-(--button-text) transition hover:bg-(--primary-dark)">
							Открыть проект <span aria-hidden="true" className="ml-2">↗</span>
						</a>
					)}
				</article>

			{modalIndex !== null && (
				<Modal
					images={imgs}
					currentIndex={modalIndex}
					onClose={() => setModalIndex(null)}
					onIndexChange={setModalIndex}
				/>
			)}
		</>
	);
};

export default ProjectCard;
