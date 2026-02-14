/* =============================================
   SkillRadar — Frontend Application Logic
   ============================================= */

// -------- State --------
let selectedInterests = new Set();
let allTags = [];
let tagCategoryMap = {};

// -------- Tag-to-Category Mapping --------
const TAG_CATEGORIES = {
    "AI & Tech": ["agentic ai", "artificial intelligence", "machine learning", "generative ai", "large language models", "prompt engineering", "chatgpt", "data science", "python", "data analysis", "predictive modeling", "algorithms", "programming", "web development", "html", "css", "javascript", "frontend", "technology", "automation", "pandas", "cybersecurity", "data privacy", "information security", "digital safety", "cyber threats", "data engineering"],
    "Cloud & DevOps": ["cloud computing", "aws", "azure", "gcp", "iaas", "paas", "saas", "devops", "docker", "containers", "containerization", "kubernetes", "container orchestration", "cloud native", "ansible", "configuration management", "infrastructure", "iac", "terraform", "infrastructure as code", "ci/cd", "jenkins", "github actions", "software delivery", "microservices", "deployment"],
    "Finance": ["financial analysis", "income statement", "balance sheet", "cash flow", "accounting", "investment", "finance", "commercial lending", "banking", "credit analysis", "underwriting", "risk assessment", "personal finance", "mutual funds", "tax planning", "budgeting", "wealth management", "stock market", "technical analysis", "fundamental analysis", "trading", "finance careers", "commerce"],
    "Business": ["design thinking", "business strategy", "innovation", "problem solving", "product design", "creativity", "contract management", "legal", "compliance", "business law", "risk management", "negotiation", "excel", "business intelligence", "spreadsheets", "reporting", "dashboards", "data visualization", "power bi", "business plan", "entrepreneurship", "startup", "funding", "business growth"],
    "Marketing": ["social listening", "digital marketing", "social media", "brand monitoring", "marketing strategy", "analytics", "brand building", "marketing", "storytelling", "content marketing", "seo", "google ads"],
    "Career": ["career development", "career roadmap", "job search", "career guidance", "career reinvention", "personal branding", "professional growth", "networking", "career transition", "leadership", "resume building", "linkedin", "professional development", "interview preparation", "hr"],
    "Soft Skills": ["public speaking", "presentation skills", "communication", "soft skills", "team management", "emotional intelligence", "time management", "productivity", "study skills", "goal setting", "habits"],
    "Hardware": ["fpga", "vivado", "verilog", "vhdl", "digital design", "hardware", "rtl design", "embedded systems"]
};

// -------- Initialize --------
document.addEventListener("DOMContentLoaded", () => {
    initParticles();
    initNavScroll();
    initCounterAnimation();
    initScrollAnimations();
    loadTags();
    loadAllSessions();
});

