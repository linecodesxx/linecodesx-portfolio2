import { useEffect, useState } from "react";
import { Code2, Menu, X } from "lucide-react";

const links = ["home", "about", "skills", "projects"];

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
		<nav className="relative m-4 rounded-full bg-(--background) p-4 text-2xl text-(--text)">
			{/* Desktop */}
			<div className="hidden items-center justify-center gap-8 md:flex">
					<a href="#home" className="flex items-center gap-2 transition hover:text-(--text-secondary)">
					<Code2 size={32} />
					<span>linecodesx</span>
				</a>

				{links.map((link) => (
					<a
						key={link}
						href={`#${link}`}
						className="transition hover:text-(--text-secondary)"
					>
						{link}
					</a>
				))}

				<div className="flex gap-4 rounded-full bg-(--card) p-2">
						<a href="https://t.me/linecodesx" aria-label="Написать в Telegram" className="rounded-full p-1 transition hover:bg-white/10">
							<img src="/telegram.svg" className="h-8 w-8" alt="" />
						</a>
						<a
							href="https://t.me/linecodesx"
							className="rounded-full bg-(--primary) px-4 py-1 text-(--button-text) transition hover:bg-(--primary-dark)"
						>
							Связаться
						</a>
				</div>
			</div>

			{/* Mobile */}
			<div className="flex items-center justify-between md:hidden">
				<a href='/' className="flex items-center gap-2 transition hover:text-(--text-secondary)">
					<Code2 size={32} />
					<span>linecodesx</span>
				</a>

					<button
						className="cursor-pointer rounded-full p-1"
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
					<div id="mobile-menu" className="absolute left-0 top-full z-50 mt-2 w-full rounded-3xl bg-(--background) p-6 shadow-xl md:hidden">
					<div className="flex flex-col gap-6 text-center">
						{links.map((link) => (
							<a
								key={link}
								href={`#${link}`}
								className="text-2xl transition hover:text-(--text-secondary)"
								onClick={() => setIsOpen(false)}
							>
								{link}
							</a>
						))}

						<div className="flex flex-col gap-4">
								<a href="https://t.me/linecodesx" aria-label="Написать в Telegram" className="mx-auto rounded-full p-2">
									<img src="/telegram.svg" className="h-8 w-8" alt="" />
								</a>
								<a
									href="https://t.me/linecodesx"
									className="rounded-full bg-(--primary) px-6 py-3 text-xl text-(--button-text) transition hover:bg-(--primary-dark)"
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
