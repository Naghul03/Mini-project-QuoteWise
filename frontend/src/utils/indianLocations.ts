export const INDIAN_STATES_CITIES: Record<string, string[]> = {
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
  Telangana: ['Hyderabad', 'Warangal'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
  Kerala: ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
  Delhi: ['New Delhi'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara'],
  'West Bengal': ['Kolkata', 'Siliguri'],
  Rajasthan: ['Jaipur', 'Udaipur'],
  'Uttar Pradesh': ['Noida', 'Lucknow', 'Kanpur'],
  Haryana: ['Gurugram', 'Faridabad'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada'],
};

export const INDIAN_STATES = Object.keys(INDIAN_STATES_CITIES);

export const ALL_INDIAN_CITIES = Array.from(
  new Set(Object.values(INDIAN_STATES_CITIES).flat())
).sort();

export function isValidIndianPhone(phone: string): boolean {
  if (!phone.trim()) return true; // optional
  return /^(\+91[-\s]?)?[6-9]\d{9}$/.test(phone.replace(/\s+/g, ''));
}

export function isValidIndianPin(pin: string): boolean {
  if (!pin.trim()) return true; // optional
  return /^[1-9][0-9]{5}$/.test(pin.trim());
}

export function isValidGstinOptional(gstin: string): boolean {
  if (!gstin.trim()) return true; // optional
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
    gstin.trim().toUpperCase()
  );
}
