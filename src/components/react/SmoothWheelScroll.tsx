import { useEffect } from "react";
import LocomotiveScroll from "locomotive-scroll";

const SmoothWheelScroll = () => {
	useEffect(() => {
		const scroll = new LocomotiveScroll({
			lenisOptions: {
				smoothWheel: true,
				lerp: 0.1,
				anchors: false,
				allowNestedScroll: true,
				respectReducedMotion: true,
				prevent: (node) => node.closest("[data-lenis-prevent]") !== null,
			},
		});

		return () => scroll.destroy();
	}, []);

	return null;
};

export default SmoothWheelScroll;
