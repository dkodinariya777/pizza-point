const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const themeToggle = document.querySelector("#theme-toggle");
const accountDialog = document.querySelector("#account-dialog");
const searchDialog = document.querySelector("#search-dialog");
const lightboxDialog = document.querySelector("#lightbox-dialog");
const galleryImages = Array.from(document.querySelectorAll(".gallery-thumb"));
const sliderImage = document.querySelector("#slider-image");
const sliderCaption = document.querySelector("#slider-caption");
const sliderDots = document.querySelector("#slider-dots");
const lightboxImage = document.querySelector("#lightbox-image");
let activeImageIndex = 0;

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
        navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.addEventListener("click", (event) => {
        if (event.target instanceof HTMLAnchorElement) {
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");
            navigation.classList.remove("is-open");
        }
    });
}

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const isDark = document.body.dataset.theme !== "dark";
        document.body.dataset.theme = isDark ? "dark" : "light";
        themeToggle.textContent = isDark ? "☀" : "☾";
        themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
        themeToggle.title = `Switch to ${isDark ? "light" : "dark"} mode`;
    });
}

function openDialog(dialog, trigger) {
    if (!dialog || typeof dialog.showModal !== "function") {
        return;
    }

    dialog.dataset.returnFocus = trigger?.id || "";
    dialog.showModal();
}

function closeDialog(dialog) {
    if (!dialog?.open) {
        return;
    }

    const returnFocus = dialog.dataset.returnFocus;
    dialog.close();
    if (returnFocus) {
        document.getElementById(returnFocus)?.focus();
    }
}

document.querySelector("#account-open")?.addEventListener("click", (event) => {
    openDialog(accountDialog, event.currentTarget);
});

document.querySelector("#search-open")?.addEventListener("click", (event) => {
    openDialog(searchDialog, event.currentTarget);
    window.setTimeout(() => document.querySelector("#site-search")?.focus(), 0);
});

document.querySelectorAll(".dialog-close").forEach((button) => {
    button.addEventListener("click", () => closeDialog(button.closest("dialog")));
});

[accountDialog, searchDialog, lightboxDialog].forEach((dialog) => {
    dialog?.addEventListener("click", (event) => {
        if (event.target === dialog) {
            closeDialog(dialog);
        }
    });
});

const loginTab = document.querySelector("#login-tab");
const registerTab = document.querySelector("#register-tab");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");

function selectAccountTab(showRegister) {
    if (!loginTab || !registerTab || !loginForm || !registerForm) {
        return;
    }

    loginTab.classList.toggle("is-active", !showRegister);
    registerTab.classList.toggle("is-active", showRegister);
    loginTab.setAttribute("aria-selected", String(!showRegister));
    registerTab.setAttribute("aria-selected", String(showRegister));
    loginForm.hidden = showRegister;
    registerForm.hidden = !showRegister;
}

loginTab?.addEventListener("click", () => selectAccountTab(false));
registerTab?.addEventListener("click", () => selectAccountTab(true));

function getErrorMessage(input) {
    const value = input.value.trim();

    if (input.required && !value) {
        return "This field is required.";
    }

    if (input.type === "email" && value && input.validity.typeMismatch) {
        return "Enter a valid email address.";
    }

    if (input.type === "tel" && value) {
        const validIndianMobile = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(value);
        if (!validIndianMobile) {
            return "Enter a valid 10-digit mobile number, optionally with +91.";
        }
    }

    if (input.id === "register-password" && value) {
        if (value.length < 8 || !/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/\d/.test(value)) {
            return "Use at least 8 characters with uppercase, lowercase, and a number.";
        }
    }

    if (input.id === "register-confirm" && value !== document.querySelector("#register-password")?.value) {
        return "Passwords do not match.";
    }

    return "";
}

function getErrorElement(input, form) {
    if (form.id === "contact-form") {
        const errorNames = {
            name: "contact-name",
            email: "contact-email",
            phone: "contact-phone",
            message: "contact-message"
        };
        return form.querySelector(`[data-error-for="${errorNames[input.name]}"]`);
    }

    return form.querySelector(`[data-error-for="${input.id}"]`);
}

function validateForm(form) {
    let firstInvalidInput = null;
    const fields = Array.from(form.querySelectorAll("input, textarea"));

    fields.forEach((input) => {
        const message = getErrorMessage(input);
        const errorElement = getErrorElement(input, form);
        input.setAttribute("aria-invalid", String(Boolean(message)));

        if (errorElement) {
            errorElement.textContent = message;
        }

        if (message && !firstInvalidInput) {
            firstInvalidInput = input;
        }
    });

    if (firstInvalidInput) {
        firstInvalidInput.focus();
        return false;
    }

    return true;
}

document.querySelectorAll("#contact-form, .account-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
        const isValid = validateForm(form);

        if (!isValid || form.classList.contains("account-form")) {
            event.preventDefault();
        }

        const status = form.querySelector(".form-status");
        if (!status) {
            return;
        }

        if (!isValid) {
            status.textContent = "";
        } else if (form.id === "contact-form") {
            status.textContent = "Your email app will open to send this message.";
        } else {
            status.textContent = "Your details are valid. Connect a secure authentication service to enable accounts.";
        }
    });

    form.addEventListener("input", (event) => {
        if (!(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
            return;
        }

        const errorElement = getErrorElement(event.target, form);
        if (event.target.getAttribute("aria-invalid") === "true") {
            const message = getErrorMessage(event.target);
            event.target.setAttribute("aria-invalid", String(Boolean(message)));
            if (errorElement) {
                errorElement.textContent = message;
            }
        }

        const status = form.querySelector(".form-status");
        if (status) {
            status.textContent = "";
        }
    });
});

