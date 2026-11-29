const STORAGE_KEYS = {
  users: 'eduflow_users',
  currentUser: 'currentUser',
  courses: 'eduflow_courses',
  enrollments: 'eduflow_enrollments',
  payments: 'eduflow_payments',
  activity: 'eduflow_activity',
};

window.EduFlow = window.AcademiaX = {
  state: {
    currentUser: null,
    pendingCourse: null,
    currentPaymentMethod: 'Card',
    profileEditing: false,
  },
};

const defaultCourses = [
  {
    id: 1,
    code: 'FSW-101',
    title: 'Full-Stack Web Development',
    instructor: 'Alicia Cole',
    category: 'Development',
    duration: '8 weeks',
    difficulty: 'Intermediate',
    rating: 4.9,
    price: 249,
    description: 'Build a production-ready SaaS stack using modern front-end and back-end patterns.',
    modules: ['Frontend architecture', 'API design', 'Authentication flows', 'Deployment workflows'],
    benefits: ['Portfolio-ready projects', 'Career-focused curriculum', 'Code reviews and mentorship'],
    requirements: ['Basic JavaScript knowledge', 'Comfort with browser developer tools', 'Willingness to practice weekly'],
    capacity: 42,
    enrolledCount: 31,
    semester: 'Spring 2026',
  },
  {
    id: 2,
    code: 'DSA-205',
    title: 'Data Structures & Algorithms',
    instructor: 'Nolan Price',
    category: 'Computer Science',
    duration: '10 weeks',
    difficulty: 'Advanced',
    rating: 4.8,
    price: 299,
    description: 'Strengthen problem-solving skills with interview-focused algorithm practice and optimization.',
    modules: ['Arrays and hashes', 'Trees and graphs', 'Dynamic programming', 'System design thinking'],
    benefits: ['Interview prep', 'Reasoning strategy tools', 'Practice sets for weekly growth'],
    requirements: ['Introductory programming experience', 'Logical thinking ability', 'Regular practice commitment'],
    capacity: 35,
    enrolledCount: 26,
    semester: 'Spring 2026',
  },
  {
    id: 3,
    code: 'UXD-310',
    title: 'UX Research & Product Design',
    instructor: 'Maya Nguyen',
    category: 'Design',
    duration: '6 weeks',
    difficulty: 'Beginner',
    rating: 4.7,
    price: 189,
    description: 'Learn user-centered research, information architecture, and rapid prototyping.',
    modules: ['Research planning', 'User interviews', 'Wireframes and flows', 'Usability testing'],
    benefits: ['Portfolio case studies', 'Hands-on prototyping', 'Human-centered frameworks'],
    requirements: ['No prior design experience needed', 'Curiosity and observation skills', 'Willingness to iterate'],
    capacity: 40,
    enrolledCount: 29,
    semester: 'Spring 2026',
  },
  {
    id: 4,
    code: 'MLA-420',
    title: 'Machine Learning Fundamentals',
    instructor: 'Harper Wright',
    category: 'AI & Data',
    duration: '12 weeks',
    difficulty: 'Advanced',
    rating: 4.9,
    price: 349,
    description: 'Explore model training, evaluation, feature engineering, and deployment in practice.',
    modules: ['Linear models', 'Classification and regression', 'Model evaluation', 'MLOps workflow basics'],
    benefits: ['Hands-on notebooks', 'Model debugging practice', 'Applied data science lens'],
    requirements: ['Python basics', 'Linear algebra familiarity preferred', 'Comfort with statistical thinking'],
    capacity: 28,
    enrolledCount: 20,
    semester: 'Spring 2026',
  },
  {
    id: 5,
    code: 'FIN-150',
    title: 'Personal Finance for Professionals',
    instructor: 'Ethan Brooks',
    category: 'Business',
    duration: '4 weeks',
    difficulty: 'Beginner',
    rating: 4.6,
    price: 149,
    description: 'Learn budgeting, investing fundamentals, and practical money management habits.',
    modules: ['Budgeting basics', 'Debt strategy', 'Investing foundations', 'Career financial planning'],
    benefits: ['Actionable frameworks', 'Budget templates', 'Confidence in financial decisions'],
    requirements: ['No previous finance experience required', 'Interest in personal planning', 'Consistency in tracking'],
    capacity: 50,
    enrolledCount: 41,
    semester: 'Spring 2026',
  },
  {
    id: 6,
    code: 'CLOUD-215',
    title: 'Cloud Architecture Essentials',
    instructor: 'Theo Marshall',
    category: 'Infrastructure',
    duration: '7 weeks',
    difficulty: 'Intermediate',
    rating: 4.8,
    price: 279,
    description: 'Master the principles of cloud-native architecture, scaling, and resilient systems.',
    modules: ['Core cloud services', 'Infrastructure as code', 'Security patterns', 'Scaling and observability'],
    benefits: ['Cost-aware architecture', 'Resilience design patterns', 'Industry-aligned labs'],
    requirements: ['Familiarity with software basics', 'Interest in infrastructure', 'Comfort with command-line patterns'],
    capacity: 30,
    enrolledCount: 22,
    semester: 'Spring 2026',
  },
];

