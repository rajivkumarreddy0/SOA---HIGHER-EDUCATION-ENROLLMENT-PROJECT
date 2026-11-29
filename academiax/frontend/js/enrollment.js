function enrollCourse(courseId) {
  const user = getCurrentUser();
  if (!user) {
    openAuthModal('login');
    return;
  }

  const course = getCourses().find((item) => item.id === courseId);
  if (!course) return;

  window.AcademiaX.state.pendingCourse = course;
  renderPaymentSummary(course);
  document.getElementById('payment-modal').classList.add('active');
}

function renderPaymentSummary(course) {
  const summary = document.getElementById('payment-summary');
  if (!summary || !course) return;

  summary.innerHTML = `
    <div class="row-spread">
      <div>
        <strong>${course.title}</strong>
        <div class="course-card-meta" style="margin-top:8px; justify-content:flex-start;">
          <span>${course.code}</span>
          <span>•</span>
          <span>${course.instructor}</span>
        </div>
      </div>
      <div class="price-tag">${formatMoney(course.price)}</div>
    </div>
    <div class="summary-row"><span>Tuition</span><strong>${formatMoney(course.price)}</strong></div>
    <div class="summary-row"><span>Convenience fee</span><strong>${formatMoney(0)}</strong></div>
    <div class="summary-row"><span>Total due</span><strong>${formatMoney(course.price)}</strong></div>
  `;
}

function getProfileData(user = getCurrentUser()) {
  if (!user) return null;

  const storedUser = getUsers().find((entry) => entry.id === user.id) || user;
  return {
    id: storedUser.id || user.id,
    fullName: storedUser.fullName || user.fullName || 'Student',
    email: storedUser.email || user.email || '',
    username: storedUser.username || user.username || '',
    role: storedUser.role || user.role || 'STUDENT',
    phone: storedUser.phone || 'Not provided',
    studentId: storedUser.studentId || `STD-${String(storedUser.id || user.id || '000').slice(-4)}`,
    department: storedUser.department || 'General Studies',
    program: storedUser.program || 'Undeclared',
    year: storedUser.year || 'Year 1',
    joinedAt: storedUser.joinedAt || new Date().toISOString(),
  };
}

function saveProfileData(profile) {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const users = getUsers();
  const userIndex = users.findIndex((entry) => entry.id === currentUser.id);
  const nextCurrentUser = {
    ...currentUser,
    ...profile,
    username: profile.username || currentUser.username,
    fullName: profile.fullName || currentUser.fullName,
    email: profile.email || currentUser.email,
    role: profile.role || currentUser.role,
  };

  if (userIndex >= 0) {
    users[userIndex] = {
      ...users[userIndex],
      ...profile,
      id: currentUser.id,
      username: profile.username || users[userIndex].username || currentUser.username,
      fullName: profile.fullName || users[userIndex].fullName || currentUser.fullName,
      email: profile.email || users[userIndex].email || currentUser.email,
      role: profile.role || users[userIndex].role || currentUser.role,
    };
    saveUsers(users);
  }

  saveCurrentUser(nextCurrentUser);
}

function getStudentEnrollments(user = getCurrentUser()) {
  if (!user) return [];
  return getEnrollments()
    .filter((entry) => entry.userId === user.id)
    .sort((a, b) => new Date(b.enrolledAt || 0) - new Date(a.enrolledAt || 0));
}

function getUserActivity(userId) {
  if (!userId) return [];
  return getActivity()
    .filter((item) => !item.userId || item.userId === userId)
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
}

function addDashboardActivity({ userId, title, description = '', type = 'info' }) {
  const items = getActivity();
  items.unshift({
    id: uid('act'),
    userId: userId || null,
    type,
    title,
    description,
    date: new Date().toISOString(),
  });
  saveActivity(items);
}

