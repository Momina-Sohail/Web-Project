const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginForm({ email, password }) {
  const errors = {};
  const trimmedEmail = (email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Work email is required.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address (e.g. name@company.com).';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateTicketForm({ subject, priority, description, clientId }) {
  const errors = {};
  const cleanSubject = (subject || '').trim();
  const cleanDescription = (description || '').trim();

  if (!clientId) {
    errors.clientId = 'Please select a client organization.';
  }

  if (!cleanSubject) {
    errors.subject = 'Ticket subject is required.';
  } else if (cleanSubject.length < 5) {
    errors.subject = 'Subject must be at least 5 characters.';
  }

  if (!['P1', 'P2', 'P3', 'P4'].includes(priority)) {
    errors.priority = 'Select a valid priority tier (Low, Medium, High, or Critical).';
  }

  if (!cleanDescription) {
    errors.description = 'Impact description is required.';
  } else if (cleanDescription.length < 15) {
    errors.description = 'Please provide at least 15 characters describing the impact.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateClientForm({ name, industry, tier, goLiveTarget }) {
  const errors = {};
  if (!(name || '').trim() || name.trim().length < 2) {
    errors.name = 'Client organization name is required.';
  }
  if (!(industry || '').trim()) {
    errors.industry = 'Industry is required.';
  }
  if (!['Growth', 'Enterprise'].includes(tier)) {
    errors.tier = 'Select a valid plan tier.';
  }
  if (!goLiveTarget) {
    errors.goLiveTarget = 'Target go-live date is required.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