function getUsers() {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  return raw ? JSON.parse(raw) : [];
}

function saveUsers(data) {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(data));
}

function normalizeRole(role) {
  const normalized = String(role || '').trim().toUpperCase().replace(/^ROLE_/, '');
  if (normalized === 'ADMIN' || normalized === 'STUDENT' || normalized === 'INSTRUCTOR') {
    return normalized;
  }
  return 'STUDENT';
}

function isAdminRole(role) {
  return normalizeRole(role) === 'ADMIN';
}

function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.currentUser);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed) return null;
    parsed.role = normalizeRole(parsed.role);
    return parsed;
  } catch (error) {
    localStorage.removeItem(STORAGE_KEYS.currentUser);
    return null;
  }
}

function saveCurrentUser(user) {
  if (user) {
    const safeUser = {
      ...user,
      role: normalizeRole(user.role),
    };
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(safeUser));
    return;
  }
  localStorage.removeItem(STORAGE_KEYS.currentUser);
}

function getCourses() {
  const raw = localStorage.getItem(STORAGE_KEYS.courses);
  return raw ? JSON.parse(raw) : defaultCourses;
}

function saveCourses(data) {
  localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(data));
}

function getEnrollments() {
  const raw = localStorage.getItem(STORAGE_KEYS.enrollments);
  return raw ? JSON.parse(raw) : [];
}

function saveEnrollments(data) {
  localStorage.setItem(STORAGE_KEYS.enrollments, JSON.stringify(data));
}

function getPayments() {
  const raw = localStorage.getItem(STORAGE_KEYS.payments);
  return raw ? JSON.parse(raw) : [];
}

function savePayments(data) {
  localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(data));
}

function getActivity() {
  const raw = localStorage.getItem(STORAGE_KEYS.activity);
  return raw ? JSON.parse(raw) : [];
}

