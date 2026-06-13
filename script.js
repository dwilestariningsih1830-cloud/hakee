// ============================================
// متجر الكورسات التقنية - المنطق الرئيسي
// ============================================

// بيانات الكورسات (راح نقرأها من ملف JSON)
let coursesData = [];
let filteredCourses = [];

// === تأثير المصفوفة ===
const canvas = document.getElementById('matrix-bg');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const chars = '01アイウエオカキクケコサシスセソタチツテト';
const charArray = chars.split('');
const fontSize = 14;
let columns;

function initMatrix() {
    columns = Math.floor(canvas.width / fontSize);
    const drops = [];
    for (let i = 0; i < columns; i++) {
        drops[i] = Math.random() * canvas.height;
    }
    return drops;
}

let drops = initMatrix();

function drawMatrix() {
    ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#0f0';
    ctx.font = fontSize + 'px monospace';
    
    for (let i = 0; i < drops.length; i++) {
        const text = charArray[Math.floor(Math.random() * charArray.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
        }
        drops[i]++;
    }
}

setInterval(drawMatrix, 50);

// === تحميل الكورسات ===
async function loadCourses() {
    try {
        const response = await fetch('data/courses.json');
        if (!response.ok) throw new Error('فشل تحميل الكورسات');
        coursesData = await response.json();
        filteredCourses = [...coursesData];
        displayCourses(filteredCourses);
    } catch (error) {
        console.error('خطأ في تحميل الكورسات:', error);
        // بيانات احتياطية في حالة فشل التحميل
        coursesData = getDefaultCourses();
        filteredCourses = [...coursesData];
        displayCourses(filteredCourses);
    }
}

// بيانات افتراضية احتياطية
function getDefaultCourses() {
    return [
        {
            id: 1,
            title: 'Mobile Hacking Course | دورة اختراق الجوال',
            icon: '📱',
            category: 'اختراق',
            description: 'تعلم اختراق أنظمة الأندرويد و iOS من الصفر للاحتراف',
            features: ['اختراق أندرويد', 'اختراق iOS', 'هندسة عكسية', 'Metasploit'],
            price: 40
        },
        {
            id: 2,
            title: 'كورس الدارك ويب',
            icon: '🖤',
            category: 'دارك',
            description: 'من لا يعلم، يخاف... ومن يعلم، يسيطر!',
            features: ['تصفح آمن', 'حماية البيانات', 'استكشاف الأسواق', 'طرق متقدمة'],
            price: 10
        },
        {
            id: 3,
            title: 'كورس SDR ومراقبة الأقمار الصناعية',
            icon: '🛰️',
            category: 'اختراق',
            description: 'تعلم مراقبة الأقمار الصناعية من الصفر للاحتراف',
            features: ['التقاط الإشارات', 'فك التشفير', 'SDR 2.0', 'مراقبة الأقمار'],
            price: 40
        },
        {
            id: 4,
            title: 'كورس أمن المعلومات الشامل',
            icon: '🔐',
            category: 'أمن',
            description: 'من المبتدئ إلى المحترف في أمن المعلومات',
            features: ['السرية والسلامة', 'هجمات الاختراق', 'حماية البيانات', 'ISO 27001'],
            price: 40
        },
        {
            id: 5,
            title: 'كورس CCNA للشبكات',
            icon: '🌐',
            category: 'شبكات',
            description: 'احصل على شهادة Cisco CCNA وافتح أبواب الرواتب المرتفعة',
            features: ['تركيب الشبكات', 'صيانة الشبكات', 'إدارة الشبكات', 'معايير سيسكو'],
            price: 40
        }
    ];
}

// === عرض الكورسات ===
function displayCourses(courses) {
    const grid = document.getElementById('coursesGrid');
    const noResults = document.getElementById('noResults');
    
    if (courses.length === 0) {
        grid.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }
    
    noResults.style.display = 'none';
    
    grid.innerHTML = courses.map((course, index) => `
        <div class="course-card" style="animation-delay: ${index * 0.1}s" data-category="${course.category}">
            <div class="course-card-header">
                <div class="course-icon">${course.icon}</div>
                <h3 class="course-title">${course.title}</h3>
                <span class="course-category">${course.category}</span>
            </div>
            <div class="course-card-body">
                <p style="color: var(--text-secondary); margin-bottom: 15px;">${course.description}</p>
                <ul class="course-features">
                    ${course.features.map(f => `<li>${f}</li>`).join('')}
                </ul>
            </div>
            <div class="course-card-footer">
                <span class="course-price">${course.price}$ <small>فقط</small></span>
                <a href="https://t.me/HD_D4" target="_blank" class="course-buy-btn">
                    <i class="fas fa-shopping-cart"></i> شراء الآن
                </a>
            </div>
        </div>
    `).join('');
}

// === البحث ===
document.getElementById('searchInput').addEventListener('input', function(e) {
    const query = e.target.value.toLowerCase();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    
    filteredCourses = coursesData.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(query) ||
                             course.description.toLowerCase().includes(query) ||
                             course.category.toLowerCase().includes(query);
        const matchesFilter = activeFilter === 'all' || course.category === activeFilter;
        return matchesSearch && matchesFilter;
    });
    
    displayCourses(filteredCourses);
});

// === الفلاتر ===
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        const filter = this.dataset.filter;
        const query = document.getElementById('searchInput').value.toLowerCase();
        
        filteredCourses = coursesData.filter(course => {
            const matchesSearch = course.title.toLowerCase().includes(query) ||
                                 course.description.toLowerCase().includes(query);
            const matchesFilter = filter === 'all' || course.category === filter;
            return matchesSearch && matchesFilter;
        });
        
        displayCourses(filteredCourses);
    });
});

// === شريط التنقل النشط ===
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (window.scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// === زر العودة للأعلى ===
const scrollTopBtn = document.querySelector('.scroll-top-btn');

window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
        scrollTopBtn.classList.add('visible');
    } else {
        scrollTopBtn.classList.remove('visible');
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// === تأثير الظهور التدريجي ===
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.course-card, .feature-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
});

// === تحميل الكورسات عند تشغيل الصفحة ===
loadCourses();