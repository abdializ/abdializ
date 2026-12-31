// Theme toggle: auto (system), light, or dark
document.addEventListener('DOMContentLoaded', function () {
    const themeToggleButton = document.getElementById('theme-toggle');

    if (window.SiteTheme) {
        window.SiteTheme.init();
    }

    if (themeToggleButton && window.SiteTheme) {
        themeToggleButton.addEventListener('click', function (e) {
            e.preventDefault();
            window.SiteTheme.toggle();
        });
    }
});

document.addEventListener('DOMContentLoaded', function () {
    const rail = document.querySelector('.books-right-rail');
    if (!rail) return;

    const toggle = rail.querySelector('.books-rail-mobile-trigger');
    const close = rail.querySelector('.books-rail-close');
    const links = Array.from(rail.querySelectorAll('.books-rail-nav a'));
    const headings = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))));
    let current;

    function updateSection() {
        const marker = Math.max(120, window.innerHeight * 0.2);
        const index = headings.findLastIndex(heading => heading && heading.getBoundingClientRect().top <= marker);
        if (current === links[index]) return;
        current?.removeAttribute('aria-current');
        current?.classList.remove('is-active');
        current = links[index];
        current?.setAttribute('aria-current', 'location');
        current?.classList.add('is-active');
    }

    function setOpen(open) {
        rail.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => {
        setOpen(true);
        (current || links[0] || close).focus({ preventScroll: true });
    });
    close.addEventListener('click', () => {
        setOpen(false);
        toggle.focus({ preventScroll: true });
    });
    rail.addEventListener('keydown', event => {
        if (event.key === 'Escape' && rail.classList.contains('is-open')) close.click();
    });
    document.addEventListener('click', event => {
        if (!rail.contains(event.target) || event.target.closest('.books-rail-backdrop, a')) setOpen(false);
    });

    updateSection();
    window.addEventListener('scroll', updateSection, { passive: true });
    window.addEventListener('resize', updateSection);
});

// New typing animation approach
document.addEventListener('DOMContentLoaded', function () {
    const textElement = document.getElementById('p-text');
    if (!textElement) return;

    // Clear any existing content first
    textElement.innerHTML = '';

    // Create a placeholder that will always be there but invisible
    const placeholder = document.createElement('span');
    placeholder.textContent = 'Soo dhawoow, way fiican tahay inaad halkan joogto.';
    placeholder.style.visibility = 'hidden';
    placeholder.style.position = 'absolute';
    placeholder.style.height = '0';
    placeholder.style.overflow = 'hidden';

    // Create a span for the actual text
    const textSpan = document.createElement('span');
    textSpan.style.display = 'inline-block';

    // Add both to the p-text element
    textElement.appendChild(placeholder);
    textElement.appendChild(textSpan);

    // Make sure the container has the right styles
    textElement.style.position = 'relative';
    textElement.style.display = 'block';
    textElement.style.minHeight = '1.5em';
    textElement.style.textAlign = 'center';

    const texts = [
        { content: '欢迎，很高兴你来到这里', direction: 'ltr' },
        { content: 'Benvenuto, è bello averti qu.', direction: 'ltr' },
        { content: 'أهلاً بك، من الجميل أن تكون هنا', direction: 'rtl' },
        { content: 'Soo dhawoow, way fiican tahay inaad halkan joogto', direction: 'ltr' },
        { content: "Welcome, it's nice to have you here", direction: 'ltr' }
    ];
    let textIndex = 0;

    function typeText() {
        const currentText = texts[textIndex];
        let charIndex = 0;
        textSpan.textContent = '';
        textElement.setAttribute('dir', currentText.direction);

        const typingInterval = setInterval(() => {
            if (charIndex < currentText.content.length) {
                textSpan.textContent = currentText.content.substring(0, charIndex + 1);
                charIndex++;
            } else {
                clearInterval(typingInterval);
                setTimeout(() => {
                    textIndex = (textIndex + 1) % texts.length;
                    typeText();
                }, 3000);
            }
        }, 150);
    }

    typeText(); // Start the typing animation
});

