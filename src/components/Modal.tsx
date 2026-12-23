import { useCallback, useEffect, useRef } from "react";

interface ModalProps {
	images: string[];
	currentIndex: number;
	onClose: () => void;
	onIndexChange: (index: number) => void;
}

const Modal = ({ images, currentIndex, onClose, onIndexChange }: ModalProps) => {
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const previouslyFocusedRef = useRef<HTMLElement | null>(null);
	const handleKeyDown = useCallback(
		(e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
			if (e.key === "ArrowLeft" && currentIndex > 0) onIndexChange(currentIndex - 1);
			if (e.key === "ArrowRight" && currentIndex < images.length - 1) onIndexChange(currentIndex + 1);
		},
		[currentIndex, images.length, onClose, onIndexChange],
	);

	useEffect(() => {
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [handleKeyDown]);

	useEffect(() => {
		previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		closeButtonRef.current?.focus();
		return () => {
			document.body.style.overflow = previousOverflow;
			previouslyFocusedRef.current?.focus();
		};
	}, []);

	const keepFocusInside = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.key !== "Tab") return;
		const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
		if (!focusable?.length) return;
		const first = focusable[0];
		const last = focusable[focusable.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	};

	return (
			<div
				ref={dialogRef}
				role="dialog"
				aria-modal="true"
				aria-label={`Галерея проекта, изображение ${currentIndex + 1} из ${images.length}`}
				data-lenis-prevent
				className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
				onClick={onClose}
				onKeyDown={keepFocusInside}
			>
				<button
					ref={closeButtonRef}
					onClick={(e) => { e.stopPropagation(); onClose(); }}
					aria-label="Закрыть галерею"
					className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-xl text-white hover:bg-black/80 md:right-6 md:top-6 md:h-12 md:w-12 md:text-2xl"
			>
				✕
			</button>

			{currentIndex > 0 && (
					<button
						onClick={(e) => { e.stopPropagation(); onIndexChange(currentIndex - 1); }}
						aria-label="Предыдущее изображение"
						className="absolute bottom-4 left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-xl text-white hover:bg-black/80 md:bottom-auto md:left-4 md:h-12 md:w-12 md:text-2xl"
				>
					←
				</button>
			)}

			<img
				src={images[currentIndex]}
				alt={`Project image ${currentIndex + 1}`}
				className="max-h-[80vh] max-w-[95vw] rounded-2xl object-contain md:max-h-[90vh] md:max-w-[90vw]"
				onClick={(e) => e.stopPropagation()}
			/>

			{currentIndex < images.length - 1 && (
					<button
						onClick={(e) => { e.stopPropagation(); onIndexChange(currentIndex + 1); }}
						aria-label="Следующее изображение"
						className="absolute bottom-4 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-xl text-white hover:bg-black/80 md:bottom-auto md:right-4 md:h-12 md:w-12 md:text-2xl"
				>
					→
				</button>
			)}

				<div aria-live="polite" className="absolute bottom-7 text-xs text-white/80 md:bottom-6 md:text-sm">
				{currentIndex + 1} / {images.length}
			</div>
		</div>
	);
};

export default Modal;