function saveActivity(data) {
  localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(data));
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function initSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    const demoUsers = [
      {
        id: 'usr-001',
        fullName: 'Rajiv',
        username: 'Rajiv',
        email: 'rajiv@academiax.edu',
        password: 'Rajiv@01060',
        role: 'ADMIN',
      },
      {
        id: 'usr-002',
        fullName: 'Instructor Demo',
        username: 'instructor1',
        email: 'instructor1@eduflow.edu',
        password: 'password123',
        role: 'INSTRUCTOR',
      },
      {
        id: 'usr-003',
        fullName: 'Student Demo',
        username: 'student1',
        email: 'student1@eduflow.edu',
        password: 'password123',
        role: 'STUDENT',
      },
    ];
    saveUsers(demoUsers);
  }

  if (!localStorage.getItem(STORAGE_KEYS.courses)) {
    saveCourses(defaultCourses);
  }

  if (!localStorage.getItem(STORAGE_KEYS.enrollments)) {
    const demoEnrollment = {
      id: 'enr-demo-1',
      userId: 'usr-001',
      courseId: 1,
      title: 'Full-Stack Web Development',
      code: 'FSW-101',
      status: 'ACTIVE',
      progress: 68,
      enrolledAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 11).toISOString(),
    };
    saveEnrollments([demoEnrollment]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.payments)) {
    savePayments([
      {
        id: 'pay-demo-1',
        userId: 'usr-001',
        courseId: 1,
        amount: 249,
        method: 'Card',
        status: 'SUCCESS',
        reference: 'AX-24001',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 11).toISOString(),
      },
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.activity)) {
    saveActivity([
      { id: uid('act'), title: 'Enrolled in Full-Stack Web Development', date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 11).toISOString() },
      { id: uid('act'), title: 'Completed week 4 assignment', date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString() },
    ]);
  }
}

function toast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toastEl = document.createElement('div');
  toastEl.className = `toast ${type}`;
  toastEl.textContent = message;
  container.appendChild(toastEl);
  setTimeout(() => {
    toastEl.remove();
  }, 3200);
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value || 0));
}

function routeUserToDashboard(user) {
  const role = normalizeRole(user && user.role);
  if (isAdminRole(role)) {
    showPage('admin-page');
    return;
  }
  showPage('dashboard-page');
}

