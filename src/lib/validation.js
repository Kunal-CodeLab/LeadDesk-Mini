// Server-side & Client-side Validation Helper

const ALLOWED_BUDGETS = [
  "Under $2,500",
  "$2,500 - $5,000",
  "$5,000 - $10,000",
  "$10,000+"
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLeadForm({ name, email, budget, message }) {
  const errors = {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.name = "Full name must be at least 2 characters.";
  } else if (name.trim().length > 100) {
    errors.name = "Full name cannot exceed 100 characters.";
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!budget || !ALLOWED_BUDGETS.includes(budget)) {
    errors.budget = "Please select a valid budget range.";
  }

  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    errors.message = "Project message must be at least 10 characters.";
  } else if (message.trim().length > 1500) {
    errors.message = "Message cannot exceed 1500 characters.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validateLoginForm({ email, password }) {
  const errors = {};

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = "Valid admin email is required.";
  }

  if (!password || typeof password !== 'string' || password.length === 0) {
    errors.password = "Password is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

module.exports = {
  ALLOWED_BUDGETS,
  validateLeadForm,
  validateLoginForm
};
