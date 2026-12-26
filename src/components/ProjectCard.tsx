import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { projectImageSizes } from "../data/project-images";
import Modal from "./Modal";

interface ProjectCardProps {
	id: number;
	name: string;
	description: string;
	imgs: string[];
	link: string;
	type: string;
	linkLabel?: string;
	secondaryLink?: string;
	secondaryLinkLabel?: string;
	highlights?: string[];
}

const ProjectCard = ({ id, name, description, imgs, link, type, linkLabel, secondaryLink, secondaryLinkLabel, highlights }: ProjectCardProps) => {
	const buttonLabel = linkLabel ?? (link.startsWith("https://github.com/") ? "На GitHub" : "Открыть сайт");
	const [modalIndex, setModalIndex] = useState<number | null>(null);
	const [activeImage, setActiveImage] = useState(0);
	const [edges, setEdges] = useState({ previous: false, next: false });
	const galleryRef = useRef<HTMLDivElement>(null);
	const imageRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const getPreviewWidth = (src: string) => {
		const size = projectImageSizes[src];
		const ratio = size ? size.width / size.height : 16 / 10;
		return `min(90cqw, calc(var(--preview-height) * ${ratio}))`;
	};

	const updateActiveImage = useCallback(() => {
		const gallery = galleryRef.current;
		if (!gallery) return;
		const maxScroll = gallery.scrollWidth - gallery.clientWidth;
		setEdges({ previous: gallery.scrollLeft > 2, next: gallery.scrollLeft < maxScroll - 2 });
		if (maxScroll <= 2) { setActiveImage(0); return; }
		if (gallery.scrollLeft <= 1) {
			setActiveImage(0);
			return;
		}
		if (gallery.scrollLeft >= maxScroll - 1) {
			setActiveImage(imgs.length - 1);
			return;
		}
		const galleryCenter = gallery.scrollLeft + gallery.clientWidth / 2;
		let closestIndex = 0;
		let closestDistance = Number.POSITIVE_INFINITY;
		imageRefs.current.forEach((image, index) => {
			if (!image) return;
			const imageCenter = gallery.scrollLeft + image.getBoundingClientRect().left - gallery.getBoundingClientRect().left + image.offsetWidth / 2;
			const distance = Math.abs(galleryCenter - imageCenter);
			if (distance < closestDistance) {
				closestDistance = distance;
				closestIndex = index;
			}
		});
		setActiveImage(closestIndex);
	}, [imgs.length]);

	const scrollToImage = (index: number) => {
		const gallery = galleryRef.current;
		const image = imageRefs.current[index];
		if (!gallery || !image) return;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		gallery.scrollTo({
			left: gallery.scrollLeft + image.getBoundingClientRect().left - gallery.getBoundingClientRect().left - (gallery.clientWidth - image.offsetWidth) / 2,
			behavior: reduceMotion ? "auto" : "smooth",
		});
		setActiveImage(index);
	};


    // Use real snap positions instead of indexes: multiple phone previews can
    // fit at once, so some centered positions coincide at either end.
    const moveGallery = useCallback((direction: -1 | 1) => {
        const gallery = galleryRef.current;
        if (!gallery) return false;
        const max = Math.max(0, gallery.scrollWidth - gallery.clientWidth);
        const current = gallery.scrollLeft;
        if (direction === -1 ? current <= 2 : current >= max - 2) return false;
        const clamp = (x: number) => Math.min(max, Math.max(0, x));
        const viewport = gallery.getBoundingClientRect();
        const positions = [0, max, ...imageRefs.current.flatMap(image => {
            if (!image) return [];
            const r = image.getBoundingClientRect();
            return [clamp(current + r.left - viewport.left - (gallery.clientWidth - r.width) / 2)];
        })].sort((a, b) => a - b);
        const target = direction === 1
            ? positions.find(x => x > current + 2)
            : positions.reverse().find(x => x < current - 2);
        if (target === undefined) return false;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        gallery.scrollTo({ left: target, behavior: reduceMotion ? "instant" : "smooth" });
        return true;
    }, []);

    useEffect(() => {
        const gallery = galleryRef.current;
        if (!gallery) return;
        updateActiveImage();
        const resize = new ResizeObserver(updateActiveImage);
        resize.observe(gallery);
        if (gallery.firstElementChild) resize.observe(gallery.firstElementChild);

        let lastWheel = -Infinity;
        const onWheel = (event: WheelEvent) => {
            // Native horizontal trackpad gestures and pinch/zoom keep working.
            if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !event.deltaY) return;
            const direction = event.deltaY > 0 ? 1 : -1;
            const max = gallery.scrollWidth - gallery.clientWidth;
            // Do not trap vertical scrolling on the first or last image.
            if (direction === 1 ? gallery.scrollLeft >= max - 2 : gallery.scrollLeft <= 2) {
                // Lenis excludes the gallery. Forward the vertical delta explicitly
                // at an endpoint, including when every preview already fits.
                event.preventDefault();
                const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
                window.scrollBy({ top: delta, behavior: "instant" });
                return;
            }
            event.preventDefault();
            const now = performance.now();
            if (now - lastWheel < 340) return;
            lastWheel = now;
            moveGallery(direction);
        };
        gallery.addEventListener("wheel", onWheel, { passive: false });
        return () => {
            resize.disconnect();
            gallery.removeEventListener("wheel", onWheel);
        };
    }, [moveGallery, updateActiveImage]);

	return (
		<>
				<article id={`project-${id}`} tabIndex={-1} className="project-card scroll-mt-8 mb-10 min-w-0 min-h-[300px] rounded-3xl bg-(--card) p-4 shadow-xl md:mb-20 md:min-h-[400px] md:p-10">
					<p className="mb-2 text-sm font-bold uppercase tracking-wider text-(--accent)">{type}</p>
					<h2 className="break-words text-3xl font-bold text-(--text) md:text-5xl">{name}</h2>
					<p className="mt-3 text-base text-(--text) md:mt-5 md:text-lg">{description}</p>
					{highlights && <ul className="mt-4 list-disc space-y-1 pl-5 text-base text-(--text) marker:text-(--accent)">{highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>}

					{imgs.length > 0 && (
						<>
							<div className="mt-6 [container-type:inline-size] md:mt-8">
							<div
							ref={galleryRef}
							onScroll={updateActiveImage}
							data-lenis-prevent
							aria-label={`Скриншоты проекта ${name}`}
							className="max-w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [--preview-height:clamp(18rem,80cqw,26rem)]"
						>
							<div className="flex w-max min-w-full items-start justify-center gap-3 md:gap-4">
							{imgs.map((src, i) => (
								<button
									key={i}
									type="button"
									ref={(element) => { imageRefs.current[i] = element; }}
									onClick={() => setModalIndex(i)}
									className="shrink-0 snap-center rounded-xl"
									style={{ width: getPreviewWidth(src) }}
									aria-label={`Открыть скриншот ${i + 1} из ${imgs.length}`}
							>
								<img
									src={src}
									width={projectImageSizes[src]?.width}
									height={projectImageSizes[src]?.height}
									alt={`${name} screenshot ${i + 1}`}
										loading="lazy"
										decoding="async"
										className="block h-auto w-full rounded-xl"
								/>
							</button>
								))}
							</div>
							</div>
							</div>

							{imgs.length > 1 && (
							<div className="mt-2 grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2" aria-label="Выбор скриншота">
                                <button
                                    type="button"
                                    onClick={() => moveGallery(-1)}
                                    disabled={!edges.previous}
                                    aria-label="Предыдущий скриншот"
                                    className="flex h-11 w-11 items-center justify-center rounded-full border border-(--border) text-(--text) transition hover:bg-(--surface) disabled:opacity-30 disabled:cursor-default"
                                ><ChevronLeft size={22} aria-hidden="true" /></button>
                                <div className="flex min-w-0 flex-wrap items-center justify-center gap-1">
								{imgs.map((_, index) => (
									<button
										key={index}
										type="button"
										onClick={() => scrollToImage(index)}
										aria-label={`Показать скриншот ${index + 1} из ${imgs.length}`}
										aria-current={activeImage === index ? "true" : undefined}
										className="flex h-10 w-7 shrink-0 items-center justify-center rounded-full sm:w-9"
									>
										<span className={`block h-2.5 rounded-full transition-[width,background-color] ${activeImage === index ? "w-7 bg-(--accent)" : "w-2.5 bg-(--text-secondary)"}`} />
									</button>
								))}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => moveGallery(1)}
                                    disabled={!edges.next}
                                    aria-label="Следующий скриншот"
                                    className="flex h-11 w-11 items-center justify-center rounded-full border border-(--border) text-(--text) transition hover:bg-(--surface) disabled:opacity-30 disabled:cursor-default"
                                ><ChevronRight size={22} aria-hidden="true" /></button>
							</div>
							)}
						</>
					)}

					{link && (
						<div className="mt-6 flex flex-wrap gap-3">
							<a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-(--primary) px-5 font-bold text-(--button-text) transition hover:bg-(--primary-dark)">{buttonLabel}</a>
							{secondaryLink && <a href={secondaryLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-(--primary) px-5 font-bold text-(--text) transition hover:bg-(--surface)">{secondaryLinkLabel ?? "Открыть второй вариант"}</a>}
						</div>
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
