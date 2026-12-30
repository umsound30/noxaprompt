// --- DOM Elements ---
const baseSubjectInput = document.getElementById('base-subject');
const genModeSelect = document.getElementById('gen-mode');
const artStyleSelect = document.getElementById('art-style');
const lightingSelect = document.getElementById('lighting');
const qualitySelect = document.getElementById('quality');
const aiModelSelect = document.getElementById('ai-model');
const complexitySlider = document.getElementById('complexity');
const complexityVal = document.getElementById('complexity-val');
const enhanceToggle = document.getElementById('enhance-prompt');

const generateBtn = document.getElementById('generate-btn');
const randomBtn = document.getElementById('random-btn');
const finalPromptBox = document.getElementById('final-prompt');
const aiThinkingBox = document.getElementById('ai-thinking');

const toastContainer = document.getElementById('toast-container');
const toastMsg = document.getElementById('toast-msg');
const toastIcon = document.getElementById('toast-icon');

// Navigation
const navLinks = document.querySelectorAll('.nav-links a');
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const sections = {
    '#generator': document.getElementById('generator'),
    '#advanced': document.getElementById('advanced'),
    '#battle': document.getElementById('battle'),
    '#history': document.getElementById('history'),
    '#about': document.getElementById('about'),
    '#contact': document.getElementById('contact')
};

// State Variables
function readStoredArray(key, legacyKey) {
    try {
        let stored = localStorage.getItem(key);
        if (stored === null && legacyKey) {
            stored = localStorage.getItem(legacyKey);
            if (stored !== null) localStorage.setItem(key, stored);
        }
        const value = JSON.parse(stored || '[]');
        return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
    } catch {
        return [];
    }
}

function saveStoredArray(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        showToast("Could not save locally. Check browser storage settings.", true);
    }
}

let history = readStoredArray('noxaHistory', 'novaHistory');
let favorites = readStoredArray('noxaFavorites', 'novaFavorites');
let currentPrompt = "";
let isGenerating = false;

// Render-hosted API used by the Vercel frontend.
const API_BASE_URL = "https://noxaprompt-api-v2.onrender.com";
const DEFAULT_NEGATIVE_PROMPT = document.getElementById('negative-prompt')?.textContent?.trim() || "";

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTypewriter();
    initParticles();
    updateVaultUI();
    setupCursor();
    initCustomDropdowns();
    setupModelPresets();
    const year = document.getElementById('footer-year');
    if (year) year.textContent = new Date().getFullYear();
    syncFavoriteButton();
});

// --- Custom Cursor Trail ---
function setupCursor() {
    const cursorOutline = document.querySelector('.cursor-outline');
    if (!cursorOutline || !cursorOutline.animate) return;

    window.addEventListener('mousemove', (e) => {
        // Outline animation using transform for better performance
        cursorOutline.animate({
            transform: `translate(calc(${e.clientX}px - 50%), calc(${e.clientY}px - 50%))`
        }, { duration: 150, fill: "forwards" });
    });

    document.querySelectorAll('button, a, input, select').forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
    });
}

// --- Navigation ---
if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        const nav = document.querySelector('.nav-links');
        if (!nav) return;
        const isOpen = nav.classList.toggle('is-open');
        mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
        mobileMenuToggle.innerHTML = isOpen ? '<i class="ph ph-x"></i>' : '<i class="ph ph-list"></i>';
    });
}

document.querySelectorAll('[data-page-link]').forEach(link => {
    link.addEventListener('click', event => {
        event.preventDefault();
        document.querySelector('.nav-links a[href="' + link.getAttribute('href') + '"]')?.click();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        document.querySelector('.nav-links')?.classList.remove('is-open');
        if (mobileMenuToggle) {
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
            mobileMenuToggle.innerHTML = '<i class="ph ph-list"></i>';
        }
        
        // Update active nav
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Update active section with animation
        Object.values(sections).forEach(sec => {
            sec.classList.remove('section-active');
            sec.classList.add('section-hidden');
        });
        
        if (sections[targetId]) {
            sections[targetId].classList.remove('section-hidden');
            sections[targetId].classList.add('section-active');
        }
    });
});

