export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

export const validatePassword = (password) => {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
};

export const validatePhone = (phone) => {
  if (!phone) return true;
  const re = /^[0-9]{10}$/;
  return re.test(phone);
};

export const validateCGPA = (cgpa, maxCgpa = 10) => {
  const cgpaNum = parseFloat(cgpa);
  if (isNaN(cgpaNum)) {
    return 'CGPA must be a number';
  }
  if (cgpaNum < 0 || cgpaNum > maxCgpa) {
    return `CGPA must be between 0 and ${maxCgpa}`;
  }
  return null;
};

export const validatePercentage = (percentage) => {
  const percentNum = parseFloat(percentage);
  if (isNaN(percentNum)) {
    return 'Percentage must be a number';
  }
  if (percentNum < 0 || percentNum > 100) {
    return 'Percentage must be between 0 and 100';
  }
  return null;
};