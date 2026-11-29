function renderFeaturedCourses() {
  const container = document.getElementById('featured-courses');
  const courses = getCourses().slice(0, 3);

  container.innerHTML = courses
    .map(
      (course) => `
        <article class="course-card">
          <div class="course-card-header">
            <span class="course-meta-tag">${course.category}</span>
            <span class="price-tag">${formatMoney(course.price)}</span>
          </div>

          <div class="course-card-meta">
            <span>${course.duration}</span>
            <span>•</span>
            <span>${course.difficulty}</span>
          </div>

          <h3>${course.title}</h3>
          <p>${course.description}</p>
          <div class="instructor">Instructor: ${course.instructor}</div>

          <div class="course-card-actions">
            <button class="btn btn-ghost btn-small" data-course-id="${course.id}" data-action="details">View details</button>
            <button class="btn btn-primary btn-small" data-course-id="${course.id}" data-action="enroll">Enroll now</button>
          </div>
        </article>
      `
    )
    .join('');

  bindCourseActionButtons();
}

function renderCatalog() {
  const container = document.getElementById('catalog-grid');
  const query = document.getElementById('catalog-search')?.value.trim().toLowerCase() || '';
  const category = document.getElementById('category-filter')?.value || 'all';
  const difficulty = document.getElementById('difficulty-filter')?.value || 'all';
  const sort = document.getElementById('sort-filter')?.value || 'featured';

  let courses = [...getCourses()];

  if (query) {
    courses = courses.filter((course) => {
      return [course.title, course.instructor, course.category, course.code]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }

  if (category !== 'all') {
    courses = courses.filter((course) => course.category === category);
  }

  if (difficulty !== 'all') {
    courses = courses.filter((course) => course.difficulty === difficulty);
  }

  if (sort === 'price-low') {
    courses.sort((a, b) => a.price - b.price);
  }
  if (sort === 'price-high') {
    courses.sort((a, b) => b.price - a.price);
  }
  if (sort === 'rating') {
    courses.sort((a, b) => b.rating - a.rating);
  }
  if (sort === 'duration') {
    courses.sort((a, b) => {
      const parseDuration = (value) => {
        const match = String(value).match(/(\d+)/);
        return match ? Number(match[1]) : 0;
      };
      return parseDuration(a.duration) - parseDuration(b.duration);
    });
  }

  const categoryOptions = [...new Set(getCourses().map((course) => course.category))];
  const categoryFilter = document.getElementById('category-filter');
  if (categoryFilter && categoryFilter.options.length <= 1) {
    categoryOptions.forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      categoryFilter.appendChild(option);
    });
  }

  container.innerHTML = courses.length
    ? courses
        .map(
          (course) => `
            <article class="course-card">
              <div class="course-card-header">
                <span class="course-meta-tag">${course.code}</span>
                <span class="price-tag">${formatMoney(course.price)}</span>
              </div>

              <div class="course-card-meta">
                <span>${course.category}</span>
                <span>•</span>
                <span>${course.duration}</span>
              </div>

              <h3>${course.title}</h3>
              <div class="instructor">${course.instructor}</div>
              <p>${course.description}</p>

              <div class="course-details">
                <span class="detail-pill">★ ${course.rating}</span>
                <span class="detail-pill">${course.difficulty}</span>
              </div>

              <div class="course-card-actions">
                <button class="btn btn-ghost btn-small" data-course-id="${course.id}" data-action="details">Details</button>
                <button class="btn btn-primary btn-small" data-course-id="${course.id}" data-action="enroll">Enroll</button>
              </div>
            </article>
          `
        )
        .join('')
    : `<div class="course-card"><h3>No courses found</h3><p>Try another search or category filter.</p></div>`;

  bindCourseActionButtons();
}