function showPage(target) {
  const pageIds = ['home', 'catalog', 'dashboard-page', 'payments-page', 'admin-page'];
  const resolvedTarget = pageIds.includes(target) ? target : 'home';
  const currentUser = getCurrentUser();

  if (resolvedTarget === 'admin-page' && currentUser && !isAdminRole(currentUser.role)) {
    toast('You do not have permission to access the Admin Dashboard.', 'error');
    showPage('dashboard-page');
    return;
  }

  document.querySelectorAll('.page').forEach((page) => {
    page.classList.toggle('active', page.id === resolvedTarget);
  });

  document.querySelectorAll('.nav-link').forEach((button) => {
    if (button.dataset.target === 'logout' || button.dataset.target === 'dashboard') {
      return;
    }
    button.classList.toggle('active', button.dataset.target === (resolvedTarget === 'catalog' ? 'catalog' : 'home'));
  });

  if (target === 'about') {
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      setTimeout(() => {
        aboutSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }
}

function updateAuthUI() {
  const currentUser = getCurrentUser();
  const loginButton = document.getElementById('login-trigger');
  const registerButton = document.getElementById('register-trigger');
  const heroLoginButton = document.getElementById('hero-login');
  const footerLogin = document.getElementById('footer-login');
  const dashboardNavBtn = document.getElementById('dashboard-nav-btn');
  const logoutNavBtn = document.getElementById('logout-nav-btn');

  if (currentUser) {
    if (loginButton) {
      loginButton.textContent = 'Dashboard';
      loginButton.hidden = false;
    }
    if (registerButton) {
      registerButton.textContent = 'Logout';
      registerButton.hidden = false;
    }
    if (heroLoginButton) heroLoginButton.textContent = 'Dashboard';
    if (footerLogin) footerLogin.textContent = 'Dashboard';
    if (dashboardNavBtn) dashboardNavBtn.hidden = false;
    if (logoutNavBtn) logoutNavBtn.hidden = false;
    return;
  }

  if (loginButton) {
    loginButton.textContent = 'Login';
    loginButton.hidden = false;
  }
  if (registerButton) {
    registerButton.textContent = 'Register';
    registerButton.hidden = false;
  }
  if (heroLoginButton) heroLoginButton.textContent = 'Get Started';
  if (footerLogin) footerLogin.textContent = 'Login';
  if (dashboardNavBtn) dashboardNavBtn.hidden = true;
  if (logoutNavBtn) logoutNavBtn.hidden = true;
}

function attachGlobalEvents() {
  document.querySelectorAll('.nav-link').forEach((button) => {
    button.addEventListener('click', () => {
      const target = button.dataset.target;

      if (target === 'logout') {
        logout();
        return;
      }

      if (target === 'dashboard') {
        const currentUser = getCurrentUser();
        if (!currentUser) {
          openAuthModal('login');
          return;
        }
        showPage('dashboard-page');
        return;
      }

      if (target === 'home' || target === 'catalog' || target === 'about') {
        if (target === 'about') {
          showPage('home');
          const aboutSection = document.getElementById('about');
          if (aboutSection) {
            setTimeout(() => aboutSection.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
          }
          return;
        }

        showPage(target);
        if (target === 'catalog') {
          setTimeout(() => document.getElementById('catalog-search')?.focus(), 50);
        }
        return;
      }

      const currentUser = getCurrentUser();
      if (!currentUser) {
        openAuthModal('login');
        return;
      }

      if (target === 'payments') {
        showPage('payments-page');
      }
      if (target === 'admin') {
        showPage('admin-page');
      }
    });
  });

  document.querySelectorAll('[data-scroll]').forEach((button) => {
    button.addEventListener('click', () => {
      const target = button.dataset.scroll;
      if (target === 'catalog') {
        showPage('catalog');
      }
    });
  });

  document.getElementById('login-trigger')?.addEventListener('click', () => {
    const user = getCurrentUser();
    if (user) {
      routeUserToDashboard(user);
      return;
    }
    openAuthModal('login');
  });

  document.getElementById('register-trigger')?.addEventListener('click', () => {
    const user = getCurrentUser();
    if (user) {
      logout();
      return;
    }
    openAuthModal('register');
  });

  document.getElementById('hero-login')?.addEventListener('click', () => {
    const user = getCurrentUser();
    if (user) {
      routeUserToDashboard(user);
      return;
    }
    openAuthModal('login');
  });

  document.getElementById('footer-login')?.addEventListener('click', (event) => {
    event.preventDefault();
    const user = getCurrentUser();
    if (user) {
      routeUserToDashboard(user);
      return;
    }
    openAuthModal('login');
  });

  document.getElementById('about-dashboard-btn')?.addEventListener('click', () => {
    const user = getCurrentUser();
    if (user) {
      routeUserToDashboard(user);
      return;
    }
    openAuthModal('login');
  });

  document.getElementById('support-btn')?.addEventListener('click', () => {
    window.location.href = 'mailto:support@eduflow.edu?subject=EduFlow%20Support';
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => logout());
  document.getElementById('success-ok')?.addEventListener('click', () => {
    closeModal('success-modal');
    const user = getCurrentUser();
    if (user && isAdminRole(user.role)) {
      showPage('admin-page');
      return;
    }
    showPage('dashboard-page');
  });

  document.getElementById('add-course-btn')?.addEventListener('click', () => addCoursePrompt());
}

function initApp() {
  initSeedData();
  updateAuthUI();
  attachGlobalEvents();
  bindAuthUI();
  bindCourseUI();
  bindDashboardUI();
  bindPaymentUI();
  renderFeaturedCourses();
  renderCatalog();
  renderDashboard();
  renderAdminDashboard();
  checkUserSession();
  showPage('home');
}

function checkUserSession() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  routeUserToDashboard(currentUser);
}

function logout() {
  saveCurrentUser(null);
  window.AcademiaX.state.profileEditing = false;
  showPage('home');
  updateAuthUI();
  renderDashboard();
  renderAdminDashboard();
  closeModal('auth-modal');
  closeModal('payment-modal');
  closeModal('course-modal');
  toast('You have been logged out.', 'success');
}

window.addEventListener('DOMContentLoaded', initApp);
