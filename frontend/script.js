let currentUser = null;

// =========================
// PAGE NAVIGATION FIX
// =========================
function showPage(hash) {
  const sections = document.querySelectorAll('.page-section');

  sections.forEach(section => {
    section.classList.add('d-none');
  });

  const active = document.querySelector(hash);
  if (active) {
    active.classList.remove('d-none');
  }
}

// Run on load
window.addEventListener('load', () => {
  showPage(window.location.hash || '#home');
});

// Run when hash changes
window.addEventListener('hashchange', () => {
  showPage(window.location.hash);
});


// =========================
// MAIN APP LOGIC
// =========================
document.addEventListener('DOMContentLoaded', () => {

  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const logoutBtn = document.getElementById('logoutBtn');

  // =========================
  // REGISTER (BACKEND)
  // =========================
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('email').value.trim().toLowerCase();
      const password = document.getElementById('password').value;

      try {
        const res = await fetch('http://localhost:3000/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: email,
            password: password,
            role: 'User'
          })
        });

        const data = await res.json();
        alert(data.message);

        // redirect to login
        window.location.hash = "#login";

      } catch {
        alert('Server error');
      }
    });
  }

  // =========================
  // LOGIN (BACKEND)
  // =========================
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;

      try {
        const res = await fetch('http://localhost:3000/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: email,
            password: password
          })
        });

        const data = await res.json();

        if (!data.token) {
          alert(data.message);
          return;
        }

        // SAVE TOKEN
        sessionStorage.setItem('token', data.token);

        currentUser = {
          email,
          role: data.role
        };

        alert('Login successful!');

        // OPTIONAL: TEST ADMIN ROUTE
        const adminRes = await fetch('http://localhost:3000/api/admin', {
          headers: {
            Authorization: 'Bearer ' + data.token
          }
        });

        const adminData = await adminRes.json();
        console.log("Admin test:", adminData);

        // redirect to home
        window.location.hash = "#home";

      } catch {
        alert('Server error');
      }
    });
  }

  // =========================
  // LOGOUT
  // =========================
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      sessionStorage.removeItem('token');
      currentUser = null;
      alert('Logged out');

      window.location.hash = "#login";
    });
  }

});