function getCourseProgressState(progress) {
  const normalized = Math.min(100, Math.max(0, Number(progress || 0)));

  if (normalized >= 100) {
    return { label: 'Completed', className: 'completed', progress: 100 };
  }
  if (normalized >= 40) {
    return { label: 'In Progress', className: 'in-progress', progress: normalized };
  }
  return { label: 'Enrolled', className: 'enrolled', progress: normalized };
}

function showOverview() {
  setDashboardSection('overview');
}

function showMyCourses() {
  setDashboardSection('my-courses');
}

function showActivity() {
  setDashboardSection('activity');
}

function showProfile() {
  setDashboardSection('profile');
}

function setDashboardSection(section) {
  document.querySelectorAll('.sidebar-link').forEach((button) => {
    button.classList.toggle('active', button.dataset.dashboard === section);
  });

  document.querySelectorAll('.dashboard-section-panel').forEach((panel) => {
    const isVisible = panel.dataset.section === section;
    panel.hidden = !isVisible;
    panel.classList.toggle('active', isVisible);
  });
}

function bindDashboardUI() {
  document.querySelectorAll('.sidebar-link').forEach((button) => {
    button.addEventListener('click', () => {
      setDashboardSection(button.dataset.dashboard);
      renderDashboard();
    });
  });

  document.querySelectorAll('[data-target="catalog"]').forEach((button) => {
    button.addEventListener('click', () => {
      showPage('catalog');
    });
  });
}

function bindProfileActions() {
  const editButton = document.getElementById('edit-profile-btn');
  editButton?.addEventListener('click', () => {
    window.AcademiaX.state.profileEditing = true;
    renderDashboard();
  });

  const cancelButton = document.getElementById('cancel-profile-edit');
  cancelButton?.addEventListener('click', () => {
    window.AcademiaX.state.profileEditing = false;
    renderDashboard();
  });

  const form = document.getElementById('profile-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();

    const fullName = document.getElementById('profile-full-name')?.value.trim();
    const email = document.getElementById('profile-email')?.value.trim();
    const phone = document.getElementById('profile-phone')?.value.trim();
    const department = document.getElementById('profile-department')?.value.trim();
    const program = document.getElementById('profile-program')?.value.trim();
    const year = document.getElementById('profile-year')?.value.trim();
    const studentId = document.getElementById('profile-student-id')?.value.trim();

    if (!fullName || !email) {
      toast('Please provide your name and email address.', 'error');
      return;
    }

    const profile = getProfileData();
    saveProfileData({
      ...profile,
      fullName,
      email,
      phone: phone || 'Not provided',
      department: department || profile.department,
      program: program || profile.program,
      year: year || profile.year,
      studentId: studentId || profile.studentId,
    });

    window.AcademiaX.state.profileEditing = false;
    renderDashboard();
    toast('Profile updated successfully.', 'success');
  });

  document.querySelectorAll('[data-course-action="continue"]').forEach((button) => {
    button.addEventListener('click', () => {
      const courseId = Number(button.dataset.courseId);
      openCourseDetail(courseId);
    });
  });

  document.querySelectorAll('[data-course-action="details"]').forEach((button) => {
    button.addEventListener('click', () => {
      const courseId = Number(button.dataset.courseId);
      openCourseDetail(courseId);
    });
  });
}

