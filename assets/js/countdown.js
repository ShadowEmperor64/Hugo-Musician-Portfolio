document.addEventListener("DOMContentLoaded", () => {

    document.querySelectorAll(".countdown").forEach(countdown => {

        const target = new Date(
            countdown.dataset.date
        ).getTime();

        function update() {

            const distance = target - Date.now();

            if (distance <= 0) {
                const card = countdown.closest(".announcement-card");

if (card) {
    card.remove();
}
                return;
            }

            const days = Math.floor(distance / 86400000);
            const hours = Math.floor((distance % 86400000) / 3600000);
            const minutes = Math.floor((distance % 3600000) / 60000);
            const seconds = Math.floor((distance % 60000) / 1000);

            countdown.textContent =
                `${days}d ${hours}h ${minutes}m ${seconds}s`;
        }

        update();
        setInterval(update, 1000);
    });

});
