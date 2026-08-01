const CodeCard = () => {
	return (
		<div className="min-w-0 w-full max-w-full rounded-2xl border border-white/10 bg-[#121816] p-4 shadow-[0_20px_80px_rgba(0,0,0,.45)] sm:max-w-sm md:max-w-lg md:p-6">
			{/* Header */}
			<div className="mb-3 flex items-center gap-2 md:mb-5">
				<span className="h-2 w-2 rounded-full bg-[#ff5f57] md:h-3 md:w-3" />
				<span className="h-2 w-2 rounded-full bg-[#febc2e] md:h-3 md:w-3" />
				<span className="h-2 w-2 rounded-full bg-[#28c840] md:h-3 md:w-3" />

				<span className="ml-3 font-mono text-[10px] text-white/30 md:text-xs">
					developer.ts
				</span>
			</div>

			{/* Code */}
			<pre className="max-w-full overflow-x-auto font-mono text-[10px] leading-5 text-white/80 sm:text-xs sm:leading-6 md:text-[15px] md:leading-8">
				<div>
					<span className="text-cyan-400">const</span>{" "}
					<span className="text-white">developer</span>{" "}
					<span className="text-cyan-400">=</span>{" "}
					<span className="text-gray-300">{"{"}</span>
				</div>

				<div>
					{"  "}
					<span className="text-sky-300">name</span>
					<span className="text-gray-400">:</span>{" "}
					<span className="text-orange-300">"Хачатур"</span>
					<span className="text-gray-400">,</span>
				</div>

				<div>
					{"  "}
					<span className="text-sky-300">role</span>
					<span className="text-gray-400">:</span>{" "}
					<span className="text-orange-300">"Full Stack Developer"</span>
					<span className="text-gray-400">,</span>
				</div>

				<div>
					{"  "}
					<span className="text-sky-300">frontend</span>
					<span className="text-gray-400">:</span>{" "}
					<span className="text-gray-300">[</span>
					<span className="text-orange-300">"React"</span>
					<span className="text-gray-400">, </span>
					<span className="text-orange-300">"Astro"</span>
					<span className="text-gray-400">, </span>
					<span className="text-orange-300">"Tailwind"</span>
					<span className="text-gray-300">]</span>
					<span className="text-gray-400">,</span>
				</div>

				<div>
					{"  "}
					<span className="text-sky-300">backend</span>
					<span className="text-gray-400">:</span>{" "}
					<span className="text-gray-300">[</span>
					<span className="text-orange-300">"NestJS"</span>
					<span className="text-gray-400">, </span>
					<span className="text-orange-300">"PostgreSQL"</span>
					<span className="text-gray-400">]</span>
					<span className="text-gray-400">,</span>
				</div>

				<div>
					{"  "}
					<span className="text-sky-300">available</span>
					<span className="text-gray-400">:</span>{" "}
					<span className="text-blue-400">true</span>
					<span className="text-gray-400">,</span>
				</div>

				<div>
					<span className="text-gray-300">{"}"}</span>
					<span className="animate-pulse text-white">|</span>
				</div>
			</pre>
		</div>
	);
};

export default CodeCard;