function renderDashboard() {
  const user = getCurrentUser();
  const dashboardName = document.getElementById('dashboard-name');
  const avatar = document.getElementById('dashboard-avatar');
  const metrics = document.getElementById('dashboard-metrics');
  const list = document.getElementById('student-course-list');
  const overviewList = document.getElementById('overview-course-list');
  const activity = document.getElementById('activity-list');
  const profileBox = document.getElementById('profile-box');

  if (!dashboardName || !metrics || !list || !activity || !profileBox) return;

  if (!user) {
    dashboardName.textContent = 'Guest';
    avatar.textContent = 'G';
    metrics.innerHTML = '';
    list.innerHTML = '';
    overviewList.innerHTML = '';
    activity.innerHTML = '';
    profileBox.innerHTML = '';
    return;
  }

  const profile = getProfileData(user);
  const enrollments = getStudentEnrollments(user);
  const completedCount = enrollments.filter((entry) => Number(entry.progress || 0) >= 100).length;
  const averageProgress = enrollments.length
    ? Math.round(enrollments.reduce((sum, item) => sum + Number(item.progress || 0), 0) / enrollments.length)
    : 0;
  const learningStreak = Math.max(1, Math.min(30, enrollments.length + 3));

  dashboardName.textContent = profile.fullName;
  avatar.textContent = profile.fullName.charAt(0).toUpperCase();

  const section = document.querySelector('.sidebar-link.active')?.dataset.dashboard || 'overview';
  setDashboardSection(section);

  metrics.innerHTML = `
    <div class="metric-card glow-card">
      <div class="value">${enrollments.length}</div>
      <div class="label">Total enrolled courses</div>
    </div>
    <div class="metric-card glow-card">
      <div class="value">${completedCount}</div>
      <div class="label">Completed courses</div>
    </div>
    <div class="metric-card glow-card">
      <div class="value">${averageProgress}%</div>
      <div class="label">Overall progress</div>
    </div>
    <div class="metric-card glow-card">
      <div class="value">${learningStreak}</div>
      <div class="label">Learning streak</div>
    </div>
  `;

  const renderCourseCard = (enrollment, compact = false) => {
    const course = getCourses().find((item) => item.id === enrollment.courseId) || null;
    const progressValue = Math.min(100, Math.max(0, Number(enrollment.progress || 0)));
    const status = getCourseProgressState(progressValue);
    const label = compact ? 'Continue Learning' : 'Continue Learning';

    return `
      <div class="course-dashboard-card">
        <div class="course-dashboard-top">
          <div>
            <strong>${enrollment.title || course?.title || 'Course'}</strong>
            <div class="course-dashboard-meta">
              <span>${course?.code || enrollment.code || 'N/A'}</span>
              <span>•</span>
              <span>${course?.category || 'Learning'}</span>
              <span>•</span>
              <span>${course?.instructor || 'Instructor'}</span>
            </div>
          </div>
          <span class="status-pill ${status.className}">${status.label}</span>
        </div>

        <div class="course-dashboard-body">
          <div class="progress-top">
            <span>${progressValue}% complete</span>
            <span>${new Date(enrollment.enrolledAt || Date.now()).toLocaleDateString()}</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${progressValue}%"></div></div>
          <div class="course-dashboard-actions">
            <button class="btn btn-primary btn-small" data-course-action="continue" data-course-id="${enrollment.courseId}">${label}</button>
            <button class="btn btn-ghost btn-small" data-course-action="details" data-course-id="${enrollment.courseId}">View Details</button>
          </div>
        </div>
      </div>
    `;
  };

  if (!enrollments.length) {
    const emptyMarkup = `
      <div class="empty-state glow-card">
        <div class="glyph">◎</div>
        <p>No courses enrolled yet. Browse the course catalog to start learning.</p>
        <button class="btn btn-primary btn-small" data-target="catalog">Browse Courses</button>
      </div>
    `;
    list.innerHTML = emptyMarkup;
    overviewList.innerHTML = emptyMarkup;
  } else {
    list.innerHTML = enrollments.map((enrollment) => renderCourseCard(enrollment, false)).join('');
    overviewList.innerHTML = enrollments.slice(0, 3).map((enrollment) => renderCourseCard(enrollment, true)).join('');
  }

  const activityItems = getUserActivity(user.id);
  if (!activityItems.length) {
    activity.innerHTML = `
      <li class="empty-state">
        <div class="glyph">◎</div>
        <p>No recent activity.</p>
      </li>
    `;
  } else {
    activity.innerHTML = activityItems
      .slice(0, 8)
      .map((item) => {
        const icon = item.type === 'login' ? '↗' : item.type === 'payment' ? '✓' : item.type === 'completion' ? '★' : '•';
        const description = item.description || 'Activity recorded';
        return `
          <li>
            <div class="activity-icon">${icon}</div>
            <div class="activity-copy">
              <span class="activity-title">${item.title}</span>
              <span class="activity-description">${description}</span>
              <span class="activity-date">${new Date(item.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
          </li>
        `;
      })
      .join('');
  }

  if (window.AcademiaX.state.profileEditing) {
    profileBox.innerHTML = `
      <form id="profile-form" class="profile-form">
        <div class="profile-form-grid">
          <div class="field">
            <label for="profile-full-name">Full name</label>
            <input id="profile-full-name" value="${profile.fullName}" required />
          </div>
          <div class="field">
            <label for="profile-email">Email</label>
            <input id="profile-email" type="email" value="${profile.email}" required />
          </div>
          <div class="field">
            <label for="profile-phone">Phone</label>
            <input id="profile-phone" value="${profile.phone === 'Not provided' ? '' : profile.phone}" placeholder="000-000-0000" />
          </div>
          <div class="field">
            <label for="profile-student-id">Student ID</label>
            <input id="profile-student-id" value="${profile.studentId}" />
          </div>
          <div class="field">
            <label for="profile-department">Department</label>
            <input id="profile-department" value="${profile.department}" />
          </div>
          <div class="field">
            <label for="profile-program">Program</label>
            <input id="profile-program" value="${profile.program}" />
          </div>
          <div class="field">
            <label for="profile-year">Year</label>
            <input id="profile-year" value="${profile.year}" />
          </div>
          <div class="field">
            <label for="profile-joined">Joined</label>
            <input id="profile-joined" value="${new Date(profile.joinedAt).toLocaleDateString()}" disabled />
          </div>
        </div>
        <div class="profile-actions">
          <button type="button" class="btn btn-ghost" id="cancel-profile-edit">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    `;
  } else {
    profileBox.innerHTML = `
      <div class="profile-summary">
        <div class="profile-row"><span>Name</span><strong>${profile.fullName}</strong></div>
        <div class="profile-row"><span>Email</span><strong>${profile.email}</strong></div>
        <div class="profile-row"><span>Student ID</span><strong>${profile.studentId}</strong></div>
        <div class="profile-row"><span>Phone</span><strong>${profile.phone}</strong></div>
        <div class="profile-row"><span>Department</span><strong>${profile.department}</strong></div>
        <div class="profile-row"><span>Program</span><strong>${profile.program}</strong></div>
        <div class="profile-row"><span>Year</span><strong>${profile.year}</strong></div>
        <div class="profile-row"><span>Joined</span><strong>${new Date(profile.joinedAt).toLocaleDateString()}</strong></div>
        <div class="profile-actions">
          <button class="btn btn-primary btn-small" id="edit-profile-btn">Edit Profile</button>
        </div>
      </div>
    `;
  }

  bindProfileActions();
}

