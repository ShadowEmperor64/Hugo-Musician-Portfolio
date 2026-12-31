document.addEventListener("DOMContentLoaded",()=>{const e=document.querySelectorAll(".youtube-video");e.forEach(async e=>{const t=e.dataset.videoId;try{const n=await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${t}&format=json`);if(!n.ok)return;e.innerHTML=`
                <div class="youtube-wrapper">
                    <iframe
                        src="https://www.youtube.com/embed/${t}"
                        title="YouTube video"
                        loading="lazy"
                        allowfullscreen
                        frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share">
                    </iframe>
                </div>
            `,e.style.display="block"}catch{}})})