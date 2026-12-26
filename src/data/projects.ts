export const projects = [
	{
		id: 6,
		name: "Little Doctor",
		description: "Два интерактивных дизайн-макета сайта семейной стоматологии. Оба варианта пока демонстрационные, не официальный сайт клиники.",
		highlights: ["Адаптивный дизайн для телефона и компьютера", "Версия для слабовидящих: размер текста и контраст", "SEO-friendly: техническая подготовка к индексации", "Каталог врачей с фильтрами и контакты для записи"],
		imgs: ["/projects/little-doctor-1.webp", "/projects/little-doctor-2.webp"],
		link: "https://little-doctor-preview.vercel.app/",
		linkLabel: "Версия 1",
		secondaryLink: "https://little-doctor-preview.vercel.app/instagram/",
		secondaryLinkLabel: "Версия 2",
		stack: ["Astro", "Tailwind CSS"],
		type: "Дизайн-концепции · макеты",
	},
	{
		id: 0,
		name: "Портфолио сторисмейкера anievayy",
		description: "Автор сама обновляет портфолио: добавляет работы и раскладывает их по категориям без помощи разработчика.",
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
		type: 'Сайт',
	},
	{
		id:1,
		name: "Chubook: бронирование залов",
		description: "Посетитель бронирует зал с телефона, а администратор получает уведомление и управляет заявками в одном месте.",
		imgs: [
			"/projects/project-4.1.png",
			"/projects/project-4.2.png",
			"/projects/project-4.3.png",
			"/projects/project-4.4.png",
		],
		link: 'https://chubook.ru',
		stack: ['React', "Expressjs", 'SQLite'],
		type: "Сервис записи"

	},
	{
		id:2,
		name: "Интернет-магазин",
		description: "Интернет-магазин, где покупатель может выбрать товар в каталоге и оформить заказ.",
		imgs: [
			"/projects/project-1.1.png",
			"/projects/project-1.2.png",
		],
		link: "https://github.com/linecodesxx/next-eshop-app",
		stack: ["React", "NextJS", "FastAPI", "SQLAlchemy", "Python"],
		type: "Интернет-магазин",
	},
	{
		id: 3,
		name: "Animaxia",
		description: "Сервис для просмотра аниме в браузере и мобильном приложении.",
		imgs: ["/projects/animaxia-1.webp", "/projects/animaxia-2.webp", "/projects/animaxia-3.webp"],
		link: "https://animaxia-watch.ru",
		stack: ["Next.js", "Flutter", "Go", "PostgreSQL"],
		type: "Веб-сервис и приложение",
	},
	{
		id: 4,
		name: "Moodie",
		description: "Приложение для iPhone: сохраняйте картинки и идеи и собирайте их в доски вдохновения.",
		imgs: ["/projects/moodie-1.webp", "/projects/moodie-2.webp", "/projects/moodie-3.webp"],
		link: "https://github.com/linecodesxx/linecodesxx#02--moodie",
		linkLabel: "На GitHub",
		stack: ["Swift", "SwiftUI", "iOS"],
		type: "Приложение для iPhone",
	},
	{
		id: 5,
		name: "Somewhere",
		description: "Приложение для iPhone: сохраняйте места на карте, чтобы не потерять идеи для будущих поездок.",
		imgs: ["/projects/somewhere-1.webp", "/projects/somewhere-2.webp", "/projects/somewhere-3.webp", "/projects/somewhere-4.webp", "/projects/somewhere-5.webp"],
		link: "https://github.com/linecodesxx/linecodesxx#03--somewhere",
		linkLabel: "На GitHub",
		stack: ["Swift", "SwiftUI", "MapKit"],
		type: "Приложение для iPhone",
	},
];

export function projectForTechnology(technology: string) {
    const normalize = (value: string) => {
        const key = value.toLowerCase().replace(/[^a-z0-9]/g, "");
        return key === "tailwind" ? "tailwindcss" : key;
    };
    return projects.find(project => project.stack.some(tag => normalize(tag) === normalize(technology)));
}
