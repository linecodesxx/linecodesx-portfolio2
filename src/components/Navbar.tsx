import { useEffect, useState } from "react";
import { Code2, Menu, X } from "lucide-react";

const links = [{ id: "projects", label: "Работы" }, { id: "about", label: "Обо мне" }, { id: "skills", label: "Технологии" }];

const Navbar = () => {
	const [isOpen, setIsOpen] = useState(false);

	useEffect(() => {
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") setIsOpen(false);
		};
		document.addEventListener("keydown", closeOnEscape);
		return () => document.removeEventListener("keydown", closeOnEscape);
	}, []);

	return (
		<nav className="relative mx-auto my-4 w-[calc(100%_-_2rem)] max-w-[1540px] rounded-2xl bg-(--background) px-5 py-3 text-base text-(--text) sm:px-7 md:my-5 max-md:m-0 max-md:w-full max-md:rounded-none max-md:px-5">
			{/* Desktop */}
			<div className="hidden items-center justify-between gap-6 lg:flex">
					<a href="#home" className="flex items-center gap-2 transition hover:text-(--text-secondary)">
					<Code2 size={32} />
					<span>linecodesx</span>
				</a>

				{links.map((link) => (
					<a
						key={link.id}
						href={`#${link.id}`}
						className="transition hover:text-(--text-secondary)"
					>
						{link.label}
					</a>
				))}

				<div className="flex items-center gap-2">
						<a href="https://t.me/linecodesx" aria-label="Написать в Telegram" className="rounded-full p-1 transition hover:bg-white/10">
							<img src="/telegram.svg" className="h-8 w-8" alt="" />
						</a>
						<a
							href="https://t.me/linecodesx"
							className="rounded-xl bg-(--accent) px-4 py-2 font-bold text-(--background) transition hover:bg-(--primary-dark)"
						>
							Связаться
						</a>
				</div>
			</div>

			{/* Mobile */}
			<div className="flex items-center justify-between lg:hidden">
				<a href='/' className="flex items-center gap-2 transition hover:text-(--text-secondary)">
					<Code2 size={32} />
					<span>linecodesx</span>
				</a>

					<button
						className="cursor-pointer rounded-full p-1 max-md:flex max-md:min-h-11 max-md:min-w-11 max-md:items-center max-md:justify-center"
						type="button"
						aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
						aria-expanded={isOpen}
						aria-controls="mobile-menu"
					onClick={() => setIsOpen(!isOpen)}
				>
					{isOpen ? <X size={32} /> : <Menu size={32} />}
				</button>
			</div>

			{/* Mobile menu overlay */}
			{isOpen && (
					<div id="mobile-menu" className="absolute left-0 top-full z-50 mt-2 w-full rounded-3xl bg-(--background) p-6 shadow-xl lg:hidden max-md:mt-0 max-md:rounded-none max-md:border-t max-md:border-(--border)">
					<div className="flex flex-col gap-6 text-center">
						{links.map((link) => (
							<a
								key={link.id}
								href={`#${link.id}`}
								className="text-2xl transition hover:text-(--text-secondary)"
								onClick={() => setIsOpen(false)}
							>
								{link.label}
							</a>
						))}

						<div className="flex flex-col gap-4">
								<a href="https://t.me/linecodesx" aria-label="Написать в Telegram" className="mx-auto rounded-full p-2">
									<img src="/telegram.svg" className="h-8 w-8" alt="" />
								</a>
								<a
									href="https://t.me/linecodesx"
									className="rounded-xl bg-(--accent) px-6 py-3 text-lg font-bold text-(--background) transition hover:bg-(--primary-dark)"
								>
									Связаться
								</a>
						</div>
					</div>
				</div>
			)}
		</nav>
	);
};

export default Navbar;
