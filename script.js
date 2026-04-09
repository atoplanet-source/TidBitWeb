// ========================================
// Tidbit Landing Page
// ========================================

// Supabase config (anon key — read-only on stories, insert-only on waitlist)
const SUPABASE_URL = 'https://egfwisgqdyhzpmeoracb.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVnZndpc2dxZHloenBtZW9yYWNiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0MjczNDksImV4cCI6MjA4NDAwMzM0OX0.YdjduzJggQEFUqk14z1EviQKsiG8jOIywPjDV0JyUXM';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ========================================
// Category Palettes (mirroring CategoryPalettes.swift)
// ========================================

const PALETTES = {
    'History': {
        primary: '#6B4C9A', titleText: '#FFD60A',
        colors: [
            { bg: '#00ACC1', text: '#FFFFFF' },
            { bg: '#E53935', text: '#FFFFFF' },
            { bg: '#43A047', text: '#FFFFFF' },
            { bg: '#FF9800', text: '#000000' },
            { bg: '#1E88E5', text: '#FFFFFF' },
            { bg: '#EC407A', text: '#FFFFFF' },
            { bg: '#FFEE58', text: '#000000' },
        ]
    },
    'Science': {
        primary: '#1976D2', titleText: '#00D9FF',
        colors: [
            { bg: '#8E24AA', text: '#FFFFFF' },
            { bg: '#00897B', text: '#FFFFFF' },
            { bg: '#FF7043', text: '#FFFFFF' },
            { bg: '#7CB342', text: '#000000' },
            { bg: '#EC407A', text: '#FFFFFF' },
            { bg: '#FFB300', text: '#000000' },
            { bg: '#00ACC1', text: '#FFFFFF' },
        ]
    },
    'Art & Culture': {
        primary: '#B33951', titleText: '#FFFFFF',
        colors: [
            { bg: '#7E57C2', text: '#FFFFFF' },
            { bg: '#29B6F6', text: '#000000' },
            { bg: '#66BB6A', text: '#000000' },
            { bg: '#FFA000', text: '#000000' },
            { bg: '#00ACC1', text: '#FFFFFF' },
            { bg: '#FFD740', text: '#000000' },
            { bg: '#5C6BC0', text: '#FFFFFF' },
        ]
    },
    'Economics': {
        primary: '#2D6A4F', titleText: '#00D9FF',
        colors: [
            { bg: '#8E24AA', text: '#FFFFFF' },
            { bg: '#E53935', text: '#FFFFFF' },
            { bg: '#1E88E5', text: '#FFFFFF' },
            { bg: '#FFB300', text: '#000000' },
            { bg: '#00897B', text: '#FFFFFF' },
            { bg: '#FF7043', text: '#FFFFFF' },
            { bg: '#5C6BC0', text: '#FFFFFF' },
        ]
    },
    'Sports': {
        primary: '#E65100', titleText: '#FFFFFF',
        colors: [
            { bg: '#1E88E5', text: '#FFFFFF' },
            { bg: '#43A047', text: '#FFFFFF' },
            { bg: '#8E24AA', text: '#FFFFFF' },
            { bg: '#00ACC1', text: '#FFFFFF' },
            { bg: '#FFB300', text: '#000000' },
            { bg: '#EC407A', text: '#FFFFFF' },
            { bg: '#5C6BC0', text: '#FFFFFF' },
        ]
    },
    'Crime': {
        primary: '#5D4037', titleText: '#FF5252',
        colors: [
            { bg: '#E53935', text: '#FFFFFF' },
            { bg: '#8E24AA', text: '#FFFFFF' },
            { bg: '#00ACC1', text: '#FFFFFF' },
            { bg: '#FFEE58', text: '#000000' },
            { bg: '#43A047', text: '#FFFFFF' },
            { bg: '#FF9800', text: '#000000' },
            { bg: '#5C6BC0', text: '#FFFFFF' },
        ]
    },
    'Math & Logic': {
        primary: '#00838F', titleText: '#FFFFFF',
        colors: [
            { bg: '#EC407A', text: '#FFFFFF' },
            { bg: '#7E57C2', text: '#FFFFFF' },
            { bg: '#FFB300', text: '#000000' },
            { bg: '#43A047', text: '#FFFFFF' },
            { bg: '#1E88E5', text: '#FFFFFF' },
            { bg: '#FF7043', text: '#FFFFFF' },
            { bg: '#E53935', text: '#FFFFFF' },
        ]
    },
};

const DEFAULT_PALETTE = {
    primary: '#37474F', titleText: '#FFFFFF',
    colors: [
        { bg: '#7E57C2', text: '#FFFFFF' },
        { bg: '#00ACC1', text: '#FFFFFF' },
        { bg: '#43A047', text: '#FFFFFF' },
        { bg: '#FF9800', text: '#000000' },
        { bg: '#EC407A', text: '#FFFFFF' },
        { bg: '#1E88E5', text: '#FFFFFF' },
        { bg: '#FFEE58', text: '#000000' },
    ]
};

