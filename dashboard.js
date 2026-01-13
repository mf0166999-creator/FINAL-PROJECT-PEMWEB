// Dashboard Specific JavaScript

// Global functions - defined at the top to ensure availability
function viewScholarship(id) {
    console.log('viewScholarship called with id:', id);
    if (typeof AuthService !== 'undefined' && AuthService.isAuthenticated()) {
        console.log('User authenticated, redirecting to scholarship-detail.html?id=' + id);

        // Track activity
        const scholarshipName = getScholarshipNameById(id);
        addUserActivity('view', `Melihat detail beasiswa ${scholarshipName}`, id);

        window.location.href = `scholarship-detail.html?id=${id}`;
    } else {
        console.log('User not authenticated, showing alert');
        alert('Silakan login terlebih dahulu untuk melihat detail beasiswa.');
        window.location.href = 'login.html';
    }
}

function handleDeadlineRegistration(scholarshipId, registrationLink, target) {
    // Track registration attempt
    console.log(`User attempting to register for scholarship ID: ${scholarshipId}`);
    
    // Track activity
    const scholarshipName = getScholarshipNameById(scholarshipId);
    addUserActivity('click', `Mengklik pendaftaran beasiswa ${scholarshipName}`, scholarshipId);
    
    // For external links, let the browser handle the navigation
    if (target === '_blank' || registrationLink.startsWith('http')) {
        // The link will open automatically due to the href and target attributes
        return true;
    }
    
    // For internal links, handle navigation
    if (registrationLink === 'register.html') {
        window.location.href = registrationLink;
    }
    
    return true;
}

function applyScholarship(title) {
    // This function is kept for backward compatibility with other parts of the code
    // For deadline items, we now use direct links instead
    console.log('applyScholarship called with title:', title);
    alert(`Pendaftaran ${title} akan diarahkan ke link resmi beasiswa.`);
}

function updateProfile() {
    const newName = prompt('Masukkan nama baru:');
    if (newName && newName.trim()) {
        const user = AuthService.getUser();
        user.name = newName.trim();
        AuthService.setUser(user);
        
        // Update UI
        document.querySelectorAll('.user-name, .user-highlight').forEach(el => {
            el.textContent = newName.trim();
        });
        
        alert('Profil berhasil diperbarui!');
    }
}

// Bookmark functions
function getUserBookmarks() {
    const user = AuthService.getUser();
    if (!user) return [];
    
    return JSON.parse(localStorage.getItem(`bookmarks_${user.email}`) || '[]');
}

function isScholarshipBookmarked(scholarshipId) {
    const bookmarks = getUserBookmarks();
    return bookmarks.includes(parseInt(scholarshipId));
}

function toggleBookmarkFromDashboard(scholarshipId) {
    const user = AuthService.getUser();
    if (!user) {
        alert('Silakan login terlebih dahulu.');
        return;
    }
    
    const bookmarks = getUserBookmarks();
    const isCurrentlyBookmarked = bookmarks.includes(parseInt(scholarshipId));
    
    if (isCurrentlyBookmarked) {
        // Remove bookmark
        const updatedBookmarks = bookmarks.filter(id => id !== parseInt(scholarshipId));
        localStorage.setItem(`bookmarks_${user.email}`, JSON.stringify(updatedBookmarks));
        
        // Track activity
        const scholarshipName = getScholarshipNameById(scholarshipId);
        addUserActivity('bookmark', `Menghapus bookmark beasiswa ${scholarshipName}`, scholarshipId);
        
        alert('Bookmark berhasil dihapus.');
    } else {
        // Add bookmark
        bookmarks.push(parseInt(scholarshipId));
        localStorage.setItem(`bookmarks_${user.email}`, JSON.stringify(bookmarks));
        
        // Track activity
        const scholarshipName = getScholarshipNameById(scholarshipId);
        addUserActivity('bookmark', `Menambahkan bookmark beasiswa ${scholarshipName}`, scholarshipId);
        
        alert('Beasiswa berhasil di-bookmark.');
    }
    
    // Refresh dashboard if needed
    if (typeof loadRecommendedScholarships === 'function') {
        loadRecommendedScholarships();
    }
}