function renderAdminDashboard() {
  const adminMetrics = document.getElementById('admin-metrics');
  const courseTable = document.getElementById('admin-course-table');
  const adminSummary = document.getElementById('admin-summary');

  if (!adminMetrics || !courseTable || !adminSummary) return;

  const users = getUsers();
  const courses = getCourses();
  const enrollments = getEnrollments();
  const payments = getPayments();
  const revenue = payments
    .filter((payment) => payment.status === 'SUCCESS')
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  adminMetrics.innerHTML = `
    <div class="metric-card glow-card">
      <div class="value">${users.filter((user) => user.role === 'STUDENT').length}</div>
      <div class="label">Total students</div>
    </div>
    <div class="metric-card glow-card">
      <div class="value">${courses.length}</div>
      <div class="label">Total courses</div>
    </div>
    <div class="metric-card glow-card">
      <div class="value">${enrollments.length}</div>
      <div class="label">Enrollments</div>
    </div>
    <div class="metric-card glow-card">
      <div class="value">${formatMoney(revenue)}</div>
      <div class="label">Revenue</div>
    </div>
  `;

  courseTable.innerHTML = `
    <ul class="table-list">
      ${courses
        .map(
          (course) => `
            <li class="table-item">
              <div>
                <strong>${course.title}</strong>
                <div class="activity-date">${course.instructor}</div>
              </div>
              <span class="summary-pill">${course.category}</span>
              <span class="summary-pill">${course.difficulty}</span>
              <div class="table-actions">
                <button class="btn btn-ghost btn-small" data-admin-action="edit" data-course-id="${course.id}">Edit</button>
                <button class="btn btn-danger btn-small" data-admin-action="delete" data-course-id="${course.id}">Delete</button>
              </div>
            </li>
          `
        )
        .join('')}
    </ul>
  `;

  adminSummary.innerHTML = `
    <div class="profile-box">
      <div class="profile-row"><span>Student count</span><strong>${users.filter((user) => user.role === 'STUDENT').length}</strong></div>
      <div class="profile-row"><span>Instructor count</span><strong>${users.filter((user) => user.role === 'INSTRUCTOR').length}</strong></div>
      <div class="profile-row"><span>Average course price</span><strong>${formatMoney(courses.reduce((sum, course) => sum + Number(course.price || 0), 0) / courses.length)}</strong></div>
      <div class="profile-row"><span>Active schedule</span><strong>Spring 2026</strong></div>
    </div>
  `;

  document.querySelectorAll('[data-admin-action="delete"]').forEach((button) => {
    button.addEventListener('click', () => {
      const courseId = Number(button.dataset.courseId);
      const course = getCourses().find((item) => item.id === courseId);
      if (!course) return;

      const nextCourses = getCourses().filter((item) => item.id !== courseId);
      saveCourses(nextCourses);
      renderAdminDashboard();
      renderCatalog();
      renderFeaturedCourses();
      toast(`${course.title} was removed from the catalog.`, 'success');
    });
  });

  document.querySelectorAll('[data-admin-action="edit"]').forEach((button) => {
    button.addEventListener('click', () => {
      const courseId = Number(button.dataset.courseId);
      const course = getCourses().find((item) => item.id === courseId);
      if (!course) return;
      const updatedTitle = window.prompt('Update course title', course.title);
      if (!updatedTitle) return;

      const courses = getCourses().map((item) => item.id === courseId ? { ...item, title: updatedTitle } : item);
      saveCourses(courses);
      renderAdminDashboard();
      renderCatalog();
      renderFeaturedCourses();
      toast('Course updated successfully.', 'success');
    });
  });
}