// -------- Particle Canvas Background --------
function initParticles() {
    const canvas = document.getElementById("particleCanvas");
    const ctx = canvas.getContext("2d");
    let particles = [];
    let mouse = { x: null, y: null };

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.hue = Math.random() > 0.5 ? 260 : 190; // purple or blue
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Mouse interaction — gentle push
            if (mouse.x && mouse.y) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    this.x += dx * 0.01;
                    this.y += dy * 0.01;
                }
            }

            // Wrap around
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.opacity})`;
            ctx.fill();
        }
    }

    // Create particles
    const count = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000));
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    const opacity = (1 - dist / 150) * 0.12;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(124, 77, 255, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        drawConnections();
        requestAnimationFrame(animate);
    }
    animate();
}

// -------- Navigation Scroll Effect --------
function initNavScroll() {
    const navbar = document.getElementById("navbar");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });
}

// -------- Hero Counter Animation --------
function initCounterAnimation() {
    const counters = document.querySelectorAll(".stat-number[data-count]");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count);
                animateCounter(el, target);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target) {
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);

        if (target >= 1000) {
            el.textContent = (current / 1000).toFixed(1) + "K+";
        } else {
            el.textContent = current + "+";
        }

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    requestAnimationFrame(update);
}

// -------- Scroll Animations --------
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    document.querySelectorAll(".step-card, .stat-card, .section-header").forEach(el => {
        el.classList.add("animate-on-scroll");
        observer.observe(el);
    });
}

// -------- Load Tags --------
async function loadTags() {
    try {
        const res = await fetch("/api/tags");
        const data = await res.json();
        allTags = data.tags;

        // Build category buttons
        const catContainer = document.getElementById("categoryFilters");
        const categories = Object.keys(TAG_CATEGORIES);
        categories.forEach(cat => {
            const btn = document.createElement("button");
            btn.className = "cat-btn";
            btn.dataset.category = cat;
            btn.textContent = cat;
            btn.onclick = () => filterTags(cat);
            catContainer.appendChild(btn);
        });

        // Build tag-to-category map
        for (const [cat, tags] of Object.entries(TAG_CATEGORIES)) {
            tags.forEach(tag => {
                tagCategoryMap[tag] = cat;
            });
        }

        renderTags(allTags);
    } catch (err) {
        console.error("Failed to load tags:", err);
    }
}

function renderTags(tags) {
    const container = document.getElementById("tagsContainer");
    container.innerHTML = "";

    tags.forEach((tag, index) => {
        const pill = document.createElement("button");
        pill.className = "tag-pill" + (selectedInterests.has(tag) ? " selected" : "");
        pill.textContent = tag;
        pill.style.animationDelay = `${index * 20}ms`;
        pill.onclick = () => toggleTag(tag, pill);
        container.appendChild(pill);
    });
}

function filterTags(category) {
    // Update active button
    document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
    document.querySelector(`.cat-btn[data-category="${category}"]`).classList.add("active");

    if (category === "all") {
        renderTags(allTags);
    } else {
        const filtered = allTags.filter(tag => tagCategoryMap[tag] === category);
        renderTags(filtered);
    }
}

function toggleTag(tag, pill) {
    if (selectedInterests.has(tag)) {
        selectedInterests.delete(tag);
        pill.classList.remove("selected");
    } else {
        selectedInterests.add(tag);
        pill.classList.add("selected");
        // Bounce animation
        pill.style.transform = "scale(1.15)";
        setTimeout(() => { pill.style.transform = ""; }, 200);
    }

    document.getElementById("selectedCount").textContent = selectedInterests.size;
    document.getElementById("recommendBtn").disabled = selectedInterests.size === 0;
}

// -------- Get Recommendations --------
async function getRecommendations() {
    const btn = document.getElementById("recommendBtn");
    btn.classList.add("loading");
    btn.disabled = true;

    try {
        const res = await fetch("/api/recommend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ interests: Array.from(selectedInterests) }),
        });
        const data = await res.json();

        // Update meta info
        document.getElementById("metaAlgo").textContent = data.meta.algorithm;
        document.getElementById("metaCount").textContent = `${data.meta.results_count} matches found`;
        document.getElementById("metaInterests").textContent = `${data.meta.interests_used.length} interests analyzed`;
        document.getElementById("recDesc").textContent =
            `Based on your ${data.meta.interests_used.length} selected interests, our AI found ${data.meta.results_count} relevant sessions`;

        // Render recommendation cards
        const grid = document.getElementById("sessionsGrid");
        grid.innerHTML = "";

        data.recommendations.forEach((session, index) => {
            const card = createSessionCard(session, index, true);
            grid.appendChild(card);
        });

        // Show recommendations section with scroll
        const recSection = document.getElementById("recommendations");
        recSection.style.display = "block";
        setTimeout(() => {
            recSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);

    } catch (err) {
        console.error("Recommendation error:", err);
    } finally {
        btn.classList.remove("loading");
        btn.disabled = selectedInterests.size === 0;
    }
}

// -------- Load All Sessions --------
async function loadAllSessions() {
    try {
        const res = await fetch("/api/sessions");
        const data = await res.json();

        const grid = document.getElementById("allSessionsGrid");
        grid.innerHTML = "";

        data.sessions.forEach((session, index) => {
            const card = createSessionCard(session, index, false);
            grid.appendChild(card);
        });
    } catch (err) {
        console.error("Failed to load sessions:", err);
    }
}

// -------- Create Session Card --------
function createSessionCard(session, index, showMatch) {
    const card = document.createElement("div");
    card.className = "session-card";
    card.style.animationDelay = `${index * 80}ms`;
    card.onclick = () => openModal(session);

    // Match score badge
    let matchBadge = "";
    if (showMatch && session.match_score !== undefined) {
        const level = session.match_score >= 60 ? "high" : session.match_score >= 30 ? "medium" : "low";
        matchBadge = `<div class="match-badge ${level}">${session.match_score}% match</div>`;
    }

    // Host initials
    const initials = session.host.split(" ").map(n => n[0]).join("").substring(0, 2);

    // Price display
    const priceHtml = session.price === 0
        ? '<span class="card-price free">Free</span>'
        : `<span class="card-price paid">₹${session.price}</span>`;

    // Rating stars
    const stars = "★".repeat(Math.floor(session.rating)) + (session.rating % 1 >= 0.5 ? "½" : "");

    card.innerHTML = `
        ${matchBadge}
        <div class="card-header">
            <div class="card-emoji">${session.image_emoji}</div>
            <div class="card-info">
                <div class="card-category">${session.category}</div>
                <div class="card-title">${session.title}</div>
            </div>
        </div>
        <div class="card-body">
            <div class="card-desc">${session.description}</div>
            <div class="card-host">
                <div class="card-host-avatar">${initials}</div>
                <span>${session.host}</span>
            </div>
        </div>
        <div class="card-footer">
            <div class="card-meta">
                <div class="card-meta-item">⏱ ${session.duration}m</div>
                <div class="card-meta-item">⭐ ${session.rating}</div>
                <div class="card-meta-item">👥 ${session.attendees}</div>
            </div>
            ${priceHtml}
        </div>
    `;

    return card;
}

// -------- Modal --------
function openModal(session) {
    document.getElementById("modalEmoji").textContent = session.image_emoji;
    document.getElementById("modalTitle").textContent = session.title;
    document.getElementById("modalCategory").textContent = session.category;
    document.getElementById("modalHost").innerHTML = `<strong>${session.host}</strong> — ${session.host_title}`;
    document.getElementById("modalDesc").textContent = session.description;
    document.getElementById("modalDuration").textContent = `${session.duration} minutes`;

    // Format date
    const dateObj = new Date(session.date + "T" + session.time);
    const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    const formattedDate = dateObj.toLocaleDateString("en-IN", options);
    document.getElementById("modalDateTime").textContent = `${formattedDate} at ${session.time}`;

    document.getElementById("modalRating").textContent = `${session.rating} ⭐ (${session.attendees} attendees)`;
    document.getElementById("modalPrice").textContent = session.price === 0 ? "Free 🎉" : `₹${session.price}`;

    // Tags
    const tagsContainer = document.getElementById("modalTags");
    tagsContainer.innerHTML = session.tags.map(t => `<span class="modal-tag">${t}</span>`).join("");

    // Show modal
    const overlay = document.getElementById("modalOverlay");
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    const overlay = document.getElementById("modalOverlay");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
}

// Close on Escape key
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
});

// -------- Scroll Navigation --------
function scrollToDiscover() {
    document.getElementById("discover").scrollIntoView({ behavior: "smooth" });
}

function scrollToHowItWorks() {
    document.getElementById("how-it-works").scrollIntoView({ behavior: "smooth" });
}
