// Main JavaScript File
// Common functions used across all pages

class Utils {
    // Format date to Indonesian format
    static formatDate(date) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return new Date(date).toLocaleDateString('id-ID', options);
    }
    
    // Format currency to Indonesian Rupiah
    static formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    }
    
    // Calculate days until deadline
    static daysUntilDeadline(deadline) {
        const deadlineDate = new Date(deadline);
        const today = new Date();
        const diffTime = deadlineDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }
    
    // Get match level based on percentage
    static getMatchLevel(percentage) {
        if (percentage >= 80) {
            return { level: 'high', text: 'Cocok Tinggi', color: '#28a745' };
        } else if (percentage >= 50) {
            return { level: 'medium', text: 'Cocok Sedang', color: '#ffc107' };
        } else {
            return { level: 'low', text: 'Cocok Rendah', color: '#dc3545' };
        }
    }
    
    // Debounce function for search inputs
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Show notification
    static showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add styles if not already added
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 1rem 1.5rem;
                    border-radius: 10px;
                    background: white;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    min-width: 300px;
                    max-width: 400px;
                    z-index: 9999;
                    animation: slideIn 0.3s ease;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                .notification-success {
                    border-left: 4px solid #28a745;
                }
                .notification-error {
                    border-left: 4px solid #dc3545;
                }
                .notification-info {
                    border-left: 4px solid #17a2b8;
                }
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .notification-content i {
                    font-size: 1.2rem;
                }
                .notification-success i { color: #28a745; }
                .notification-error i { color: #dc3545; }
                .notification-info i { color: #17a2b8; }
                .notification-close {
                    background: none;
                    border: none;
                    color: #666;
                    cursor: pointer;
                    padding: 0;
                    margin-left: 1rem;
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }
}

// Navigation menu highlighting
document.addEventListener('DOMContentLoaded', function() {
    // Highlight current page in navigation
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (currentPath.includes(linkPath) && linkPath !== '#' && linkPath !== '/') {
            link.classList.add('active');
        }
    });
    
    // Mobile menu toggle (if needed)
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            const navLinks = document.querySelector('.nav-links');
            navLinks.classList.toggle('show');
        });
    }
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Add loading state to buttons
    document.querySelectorAll('button[type="submit"]').forEach(button => {
        button.addEventListener('click', function() {
            if (this.closest('form').checkValidity()) {
                this.classList.add('loading');
                this.disabled = true;
            }
        });
    });
    
    // Initialize tooltips
    const tooltips = document.querySelectorAll('[data-tooltip]');
    tooltips.forEach(element => {
        element.addEventListener('mouseenter', function() {
            const tooltipText = this.getAttribute('data-tooltip');
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = tooltipText;
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.position = 'fixed';
            tooltip.style.top = (rect.top - tooltip.offsetHeight - 10) + 'px';
            tooltip.style.left = (rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
            
            this._tooltip = tooltip;
        });
        
        element.addEventListener('mouseleave', function() {
            if (this._tooltip) {
                this._tooltip.remove();
            }
        });
    });
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Utils };
}
if (!localStorage.getItem('beasiswaData')) {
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
            negara: "Indonesia",
            persyaratan: {
                akademik: [
                    "Nilai rapor minimal 8.5 untuk SMA/SMK",
                    "IPK minimal 3.25 untuk D3",
                    "Lulusan SMA/SMK/D3 maksimal 2 tahun terakhir",
                    "Minat kuat di bidang teknologi dan digital"
                ],
                dokumen: [
                    "Fotokopi rapor/ijazah terakhir",
                    "Fotokopi KTM (untuk mahasiswa aktif)",
                    "Sertifikat prestasi akademik/non-akademik",
                    "Esai motivasi (500-800 kata)",
                    "CV dan portofolio (jika ada)",
                    "Surat rekomendasi dari sekolah/kampus"
                ],
                lainnya: [
                    "Usia maksimal 25 tahun",
                    "Tidak menerima beasiswa lain secara bersamaan",
                    "Bersedia mengikuti program pengembangan selama 4 tahun",
                    "Komitmen untuk berkontribusi di bidang teknologi Indonesia"
                ]
            },
            manfaat: [
                "Biaya kuliah sebagian (50-75%)",
                "Tunjangan pengembangan kompetensi",
                "Program mentoring dengan profesional IT",
                "Akses ke workshop dan seminar teknologi",
                "Sertifikasi kompetensi digital",
                "Pengalaman magang di perusahaan Sinarmas",
                "Networking dengan komunitas teknologi"
            ],
            prosesSeleksi: [
                "Pendaftaran online melalui portal Sinarmas",
                "Seleksi administrasi dan dokumen",
                "Tes potensi akademik dan logika",
                "Wawancara teknis dan kepribadian",
                "Assessment center dengan simulasi kasus",
                "Pengumuman hasil akhir April 2026"
            ],
            informasiTambahan: "Beasiswa Sinarmas - ITSB adalah program strategis untuk mencetak talenta digital Indonesia. Peserta akan mendapatkan kurikulum khusus yang mengintegrasikan teknologi terkini dengan praktik industri. Program ini telah berjalan sejak 2019 dan telah menghasilkan lebih dari 500 lulusan yang berkarier di perusahaan teknologi terkemuka. Beasiswa ini terbuka untuk siswa SMA/SMK, mahasiswa D3, dan fresh graduate yang memiliki passion di bidang teknologi."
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
            negara: "Indonesia",
            persyaratan: {
                akademik: [
                    "IPK minimal 3.50",
                    "Aktif dalam kegiatan kemahasiswaan/organisasi",
                    "Surat rekomendasi dari fakultas/departemen",
                    "Komitmen untuk mengikuti program relawan zakat"
                ],
                dokumen: [
                    "Fotokopi rapor semester 1-4",
                    "Fotokopi KTM",
                    "Surat keterangan tidak mampu (jika ada)",
                    "Esai motivasi (1000-1500 kata)",
                    "CV akademik",
                    "Sertifikat prestasi (jika ada)"
                ],
                lainnya: [
                    "Mahasiswa aktif UGM semester 3-7",
                    "Bersedia mengikuti program pengembangan diri",
                    "Komitmen waktu untuk kegiatan relawan zakat",
                    "Tidak menerima beasiswa lain yang bersifat finansial penuh"
                ]
            },
            manfaat: [
                "Biaya kuliah penuh per semester",
                "Tunjangan hidup Rp 1.500.000 per bulan",
                "Program pengembangan kepemimpinan",
                "Pelatihan kewirausahaan",
                "Pengalaman relawan zakat terstruktur",
                "Networking dengan alumni dan profesional",
                "Sertifikat kompetensi"
            ],
            prosesSeleksi: [
                "Pendaftaran online melalui portal UGM",
                "Seleksi administrasi dan dokumen",
                "Tes akademik dan psikologi",
                "Wawancara dengan tim Rumah ZIS",
                "Assessment center untuk program relawan",
                "Pengumuman hasil akhir Februari 2026"
            ],
            informasiTambahan: "Program ini merupakan kolaborasi antara Rumah Zakat dan UGM yang telah berjalan sejak 2018. Peserta beasiswa diwajibkan mengikuti program relawan zakat minimal 8 jam per bulan, yang terintegrasi dengan mata kuliah Pengembangan Kepribadian dan Kewarganegaraan (PPKn). Program ini tidak hanya fokus pada aspek akademik, tetapi juga pengembangan karakter dan kepedulian sosial."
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
            negara: "Jerman",
            persyaratan: {
                akademik: [
                    "Mahasiswa aktif S1 semester 4-6",
                    "IPK minimal 3.0",
                    "Penguasaan bahasa Inggris yang baik (TOEFL iBT 80 atau IELTS 6.0)",
                    "Latar belakang studi di bidang sosial sciences, humanities, atau business"
                ],
                dokumen: [
                    "Transkrip nilai terbaru",
                    "Sertifikat kemampuan bahasa Inggris",
                    "CV dalam bahasa Inggris",
                    "Motivation letter (500-700 kata)",
                    "Surat rekomendasi dari dosen",
                    "Fotokopi paspor yang masih berlaku"
                ],
                lainnya: [
                    "Usia 18-26 tahun",
                    "Tidak sedang menjalani program pertukaran mahasiswa lain",
                    "Komitmen untuk mengikuti program selama 8-10 minggu",
                    "Bersedia mengikuti program orientasi pra-keberangkatan"
                ]
            },
            manfaat: [
                "Pengalaman magang di institusi/international organization di Munich",
                "Akomodasi selama program (shared apartment)",
                "Tunjangan hidup bulanan €800",
                "Asuransi kesehatan internasional",
                "Tiket pesawat pulang-pergi Jakarta-Munich",
                "Program budaya dan networking dengan mahasiswa internasional",
                "Sertifikat penyelesaian program",
                "Pengalaman hidup dan belajar di Jerman"
            ],
            prosesSeleksi: [
                "Pendaftaran online melalui portal MPIA",
                "Seleksi administrasi dan dokumen",
                "Wawancara online dalam bahasa Inggris",
                "Assessment kemampuan interpersonal",
                "Pengumuman hasil seleksi akhir Januari 2026",
                "Program berlangsung Juni-Agustus 2026"
            ],
            informasiTambahan: "MPIA Summer Internship adalah program unggulan yang telah berjalan sejak 2015 dan telah diikuti oleh lebih dari 200 mahasiswa dari berbagai negara. Program ini tidak hanya memberikan pengalaman magang profesional, tetapi juga kesempatan untuk memahami budaya kerja Eropa dan membangun jaringan internasional. Peserta akan ditempatkan di berbagai institusi seperti universitas, think tank, dan organisasi internasional di Munich. Program ini sepenuhnya didanai oleh MPIA dan sponsor dari Jerman."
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
            negara: "Singapura",
            persyaratan: {
                akademik: [
                    "Nilai akademik yang sangat baik (IPK setara ≥ 3.8)",
                    "Prestasi luar biasa di bidang sains dan matematika",
                    "Penguasaan bahasa Inggris yang sangat baik (TOEFL iBT ≥ 100 atau IELTS ≥ 7.0)",
                    "Latar belakang studi di bidang STEM (Science, Technology, Engineering, Mathematics)"
                ],
                dokumen: [
                    "Transkrip nilai lengkap dari SMA/SMK",
                    "Sertifikat prestasi akademik dan non-akademik",
                    "Sertifikat kemampuan bahasa Inggris",
                    "Esai motivasi (800-1000 kata)",
                    "Dua surat rekomendasi dari guru/dosen",
                    "CV akademik",
                    "Portofolio riset/proyek (jika ada)"
                ],
                lainnya: [
                    "Usia maksimal 20 tahun pada saat masuk",
                    "Tidak sedang menerima beasiswa lain",
                    "Komitmen untuk menyelesaikan studi penuh di NUS",
                    "Bersedia mengikuti program orientasi internasional",
                    "Memiliki visa pelajar Singapura yang valid"
                ]
            },
            manfaat: [
                "Biaya kuliah penuh selama 4 tahun",
                "Tunjangan hidup bulanan SGD 5,800 (sekitar Rp 60 juta)",
                "Akomodasi di asrama universitas",
                "Asuransi kesehatan komprehensif",
                "Tiket pesawat pulang-pergi ke Singapura",
                "Tunjangan buku dan bahan studi",
                "Akses ke fasilitas riset dan laboratorium canggih",
                "Program pengembangan kepemimpinan dan soft skills",
                "Kesempatan magang di perusahaan teknologi terkemuka"
            ],
            prosesSeleksi: [
                "Pendaftaran online melalui sistem NUS",
                "Seleksi dokumen akademik dan prestasi",
                "Tes kemampuan akademik (matematika, sains)",
                "Wawancara online dengan panel akademik",
                "Assessment psikologi dan kemampuan interpersonal",
                "Pengumuman hasil akhir Maret 2026",
                "Program studi dimulai Agustus 2026"
            ],
            informasiTambahan: "Beasiswa NUS Science & Technology adalah salah satu beasiswa paling kompetitif di Asia Tenggara. NUS secara konsisten berada di peringkat 10 universitas terbaik dunia menurut QS World University Rankings. Program ini tidak hanya memberikan pendidikan berkualitas tinggi, tetapi juga membuka pintu untuk karir internasional di bidang sains dan teknologi. Lulusan NUS banyak yang bekerja di perusahaan teknologi terkemuka seperti Google, Microsoft, dan perusahaan riset di Silicon Valley. Beasiswa ini mencakup semua biaya dan memberikan dukungan penuh selama masa studi."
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
            negara: "Indonesia",
            manfaat: [
                "Biaya pendidikan spesialisasi penuh",
                "Tunjangan hidup bulanan Rp 8.000.000 - Rp 12.000.000",
                "Biaya akomodasi dan transportasi",
                "Asuransi kesehatan komprehensif",
                "Tunjangan buku dan jurnal medis",
                "Akses ke fasilitas riset dan laboratorium",
                "Program mentoring dengan spesialis senior",
                "Sertifikat kompetensi spesialisasi",
                "Pengembangan karir di rumah sakit pemerintah"
            ],
            prosesSeleksi: [
                "Pendaftaran online melalui portal Kemenkes",
                "Seleksi administrasi dan verifikasi dokumen",
                "Tes tertulis (kedokteran dasar dan spesialisasi)",
                "Wawancara dengan panel ahli medis",
                "Assessment psikologi dan etika kedokteran",
                "Pengumuman hasil akhir Februari 2026",
                "Program fellowship dimulai Maret 2026"
            ],
            informasiTambahan: "Program Fellowship Dokter Spesialis adalah inisiatif strategis Kementerian Kesehatan RI untuk mengatasi kekurangan tenaga spesialis di Indonesia. Program ini telah berjalan sejak 2018 dan telah meluluskan lebih dari 500 spesialis di berbagai bidang seperti jantung, saraf, bedah, anak, dan obstetri-ginekologi. Peserta fellowship diwajibkan mengabdi di rumah sakit pemerintah minimal 5 tahun setelah menyelesaikan program. Program ini didanai sepenuhnya oleh pemerintah dan bekerja sama dengan universitas dan rumah sakit terkemuka di Indonesia."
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

// ===== Beasiswa API (global helpers) =====
window.getBeasiswaData = function() {
    try {
        const raw = localStorage.getItem('beasiswaData');
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
};

window.setBeasiswaData = function(data) {
    try {
        localStorage.setItem('beasiswaData', JSON.stringify(data));
        // dispatch custom event so same-page listeners react
        window.dispatchEvent(new Event('beasiswaUpdate'));
    } catch (e) {
        console.error('Failed to set beasiswaData', e);
    }
};

window.onBeasiswaUpdate = function(cb) {
    if (typeof cb !== 'function') return;
    window.addEventListener('beasiswaUpdate', cb);
    // listen to storage events (cross-tab)
    window.addEventListener('storage', function(e) {
        if (e.key === 'beasiswaData') cb();
    });
};