// Activity tracking functions
function getUserActivities() {
    const user = AuthService.getUser();
    if (!user) return [];
    
    const activities = JSON.parse(localStorage.getItem(`activities_${user.email}`) || '[]');
    return activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

function addUserActivity(type, text, relatedId = null) {
    const user = AuthService.getUser();
    if (!user) return;
    
    const activities = getUserActivities();
    
    // Create new activity
    const newActivity = {
        id: Date.now(),
        type: type,
        text: text,
        timestamp: new Date().toISOString(),
        relatedId: relatedId
    };
    
    // Add to beginning of array
    activities.unshift(newActivity);
    
    // Keep only last 20 activities
    const recentActivities = activities.slice(0, 20);
    
    localStorage.setItem(`activities_${user.email}`, JSON.stringify(recentActivities));
    
    // Refresh activities display if on dashboard
    if (typeof loadActivities === 'function') {
        loadActivities();
    }
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffInSeconds = Math.floor((now - activityTime) / 1000);
    
    if (diffInSeconds < 60) return 'baru saja';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} menit yang lalu`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} jam yang lalu`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} hari yang lalu`;
    
    return activityTime.toLocaleDateString('id-ID');
}

function getScholarshipNameById(id) {
    try {
        const scholarships = window.getBeasiswaData();
        const scholarship = scholarships.find(s => s.id == id);
        return scholarship ? (scholarship.judul || scholarship.title || scholarship.name || `Beasiswa ID ${id}`) : `Beasiswa ID ${id}`;
    } catch (e) {
        return `Beasiswa ID ${id}`;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Load user data
    loadUserData();
    
    // Initialize charts
    initializeCharts();
    
    // Load recommended scholarships first, then deadlines
    loadRecommendedScholarships().then(() => {
        loadDeadlines();
        updateDashboardStats(); // Update stats after loading data
    }).catch(() => {
        loadDeadlines(); // Fallback if loadRecommendedScholarships fails
        updateDashboardStats(); // Update stats after loading data
    });
    
    // Load activities
    loadActivities();
    
    // Event listeners
    setupEventListeners();
});

function loadUserData() {
    let storedUser = null;

    // Ambil data user dari localStorage jika tersedia (tampilkan nama walau flag isAuthenticated belum diset)
    const localUser = localStorage.getItem('user');
    if (localUser) {
        try {
            storedUser = JSON.parse(localUser);
        } catch (e) {
            storedUser = null;
        }
    }

    // Jika menggunakan AuthService eksternal dan belum mendapatkan user, coba dari sana
    if (!storedUser && typeof AuthService !== 'undefined' && AuthService.isAuthenticated()) {
        storedUser = AuthService.getUser();
    }

    if (!storedUser) return;

    // Normalisasi nama: gunakan `name` atau gabungan `firstName` + `lastName` jika ada
    const displayName = storedUser.name || ((storedUser.firstName || '') + (storedUser.lastName ? ' ' + storedUser.lastName : '')).trim() || 'User';

    updateUserProfile({
        name: displayName,
        email: storedUser.email || ''
    });

    // Track login activity (only if this is first load and more than 1 hour since last login)
    const lastLogin = localStorage.getItem(`lastLogin_${storedUser.email}`);
    const now = new Date().toISOString();
    
    if (!lastLogin || (new Date() - new Date(lastLogin)) > 1000 * 60 * 60) { // More than 1 hour ago
        addUserActivity('login', 'Login ke dashboard PINTAR-BEASISWA');
        localStorage.setItem(`lastLogin_${storedUser.email}`, now);
    }
}

function updateUserProfile(user) {
    const nameEls = document.querySelectorAll('.user-name, .user-highlight');
    if (user.name) nameEls.forEach(el => el.textContent = user.name);

    const emailEl = document.getElementById('user-email');
    const institutionEl = document.getElementById('user-institution');
    const majorEl = document.getElementById('user-major');
    const gpaEl = document.getElementById('user-gpa');

    if (emailEl && user.email) emailEl.textContent = user.email;
    if (institutionEl && user.institution) institutionEl.textContent = user.institution;
    if (majorEl && user.major) majorEl.textContent = user.major;
    if (gpaEl && user.gpa) gpaEl.textContent = user.gpa;
}

function initializeCharts() {
    // Initialize match percentage chart
    const matchCtx = document.getElementById('matchChart');
    if (matchCtx) {
        new Chart(matchCtx, {
            type: 'doughnut',
            data: {
                labels: ['Sesuai', 'Cukup', 'Kurang'],
                datasets: [{
                    data: [65, 25, 10],
                    backgroundColor: [
                        '#73ABBC',
                        '#F5D68B',
                        '#E2DDB7'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    // Initialize timeline chart
    const timelineCtx = document.getElementById('timelineChart');
    if (timelineCtx) {
        const currentMonth = new Date().getMonth();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        new Chart(timelineCtx, {
            type: 'line',
            data: {
                labels: months.slice(currentMonth, currentMonth + 6),
                datasets: [{
                    label: 'Beasiswa Aktif',
                    data: [12, 19, 15, 25, 22, 30],
                    borderColor: '#73ABBC',
                    backgroundColor: 'rgba(115, 171, 188, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            display: false
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }
}

function calculateMatchScore(userProfile, scholarship) {
    if (!userProfile) return 75; // Default score if no user profile
    
    let score = 50; // Base score
    
    try {
        // Match jenjang pendidikan (20 points)
        if (userProfile.educationLevel) {
            const userLevel = userProfile.educationLevel.toLowerCase();
            const scholarshipLevel = scholarship.jenjang ? scholarship.jenjang.toLowerCase() : '';
            
            if (userLevel === scholarshipLevel) {
                score += 20;
            } else if ((userLevel === 's1' && scholarshipLevel.includes('s1')) ||
                       (userLevel === 'sma' && scholarshipLevel.includes('sma'))) {
                score += 15;
            } else if ((userLevel === 's2' && scholarshipLevel.includes('s2')) ||
                       (userLevel === 's3' && scholarshipLevel.includes('s3'))) {
                score += 10;
            }
        }
        
        // Match IPK/GPA (15 points)
        if (userProfile.gpa && typeof userProfile.gpa === 'number' && !isNaN(userProfile.gpa)) {
            if (userProfile.gpa >= 3.5) {
                // High achievers get bonus for competitive scholarships
                if (scholarship.id === 1 || scholarship.id === 2 || scholarship.id === 3 || scholarship.id === 7) {
                    score += 15;
                } else {
                    score += 10;
                }
            } else if (userProfile.gpa >= 3.0) {
                score += 5;
            }
        }
        
        // Match jurusan/major (10 points)
        if (userProfile.major && scholarship.judul) {
            const userMajor = userProfile.major.toLowerCase();
            const scholarshipTitle = scholarship.judul.toLowerCase();
            
            // Technology/IT related scholarships
            if ((userMajor.includes('teknik') || userMajor.includes('informatika') || userMajor.includes('komputer')) &&
                (scholarshipTitle.includes('teknologi') || scholarshipTitle.includes('informatika') || scholarshipTitle.includes('sinarmas'))) {
                score += 10;
            }
            
            // Medical/health related
            if ((userMajor.includes('kedokteran') || userMajor.includes('kesehatan')) &&
                scholarshipTitle.includes('dokter')) {
                score += 10;
            }
            
            // Education/academic excellence
            if (userMajor.includes('pendidikan') && scholarshipTitle.includes('unggulan')) {
                score += 10;
            }
        }
        
        // Match domisili (10 points)
        if (userProfile.domicile) {
            const userDomicile = userProfile.domicile.toLowerCase();
            
            // 3T region scholarships
            if (userDomicile === '3t' && 
                (scholarship.judul.includes('3T') || scholarship.judul.includes('daerah') || scholarship.id === 9 || scholarship.id === 10)) {
                score += 10;
            }
            
            // Non-3T region scholarships
            if (userDomicile === 'non-3t' && 
                (scholarship.id === 1 || scholarship.id === 2 || scholarship.id === 3 || scholarship.id === 4 || scholarship.id === 5 || scholarship.id === 6 || scholarship.id === 7 || scholarship.id === 8)) {
                score += 5;
            }
        }
        
        // Match prestasi/achievements (10 points)
        if (userProfile.achievements && Array.isArray(userProfile.achievements)) {
            if (userProfile.achievements.includes('academic') && 
                (scholarship.id === 1 || scholarship.id === 2 || scholarship.id === 3 || scholarship.id === 7)) {
                score += 10;
            }
            
            if (userProfile.achievements.includes('sports') && scholarship.id === 10) {
                score += 10;
            }
            
            if (userProfile.achievements.includes('organization') && 
                (scholarship.id === 4 || scholarship.id === 5 || scholarship.id === 9)) {
                score += 10;
            }
        }
        
        // Match kondisi ekonomi (5 points)
        if (userProfile.economicCondition === 'kurang mampu' && 
            (scholarship.id === 1 || scholarship.id === 11)) {
            score += 5;
        }
    } catch (error) {
        console.error('Error calculating match score:', error);
        return 75; // Return default score on error
    }
    
    // Cap at 100%
    return Math.min(Math.max(score, 0), 100);
}

function loadRecommendedScholarships() {
    return new Promise((resolve, reject) => {
        try {
        const container = document.querySelector('.scholarships-grid');
        if (!container) {
            return;
        }

        // Ensure data is initialized - always initialize if we have the correct data
        const storedData = localStorage.getItem('beasiswaData');
        let needsInit = true;
        
        if (storedData) {
            try {
                const parsed = JSON.parse(storedData);
                // Check if we have the correct number of scholarships (12 total now) and if the latest scholarship exists
                needsInit = parsed.length < 15 || !parsed.find(s => s.id === 15);
            } catch (e) {
                needsInit = true;
            }
        }
        
        if (needsInit) {
        console.log('Initializing/updating beasiswaData');
            // Copy the initialization code from main.js
            const beasiswa = [
                {
                    id: 1,
                    judul: "Beasiswa KIP Kuliah",
                    deadline: "2026-04-01",
                    deskripsi: "Beasiswa untuk mahasiswa berprestasi dari keluarga kurang mampu",
                    sumber: "Kemendikbud RI",
                    link: "https://www.instagram.com/kemdikbud.ri",
                    jenjang: "S1",
                    tipe: "Fully Funded",
                    negara: "Indonesia"
                },
                {
                    id: 2,
                    judul: "Beasiswa Bank Indonesia",
                    deadline: "2026-05-15",
                    deskripsi: "Program beasiswa nasional untuk bidang ekonomi dan perbankan",
                    sumber: "Bank Indonesia",
                    link: "https://www.bi.go.id",
                    jenjang: "S1",
                    tipe: "Fully Funded",
                    negara: "Indonesia"
                },
                {
                    id: 3,
                    judul: "Beasiswa LPDP",
                    deadline: "2026-03-20",
                    deskripsi: "Beasiswa unggulan untuk studi magister dan doktor dalam negeri",
                    sumber: "LPDP Kemenkeu",
                    link: "https://lpdp.kemenkeu.go.id",
                    jenjang: "S2/S3",
                    tipe: "Fully Funded",
                    negara: "Indonesia"
                },
                {
                    id: 4,
                    judul: "Beasiswa Sinarmas - ITSB Indonesia",
                    deadline: "2026-03-31",
                    deskripsi: "Program beasiswa unggulan dari Sinarmas yang bekerja sama dengan Institut Teknologi Sepuluh Nopember (ITS) untuk mahasiswa berprestasi di bidang teknologi. Program ini fokus pada pengembangan talenta digital Indonesia dengan kurikulum yang mengintegrasikan teknologi terkini dan pengalaman praktis industri.",
                    sumber: "Sinarmas",
                    link: "https://sinarmas.com",
                    jenjang: "SMA/D3/Gap",
                    tipe: "Partially Funded",
                    negara: "Indonesia"
                },
                {
                    id: 5,
                    judul: "Beasiswa Sarjana & Relawan Zakat - Rumah ZIS UGM (Angkatan 36)",
                    deadline: "2026-02-05",
                    deskripsi: "Program beasiswa komprehensif yang dikembangkan oleh Rumah Zakat bekerja sama dengan Universitas Gadjah Mada (UGM) untuk mahasiswa berprestasi. Program ini tidak hanya memberikan bantuan finansial, tetapi juga pengembangan karakter melalui program relawan zakat yang terintegrasi dengan kurikulum akademik.",
                    sumber: "Rumah ZIS UGM",
                    link: "https://zis.ugm.ac.id",
                    jenjang: "S1",
                    tipe: "Fully Funded",
                    negara: "Indonesia"
                },
                {
                    id: 6,
                    judul: "MPIA Summer Internship 2026",
                    deadline: "2026-01-15",
                    deskripsi: "Program magang musim panas internasional yang diselenggarakan oleh Munich International Summer Academy (MPIA) di Jerman. Program ini memberikan kesempatan kepada mahasiswa internasional untuk mengalami kehidupan akademik dan profesional di Jerman, dengan fokus pada pengembangan keterampilan internasional dan networking global.",
                    sumber: "MPIA",
                    link: "https://mpia.org",
                    jenjang: "S1",
                    tipe: "Internship",
                    negara: "Jerman"
                },
                {
                    id: 7,
                    judul: "Beasiswa NUS Science & Technology",
                    deadline: "2026-02-23",
                    deskripsi: "Program beasiswa unggulan dari National University of Singapore (NUS) untuk mahasiswa internasional yang ingin mengejar gelar sarjana di bidang sains dan teknologi. NUS merupakan universitas terkemuka di Asia dengan ranking global yang tinggi, menawarkan pendidikan berkualitas dunia dengan fasilitas riset canggih.",
                    sumber: "NUS Singapore",
                    link: "https://nus.edu.sg",
                    jenjang: "S1",
                    tipe: "Fully Funded",
                    negara: "Singapura"
                },
                {
                    id: 8,
                    judul: "Beasiswa Fellowship Dokter Spesialis",
                    deadline: "2026-01-12",
                    deskripsi: "Program fellowship unggulan dari Kementerian Kesehatan RI untuk dokter spesialis Indonesia yang ingin mengembangkan keahlian di bidang spesialisasi medis. Program ini bertujuan untuk meningkatkan kualitas tenaga kesehatan spesialis di Indonesia melalui pendidikan lanjutan dan pengembangan profesional.",
                    sumber: "Kemenkes RI",
                    link: "https://kemenkes.go.id",
                    jenjang: "Profesi",
                    tipe: "Fully Funded",
                    negara: "Indonesia"
                },
                {
                    id: 9,
                    judul: "CTARSA Youth Greenovation 2026",
                    deadline: "2026-01-17",
                    deskripsi: "Program inovasi hijau untuk pemuda Indonesia yang memberikan beasiswa kepada siswa/i berprestasi SMA atau sederajat yang menciptakan inovasi pengolahan limbah menjadi produk bernilai manfaat, sekaligus membuka kesempatan untuk mengasah kreativitas melalui kompetisi karya inovatif yang berdampak positif bagi masyarakat.",
                    sumber: "CTARSA Foundation & KANIK",
                    link: "https://ctarsa.org",
                    jenjang: "SMA",
                    tipe: "Fully Funded",
                    negara: "Indonesia",
                    persyaratan: {
                        akademik: [
                            "Siswa/i SMA/SMK/MA sederajat dari seluruh Indonesia",
                            "Satu tim terdiri maksimal 5 orang siswa dan 1 guru pendamping",
                            "Setiap tim hanya diperbolehkan mengirimkan 1 karya",
                            "Setiap sekolah dapat mengirimkan lebih dari 1 tim",
                            "Peserta tidak diperkenankan tergabung dalam dua tim sekaligus"
                        ],
                        dokumen: [
                            "Video presentasi karya inovasi",
                            "Proposal karya inovasi (untuk semifinal)",
                            "Link video di Instagram (tag @ctarsafoundation dan @kanik.official)"
                        ],
                        lainnya: [
                            "Ide/karya yang diajukan harus orisinal dan belum pernah diikutkan dalam perlombaan lain",
                            "Tim yang masuk 10 Besar wajib mengirimkan 1 leadernya ke Babak Final (ITB Bandung)",
                            "Akun Instagram tidak di-private selama tahap seleksi"
                        ]
                    },
                    manfaat: [
                        "Beasiswa puluhan juta rupiah",
                        "Pengembangan kreativitas dan inovasi",
                        "Pengalaman kompetisi nasional",
                        "Networking dengan pemuda inovatif Indonesia",
                        "Sertifikat dan penghargaan"
                    ],
                    prosesSeleksi: [
                        "Seleksi 1: Pendaftaran & Submit Link Video (24 November 2025 – 17 Januari 2026)",
                        "Pengumuman 20 Besar: 18 Januari 2026",
                        "Seleksi 2: Semi Final - Presentasi Online Proposal (22 Januari 2026)",
                        "Seleksi 3: Final - Presentasi Offline di ITB Bandung (28–29 Januari 2026)"
                    ],
                    informasiTambahan: "CTARSA Foundation bersama KANIK memberikan kesempatan kepada siswa berprestasi untuk berkontribusi dalam inovasi pengolahan limbah dan berkompetisi dalam ajang nasional."
                },
                {
                    id: 10,
                    judul: "Beasiswa Atlet Berprestasi Kota Tangerang",
                    deadline: "2026-01-09",
                    deskripsi: "Program beasiswa khusus untuk atlet berprestasi di Kota Tangerang yang bertujuan untuk mendukung pengembangan bakat olahraga dan pendidikan atlet muda Kota Tangerang. Program ini memberikan dukungan finansial untuk melanjutkan pendidikan sambil tetap berkembang di bidang olahraga.",
                    sumber: "Pemkot Tangerang",
                    link: "https://tangerangkota.go.id",
                    jenjang: "SMA/Gap",
                    tipe: "Fully Funded",
                    negara: "Indonesia",
                    persyaratan: {
                        akademik: [
                            "Siswa SMA/SMK/MA di Kota Tangerang",
                            "Berprestasi di bidang olahraga (minimal tingkat kota/provinsi)",
                            "Aktif mengikuti kegiatan olahraga sekolah/kota",
                            "Memiliki rekomendasi dari pelatih atau pengurus cabang olahraga"
                        ],
                        dokumen: [
                            "Fotocopy rapor semester terakhir",
                            "Fotocopy ijazah/SKL (jika ada)",
                            "Sertifikat/piagam prestasi olahraga",
                            "Surat rekomendasi dari pelatih/pengurus cabang olahraga",
                            "Fotocopy KTP/Kartu Keluarga",
                            "Pas foto berwarna terbaru"
                        ],
                        lainnya: [
                            "Usia maksimal 21 tahun",
                            "Tidak menerima beasiswa lain secara bersamaan",
                            "Bersedia mengikuti program pembinaan atlet Kota Tangerang",
                            "Memiliki komitmen untuk terus berkembang di bidang olahraga"
                        ]
                    },
                    manfaat: [
                        "Biaya pendidikan penuh selama 1 tahun",
                        "Tunjangan bulanan untuk kebutuhan sehari-hari",
                        "Dukungan program latihan dan kompetisi",
                        "Akses ke fasilitas olahraga Kota Tangerang",
                        "Program pengembangan karir atlet",
                        "Sertifikat penghargaan dari Pemerintah Kota Tangerang"
                    ],
                    prosesSeleksi: [
                        "Pendaftaran online melalui form resmi",
                        "Seleksi administrasi dan verifikasi dokumen",
                        "Seleksi olahraga (tes kemampuan dan performa)",
                        "Wawancara dan penilaian komitmen",
                        "Pengumuman hasil seleksi"
                    ],
                    informasiTambahan: "Beasiswa Atlet Berprestasi Kota Tangerang merupakan program unggulan Pemerintah Kota Tangerang untuk mendukung atlet muda yang memiliki potensi di bidang olahraga sekaligus mengejar pendidikan yang lebih baik."
                },
                {
                    id: 11,
                    judul: "Beasiswa SMA Pradita Dirgantara 2026",
                    deadline: "2026-01-18",
                    deskripsi: "SMA Pradita Dirgantara merupakan sekolah terbaik di Indonesia dengan kurikulum International Baccalaureate (IB), peluang besar beasiswa kuliah luar negeri, dan berkumpul dengan talenta terbaik dari seluruh Nusantara. Program beasiswa ini memberikan kesempatan pendidikan berkualitas tinggi dengan fasilitas lengkap dan pembinaan holistik.",
                    sumber: "SMA Pradita Dirgantara",
                    link: "https://praditadirgantara.sch.id",
                    jenjang: "SMA",
                    tipe: "Fully Funded",
                    negara: "Indonesia",
                    persyaratan: {
                        akademik: [
                            "Warga Negara Indonesia (WNI), laki-laki dan perempuan",
                            "Lulus SMP/sederajat tahun pelajaran 2025/2026",
                            "Tidak pernah tinggal kelas selama di SMP/sederajat",
                            "Nilai rata-rata rapor semester I-V minimal 90 untuk Bahasa Inggris, Matematika, dan IPA",
                            "IQ ≥ 115 (tes psikologi DISPSIAU)",
                            "Berkelakuan baik (surat keterangan dari kepala sekolah asal)"
                        ],
                        dokumen: [
                            "Fotocopy rapor semester I-V",
                            "Surat keterangan berkelakuan baik dari kepala sekolah",
                            "Sertifikat hasil tes IQ DISPSIAU",
                            "Form persetujuan orang tua/wali bermaterai",
                            "Fotocopy KTP/Kartu Keluarga",
                            "Pas foto berwarna terbaru",
                            "Sertifikat prestasi (jika ada, untuk jalur prestasi)"
                        ],
                        lainnya: [
                            "Persetujuan tertulis dari orang tua/wali untuk mengikuti seluruh proses seleksi",
                            "Bersedia mengikuti seleksi daerah dan seleksi pusat",
                            "Untuk jalur beasiswa: dari keluarga pra sejahtera, daerah 3T/afirmasi, atau memiliki prestasi OSN/PDC",
                            "Komitmen mengikuti kurikulum IB dan kegiatan sekolah secara penuh"
                        ]
                    },
                    manfaat: [
                        "Biaya pendidikan penuh selama 3 tahun",
                        "Kurikulum International Baccalaureate (IB) Diploma Programme",
                        "Fasilitas lengkap (laboratorium, perpustakaan, lapangan olahraga, dll)",
                        "Program pengembangan karakter dan kepemimpinan",
                        "Peluang beasiswa kuliah luar negeri",
                        "Networking dengan talenta terbaik Indonesia",
                        "Program pembinaan akademik dan non-akademik intensif",
                        "Sertifikat IB yang diakui dunia internasional"
                    ],
                    prosesSeleksi: [
                        "Pendaftaran online melalui website resmi (1 Desember 2025 - 18 Januari 2026)",
                        "Seleksi administrasi dan verifikasi dokumen",
                        "Seleksi daerah (tes akademik dan psikologi)",
                        "Seleksi pusat (wawancara dan tes lanjutan)",
                        "Pengumuman hasil seleksi"
                    ],
                    informasiTambahan: "SMA Pradita Dirgantara adalah IB World School yang telah mencatatkan berbagai prestasi nasional dan internasional. Sekolah ini memiliki rekam jejak alumni yang sukses melanjutkan studi ke universitas top dunia dan berkontribusi untuk kemajuan bangsa."
                },
                {
                    id: 12,
                    judul: "Beasiswa Garuda",
                    deadline: "2025-04-01",
                    deskripsi: "Program beasiswa unggulan dari Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi (Kemendikbudristek) yang bertujuan untuk mendukung mahasiswa berprestasi untuk melanjutkan studi di perguruan tinggi terkemuka dalam negeri. Program ini memberikan kesempatan kepada mahasiswa untuk mengembangkan potensi akademik dan berkontribusi bagi kemajuan bangsa.",
                    sumber: "Kemendikbudristek",
                    link: "https://luarkampus.id/beasiswa/1619?year=2026",
                    jenjang: "S1",
                    tipe: "Fully Funded",
                    negara: "Indonesia",
                    persyaratan: {
                        akademik: [
                            "Mahasiswa aktif S1 di perguruan tinggi terakreditasi A",
                            "IPK minimal 3.25 pada semester 4 atau setara",
                            "Tidak sedang menerima beasiswa dari sumber lain",
                            "Memiliki prestasi akademik atau non-akademik yang dibuktikan dengan sertifikat"
                        ],
                        dokumen: [
                            "Fotokopi KTM yang masih berlaku",
                            "Fotokopi KTP",
                            "Transkrip nilai terakhir",
                            "Sertifikat prestasi akademik/non-akademik",
                            "Surat rekomendasi dari dosen pembimbing akademik",
                            "Esai motivasi (500-1000 kata)",
                            "CV akademik"
                        ],
                        lainnya: [
                            "Usia maksimal 23 tahun",
                            "Warga Negara Indonesia",
                            "Bersedia mengikuti seluruh program pembinaan",
                            "Komitmen untuk menyelesaikan studi tepat waktu"
                        ]
                    },
                    manfaat: [
                        "Biaya kuliah penuh per semester",
                        "Tunjangan hidup bulanan",
                        "Tunjangan buku dan alat tulis",
                        "Program pengembangan kepemimpinan",
                        "Pelatihan soft skills dan hard skills",
                        "Networking dengan mahasiswa berprestasi lainnya",
                        "Sertifikat penghargaan dari Kemendikbudristek"
                    ],
                    prosesSeleksi: [
                        "Pendaftaran online melalui portal resmi",
                        "Seleksi administrasi dan verifikasi dokumen",
                        "Seleksi akademik (tes potensi akademik)",
                        "Wawancara dan assessment center",
                        "Pengumuman hasil seleksi"
                    ],
                    informasiTambahan: "Beasiswa Garuda adalah program unggulan Kemendikbudristek yang telah berjalan sejak beberapa tahun lalu. Program ini telah menghasilkan ribuan alumni yang berkontribusi di berbagai bidang strategis nasional. Peserta beasiswa mendapatkan pembinaan komprehensif untuk menjadi pemimpin masa depan bangsa."
                },
                {
                    id: 13,
                    judul: "Beasiswa U-Go Scholarship Program",
                    deadline: "2026-06-06",
                    deskripsi: "Program beasiswa unggulan dari INOTEK Foundation yang memberikan kesempatan kepada siswa SMA/SMK kelas 12 dan mahasiswi S1/D4 untuk berkembang melalui pendidikan berkualitas, pelatihan soft skills, dan kesempatan inkubasi bisnis. Program ini bertujuan untuk mencetak generasi muda yang mandiri, inovatif, dan berkontribusi bagi kemajuan bangsa.",
                    sumber: "INOTEK Foundation",
                    link: "https://luarkampus.id/beasiswa/1644?year=2026",
                    jenjang: "SMA/D4/S1",
                    tipe: "Fully Funded",
                    negara: "Indonesia",
                    persyaratan: {
                        akademik: [
                            "Siswa SMA/SMK kelas 12 (semua jurusan)",
                            "Mahasiswi S1/D4 (maksimal semester 4) dari PTN/PTS terakreditasi",
                            "Memiliki motivasi tinggi untuk berkembang",
                            "Bersedia mengikuti seluruh program pembinaan"
                        ],
                        dokumen: [
                            "Formulir pendaftaran dan foto 4x6",
                            "Kartu pelajar/KTM dan rapor/IPK",
                            "Slip gaji orang tua",
                            "Surat pernyataan diri, izin orang tua, dan anti-narkoba",
                            "Essay dengan 9 tema yang ditentukan",
                            "Sertifikat lomba (opsional)",
                            "Surat keterangan tidak menerima beasiswa lain (untuk mahasiswi)"
                        ],
                        lainnya: [
                            "Warga Negara Indonesia",
                            "Tidak sedang menerima beasiswa dari sumber lain",
                            "Bersedia mengikuti program pelatihan dan inkubasi bisnis",
                            "Komitmen untuk berkontribusi bagi kemajuan bangsa"
                        ]
                    },
                    manfaat: [
                        "Uang saku bulanan",
                        "Bantuan dana pendidikan penuh",
                        "Pelatihan soft skills intensif",
                        "Kesempatan inkubasi bisnis",
                        "Networking se-Indonesia",
                        "Program pengembangan kepemimpinan",
                        "Sertifikat penghargaan dari INOTEK Foundation"
                    ],
                    prosesSeleksi: [
                        "Pendaftaran online melalui Google Forms",
                        "Seleksi administrasi dan verifikasi dokumen",
                        "Seleksi essay dan prestasi",
                        "Wawancara dan assessment center",
                        "Pengumuman hasil seleksi"
                    ],
                    informasiTambahan: "Beasiswa U-Go Scholarship Program adalah program unggulan INOTEK Foundation yang telah berjalan sejak beberapa tahun lalu. Program ini fokus pada pengembangan potensi generasi muda Indonesia melalui pendidikan, pelatihan, dan kesempatan berwirausaha. Peserta beasiswa mendapatkan pembinaan holistik untuk menjadi pemimpin masa depan yang mandiri dan inovatif."
                },
                {
                    id: 14,
                    judul: "Beasiswa Pendampingan S1 STEM",
                    deadline: "2026-01-10",
                    deskripsi: "Program beasiswa pendampingan dari LAKPESDAM PBNU yang memberikan bimbingan intensif kepada siswa SMA/SMK kelas XII yang memiliki minat di bidang STEM (Science, Technology, Engineering, Mathematics). Program ini bertujuan untuk mempersiapkan siswa unggul untuk melanjutkan studi S1 di bidang STEM dan berkontribusi bagi kemajuan bangsa.",
                    sumber: "LAKPESDAM PBNU",
                    link: "https://luarkampus.id/beasiswa/2278?year=2026",
                    jenjang: "SMA",
                    tipe: "Mentoring",
                    negara: "Indonesia",
                    persyaratan: {
                        akademik: [
                            "Siswa kelas XII MA/SMA/SMK atau sederajat",
                            "Berasal dari keluarga besar NU",
                            "Memiliki minat dan/atau prestasi di bidang sains dan STEM",
                            "Bersedia mengikuti program pendampingan intensif"
                        ],
                        dokumen: [
                            "Fotocopy rapor semester terakhir",
                            "Surat keterangan siswa aktif",
                            "Fotocopy kartu keluarga (untuk membuktikan keluarga NU)",
                            "Sertifikat prestasi di bidang STEM (jika ada)",
                            "Surat pernyataan minat di bidang STEM",
                            "Fotocopy KTP/Kartu Keluarga"
                        ],
                        lainnya: [
                            "Warga Negara Indonesia",
                            "Memiliki komitmen untuk melanjutkan studi di bidang STEM",
                            "Bersedia mengikuti kegiatan mentoring dan pembinaan",
                            "Aktif dalam kegiatan sosial dan kemasyarakatan NU"
                        ]
                    },
                    manfaat: [
                        "Pendampingan akademik STEM intensif",
                        "Mentoring dan pembinaan karakter",
                        "Bimbingan arah karier bidang STEM",
                        "Persiapan masuk perguruan tinggi negeri",
                        "Jejaring mentor dan komunitas NU STEM",
                        "Program pengembangan soft skills",
                        "Akses ke sumber belajar STEM berkualitas"
                    ],
                    prosesSeleksi: [
                        "Pendaftaran online melalui portal resmi",
                        "Seleksi administrasi dan verifikasi dokumen",
                        "Seleksi minat dan prestasi STEM",
                        "Wawancara dan assessment",
                        "Pengumuman hasil seleksi dan mulai program pendampingan"
                    ],
                    informasiTambahan: "Beasiswa Pendampingan S1 STEM adalah program unggulan LAKPESDAM PBNU yang fokus pada pengembangan talenta muda di bidang STEM. Program ini memberikan pendampingan holistik mulai dari persiapan akademik hingga pembinaan karakter, dengan tujuan mencetak generasi muda yang kompeten dan berkontribusi bagi kemajuan ilmu pengetahuan dan teknologi di Indonesia."
                },
                {
                    id: 15,
                    judul: "Beasiswa BCA PPTI Batch 2 Tahun Ajaran 2026",
                    deadline: "2026-01-31",
                    deskripsi: "Program beasiswa unggulan dari Bank Central Asia (BCA) yang memberikan kesempatan pendidikan tinggi kepada siswa SMA/SMK berprestasi di bidang teknologi informasi. Program PPTI (Professional IT Training) dirancang untuk mencetak talenta digital berkualitas yang siap berkontribusi di industri perbankan dan teknologi informasi.",
                    sumber: "Bank Central Asia",
                    link: "https://luarkampus.id/beasiswa/2278?year=2026",
                    jenjang: "SMA",
                    tipe: "Fully Funded",
                    negara: "Indonesia",
                    persyaratan: {
                        akademik: [
                            "Siswa SMA jurusan IPA atau SMK jurusan Teknologi Informatika/Ilmu Komputer",
                            "Akan lulus pada tahun 2026 atau sedang duduk di kelas 12",
                            "Nilai rata-rata rapor minimal 7.5",
                            "Memiliki prestasi akademik yang baik",
                            "Mampu berkomunikasi dalam bahasa Inggris (minimal membaca)"
                        ],
                        dokumen: [
                            "Fotocopy rapor semester 1-5",
                            "Fotocopy ijazah/SKL (jika sudah lulus)",
                            "Sertifikat prestasi akademik (jika ada)",
                            "Fotocopy KTP",
                            "Pas foto terbaru",
                            "Surat pernyataan kesanggupan mengikuti program"
                        ],
                        lainnya: [
                            "Warga Negara Indonesia",
                            "Usia maksimal 19 tahun pada saat pendaftaran",
                            "Memiliki minat belajar tinggi di bidang IT",
                            "Bersedia mengikuti seluruh rangkaian seleksi dan peraturan program",
                            "Bersedia menandatangani kontrak kerja setelah lulus (opsional)"
                        ]
                    },
                    manfaat: [
                        "Bebas biaya pendidikan penuh",
                        "Uang saku bulanan",
                        "Laptop dan buku pelajaran",
                        "Fasilitas dormitory dan makan siang",
                        "Kesempatan magang di BCA",
                        "Penawaran kerja di BCA setelah lulus",
                        "Program pengembangan karir dan soft skills",
                        "Networking dengan profesional IT BCA"
                    ],
                    prosesSeleksi: [
                        "Pendaftaran online melalui portal karir BCA",
                        "Seleksi administrasi dan verifikasi dokumen",
                        "Tes akademik dan kemampuan IT",
                        "Wawancara dan assessment center",
                        "Pengumuman hasil seleksi"
                    ],
                    informasiTambahan: "Beasiswa BCA PPTI Batch 2 adalah program unggulan Bank Central Asia yang telah berjalan sejak beberapa tahun lalu. Program ini fokus pada pengembangan talenta digital Indonesia melalui pendidikan IT berkualitas tinggi, dengan tujuan mencetak profesional IT yang kompeten dan siap berkontribusi bagi kemajuan industri perbankan dan teknologi informasi di Indonesia."
                }
            ];
            localStorage.setItem('beasiswaData', JSON.stringify(beasiswa));
        }

        // Ambil data dari global helper (main.js) atau langsung dari localStorage
        let raw = [];
        if (typeof window.getBeasiswaData === 'function') {
            raw = window.getBeasiswaData();
        } else {
            // Fallback: ambil langsung dari localStorage
            const stored = localStorage.getItem('beasiswaData');
            if (stored) {
                try {
                    raw = JSON.parse(stored);
                } catch (e) {
                    console.error('Error parsing localStorage data:', e);
                    raw = [];
                }
            }
        }
        // console.log('Raw data length:', raw.length);

        // Get user profile for personalized matching
        let userProfile = null;
        if (typeof AuthService !== 'undefined') {
            const user = AuthService.getUser();
            if (user) {
                // Use user data directly as profile (educationLevel, major, gpa, etc.)
                userProfile = {
                    educationLevel: user.educationLevel,
                    major: user.major,
                    gpa: user.gpa,
                    domicile: user.domicile,
                    achievements: user.achievements || [],
                    economicCondition: user.economicCondition
                };
                console.log('User profile found:', userProfile);
            } else {
                console.log('No user profile found, using default matching');
            }
        }

        // Normalisasi struktur data agar sesuai dengan createScholarshipCard
        const scholarships = raw.map((item, idx) => {
            // Calculate personalized match score
            const calculatedMatch = calculateMatchScore(userProfile, item);
            
            return {
                // Keep original fields
                ...item,
                // Add normalized fields
                title: item.judul || item.title || item.name || 'Beasiswa',
                institution: item.sumber || item.institution || '',
                match: calculatedMatch,
                deadline: item.deadline || item.tanggal || '',
                amount: item.tipe || item.amount || item.nominal || 'Fully Funded',
                level: item.jenjang || item.educationLevel || item.level || 'S1'
            };
        });

        // Sort by match score (highest first) for better recommendations
        // Sort by match score (highest first) for better recommendations
        scholarships.sort((a, b) => b.match - a.match);

        console.log('Normalized scholarships count:', scholarships.length);
        console.log('Top 3 matches:', scholarships.slice(0, 3).map(s => ({title: s.title, match: s.match})));

        container.innerHTML = '';
        scholarships.forEach(scholarship => {
            const card = createScholarshipCard(scholarship);
            container.appendChild(card);
        });

        

        // console.log('Cards added to container');

        // Re-render on updates from other tabs or when someone calls setBeasiswaData
        if (typeof window.onBeasiswaUpdate === 'function') {
            window.onBeasiswaUpdate(() => {
                loadRecommendedScholarships();
            });
        }
        
        resolve();
    } catch (error) {
        console.error('Error in loadRecommendedScholarships:', error);
        reject(error);
    }
    });
}

function createScholarshipCard(scholarship) {
    const div = document.createElement('div');
    div.className = 'scholarship-card';
    div.setAttribute('data-id', scholarship.id);
    
    const matchClass = scholarship.match >= 90 ? 'match-high' : 
                       scholarship.match >= 70 ? 'match-medium' : 'match-low';
    
    // Calculate days left with better accuracy
    const now = new Date();
    const deadlineDate = new Date(scholarship.deadline);
    const timeDiff = deadlineDate.getTime() - now.getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    // Determine deadline status and styling
    let deadlineText = '';
    let deadlineClass = '';
    
    if (daysLeft < 0) {
        deadlineText = 'Sudah Tutup';
        deadlineClass = 'expired';
    } else if (daysLeft === 0) {
        deadlineText = 'Hari Ini';
        deadlineClass = 'urgent';
    } else if (daysLeft <= 7) {
        deadlineText = `H-${daysLeft}`;
        deadlineClass = 'warning';
    } else {
        deadlineText = `H-${daysLeft}`;
        deadlineClass = 'normal';
    }
    
    div.innerHTML = `
        <div class="scholarship-header">
            <span class="badge ${matchClass}">${scholarship.match >= 90 ? 'Cocok Tinggi' : scholarship.match >= 70 ? 'Cocok Sedang' : 'Cocok Rendah'}</span>
            <span class="deadline ${deadlineClass}">${deadlineText}</span>
        </div>
        <h3>${scholarship.title}</h3>
        <p class="institution">${scholarship.institution}</p>
        <div class="scholarship-details">
            <p><i class="fas fa-money-bill-wave"></i> ${scholarship.amount}</p>
            <p><i class="fas fa-graduation-cap"></i> ${scholarship.level}</p>
        </div>
        <div class="match-meter">
            <div class="match-label">Kecocokan Profil: ${scholarship.match}%</div>
            <div class="meter-bar">
                <div class="meter-fill" style="width: ${scholarship.match}%"></div>
            </div>
        </div>
        <button class="btn btn-primary" data-id="${scholarship.id}">Lihat Detail</button>
    `;
    
    return div;
}


function getEducationLevelText(level) {
    const levels = {
        'SMA': 'SMA/Sederajat',
        'D3': 'D3',
        'S1': 'S1/D4',
        'S2': 'S2',
        'S3': 'S3'
    };
    return levels[level] || level;
}

function getLocationText(location) {
    const locations = {
        'Indonesia': 'Indonesia',
        'Malaysia': 'Malaysia',
        'Singapura': 'Singapura',
        'Jepang': 'Jepang',
        'Amerika Serikat': 'Amerika Serikat',
        'Australia': 'Australia'
    };
    return locations[location] || location;
}

function loadDeadlines() {
    try {
        // Get scholarship data
        let scholarships = [];
        if (typeof window.getBeasiswaData === 'function') {
            scholarships = window.getBeasiswaData();
        } else {
            const stored = localStorage.getItem('beasiswaData');
            if (stored) {
                scholarships = JSON.parse(stored);
            }
        }

        // Calculate days left for each scholarship and filter upcoming deadlines
        const currentDate = new Date();
        const upcomingDeadlines = scholarships
            .map(scholarship => {
                const deadlineDate = new Date(scholarship.deadline);
                const daysLeft = Math.ceil((deadlineDate - currentDate) / (1000 * 60 * 60 * 24));
                
                return {
                    ...scholarship,
                    daysLeft: daysLeft,
                    deadlineDate: deadlineDate
                };
            })
            .filter(scholarship => scholarship.daysLeft > 0 && scholarship.daysLeft <= 30) // Show deadlines within 30 days
            .sort((a, b) => a.daysLeft - b.daysLeft) // Sort by closest deadline first
            .slice(0, 4); // Take top 4 closest deadlines

        const container = document.querySelector('.deadline-list');
        if (!container) return;

        container.innerHTML = ''; // Clear existing content

        if (upcomingDeadlines.length === 0) {
            container.innerHTML = '<p class="no-deadlines">Tidak ada deadline mendekat dalam 30 hari ke depan.</p>';
            return;
        }

        upcomingDeadlines.forEach(scholarship => {
            const item = createDeadlineItem(scholarship);
            container.appendChild(item);
        });
    } catch (error) {
        console.error('Error loading deadlines:', error);
    }
}

function createDeadlineItem(scholarship) {
    const div = document.createElement('div');
    div.className = 'deadline-item';
    
    // Determine registration link based on scholarship ID
    let registrationLink = 'register.html'; // Default
    let linkTarget = '_self';
    let buttonText = 'Daftar Sekarang';
    
    if (scholarship.id == 5) {
        // Special case for Beasiswa Sarjana & Relawan Zakat - Rumah ZIS UGM
        registrationLink = 'https://docs.google.com/forms/d/e/1FAIpQLSdiF5K-XrOwbj98hhWi4YdSvewy2PYcK32gSGXN5HvhpGZnvg/viewform';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 4) {
        // Special case for Beasiswa Sinarmas - ITSB Indonesia
        registrationLink = 'https://impress.ai/html-widget/chat-widget/3d34758a-a9f0-4df8-97ea-13150936a483/?source_code=dTGOK6';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 6) {
        // Special case for MPIA Summer Internship 2026
        registrationLink = 'https://mpia.heyflow.site/application-for-mpia-summer-internship-2026#start';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 7) {
        // Special case for Beasiswa NUS Science & Technology
        registrationLink = 'https://myaces.nus.edu.sg/applicantPortal/app/login';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 8) {
        // Special case for Beasiswa Fellowship Dokter Spesialis
        registrationLink = 'https://beasiswalpdp.kemenkeu.go.id/index.php/site/login';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 9) {
        // Special case for CTARSA Youth Greenovation 2026
        registrationLink = 'https://youthgreenovation.ctarsafoundation.org/';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 10) {
        // Special case for Beasiswa Atlet Berprestasi Kota Tangerang
        registrationLink = 'https://docs.google.com/forms/d/e/1FAIpQLSdZ3KzETt0E7lGUlwkbpb_BnG8X2TrHoelfcXUuUb9Tygfvzw/viewform';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 11) {
        // Special case for Beasiswa SMA Pradita Dirgantara 2026
        registrationLink = 'https://praditadirgantara.sch.id/id/ppdb-sma-pradita-dirgantara/';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 12) {
        // Special case for Beasiswa Garuda
        registrationLink = 'https://beasiswagaruda.kemdiktisaintek.go.id/';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 13) {
        // Special case for Beasiswa U-Go Scholarship Program
        registrationLink = 'https://docs.google.com/forms/d/e/1FAIpQLScDWZ74JTWiUT5rMPWHDV2v8VDDV6HOWXkboK09jFpVTdV3zw/viewform';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 14) {
        // Special case for Beasiswa Pendampingan S1 STEM
        registrationLink = 'https://nuscholarship.or.id/pendaftaran/beasiswa/pendampingan-s1-stem';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    } else if (scholarship.id == 15) {
        // Special case for Beasiswa BCA PPTI Batch 2
        registrationLink = 'https://karir.bca.co.id/candidate/id/login';
        linkTarget = '_blank';
        buttonText = 'Daftar Sekarang';
    }
    
    div.innerHTML = `
        <div class="deadline-info">
            <h3>${scholarship.judul || scholarship.title}</h3>
            <p><i class="fas fa-clock"></i> Tutup dalam ${scholarship.daysLeft} hari</p>
        </div>
        <a href="${registrationLink}" target="${linkTarget}" class="btn btn-secondary" onclick="handleDeadlineRegistration(${scholarship.id}, '${registrationLink}', '${linkTarget}')">${buttonText}</a>
    `;
    
    return div;
}

function updateDashboardStats() {
    try {
        // Get scholarship data
        let scholarships = [];
        if (typeof window.getBeasiswaData === 'function') {
            scholarships = window.getBeasiswaData();
        } else {
            const stored = localStorage.getItem('beasiswaData');
            if (stored) {
                scholarships = JSON.parse(stored);
            }
        }

        // Update total scholarships count
        const totalScholarshipsEl = document.getElementById('totalScholarships');
        if (totalScholarshipsEl) {
            totalScholarshipsEl.textContent = scholarships.length;
        }

        // Calculate upcoming deadlines (within 30 days)
        const currentDate = new Date();
        const upcomingDeadlinesCount = scholarships.filter(scholarship => {
            const deadlineDate = new Date(scholarship.deadline);
            const daysLeft = Math.ceil((deadlineDate - currentDate) / (1000 * 60 * 60 * 24));
            return daysLeft > 0 && daysLeft <= 30;
        }).length;

        const upcomingDeadlinesEl = document.getElementById('upcomingDeadlines');
        if (upcomingDeadlinesEl) {
            upcomingDeadlinesEl.textContent = upcomingDeadlinesCount;
        }

        // Update registered count (currently 0 as no registration system implemented yet)
        const registeredCountEl = document.getElementById('registeredCount');
        if (registeredCountEl) {
            registeredCountEl.textContent = '0';
        }

        // Update favorites count (currently 0 as no favorites system implemented yet)
        const favoritesCountEl = document.getElementById('favoritesCount');
        if (favoritesCountEl) {
            favoritesCountEl.textContent = '0';
        }

    } catch (error) {
        console.error('Error updating dashboard stats:', error);
    }
}

function loadActivities() {
    const container = document.querySelector('.activity-timeline');
    if (!container) return;
    
    // Clear existing content
    container.innerHTML = '';
    
    // Get user activities
    let activities = getUserActivities();

    // If no activities, show defaults
    if (!activities || activities.length === 0) {
        const defaultActivities = [
            { 
                type: 'welcome', 
                text: 'Selamat datang di PINTAR-BEASISWA! Mulai jelajahi beasiswa yang tersedia.',
                time: 'baru saja' 
            },
            { 
                type: 'info', 
                text: 'Sistem rekomendasi beasiswa siap membantu Anda menemukan beasiswa yang cocok.',
                time: 'baru saja' 
            }
        ];
        defaultActivities.forEach(activity => container.appendChild(createActivityItem(activity)));
        return;
    }

    // Prune activities older than 1 day (24 hours)
    const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
    const freshActivities = activities.filter(a => new Date(a.timestamp).getTime() >= oneDayAgo);
    // If some were removed, persist the pruned list
    if (freshActivities.length !== activities.length) {
        const user = AuthService.getUser();
        if (user && user.email) {
            localStorage.setItem(`activities_${user.email}`, JSON.stringify(freshActivities));
            activities = freshActivities;
        }
    }

    // Show only activities from the last 3 hours by default
    const threeHoursAgo = Date.now() - (3 * 60 * 60 * 1000);
    const recentActivities = activities.filter(a => new Date(a.timestamp).getTime() >= threeHoursAgo);

    // If there are no recent activities but there are older (but <1 day) activities, show a message and offer "Lihat lainnya"
    if (recentActivities.length === 0 && activities.length > 0) {
        const info = document.createElement('p');
        info.className = 'no-activities-recent';
        info.textContent = 'Tidak ada aktivitas dalam 3 jam terakhir.';
        container.appendChild(info);
        // add button to view all
        const moreBtn = document.createElement('button');
        moreBtn.className = 'btn btn-secondary';
        moreBtn.textContent = 'Lihat lainnya';
        moreBtn.onclick = showAllActivities;
        container.appendChild(moreBtn);
        return;
    }

    // Render recent activities
    recentActivities.forEach(activity => {
        let displayText = activity.text;
        if (activity.relatedId && displayText.includes('dengan ID')) {
            const scholarshipName = getScholarshipNameById(activity.relatedId);
            displayText = displayText.replace(/dengan ID/, scholarshipName);
            displayText = displayText.replace('Mengklik pendaftaran beasiswa', 'Mengklik pendaftaran beasiswa');
        }

        const item = createActivityItem({
            type: activity.type,
            text: displayText,
            time: getTimeAgo(activity.timestamp)
        });
        container.appendChild(item);
    });

    // If there are more activities (within 1 day but older than 3 hours), provide 'Lihat lainnya'
    if (activities.length > recentActivities.length) {
        const moreBtn = document.createElement('button');
        moreBtn.className = 'btn btn-secondary';
        moreBtn.textContent = 'Lihat lainnya';
        moreBtn.onclick = showAllActivities;
        container.appendChild(moreBtn);
    }
}

// Show all activities (up to 1 day old)
function showAllActivities() {
    const container = document.querySelector('.activity-timeline');
    if (!container) return;
    container.innerHTML = '';

    const activities = getUserActivities();
    if (!activities || activities.length === 0) {
        container.appendChild(createActivityItem({ type: 'info', text: 'Tidak ada aktivitas.' , time: 'baru saja'}));
        return;
    }

    // Render all activities (they were already pruned to 1 day in loadActivities)
    activities.forEach(activity => {
        let displayText = activity.text;
        if (activity.relatedId && displayText.includes('dengan ID')) {
            const scholarshipName = getScholarshipNameById(activity.relatedId);
            displayText = displayText.replace(/dengan ID/, scholarshipName);
        }

        const item = createActivityItem({
            type: activity.type,
            text: displayText,
            time: getTimeAgo(activity.timestamp)
        });
        container.appendChild(item);
    });

    // Add collapse button
    const lessBtn = document.createElement('button');
    lessBtn.className = 'btn btn-secondary';
    lessBtn.textContent = 'Tampilkan sedikit';
    lessBtn.onclick = loadActivities;
    container.appendChild(lessBtn);
}

function createActivityItem(activity) {
    const div = document.createElement('div');
    div.className = 'activity-item';
    
    const icons = {
        search: 'fas fa-search',
        heart: 'fas fa-heart',
        bookmark: 'fas fa-bookmark',
        view: 'fas fa-eye',
        login: 'fas fa-sign-in-alt',
        register: 'fas fa-user-plus',
        welcome: 'fas fa-star',
        info: 'fas fa-info-circle',
        upload: 'fas fa-file-upload',
        check: 'fas fa-check-circle',
        click: 'fas fa-mouse-pointer',
        navigation: 'fas fa-route'
    };
    
    // Default icon if type not found
    const iconClass = icons[activity.type] || 'fas fa-circle';
    
    div.innerHTML = `
        <div class="activity-icon">
            <i class="${iconClass}"></i>
        </div>
        <div class="activity-content">
            <p>${activity.text}</p>
            <span class="activity-time">${activity.time}</span>
        </div>
    `;
    
    return div;
}

function setupEventListeners() {
    // Logout button
    const logoutBtn = document.querySelector('.logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Apakah Anda yakin ingin keluar?')) {
                if (typeof AuthService !== 'undefined') {
                    AuthService.logout();
                } else {
                    // Jangan hapus data user saat logout — hanya hapus flag autentikasi
                    localStorage.removeItem('isAuthenticated');
                    window.location.href = 'index.html';
                }

            }
        });
    }
    
    // Apply scholarship buttons
    document.querySelectorAll('.btn-secondary').forEach(btn => {
        if (btn.textContent.includes('Daftar')) {
            btn.addEventListener('click', function() {
                const scholarship = this.closest('.deadline-item').querySelector('h3').textContent;
                applyScholarship(scholarship);
            });
        }
    });
    
    // View scholarship buttons
    document.querySelectorAll('.btn-primary').forEach(btn => {
        if (btn.textContent.includes('Detail')) {
            btn.addEventListener('click', function() {
                const scholarshipId = this.getAttribute('data-id') || this.closest('.scholarship-card').getAttribute('data-id');
                if (scholarshipId) {
                    viewScholarship(parseInt(scholarshipId));
                }
            });
        }
    });
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        loadUserData, 
        updateUserProfile,
        loadRecommendedScholarships
    };
}

// Sidebar Toggle
// Sidebar toggle removed — no JS needed here anymore