function updateSlider(index) {
    if (!galleryImages.length || !sliderImage || !sliderCaption || !sliderDots) {
        return;
    }

    activeImageIndex = (index + galleryImages.length) % galleryImages.length;
    const activeButton = galleryImages[activeImageIndex];
    const image = activeButton.querySelector("img");
    const fullImage = activeButton.dataset.fullImage;

    sliderImage.src = fullImage;
    sliderImage.alt = image.alt;
    sliderCaption.textContent = image.alt;

    sliderDots.querySelectorAll(".slider-dot").forEach((dot, dotIndex) => {
        dot.classList.toggle("is-active", dotIndex === activeImageIndex);
        dot.setAttribute("aria-current", String(dotIndex === activeImageIndex));
    });
}

galleryImages.forEach((button, index) => {
    const dot = document.createElement("button");
    dot.className = "slider-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Show image ${index + 1}`);
    dot.addEventListener("click", () => updateSlider(index));
    sliderDots?.append(dot);

    button.addEventListener("click", () => {
        updateSlider(index);
        lightboxImage.src = button.dataset.fullImage;
        lightboxImage.alt = button.querySelector("img").alt;
        openDialog(lightboxDialog, button);
    });
});

document.querySelector(".slider-previous")?.addEventListener("click", () => updateSlider(activeImageIndex - 1));
document.querySelector(".slider-next")?.addEventListener("click", () => updateSlider(activeImageIndex + 1));
document.querySelector(".slider-image-button")?.addEventListener("click", (event) => {
    const currentImage = galleryImages[activeImageIndex];
    lightboxImage.src = currentImage.dataset.fullImage;
    lightboxImage.alt = currentImage.querySelector("img").alt;
    openDialog(lightboxDialog, event.currentTarget);
});

function moveLightbox(direction) {
    if (!galleryImages.length || !lightboxImage) {
        return;
    }

    updateSlider(activeImageIndex + direction);
    const currentImage = galleryImages[activeImageIndex];
    lightboxImage.src = currentImage.dataset.fullImage;
    lightboxImage.alt = currentImage.querySelector("img").alt;
}

document.querySelector(".lightbox-previous")?.addEventListener("click", () => moveLightbox(-1));
document.querySelector(".lightbox-next")?.addEventListener("click", () => moveLightbox(1));
updateSlider(0);

const searchInput = document.querySelector("#site-search");
const searchResults = document.querySelector("#search-results");

function searchWebsite(query) {
    if (!searchResults) {
        return;
    }

    searchResults.replaceChildren();
    if (!query) {
        searchResults.textContent = "Start typing to search the menu and website.";
        return;
    }

    const normalizedQuery = query.toLocaleLowerCase();
    const cards = Array.from(document.querySelectorAll(".food-card"));
    const sections = Array.from(document.querySelectorAll("section[id]"))
        .filter((section) => section.id !== "menu" && section.id !== "gallery");
    const results = [];

    cards.forEach((card, index) => {
        if (card.textContent.toLocaleLowerCase().includes(normalizedQuery)) {
            if (!card.id) {
                card.id = `menu-search-result-${index + 1}`;
            }
            results.push({
                target: card.id,
                title: card.querySelector("h3")?.textContent.trim() || "Menu item",
                detail: card.querySelector("p")?.textContent.trim() || "Explore our menu."
            });
        }
    });

    sections.forEach((section) => {
        if (section.textContent.toLocaleLowerCase().includes(normalizedQuery)) {
            const heading = section.querySelector("h1, h2, h3");
            results.push({
                target: section.id,
                title: heading?.textContent.replace(/\s+/g, " ").trim() || section.id,
                detail: `Go to ${section.id}.`
            });
        }
    });

    if (!results.length) {
        searchResults.textContent = "No matching menu items or website sections found.";
        return;
    }

    results.slice(0, 8).forEach((result) => {
        const link = document.createElement("a");
        link.className = "search-result";
        link.href = `#${result.target}`;
        const title = document.createElement("strong");
        title.textContent = result.title;
        const detail = document.createElement("span");
        detail.textContent = result.detail;
        link.append(title, detail);
        link.addEventListener("click", (event) => {
            event.preventDefault();
            closeDialog(searchDialog);
            document.getElementById(result.target)?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
            });
        });
        searchResults.append(link);
    });
}

searchInput?.addEventListener("input", () => searchWebsite(searchInput.value.trim()));

document.addEventListener("keydown", (event) => {
    if (!lightboxDialog?.open) {
        return;
    }

    if (event.key === "ArrowLeft") {
        moveLightbox(-1);
    } else if (event.key === "ArrowRight") {
        moveLightbox(1);
    }
});

const animatedElements = document.querySelectorAll(
    ".section-heading, .feature, .about-image, .about-text, .food-card, .offer-content, .gallery-slider, .gallery-thumb, .contact-info, .contact-box, .footer-grid > div"
);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    animatedElements.forEach((element) => {
        element.classList.add("reveal");
        revealObserver.observe(element);
    });
} else {
    animatedElements.forEach((element) => element.classList.add("is-visible"));
}