// --- Typewriter Hero ---
function initTypewriter() {
    const text = "Unlock the Power of AI Art.";
    const el = document.getElementById('typewriter-hero');
    let i = 0;
    function typeWriter() {
        if (i < text.length) {
            el.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        }
    }
    setTimeout(typeWriter, 500);
}

// --- Canvas Particles (Neural Network) ---
function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particlesArray = [];
    const numberOfParticles = Math.min(80, Math.floor((canvas.width * canvas.height) / 25000));

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() * 1) - 0.5;
            this.speedY = (Math.random() * 1) - 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
            if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;
        }
        draw() {
            ctx.fillStyle = 'rgba(139, 92, 246, 0.5)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
            
            // Connect lines
            for (let j = i; j < particlesArray.length; j++) {
                const dx = particlesArray[i].x - particlesArray[j].x;
                const dy = particlesArray[i].y - particlesArray[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 100) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(236, 72, 153, ${0.1 - distance/1000})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                    ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// --- Generator Logic ---
complexitySlider.addEventListener('input', (e) => {
    const vals = ["Micro", "Very Short", "Short", "Balanced", "Detailed", "Very Detailed", "Extensive", "Maximum Detail"];
    complexityVal.innerText = vals[e.target.value - 1];
});

generateBtn.addEventListener('click', () => {
    if (isGenerating) return;
    
    let subject = baseSubjectInput.value.trim();
    if (!subject) {
        // Error Shake Animation
        baseSubjectInput.parentElement.classList.add('error-shake');
        showToast("Please enter a base subject!", true);
        setTimeout(() => baseSubjectInput.parentElement.classList.remove('error-shake'), 400);
        return;
    }

    startGenerationProcess(subject);
});

randomBtn.addEventListener('click', () => {
    const ideas = [
        "A futuristic cybernetic samurai", "A cozy hobbit hole at sunrise",
        "A vast underwater alien city", "A neon-lit noodle shop in Neo-Tokyo",
        "A magical floating island with waterfalls"
    ];
    baseSubjectInput.value = ideas[Math.floor(Math.random() * ideas.length)];
    
    // Randomize selects
    [artStyleSelect, lightingSelect, qualitySelect].forEach(select => {
        select.selectedIndex = Math.floor(Math.random() * select.options.length);
        refreshCustomDropdown(select);
    });
    
    startGenerationProcess(baseSubjectInput.value);
});

async function startGenerationProcess(subject) {
    if (isGenerating) return;
    isGenerating = true;
    currentPrompt = "";
    finalPromptBox.textContent = "";
    
    // Reset favorite state for the new result.
    syncFavoriteButton();

    aiThinkingBox.classList.remove('hidden');
    generateBtn.disabled = true;
    randomBtn.disabled = true;
    const originalGenerateLabel = generateBtn.innerHTML;
    generateBtn.innerHTML = '<i class="ph ph-spinner-gap spin-anim"></i> Generating...';

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 90000);
        let response;
        try {
            response = await fetch(`${API_BASE_URL}/api/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subject,
                    model: aiModelSelect?.value || 'universal',
                    mode: genModeSelect.value,
                    style: artStyleSelect.value,
                    lighting: lightingSelect.value,
                    quality: qualitySelect.value,
                    complexity: Number(complexitySlider.value),
                    enhance: enhanceToggle.checked
                }),
                signal: controller.signal
            });
        } finally {
            clearTimeout(timeoutId);
        }

        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success || !result.prompt) {
            throw new Error(result.error || `Generation failed (HTTP ${response.status}).`);
        }

        currentPrompt = result.prompt;
        const negativePrompt = document.getElementById('negative-prompt');
        if (negativePrompt && result.negativePrompt) {
            negativePrompt.textContent = result.negativePrompt;
        }
        if (enhanceToggle.checked && result.enhanced === false) {
            showToast("AI enhancement is temporarily unavailable. Generated a standard prompt instead.", true);
        }
        renderGeneratedPrompt(currentPrompt);
    } catch (error) {
        const message = error.name === 'AbortError'
            ? "The server took too long to respond. Please try again."
            : (error.message || "Could not connect to the NoxaPrompt server.");
        finalPromptBox.textContent = "Generation failed. Please try again.";
        showToast(message, true);
    } finally {
        aiThinkingBox.classList.add('hidden');
        isGenerating = false;
        generateBtn.disabled = false;
        randomBtn.disabled = false;
        generateBtn.innerHTML = originalGenerateLabel;
    }
}

function renderGeneratedPrompt(prompt) {
    finalPromptBox.classList.add('typewriter-generated');
    finalPromptBox.textContent = "";
    let i = 0;

    function typeOutput() {
        if (i < prompt.length) {
            finalPromptBox.textContent += prompt.charAt(i);
            i++;
            setTimeout(typeOutput, 12);
        } else {
            finalPromptBox.classList.remove('typewriter-generated');
            addToVault(prompt, 'history');
        }
    }
    typeOutput();
}

// --- Interactions (Copy, Favorite) ---
document.getElementById('copy-btn').addEventListener('click', (e) => {
    if (!currentPrompt) return;
    copyToClipboard(currentPrompt, e.currentTarget.querySelector('i'));
});

document.getElementById('copy-neg-btn').addEventListener('click', (e) => {
    const negText = document.getElementById('negative-prompt').innerText;
    copyToClipboard(negText, e.currentTarget.querySelector('i'));
});

function copyToClipboard(text, iconElement) {
    if (!navigator.clipboard?.writeText) {
        showToast("Clipboard access is unavailable in this browser.", true);
        return;
    }

    navigator.clipboard.writeText(text).then(() => {
        const oldClass = iconElement?.className;
        if (iconElement) {
            iconElement.className = 'ph-fill ph-check-circle success-tick';
            setTimeout(() => { iconElement.className = oldClass; }, 2000);
        }

        if (typeof confetti === 'function') {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#8b5cf6', '#ec4899', '#10b981']
            });
        }
        showToast("Copied to clipboard!");
    }).catch(() => {
        showToast("Could not copy. Check browser clipboard permissions.", true);
    });
}

document.getElementById('fav-btn').addEventListener('click', (e) => {
    if (!currentPrompt) return showToast("Generate a prompt first!", true);
    
    const btn = e.currentTarget;
    const icon = btn.querySelector('i');
    
    if (!favorites.includes(currentPrompt)) {
        // Save
        syncFavoriteButton();
        btn.classList.add('pop-anim');
        addToVault(currentPrompt, 'favs');
        showToast("Saved to Favorites!");
    } else {
        // Remove
        syncFavoriteButton();
        btn.classList.remove('pop-anim');
        removeFromVault(currentPrompt, 'favs');
        showToast("Removed from Favorites.");
    }
});

// --- Toast Notification ---
function showToast(message, isError = false) {
    toastMsg.innerText = message;
    
    toastContainer.className = 'toast show';
    if (isError) {
        toastContainer.classList.add('error');
        toastIcon.className = 'ph-fill ph-warning-circle';
    } else {
        toastContainer.classList.add('success');
        toastIcon.className = 'ph-fill ph-check-circle';
    }

    setTimeout(() => {
        toastContainer.classList.remove('show');
    }, 3000);
}

// --- Vault (Local Storage) ---
function addToVault(prompt, type) {
    if (type === 'history') {
        if (history[0] !== prompt) {
            history.unshift(prompt);
            if (history.length > 20) history.pop();
            saveStoredArray('noxaHistory', history);
        }
    } else if (type === 'favs') {
        if (!favorites.includes(prompt)) {
            favorites.unshift(prompt);
            saveStoredArray('noxaFavorites', favorites);
        }
    }
    updateVaultUI();
}

function removeFromVault(prompt, type) {
    if (type === 'favs') {
        favorites = favorites.filter(p => p !== prompt);
        saveStoredArray('noxaFavorites', favorites);
    }
    updateVaultUI();
    syncFavoriteButton();
}

function syncFavoriteButton() {
    const btn = document.getElementById('fav-btn');
    const icon = btn?.querySelector('i');
    const saved = Boolean(currentPrompt && favorites.includes(currentPrompt));
    if (icon) icon.className = saved ? 'ph-fill ph-heart' : 'ph ph-heart';
    btn?.classList.toggle('is-favorite', saved);
    btn?.classList.toggle('pop-anim', saved);
    btn?.setAttribute('aria-pressed', String(saved));
}

function updateVaultUI() {
    const renderList = (container, items, emptyMessage) => {
        container.replaceChildren();

        if (!items.length) {
            const li = document.createElement('li');
            const span = document.createElement('span');
            span.textContent = emptyMessage;
            li.appendChild(span);
            container.appendChild(li);
            return;
        }

        items.forEach(prompt => {
            const li = document.createElement('li');
            const span = document.createElement('span');
            span.textContent = prompt;

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'icon-btn tooltip';
            button.setAttribute('aria-label', 'Copy saved prompt');
            const icon = document.createElement('i');
            icon.className = 'ph ph-copy';
            button.appendChild(icon);
            button.addEventListener('click', () => quickCopyVault(button, prompt));

            li.append(span, button);
            container.appendChild(li);
        });
    };

    renderList(document.getElementById('history-list'), history, 'No history yet.');
    renderList(document.getElementById('fav-list'), favorites, 'No favorites yet.');
    syncFavoriteButton();
}
function quickCopyVault(btn, text) {
    copyToClipboard(text, btn.querySelector('i'));
}

window.switchTab = function(tab) {
    document.getElementById('tab-history').classList.toggle('active', tab === 'history');
    document.getElementById('tab-favs').classList.toggle('active', tab === 'favs');
    document.getElementById('history-list').style.display = tab === 'history' ? 'flex' : 'none';
    document.getElementById('fav-list').style.display = tab === 'favs' ? 'flex' : 'none';
};

// --- Advanced Tools ---
window.quickGen = function(type) {
    let prompt = "";
    switch(type) {
        case 'Name': prompt = "Futuristic AI Name concept: Aethelgard Nexus 9"; break;
        case 'Character': prompt = "A stoic dark elven ranger with a glowing bow"; break;
        case 'Wallpaper': prompt = "A vast mountain range with two moons in the sky"; break;
        case 'Minecraft': prompt = "A giant medieval castle with a moat"; break;
        case 'Pokemon': prompt = "A fire/ghost type wolf creature with blue flames"; break;
    }
    
    baseSubjectInput.value = prompt;
    
    // Switch back to generator tab visually
    document.querySelector('a[href="#generator"]').click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Auto-generate
    setTimeout(() => { generateBtn.click(); }, 600);
}

// --- Prompt Battle ---
document.getElementById('battle-btn').addEventListener('click', () => {
    const outA = document.getElementById('prompt-a');
    const outB = document.getElementById('prompt-b');
    
    document.getElementById('card-a').classList.remove('winner');
    document.getElementById('card-b').classList.remove('winner');

    outA.innerHTML = '<i class="ph ph-spinner-gap spin-anim"></i> Generating A...';
    outB.innerHTML = '<i class="ph ph-spinner-gap spin-anim"></i> Generating B...';

    setTimeout(() => {
        const subjects = ["A majestic dragon", "A space station", "A cyberpunk city", "A serene magical forest"];
        const sub = subjects[Math.floor(Math.random() * subjects.length)];
        
        outA.innerText = `${sub}, highly detailed digital painting, vibrant colors, fantasy art, 8k.`;
        outB.innerText = `${sub}, dark moody lighting, cinematic realism, Unreal Engine 5 render.`;
    }, 1500);
});

window.voteBattle = function(winner) {
    const cardId = `card-${winner.toLowerCase()}`;
    const promptId = `prompt-${winner.toLowerCase()}`;
    const text = document.getElementById(promptId).innerText;
    
    if (text.includes("Generating") || text === "...") return;

    document.getElementById('card-a').classList.remove('winner');
    document.getElementById('card-b').classList.remove('winner');
    document.getElementById(cardId).classList.add('winner');
    
    // Confetti
    if (typeof confetti === 'function') confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
    
    showToast(`Voted for Variation ${winner}! Saved to history.`);
    addToVault(text, 'history');
};

// --- AI model presets ---
function setupModelPresets() {
    document.querySelectorAll('.model-btn[data-model]').forEach(button => {
        button.addEventListener('click', () => {
            const model = button.dataset.model;
            if (aiModelSelect) { aiModelSelect.value = model; refreshCustomDropdown(aiModelSelect); }
            document.querySelectorAll('.model-btn').forEach(item => item.classList.toggle('is-selected', item === button));
            document.querySelector('a[href="#generator"]')?.click();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            showToast((button.querySelector('span')?.textContent || 'AI model') + ' preset selected.');
        });
    });
    aiModelSelect?.addEventListener('change', () => {
        document.querySelectorAll('.model-btn').forEach(item => item.classList.toggle('is-selected', item.dataset.model === aiModelSelect.value));
    });
}


// --- Custom dropdown UI ---
function initCustomDropdowns() {
    document.querySelectorAll('select.animated-select').forEach(select => {
        if (select.dataset.customized === 'true') return;
        select.dataset.customized = 'true';
        const wrapper = document.createElement('div');
        wrapper.className = 'custom-select-wrap';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'custom-select-trigger';
        trigger.id = (select.id || 'select') + '-custom-trigger';
        const label = select.parentElement?.querySelector('label');
        if (label) { label.htmlFor = trigger.id; trigger.setAttribute('aria-label', label.textContent.trim()); }
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        const menu = document.createElement('div');
        menu.className = 'custom-select-menu';
        menu.id = trigger.id + '-options';
        trigger.setAttribute('aria-controls', menu.id);
        menu.setAttribute('role', 'listbox');
        menu.hidden = true;
        select.parentNode.insertBefore(wrapper, select);
        wrapper.append(trigger, menu, select);
        select.classList.add('native-select-source');
        select.setAttribute('aria-hidden', 'true');
        select.tabIndex = -1;

        const close = () => {
            menu.hidden = true;
            trigger.setAttribute('aria-expanded', 'false');
            wrapper.classList.remove('is-open');
        };
        const render = () => {
            trigger.textContent = select.options[select.selectedIndex]?.textContent || 'Choose an option';
            menu.replaceChildren();
            Array.from(select.options).forEach((option, index) => {
                const item = document.createElement('button');
                item.type = 'button';
                item.className = 'custom-select-option';
                item.setAttribute('role', 'option');
                item.setAttribute('aria-selected', String(index === select.selectedIndex));
                item.textContent = option.textContent;
                item.addEventListener('click', () => {
                    select.selectedIndex = index;
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                    render();
                    close();
                    trigger.focus();
                });
                menu.appendChild(item);
            });
        };
        trigger.addEventListener('keydown', event => {
            if (event.key === 'Escape') close();
            if (event.key === 'ArrowDown' && menu.hidden) { event.preventDefault(); trigger.click(); }
        });
        trigger.addEventListener('click', () => {
            const open = menu.hidden;
            document.querySelectorAll('.custom-select-menu').forEach(other => { other.hidden = true; });
            document.querySelectorAll('.custom-select-trigger').forEach(other => other.setAttribute('aria-expanded', 'false'));
            menu.hidden = !open;
            trigger.setAttribute('aria-expanded', String(open));
            wrapper.classList.toggle('is-open', open);
        });
        document.addEventListener('click', event => {
            if (!wrapper.contains(event.target)) close();
        });
        select.addEventListener('change', render);
        render();
        select._refreshCustomDropdown = render;
    });
}
function refreshCustomDropdown(select) {
    select?._refreshCustomDropdown?.();
}
