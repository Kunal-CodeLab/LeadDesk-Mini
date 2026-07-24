// Public Lead Capture Form Controller

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('leadForm');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const budgetSelect = document.getElementById('budget');
  const messageInput = document.getElementById('message');
  const submitBtn = document.getElementById('submitBtn');
  const toastBox = document.getElementById('toastBox');
  const demoFillBtn = document.getElementById('demoFillBtn');
  const charCounter = document.getElementById('charCounter');

  const errors = {
    name: document.getElementById('nameError'),
    email: document.getElementById('emailError'),
    budget: document.getElementById('budgetError'),
    message: document.getElementById('messageError')
  };

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Character Counter Update
  if (messageInput && charCounter) {
    messageInput.addEventListener('input', () => {
      const len = messageInput.value.length;
      charCounter.textContent = `${len} / 1500`;
      if (len >= 1400) {
        charCounter.style.color = 'var(--accent-amber)';
      } else {
        charCounter.style.color = 'var(--text-subtle)';
      }
    });
  }

  // Auto-fill Demo Data Handler
  if (demoFillBtn) {
    demoFillBtn.addEventListener('click', () => {
      const sampleNames = ["Liam Carter", "Emma Watson", "Nathan Drake", "Sophia Bennett"];
      const sampleCompanies = ["apexcommerce.io", "velvetvogue.co", "lumoshealth.com", "urbanthreads.store"];
      const sampleBudgets = ["$2,500 - $5,000", "$5,000 - $10,000", "$10,000+"];
      const sampleMessages = [
        "We are looking for a complete Liquid theme overhaul with custom collection filters and sub-2s page speed.",
        "Need custom headless Shopify migration with Klaviyo and ERP integrations for our fashion brand.",
        "Require conversion rate audit and high-converting PDP product page design customization."
      ];

      const idx = Math.floor(Math.random() * sampleNames.length);
      nameInput.value = sampleNames[idx];
      emailInput.value = sampleNames[idx].toLowerCase().replace(' ', '.') + '@' + sampleCompanies[idx];
      budgetSelect.value = sampleBudgets[idx % sampleBudgets.length];
      messageInput.value = sampleMessages[idx % sampleMessages.length];

      if (charCounter) charCounter.textContent = `${messageInput.value.length} / 1500`;
      clearErrors();
    });
  }

  function clearErrors() {
    Object.keys(errors).forEach(key => {
      if (errors[key]) errors[key].textContent = '';
    });
    [nameInput, emailInput, budgetSelect, messageInput].forEach(el => {
      if (el) el.classList.remove('is-invalid');
    });
  }

  function validate() {
    clearErrors();
    let isValid = true;

    // Name validation
    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      errors.name.textContent = 'Please enter your full name (at least 2 characters).';
      nameInput.classList.add('is-invalid');
      isValid = false;
    }

    // Email validation
    if (!emailInput.value.trim() || !EMAIL_REGEX.test(emailInput.value.trim())) {
      errors.email.textContent = 'Please enter a valid business email address.';
      emailInput.classList.add('is-invalid');
      isValid = false;
    }

    // Budget validation
    if (!budgetSelect.value) {
      errors.budget.textContent = 'Please select a project budget range.';
      budgetSelect.classList.add('is-invalid');
      isValid = false;
    }

    // Message validation
    if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
      errors.message.textContent = 'Please provide project details (at least 10 characters).';
      messageInput.classList.add('is-invalid');
      isValid = false;
    }

    return isValid;
  }

  // Real-time input error clearing
  [nameInput, emailInput, budgetSelect, messageInput].forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      const errEl = document.getElementById(`${input.id}Error`);
      if (errEl) errEl.textContent = '';
    });
  });

  // Form submission handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validate()) return;

    // UI Loading state
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Submitting...';

    const payload = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      budget: budgetSelect.value,
      message: messageInput.value.trim()
    };

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Success Toast
        toastBox.style.display = 'block';
        form.reset();
        if (charCounter) charCounter.textContent = '0 / 1500';

        setTimeout(() => {
          toastBox.style.display = 'none';
        }, 8000);
      } else {
        // Handle server-side validation error map
        if (data.errors) {
          Object.keys(data.errors).forEach(key => {
            const errEl = errors[key];
            const inputEl = document.getElementById(key);
            if (errEl && inputEl) {
              errEl.textContent = data.errors[key];
              inputEl.classList.add('is-invalid');
            }
          });
        } else {
          alert(data.error || 'Failed to submit inquiry. Please try again.');
        }
      }
    } catch (err) {
      console.error('Submission network error:', err);
      alert('Network error. Please check your connection and try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = 'Submit Inquiry';
    }
  });
});