// Function to toggle quick thoughts visibility
function toggleThought(element) {
    // Find the next sibling that has the quick-thought-content class
    const thoughtContent = element.nextElementSibling;

    // Toggle the visibility
    if (thoughtContent.style.display === 'block') {
        thoughtContent.style.display = 'none';
    } else {
        thoughtContent.style.display = 'block';
    }
}

// Custom Audio Player Logic
document.addEventListener('DOMContentLoaded', function () {
    const audioPlayers = document.querySelectorAll('.custom-audio-player');

    audioPlayers.forEach(player => {
        const audio = player.querySelector('audio');
        const playBtn = player.querySelector('.play-pause-btn');
        const playIcon = player.querySelector('.play-icon');
        const pauseIcon = player.querySelector('.pause-icon');
        const progressBar = player.querySelector('.progress-bar');
        const progressFill = player.querySelector('.progress-fill');
        const currentTimeDisplay = player.querySelector('.current-time');
        const durationDisplay = player.querySelector('.duration');
        const progressContainer = player.querySelector('.progress-container');

        // Format time in MM:SS
        function formatTime(seconds) {
            if (isNaN(seconds)) return "0:00";
            const min = Math.floor(seconds / 60);
            const sec = Math.floor(seconds % 60);
            return `${min}:${sec < 10 ? '0' : ''}${sec}`;
        }

        // Toggle Play/Pause
        playBtn.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'block';
                player.classList.add('playing'); // Add playing class
            } else {
                audio.pause();
                playIcon.style.display = 'block';
                pauseIcon.style.display = 'none';
                // Don't remove playing class immediately on pause to keep layout stable
                // player.classList.remove('playing'); 
            }
        });

        // Dragging Logic
        let isDragging = false;

        function updateProgress(e) {
            const width = progressContainer.clientWidth;
            // Get X coordinate relative to the container
            const rect = progressContainer.getBoundingClientRect();
            let clickX = e.clientX - rect.left;

            // Clamp between 0 and width
            clickX = Math.max(0, Math.min(clickX, width));

            const duration = audio.duration;
            if (duration) {
                const percent = (clickX / width) * 100;
                progressFill.style.width = `${percent}%`;
                const time = (clickX / width) * duration;
                currentTimeDisplay.textContent = formatTime(time);
            }
        }

        progressContainer.addEventListener('mousedown', (e) => {
            isDragging = true;
            updateProgress(e);
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                updateProgress(e);
            }
        });

        document.addEventListener('mouseup', (e) => {
            if (isDragging) {
                // Commit the final time
                const width = progressContainer.clientWidth;
                const rect = progressContainer.getBoundingClientRect();
                let clickX = e.clientX - rect.left;

                clickX = Math.max(0, Math.min(clickX, width));

                const duration = audio.duration;
                if (duration) {
                    let newTime = (clickX / width) * duration;
                    audio.currentTime = newTime;
                }
                isDragging = false;
            }
        });

        // Set Duration Helper
        const setDuration = () => {
            if (audio.duration && !isNaN(audio.duration) && audio.duration !== Infinity) {
                durationDisplay.textContent = formatTime(audio.duration);
                return true;
            }
            return false;
        };

        // Event listener for metadata
        audio.addEventListener('loadedmetadata', setDuration);

        // Check immediately and poll if needed (fixes "--:--" issue on some browsers)
        if (!setDuration()) {
            const checkDuration = setInterval(() => {
                if (setDuration()) {
                    clearInterval(checkDuration);
                }
            }, 100);
            // Stop checking after 5 seconds to prevent infinite polling
            setTimeout(() => clearInterval(checkDuration), 5000);
        }

        // Update Progress and Time (only if not dragging)
        audio.addEventListener('timeupdate', () => {
            if (!isDragging) {
                const percent = (audio.currentTime / audio.duration) * 100;
                progressFill.style.width = `${percent}%`;
                currentTimeDisplay.textContent = formatTime(audio.currentTime);
            }
        });

        // Reset on End
        audio.addEventListener('ended', () => {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
            progressFill.style.width = '0%';
            currentTimeDisplay.textContent = '0:00';
            player.classList.remove('playing'); // Remove playing class on end (resets animation)
        });
    });
});

