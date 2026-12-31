document.addEventListener("DOMContentLoaded", () => {

    const embeds = document.querySelectorAll(".youtube-video");

    embeds.forEach(async (container) => {

        const id = container.dataset.videoId;

        try {

            const response = await fetch(
                `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`
            );

            if (!response.ok) {
                return;
            }

            container.innerHTML = `
                <div class="youtube-wrapper">
                    <iframe
                        src="https://www.youtube.com/embed/${id}"
                        title="YouTube video"
                        loading="lazy"
                        allowfullscreen
                        frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share">
                    </iframe>
                </div>
            `;

            container.style.display = "block";

        }
        catch (e) {
            // Video unavailable
        }

    });

});