const CATEGORY_SHORT = {
    'History': 'HIST',
    'Science': 'SCI',
    'Art & Culture': 'ART',
    'Economics': 'ECON',
    'Sports': 'SPORT',
    'Crime': 'CRIME',
    'Math & Logic': 'MATH',
};

function getPalette(category) {
    return PALETTES[category] || DEFAULT_PALETTE;
}

// ========================================
// Fallback stories (in case Supabase is unreachable)
// ========================================

const FALLBACK_STORIES = [
    { id: 'fallback-1', title: 'The Shortest War Lasted 38 Minutes', category: 'History', description: 'Britain vs Zanzibar, 1896.' },
    { id: 'fallback-2', title: 'Octopuses Have Three Hearts', category: 'Science', description: 'Two pump blood to gills, one to the body.' },
    { id: 'fallback-3', title: 'The Mona Lisa Was Stolen in 1911', category: 'Art & Culture', description: 'A Louvre employee hid it under his coat.' },
    { id: 'fallback-4', title: 'A Pizza Delivered to Space Cost $1 Million', category: 'Economics', description: 'Pizza Hut delivered to the ISS in 2001.' },
];

// ========================================
// Story Cards
// ========================================

let storySwiper = null;
let readerSwiper = null;

async function loadStories() {
    const container = document.getElementById('story-cards');
    const loading = document.getElementById('loading-indicator');
    loading.classList.add('visible');

    let stories;
    try {
        const { data, error } = await supabaseClient
            .from('stories')
            .select('id,title,description,category,subcategory,thumbnail_color,tags,text_length')
            .eq('published', true)
            .order('created_at', { ascending: false })
            .limit(12);

        if (error) throw error;
        stories = data;
    } catch (e) {
        console.warn('Supabase fetch failed, using fallback stories:', e);
        stories = FALLBACK_STORIES;
    }

    loading.classList.remove('visible');

    stories.forEach(story => {
        const palette = getPalette(story.category);
        const shortName = CATEGORY_SHORT[story.category] || story.category?.toUpperCase().slice(0, 4) || '???';

        const slide = document.createElement('div');
        slide.className = 'swiper-slide';

        const card = document.createElement('div');
        card.className = 'story-card';
        card.style.background = palette.primary;
        card.style.color = palette.titleText;

        card.innerHTML = `
            <span class="card-badge">${shortName}</span>
            <span class="card-title">${escapeHtml(story.title)}</span>
        `;

        card.addEventListener('click', () => openReader(story));

        slide.appendChild(card);
        container.appendChild(slide);
    });

    // Initialize Swiper after cards are in the DOM
    storySwiper = new Swiper('.story-swiper', {
        slidesPerView: 'auto',
        spaceBetween: 12,
        freeMode: true,
        grabCursor: true,
    });
}

// ========================================
// Reader Overlay
// ========================================

async function openReader(story) {
    const overlay = document.getElementById('reader-overlay');
    const pagesContainer = document.getElementById('reader-pages');
    const dotsContainer = document.getElementById('reader-dots');

    pagesContainer.innerHTML = '';
    dotsContainer.innerHTML = '';

    // Destroy previous swiper instance
    if (readerSwiper) {
        readerSwiper.destroy(true, true);
        readerSwiper = null;
    }

    const palette = getPalette(story.category);

    // Title page
    addReaderPage(pagesContainer, {
        text: story.title,
        isTitle: true,
        bg: palette.primary,
        color: palette.titleText,
    });

    // Fetch full content if this isn't a fallback story
    let bodyText = '';
    if (!story.id.toString().startsWith('fallback')) {
        try {
            const { data, error } = await supabaseClient
                .from('stories')
                .select('body_text')
                .eq('id', story.id)
                .limit(1)
                .single();

            if (!error && data?.body_text) {
                bodyText = data.body_text;
            }
        } catch (e) {
            console.warn('Failed to fetch story content:', e);
        }
    }

    if (bodyText) {
        const pages = splitIntoPages(bodyText);
        pages.forEach((pageText, i) => {
            const colorSet = palette.colors[i % palette.colors.length];
            addReaderPage(pagesContainer, {
                text: pageText,
                isTitle: false,
                bg: colorSet.bg,
                color: colorSet.text,
            });
        });
    } else {
        // No content — show a teaser page
        const colorSet = palette.colors[0];
        addReaderPage(pagesContainer, {
            text: story.description || 'Download the app to read the full story.',
            isTitle: false,
            bg: colorSet.bg,
            color: colorSet.text,
        });
    }

    // Build dots
    const totalPages = pagesContainer.children.length;
    for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement('div');
        dot.className = 'reader-dot' + (i === 0 ? ' active' : '');
        dotsContainer.appendChild(dot);
    }

    // Show overlay
    overlay.style.display = 'flex';
    requestAnimationFrame(() => overlay.classList.add('active'));
    document.body.style.overflow = 'hidden';

    // Init reader swiper
    readerSwiper = new Swiper('#reader-swiper', {
        direction: 'horizontal',
        slidesPerView: 1,
        spaceBetween: 0,
        on: {
            slideChange: function () {
                const dots = dotsContainer.querySelectorAll('.reader-dot');
                dots.forEach((d, i) => d.classList.toggle('active', i === this.activeIndex));
            }
        }
    });
}

