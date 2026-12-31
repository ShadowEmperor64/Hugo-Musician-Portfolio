(() => {
    "use strict";

    // ========================================================
    // USER SETTINGS
    // ========================================================
    const IMAGE_TEXT_GAP = 12;
    const IMAGE_TEXT_GAP_MOBILE = 32;

    // ========================================================
    // INTERNAL STATE
    // ========================================================
    let updateFrame = null;
    

    // ========================================================
    // FORCE IMAGE INSIDE SAFE ZONE
    // ========================================================
    function updateSwipebox() {
        const overlay = document.getElementById("swipebox-overlay");
        if (!overlay) return;

        const slider = overlay.querySelector("#swipebox-slider");
        const topBar = overlay.querySelector("#swipebox-top-bar");
        const bottomBar = overlay.querySelector("#swipebox-bottom-bar");

        if (!slider || !topBar || !bottomBar) return;

        // Hard blockers – solid + high z-index
        topBar.style.setProperty("z-index", "10000", "important");
        bottomBar.style.setProperty("z-index", "10000", "important");
        topBar.style.setProperty("background-color", "#0d0d0d", "important");
        bottomBar.style.setProperty("background-color", "#0d0d0d", "important");

        // Measure real bar geometry relative to slider
        const sliderRect = slider.getBoundingClientRect();
        const topRect = topBar.getBoundingClientRect();
        const bottomRect = bottomBar.getBoundingClientRect();

        // Also measure the title itself – on mobile it can be taller than the bar container
        const titleEl = overlay.querySelector("#swipebox-title");
        let topBottom = topRect.bottom;
        if (titleEl) {
            const titleRect = titleEl.getBoundingClientRect();
            topBottom = Math.max(topBottom, titleRect.bottom);
        }

        // Larger safety gap on mobile
        const isMobile = window.matchMedia("(max-width: 767px)").matches;
        const gap = isMobile ? IMAGE_TEXT_GAP_MOBILE : IMAGE_TEXT_GAP;

        // Exclusion zones (slider coordinate space)
        let topExclusion = Math.max(0, topBottom - sliderRect.top) + gap;
        let bottomExclusion = Math.max(0, sliderRect.bottom - bottomRect.top) + gap;

        // Absolute minimum on mobile so a very tall title can never be undercut
        if (isMobile) {
            topExclusion = Math.max(topExclusion, 120);   // never less than 120 px
        }

        // Publish CSS variables for the stylesheet
        slider.style.setProperty("--image-top", `${topExclusion}px`);
        slider.style.setProperty("--image-bottom", `${bottomExclusion}px`);

        // Process every visible slide (current + neighbours for swipe)
        const slides = slider.querySelectorAll(".slide");
        slides.forEach(slide => {
            const image = slide.querySelector("img");
            if (!image) return;

            // Always clip the slide so nothing can escape under the bars
            slide.style.setProperty("position", "relative", "important");
            slide.style.setProperty("overflow", "hidden", "important");

            // Temporary safe constraint while the image is still loading
            image.style.setProperty("position", "absolute", "important");
            image.style.setProperty("left", "50%", "important");
            image.style.setProperty("transform", "translateX(-50%)", "important");
            image.style.setProperty("top", `${topExclusion}px`, "important");
            image.style.setProperty("max-height", `calc(100% - ${topExclusion + bottomExclusion}px)`, "important");
            image.style.setProperty("max-width", "100%", "important");
            image.style.setProperty("width", "auto", "important");
            image.style.setProperty("height", "auto", "important");
            image.style.setProperty("margin", "0", "important");
            image.style.setProperty("padding", "0", "important");
            image.style.setProperty("object-fit", "contain", "important");
            image.style.setProperty("z-index", "1", "important");

            // Precise size + centre once the natural dimensions are known
            if (image.complete && image.naturalWidth > 0) {
                const availableHeight = slider.clientHeight - topExclusion - bottomExclusion;
                const availableWidth = slide.clientWidth;

                if (availableHeight <= 0 || availableWidth <= 0) return;

                const aspect = image.naturalWidth / image.naturalHeight;
                let h = availableHeight;
                let w = h * aspect;

                if (w > availableWidth) {
                    w = availableWidth;
                    h = w / aspect;
                }

                const top = topExclusion + (availableHeight - h) / 2;

                image.style.setProperty("top", `${top}px`, "important");
                image.style.setProperty("width", `${w}px`, "important");
                image.style.setProperty("height", `${h}px`, "important");
                image.style.setProperty("max-width", "none", "important");
                image.style.setProperty("max-height", "none", "important");
            }
        });
    }

    // ========================================================
    // SCHEDULE
    // ========================================================
    function scheduleUpdate() {
        if (updateFrame !== null) cancelAnimationFrame(updateFrame);
        updateFrame = requestAnimationFrame(() => {
            updateFrame = null;
            updateSwipebox();
        });
    }

    // ========================================================
    // OBSERVERS
    // ========================================================
    const observer = new MutationObserver(scheduleUpdate);

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["class"]
    });

    // Catch images the moment they finish loading
    document.addEventListener("load", e => {
        if (e.target instanceof HTMLImageElement &&
            e.target.closest("#swipebox-overlay")) {
            scheduleUpdate();
        }
    }, true);

    window.addEventListener("resize", scheduleUpdate, { passive: true });

    if (window.visualViewport) {
        window.visualViewport.addEventListener(
            "resize",
            scheduleUpdate,
            { passive: true }
        );

        window.visualViewport.addEventListener(
            "scroll",
            scheduleUpdate,
            { passive: true }
        );
    }

    const resizeObserver = new ResizeObserver(scheduleUpdate);

    function observeBars() {
        const overlay = document.getElementById("swipebox-overlay");
        if (!overlay) return;
        const topBar = overlay.querySelector("#swipebox-top-bar");
        const bottomBar = overlay.querySelector("#swipebox-bottom-bar");
        if (topBar) resizeObserver.observe(topBar);
        if (bottomBar) resizeObserver.observe(bottomBar);
        const slider = overlay.querySelector("#swipebox-slider");
        if (slider) resizeObserver.observe(slider);
    }

    const barObserver = new MutationObserver(() => {
        observeBars();
        scheduleUpdate();
    });
    barObserver.observe(document.body, { childList: true, subtree: true });

    // ========================================================
    // INIT
    // ========================================================
    observeBars();
    scheduleUpdate();

    // Re-run a few times after open to catch late layout
    setTimeout(scheduleUpdate, 50);
    setTimeout(scheduleUpdate, 150);
    setTimeout(scheduleUpdate, 400);
})();