function bindCourseActionButtons() {
  const currentUser = getCurrentUser();

  document.querySelectorAll('[data-action="details"]').forEach((button) => {
    button.addEventListener('click', () => openCourseDetail(Number(button.dataset.courseId)));
  });

  document.querySelectorAll('[data-action="enroll"]').forEach((button) => {
    const courseId = Number(button.dataset.courseId);
    const isEnrolled = currentUser && getEnrollments().some((entry) => entry.userId === currentUser.id && entry.courseId === courseId);
    if (isEnrolled) {
      button.textContent = 'Continue';
      button.classList.remove('btn-primary');
      button.classList.add('btn-secondary');
      button.setAttribute('data-action', 'continue');
      button.removeEventListener('click', () => {});
    }

    button.addEventListener('click', () => {
      if (currentUser && getEnrollments().some((entry) => entry.userId === currentUser.id && entry.courseId === courseId)) {
        openCourseDetail(courseId);
        return;
      }
      enrollCourse(courseId);
    });
  });

  document.querySelectorAll('[data-action="continue"]').forEach((button) => {
    button.addEventListener('click', () => openCourseDetail(Number(button.dataset.courseId)));
  });
}

function bindCourseUI() {
  const search = document.getElementById('catalog-search');
  const categoryFilter = document.getElementById('category-filter');
  const difficultyFilter = document.getElementById('difficulty-filter');
  const sortFilter = document.getElementById('sort-filter');

  search?.addEventListener('input', renderCatalog);
  categoryFilter?.addEventListener('change', renderCatalog);
  difficultyFilter?.addEventListener('change', renderCatalog);
  sortFilter?.addEventListener('change', renderCatalog);

  document.getElementById('close-course-modal')?.addEventListener('click', () => closeModal('course-modal'));
}

function openCourseDetail(courseId) {
  const course = getCourses().find((item) => item.id === courseId);
  if (!course) return;

  const content = document.getElementById('course-detail-content');
  content.innerHTML = `
    <div class="course-detail-main">
      <div class="course-detail-copy">
        <div class="course-detail-header">
          <span class="course-meta-tag">${course.code}</span>
          <span class="detail-pill">⭐ ${course.rating}</span>
        </div>
        <h3>${course.title}</h3>
        <p>${course.description}</p>

        <div class="detail-list">
          <div class="detail-item"><strong>Instructor</strong><span>${course.instructor}</span></div>
          <div class="detail-item"><strong>Duration</strong><span>${course.duration}</span></div>
          <div class="detail-item"><strong>Difficulty</strong><span>${course.difficulty}</span></div>
          <div class="detail-item"><strong>Category</strong><span>${course.category}</span></div>
        </div>

        <h4>Curriculum</h4>
        <ul class="module-list">
          ${course.modules.map((module) => `<li>${module}</li>`).join('')}
        </ul>

        <h4>Benefits</h4>
        <ul class="course-benefit-list">
          ${course.benefits.map((benefit) => `<li>${benefit}</li>`).join('')}
        </ul>

        <h4>Requirements</h4>
        <ul class="requirement-list">
          ${course.requirements.map((requirement) => `<li>${requirement}</li>`).join('')}
        </ul>
      </div>
    </div>

    <aside class="course-detail-aside">
      <div class="summary-info">
        <span class="eyebrow">Enrollment</span>
        <div class="amount">${formatMoney(course.price)}</div>
      </div>

      <div class="summary-row"><span>Schedule</span><strong>${course.semester}</strong></div>
      <div class="summary-row"><span>Seats left</span><strong>${Math.max(0, course.capacity - course.enrolledCount)}</strong></div>
      <div class="summary-row"><span>Enrollment cap</span><strong>${course.capacity}</strong></div>

      <button class="btn btn-primary btn-block" data-course-id="${course.id}" data-action="enroll-detail" style="margin-top:18px;">Enroll now</button>
    </aside>
  `;

  const enrollButton = document.querySelector('[data-action="enroll-detail"]');
  enrollButton?.addEventListener('click', () => enrollCourse(course.id));

  document.getElementById('course-modal').classList.add('active');
}

window.renderCatalog = renderCatalog;
window.renderFeaturedCourses = renderFeaturedCourses;
