(function () {
    "use strict";

    // 1. Hero Carousel Controls
    const slides = Array.from(document.querySelectorAll(".hero-slide"));
    const prevBtn = document.getElementById("heroPrev");
    const nextBtn = document.getElementById("heroNext");
    const heroWrapper = document.querySelector(".hero-carousel-wrapper");
    let currentSlide = 0;
    let heroTimer = null;

    function showSlide(index) {
        if (!slides.length) return;
        currentSlide = (index + slides.length) % slides.length;
        slides.forEach((slide, idx) => {
            slide.classList.toggle("active", idx === currentSlide);
        });
    }

    function startHeroAutoplay() {
        stopHeroAutoplay();
        heroTimer = setInterval(() => showSlide(currentSlide + 1), 6500);
    }

    function stopHeroAutoplay() {
        if (heroTimer) {
            clearInterval(heroTimer);
            heroTimer = null;
        }
    }

    if (prevBtn && nextBtn && slides.length) {
        prevBtn.addEventListener("click", () => {
            showSlide(currentSlide - 1);
            startHeroAutoplay();
        });
        nextBtn.addEventListener("click", () => {
            showSlide(currentSlide + 1);
            startHeroAutoplay();
        });
        if (heroWrapper) {
            heroWrapper.addEventListener("mouseenter", stopHeroAutoplay);
            heroWrapper.addEventListener("mouseleave", startHeroAutoplay);
        }
        startHeroAutoplay();
    }

    // 2. Scroll Reveal Animations
    const revealEls = document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right");
    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("reveal-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05, rootMargin: "40px 0px" });

        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("reveal-visible"));
    }

    // 3. Animated Achievements Counters
    const counters = document.querySelectorAll(".counter");
    function animateCounter(el) {
        const target = parseInt(el.getAttribute("data-target"), 10) || 0;
        const duration = 1400;
        const startTime = performance.now();

        function update(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target).toLocaleString();
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target.toLocaleString();
            }
        }
        requestAnimationFrame(update);
    }

    if (counters.length && "IntersectionObserver" in window) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.35 });

        counters.forEach((counter) => counterObserver.observe(counter));
    } else {
        counters.forEach(animateCounter);
    }

    // 4. Service Detail Modal Population & Quote Pre-selection
    const serviceModalEl = document.getElementById("serviceModal");
    let activeModalService = "";

    if (serviceModalEl) {
        serviceModalEl.addEventListener("show.bs.modal", (event) => {
            const trigger = event.relatedTarget;
            if (!trigger) return;
            const title = trigger.getAttribute("data-title") || "Service Details";
            const desc = trigger.getAttribute("data-desc") || "";
            const img = trigger.getAttribute("data-img") || "";

            activeModalService = title;
            document.getElementById("serviceModalLabel").textContent = title;
            document.getElementById("serviceModalDesc").textContent = desc;

            const modalImg = document.getElementById("serviceModalImg");
            modalImg.src = img;
            modalImg.alt = title;
        });
    }

    const serviceModalQuoteBtn = document.getElementById("serviceModalQuoteBtn");
    const quoteServiceSelect = document.getElementById("quoteService");
    if (serviceModalQuoteBtn && quoteServiceSelect) {
        serviceModalQuoteBtn.addEventListener("click", (e) => {
            e.preventDefault();
            if (activeModalService) {
                const match = Array.from(quoteServiceSelect.options).find(
                    (opt) => opt.value.toLowerCase() === activeModalService.toLowerCase()
                );
                if (match) quoteServiceSelect.value = match.value;
            }
            const quoteSection = document.getElementById("quote");
            if (quoteSection) {
                setTimeout(() => quoteSection.scrollIntoView({ behavior: "smooth" }), 220);
            }
        });
    }

    // 5. Navbar Dropdown Service Jump + Highlight
    const navbarCollapse = document.getElementById("navbarCollapse");
    document.querySelectorAll(".service-jump").forEach((link) => {
        link.addEventListener("click", () => {
            const targetName = (link.getAttribute("data-service") || "").toLowerCase();
            const cards = document.querySelectorAll("#services .service-item");
            cards.forEach((card) => {
                card.classList.remove("highlight-card");
                const title = (card.querySelector("h4")?.textContent || "").toLowerCase();
                if (targetName && title.includes(targetName)) {
                    card.classList.add("highlight-card");
                    setTimeout(() => card.classList.remove("highlight-card"), 2200);
                }
            });

            if (navbarCollapse && navbarCollapse.classList.contains("show")) {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                if (bsCollapse) bsCollapse.hide();
            }
        });
    });

    // 6. Testimonials Carousel (Responsive 3-card / 2-card / 1-card)
    const testiTrack = document.getElementById("testimonialTrack");
    const testiSlides = Array.from(document.querySelectorAll(".testimonial-slide"));
    const testiDots = Array.from(document.querySelectorAll(".testi-dot"));
    let activeTesti = 1;

    function getVisibleCount() {
        if (window.innerWidth >= 992) return 3;
        if (window.innerWidth >= 768) return 2;
        return 1;
    }

    function updateTestimonials(index) {
        if (!testiTrack || !testiSlides.length) return;
        activeTesti = (index + testiSlides.length) % testiSlides.length;

        const visible = getVisibleCount();
        const maxStart = Math.max(0, testiSlides.length - visible);
        let offsetIndex = activeTesti;
        if (visible === 3) {
            offsetIndex = Math.min(Math.max(activeTesti - 1, 0), maxStart);
        } else {
            offsetIndex = Math.min(activeTesti, maxStart);
        }

        const slideWidthPct = 100 / visible;
        testiTrack.style.transform = `translateX(-${offsetIndex * slideWidthPct}%)`;

        testiSlides.forEach((slide, idx) => {
            const card = slide.querySelector(".testimonial-item");
            if (card) card.classList.toggle("featured", idx === activeTesti);
        });

        testiDots.forEach((dot, idx) => {
            dot.classList.toggle("active", idx === activeTesti);
        });
    }

    testiDots.forEach((dot) => {
        dot.addEventListener("click", () => {
            const idx = parseInt(dot.getAttribute("data-index"), 10) || 0;
            updateTestimonials(idx);
        });
    });

    window.addEventListener("resize", () => updateTestimonials(activeTesti));
    updateTestimonials(1);

    // 7. Quote Form Submission Handler (Static Client-Side Feedback)
    const quoteForm = document.getElementById("quoteForm");
    const quoteFeedback = document.getElementById("quoteFeedback");

    if (quoteForm && quoteFeedback) {
        quoteForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("quoteName").value.trim();
            const email = document.getElementById("quoteEmail").value.trim();
            const mobile = document.getElementById("quoteMobile").value.trim();
            const service = document.getElementById("quoteService").value;

            quoteFeedback.classList.remove("d-none", "alert-success", "alert-danger");

            if (!name || !email || !mobile || !service) {
                quoteFeedback.classList.add("alert-danger");
                quoteFeedback.textContent = "Please fill in your name, email, mobile number, and select a service.";
                return;
            }

            quoteFeedback.classList.add("alert-success");
            quoteFeedback.innerHTML =
                `<strong>Thank you, ${escapeHtml(name)}!</strong> Your quote request for <strong>${escapeHtml(service)}</strong> has been recorded. For immediate dispatch assistance, call <a href="tel:9500835010" class="fw-bold text-decoration-underline">9500835010</a> or <a href="tel:9789492786" class="fw-bold text-decoration-underline">9789492786</a>.`;
            quoteForm.reset();
        });
    }

    // 8. Newsletter Form Handler
    const newsletterForm = document.getElementById("newsletterForm");
    const newsletterFeedback = document.getElementById("newsletterFeedback");
    if (newsletterForm && newsletterFeedback) {
        newsletterForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("newsletterEmail").value.trim();
            if (!email) return;
            newsletterFeedback.classList.remove("d-none");
            newsletterFeedback.textContent = `Subscribed ${email} — thank you for connecting with MAS Container Movers!`;
            newsletterForm.reset();
        });
    }

    // 9. Back to Top Visibility
    const backToTop = document.getElementById("backToTop");
    window.addEventListener("scroll", () => {
        if (!backToTop) return;
        if (window.scrollY > 300) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }
    });

    function escapeHtml(str) {
        return str.replace(/[&<>"']/g, (ch) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#39;"
        }[ch]));
    }
})();
