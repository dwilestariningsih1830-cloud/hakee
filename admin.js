// ============================================
// لوحة التحكم - إدارة الكورسات
// ============================================

let courses = [];
let editingId = null;

// === تحميل الكورسات ===
async function loadCourses() {
    try {
        const response = await fetch('data/courses.json');
        if (!response.ok) throw new Error('فشل التحميل');
        courses = await response.json();
    } catch (error) {
        console.error('خطأ:', error);
        courses = [];
    }
    displayAdminCourses();
}

// === عرض الكورسات في لوحة التحكم ===
function displayAdminCourses() {
    const list = document.getElementById('adminCoursesList');
    
    if (courses.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>لا توجد كورسات بعد. أضف أول كورس!</p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = courses.map(course => `
        <div class="admin-course-card">
            <div class="course-info">
                <span class="icon">${course.icon}</span>
                <div>
                    <h3>${course.title}</h3>
                    <span class="category">${course.category}</span>
                    <span class="price"> | ${course.price}$</span>
                </div>
            </div>
            <div class="course-actions">
                <button class="btn btn-edit" onclick="openEditModal(${course.id})">
                    <i class="fas fa-edit"></i> تعديل
                </button>
                <button class="btn btn-delete" onclick="deleteCourse(${course.id})">
                    <i class="fas fa-trash"></i> حذف
                </button>
            </div>
        </div>
    `).join('');
}

// === فتح مودال الإضافة ===
function openAddModal() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'إضافة كورس جديد';
    document.getElementById('courseForm').reset();
    document.getElementById('courseId').value = '';
    document.getElementById('featuresContainer').innerHTML = '';
    addFeatureInput();
    addFeatureInput();
    document.getElementById('courseModal').classList.add('active');
}

// === فتح مودال التعديل ===
function openEditModal(id) {
    const course = courses.find(c => c.id === id);
    if (!course) return;
    
    editingId = id;
    document.getElementById('modalTitle').textContent = 'تعديل الكورس';
    document.getElementById('courseId').value = course.id;
    document.getElementById('courseIcon').value = course.icon;
    document.getElementById('courseTitle').value = course.title;
    document.getElementById('courseCategory').value = course.category;
    document.getElementById('courseDescription').value = course.description;
    document.getElementById('coursePrice').value = course.price;
    
    // تعبئة المميزات
    const featuresContainer = document.getElementById('featuresContainer');
    featuresContainer.innerHTML = '';
    course.features.forEach(feature => {
        addFeatureInput(feature);
    });
    
    document.getElementById('courseModal').classList.add('active');
}

// === إغلاق المودال ===
function closeModal() {
    document.getElementById('courseModal').classList.remove('active');
}

// === إضافة حقل ميزة ===
function addFeatureInput(value = '') {
    const container = document.getElementById('featuresContainer');
    const row = document.createElement('div');
    row.className = 'feature-input-row';
    row.innerHTML = `
        <input type="text" class="feature-input" value="${value}" placeholder="أدخل ميزة">
        <button type="button" class="btn-remove-feature" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    container.appendChild(row);
}

// === حفظ الكورس ===
document.getElementById('courseForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // جمع المميزات
    const featureInputs = document.querySelectorAll('.feature-input');
    const features = [];
    featureInputs.forEach(input => {
        if (input.value.trim()) {
            features.push(input.value.trim());
        }
    });
    
    const courseData = {
        id: editingId || Date.now(),
        icon: document.getElementById('courseIcon').value,
        title: document.getElementById('courseTitle').value,
        category: document.getElementById('courseCategory').value,
        description: document.getElementById('courseDescription').value,
        features: features,
        price: parseInt(document.getElementById('coursePrice').value)
    };
    
    if (editingId) {
        // تعديل كورس موجود
        const index = courses.findIndex(c => c.id === editingId);
        if (index !== -1) {
            courses[index] = courseData;
        }
    } else {
        // إضافة كورس جديد
        courses.push(courseData);
    }
    
    // تحديث ملف JSON (محلياً)
    saveCourses();
    closeModal();
    displayAdminCourses();
    
    alert('✅ تم حفظ الكورس بنجاح!\n\nملاحظة: للتحديث على GitHub، ارفع ملف courses.json المعدل.');
});

// === حذف كورس ===
function deleteCourse(id) {
    if (confirm('⚠️ هل أنت متأكد من حذف هذا الكورس؟')) {
        courses = courses.filter(c => c.id !== id);
        saveCourses();
        displayAdminCourses();
        alert('✅ تم حذف الكورس بنجاح!');
    }
}

// === حفظ الكورسات في ملف JSON ===
function saveCourses() {
    // في بيئة GitHub Pages، لا يمكن الكتابة مباشرة على الملف
    // لذلك نقوم بتحميل الملف المعدل للمستخدم
    const jsonData = JSON.stringify(courses, null, 4);
    console.log('تم تحديث البيانات:', jsonData);
    
    // إنشاء رابط تحميل للملف المعدل
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'courses.json';
    
    // إظهار رسالة للمستخدم
    const downloadConfirm = confirm(
        '✅ تم تعديل البيانات محلياً!\n\n' +
        'لتحديث الموقع على GitHub:\n' +
        '1. حمل ملف courses.json المعدل\n' +
        '2. ارفعه إلى مجلد data/ في مستودع GitHub\n\n' +
        'هل تريد تحميل الملف الآن؟'
    );
    
    if (downloadConfirm) {
        a.click();
    }
    
    URL.revokeObjectURL(url);
}

// === إغلاق المودال عند النقر خارجه ===
document.getElementById('courseModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// === تحميل الكورسات عند فتح الصفحة ===
loadCourses();