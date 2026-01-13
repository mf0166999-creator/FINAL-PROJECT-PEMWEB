document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');

    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Ambil data dari form input
        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Data pendidikan
        const educationLevel = document.getElementById('educationLevel').value;
        const institution = document.getElementById('institution').value;
        const major = document.getElementById('major').value;
        const gpa = parseFloat(document.getElementById('gpa').value) || 0;

        // Data lokasi dan ekonomi
        const domicile = document.getElementById('domicile').value;
        const economicCondition = document.getElementById('economicCondition').value;

        // Data prestasi (checkbox)
        const achievementCheckboxes = document.querySelectorAll('input[name="achievements"]:checked');
        const achievements = Array.from(achievementCheckboxes).map(cb => cb.value);

        // Validasi input
        if (password !== confirmPassword) {
            alert('Kata sandi tidak cocok');
            return;
        }

        // Validasi field wajib
        if (!firstName || !lastName || !email || !phone || !password || !educationLevel || !institution || !major || !gpa) {
            alert('Mohon lengkapi semua field yang wajib diisi');
            return;
        }

        // Simpan data lengkap ke localStorage
        const userData = {
            firstName: firstName,
            lastName: lastName,
            name: `${firstName} ${lastName}`,
            email: email,
            phone: phone,
            password: password,
            // Data profil untuk kecocokan
            educationLevel: educationLevel,
            institution: institution,
            major: major,
            gpa: gpa,
            domicile: domicile,
            achievements: achievements,
            economicCondition: economicCondition,
            registrationDate: new Date().toISOString()
        };

        // Menyimpan data pengguna ke localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('isAuthenticated', 'true');  // Tandai sebagai sudah login

        // Redirect ke halaman Dashboard
        window.location.href = 'dashboard.html'; // Pindah ke dashboard setelah sukses
    });
});