// --- Lightbox / Modal Logic ---

document.addEventListener('DOMContentLoaded', function () {
    // Select all images intended for lightbox
    const galleryImages = document.querySelectorAll('.lightbox-trigger, .side-by-side-images img');

    galleryImages.forEach(img => {
        img.addEventListener('click', function () {
            openLightbox(this);
        });
    });
});

let isZoomed = false;

function openLightbox(imgElement) {
    let overlay = document.querySelector('.lightbox-overlay');

    // Create overlay if it doesn't exist
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'lightbox-overlay';

        // Image container
        const img = document.createElement('img');
        img.className = 'lightbox-image';

        // Caption
        const caption = document.createElement('div');
        caption.className = 'lightbox-caption';

        overlay.appendChild(img);
        overlay.appendChild(caption);
        document.body.appendChild(overlay);

        // Click wrapper to close (but not on image if zooming)
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay || e.target.classList.contains('lightbox-caption')) {
                closeLightbox();
            }
        });

        // Zoom Logic - Mouse
        img.addEventListener('click', function (e) {
            e.stopPropagation(); // prevent closing
            toggleZoom(e);
        });

        img.addEventListener('mousemove', function (e) {
            if (isZoomed) panImage(e, this);
        });

        // Zoom Logic - Touch (Mobile)
        // Prevent default touch actions (scrolling) when zoomed
        img.addEventListener('touchmove', function (e) {
            if (isZoomed) {
                e.preventDefault();
                panImageTouch(e, this);
            }
        }, { passive: false });
    }

    const expandedImg = overlay.querySelector('.lightbox-image');
    const caption = overlay.querySelector('.lightbox-caption');

    // Reset zoom state
    isZoomed = false;
    expandedImg.style.transform = 'scale(1)';
    expandedImg.style.cursor = 'zoom-in';
    expandedImg.style.transformOrigin = 'center center';

    expandedImg.src = imgElement.src;
    expandedImg.alt = imgElement.alt;
    caption.textContent = imgElement.alt;

    // Show overlay
    overlay.style.display = 'flex';
    requestAnimationFrame(() => {
        overlay.classList.add('active');
    });

    document.body.style.overflow = 'hidden';
}

function toggleZoom(e) {
    const img = e.target;
    // Handle both mouse and touch events for coordinates
    let clientX, clientY;

    if (e.type.startsWith('touch')) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }

    if (!isZoomed) {
        // Zoom In
        isZoomed = true;
        img.style.cursor = 'zoom-out';

        // Set origin to click/tap position for smooth zoom
        const rect = img.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        img.style.transformOrigin = `${x}px ${y}px`;

        img.style.transform = 'scale(2.5)'; // High zoom
    } else {
        // Zoom Out
        isZoomed = false;
        img.style.cursor = 'zoom-in';
        img.style.transform = 'scale(1)';
        setTimeout(() => {
            img.style.transformOrigin = 'center center';
        }, 300); // Reset origin after transition
    }
}

function panImage(e, img) {
    const x = e.offsetX;
    const y = e.offsetY;
    img.style.transformOrigin = `${x}px ${y}px`;
}

function panImageTouch(e, img) {
    const rect = img.getBoundingClientRect();
    const touch = e.touches[0];

    // Calculate touch position relative to the rect
    // Adjusting for scale to keep the 'lens' feel consistent
    const scale = 2.5;
    const offsetX = (touch.clientX - rect.left) / scale;
    const offsetY = (touch.clientY - rect.top) / scale;

    img.style.transformOrigin = `${offsetX}px ${offsetY}px`;
}

function closeLightbox() {
    const overlay = document.querySelector('.lightbox-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        setTimeout(() => {
            overlay.style.display = 'none';
        }, 300);
        document.body.style.overflow = '';
        isZoomed = false; // Reset
    }
}

// Close on Escape key
document.addEventListener('keydown', function (event) {
    if (event.key === "Escape") {
        closeLightbox();
    }
});
