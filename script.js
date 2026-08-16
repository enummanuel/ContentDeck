// if (localStorage.getItem('contentdeck_session') === 'active') {
//   window.location.href = 'dashboard.html';
// }

// document.addEventListener('DOMContentLoaded', () => {
//   const authButtons = document.querySelectorAll('a[href="#login"], a[href="#signup"]');
  
//   authButtons.forEach(btn => {
//     btn.addEventListener('click', (e) => {
//       e.preventDefault();
//       localStorage.setItem('contentdeck_session', 'active');
//       window.location.href = 'dashboard.html';
//     });
//   });
// });

document.addEventListener('DOMContentLoaded', () => {
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');

  console.log("JS loaded. Button found:", hamburgerBtn, "Nav found:", navMenu);

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', (e) => {
      console.log("Hamburger clicked!"); // Check F12 console to see this output
      navMenu.classList.toggle('active');

      const icon = hamburgerBtn.querySelector('i');
      if (icon) {
        if (navMenu.classList.contains('active')) {
          icon.classList.remove('fa-bars');
          icon.classList.add('fa-xmark');
        } else {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      }
    });

    // Close menu when clicking links
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = hamburgerBtn.querySelector('i');
        if (icon) {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      });
    });
  }
});


const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      }
    });
  }, {
    threshold: 0.15 
  });

  document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
    observer.observe(el);
  });

  