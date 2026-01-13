document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');

    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const storedUser = JSON.parse(localStorage.getItem('user'));

        if (!storedUser) {
            alert('Akun tidak ditemukan. Silakan daftar.');
            return;
        }

        if (
            (email === storedUser.email || email === storedUser.phone) &&
            password === storedUser.password
        ) {
            // SIMPAN ULANG USER TANPA MENGUBAH NAMA
            localStorage.setItem('user', JSON.stringify(storedUser));
            localStorage.setItem('isAuthenticated', 'true');

            window.location.href = 'dashboard.html';
        } else {
            alert('Email atau kata sandi salah');
        }
    });
});
