function bindPaymentUI() {
  const form = document.getElementById('payment-form');
  const closeButton = document.getElementById('close-payment-modal');
  const paymentMethods = document.querySelectorAll('.payment-method');
  const cardNumber = document.getElementById('card-number');
  const expiry = document.getElementById('card-expiry');

  closeButton?.addEventListener('click', () => closeModal('payment-modal'));

  paymentMethods.forEach((button) => {
    button.addEventListener('click', () => {
      paymentMethods.forEach((item) => item.classList.toggle('active', item === button));
      window.AcademiaX.state.currentPaymentMethod = button.dataset.method;
      const upiField = document.getElementById('upi-field');
      if (button.dataset.method === 'UPI') {
        upiField.style.display = 'block';
        document.getElementById('card-number').closest('.field').style.display = 'none';
        document.getElementById('card-expiry').closest('.field').parentElement.style.display = 'none';
      } else {
        upiField.style.display = 'none';
        document.getElementById('card-number').closest('.field').style.display = 'block';
        document.getElementById('card-expiry').closest('.field').parentElement.style.display = 'grid';
      }
    });
  });

  cardNumber?.addEventListener('input', () => {
    const digits = cardNumber.value.replace(/\D+/g, '').slice(0, 16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    cardNumber.value = formatted;
  });

  expiry?.addEventListener('input', () => {
    const digits = expiry.value.replace(/\D+/g, '').slice(0, 4);
    if (digits.length >= 3) {
      expiry.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
      return;
    }
    expiry.value = digits;
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();

    const user = getCurrentUser();
    const course = window.AcademiaX.state.pendingCourse;

    if (!user || !course) {
      toast('Please select a course before payment.', 'error');
      return;
    }

    const method = window.AcademiaX.state.currentPaymentMethod;
    const requiredName = document.getElementById('card-name').value.trim();
    const cardNumberValue = document.getElementById('card-number').value.trim();
    const expiryValue = document.getElementById('card-expiry').value.trim();
    const cvcValue = document.getElementById('card-cvc').value.trim();
    const upiValue = document.getElementById('upi-id')?.value.trim();

    if (method === 'Card') {
      if (!requiredName || !cardNumberValue || !expiryValue || !cvcValue) {
        toast('Please provide valid payment details.', 'error');
        return;
      }
    }

    if (method === 'UPI' && !upiValue) {
      toast('Please provide a valid UPI ID.', 'error');
      return;
    }

    const enrollmentId = uid('enr');
    const newEnrollment = {
      id: enrollmentId,
      userId: user.id,
      courseId: course.id,
      title: course.title,
      code: course.code,
      status: 'ACTIVE',
      progress: 12,
      enrolledAt: new Date().toISOString(),
    };

    const enrollments = getEnrollments();
    enrollments.push(newEnrollment);
    saveEnrollments(enrollments);

    const payments = getPayments();
    payments.push({
      id: uid('pay'),
      userId: user.id,
      courseId: course.id,
      amount: course.price,
      method,
      status: 'SUCCESS',
      reference: `AX-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    });
    savePayments(payments);

    const activity = getActivity();
    activity.unshift({
      id: uid('act'),
      userId: user.id,
      type: 'enrollment',
      title: `Enrolled in ${course.title}`,
      description: `You enrolled in ${course.title}.`,
      date: new Date().toISOString(),
    });
    saveActivity(activity);

    closeModal('payment-modal');
    form.reset();
    renderDashboard();
    document.getElementById('success-modal').classList.add('active');
    toast('Payment successful. Your course has been added to your dashboard.', 'success');
  });
}

window.renderPaymentSummary = renderPaymentSummary;
window.bindPaymentUI = bindPaymentUI;