function addCoursePrompt() {
  const title = window.prompt('Course title');
  if (!title) return;

  const code = window.prompt('Course code', 'NEW-101');
  const category = window.prompt('Category', 'Development');
  const instructor = window.prompt('Instructor name', 'New Mentor');
  const price = Number(window.prompt('Price', '199') || 199);

  const courses = getCourses();
  const newCourse = {
    id: Date.now(),
    code: code || `NEW-${courses.length + 1}`,
    title,
    instructor: instructor || 'New Mentor',
    category: category || 'Development',
    duration: '6 weeks',
    difficulty: 'Beginner',
    rating: 4.6,
    price,
    description: 'Fresh learning experience designed for focused practice and hands-on growth.',
    modules: ['Core learning path', 'Applied practice', 'Milestone review'],
    benefits: ['Practical outcomes', 'Structured curriculum', 'Mentor support'],
    requirements: ['No prior experience required', 'Regular learning schedule'],
    capacity: 30,
    enrolledCount: 0,
    semester: 'Spring 2026',
  };

  courses.push(newCourse);
  saveCourses(courses);
  renderAdminDashboard();
  renderCatalog();
  renderFeaturedCourses();
  toast(`${title} was added to the catalog.`, 'success');
}

window.renderDashboard = renderDashboard;
window.renderAdminDashboard = renderAdminDashboard;
window.addCoursePrompt = addCoursePrompt;