function addReaderPage(container, { text, isTitle, bg, color }) {
    const slide = document.createElement('div');
    slide.className = 'swiper-slide';

    const page = document.createElement('div');
    page.className = 'reader-page';
    page.style.background = bg;
    page.style.color = color;

    const textEl = document.createElement('div');
    textEl.className = isTitle ? 'reader-page-title' : 'reader-page-text';
    textEl.textContent = text;

    page.appendChild(textEl);
    slide.appendChild(page);
    container.appendChild(slide);
}

function closeReader() {
    const overlay = document.getElementById('reader-overlay');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => {
        overlay.style.display = 'none';
        if (readerSwiper) {
            readerSwiper.destroy(true, true);
            readerSwiper = null;
        }
    }, 200);
}

// ========================================
// Page Splitting (simplified version of ArticleView.calculatePages)
// ========================================

function splitIntoPages(text) {
    // Clean up text
    text = text.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    const words = text.split(' ').filter(w => w.length > 0);

    if (words.length === 0) return [];

    // Use canvas to measure text width, similar to the iOS app's UIFont measurement
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Match reader font: Inter 900 at the rendered size
    // On mobile this will be 28px, on desktop 36px — use the larger for measurement
    const fontSize = window.innerWidth <= 768 ? 28 : 36;
    ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;

    const lineHeight = fontSize * 1.1;
    const lineSpacing = fontSize * 0.35;
    const horizontalPadding = 24;
    const topPadding = 80;
    const bottomPadding = 56; // room for dots

    // Container dimensions matching the reader
    const containerWidth = Math.min(500, window.innerWidth) - (horizontalPadding * 2);
    const containerHeight = (window.innerWidth <= 768 ? window.innerHeight : window.innerHeight * 0.85) - topPadding - bottomPadding;

    const pages = [];
    let wordIndex = 0;

    while (wordIndex < words.length) {
        const pageLines = [];
        let currentHeight = 0;

        while (wordIndex < words.length) {
            // Build a line
            let line = words[wordIndex];
            let testWordIndex = wordIndex + 1;

            while (testWordIndex < words.length) {
                const testLine = line + ' ' + words[testWordIndex];
                const width = ctx.measureText(testLine).width;
                if (width > containerWidth) break;
                line = testLine;
                testWordIndex++;
            }

            // Check if adding this line would exceed page height
            const newHeight = currentHeight + lineHeight + (pageLines.length > 0 ? lineSpacing : 0);
            if (newHeight > containerHeight && pageLines.length > 0) {
                break; // Page is full
            }

            pageLines.push(line);
            currentHeight = newHeight;
            wordIndex = testWordIndex;
        }

        if (pageLines.length > 0) {
            pages.push(pageLines.join('\n'));
        }
    }

    return pages;
}

// ========================================
// Waitlist Form
// ========================================

async function handleWaitlistSubmit(e) {
    e.preventDefault();

    const input = document.getElementById('email-input');
    const btn = document.getElementById('submit-btn');
    const msg = document.getElementById('form-message');
    const email = input.value.trim();

    if (!email) return;

    btn.disabled = true;
    btn.textContent = 'Joining...';
    msg.textContent = '';

    try {
        const { error } = await supabaseClient
            .from('waitlist')
            .insert({ email, source: 'landing_page' });

        if (error) {
            // Unique constraint violation = already signed up
            if (error.code === '23505') {
                msg.textContent = "You're already on the list.";
            } else {
                throw error;
            }
        } else {
            msg.textContent = "You're on the list. \u2713";
            input.value = '';
        }
    } catch (err) {
        console.error('Waitlist error:', err);
        msg.textContent = 'Something went wrong. Try again.';
    }

    btn.disabled = false;
    btn.textContent = 'Join the waitlist';
}

// ========================================
// Utilities
// ========================================

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ========================================
// Init
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    loadStories();

    document.getElementById('waitlist-form').addEventListener('submit', handleWaitlistSubmit);
    document.getElementById('reader-close').addEventListener('click', closeReader);
    document.getElementById('reader-overlay').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeReader();
    });

    // Close reader with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeReader();
    });
});