/* =========================================
   SWIPEBOX DESCRIPTION LINE DETECTION
========================================= */
(function () {
    let resizeObserver = null;
    let observedDescription = null;
    let updateScheduled = false;

    const lineClasses = [
        "description-lines-1",
        "description-lines-2",
        "description-lines-3"
    ];

    function getDescriptionLineCount(element) {
        if (!element) return 1;
        const range = document.createRange();
        range.selectNodeContents(element);
        const rects = Array.from(range.getClientRects())
            .filter(r => r.width > 0 && r.height > 0);

        const linePositions = [];
        rects.forEach(rect => {
            const top = rect.top;
            if (!linePositions.some(p => Math.abs(p - top) <= 2)) {
                linePositions.push(top);
            }
        });
        return Math.max(1, linePositions.length);
    }

    function updateSwipeboxLayout() {
        const slider = document.getElementById("swipebox-slider");
        const description = document.getElementById("swipebox-description");
        if (!slider || !description) return;

        const lineCount = getDescriptionLineCount(description);
        const selectedLines = Math.min(lineCount, 3);

        slider.classList.remove(...lineClasses);
        slider.classList.add(`description-lines-${selectedLines}`);

        if (observedDescription !== description) {
            if (resizeObserver) resizeObserver.disconnect();
            resizeObserver = new ResizeObserver(() => scheduleUpdate());
            resizeObserver.observe(description);
            observedDescription = description;
        }
    }

    function scheduleUpdate() {
        if (updateScheduled) return;
        updateScheduled = true;
        requestAnimationFrame(() => {
            updateScheduled = false;
            updateSwipeboxLayout();
        });
    }

    const mutationObserver = new MutationObserver(scheduleUpdate);
    mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });

    window.addEventListener("resize", scheduleUpdate);
    if (document.fonts) document.fonts.ready.then(scheduleUpdate);

    scheduleUpdate();
})();