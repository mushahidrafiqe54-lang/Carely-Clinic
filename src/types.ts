export type PageId =
  | 'home'
  | 'about'
  | 'services'
  | 'medicines'
  | 'videos'
  | 'appointments'
  | 'clinic'
  | 'reviews'
  | 'blog'
  | 'ai'
  | 'contact'
  | 'login'
  | 'admin';

export type AdminSectionId =
  | 'dashboard'
  | 'appointments'
  | 'services'
  | 'medicines'
  | 'videos'
  | 'about'
  | 'clinic'
  | 'reviews'
  | 'blog'
  | 'contact'
  | 'logins';

export interface HomeContent {
  tagline: string;
  headlineTop: string;
  headlineAccent: string;
  headlineBottom: string;
  subtext: string;
  happyPatientsCount: string;
  yearsOfCare: string;
  nextAvailableTime: string;
  introTitle: string;
  introDescription: string;
}

export interface ClinicHoliday {
  id: string;
  date: string;
  reason: string;
}

export interface ClinicContactInfo {
  name: string;
  phoneDisplay: string;
  phoneHref: string;
  landlineDisplay: string;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  address: string;
  shortAddress: string;
  mapsUrl: string;
  directionsUrl: string;
  mapEmbedCode: string;
  hours: { day: string; time: string }[];
  holidays: ClinicHoliday[];
}

export interface Doctor {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experienceYears: number;
  qualifications: string[];
  education: string[];
  languages: string[];
  intro: string;
  philosophy: string;
  image: string;
  availability: string;
  fee: string;
  initials: string;
  isLead?: boolean;
  serviceIds: string[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  qualification: string;
  experienceYears: number;
  shift: string;
  bio: string;
  initials: string;
}

export interface MedicineItem {
  id: string;
  name: string;
  category: 'Pain & Fever' | 'Heart & BP' | 'Allergy' | 'Vitamins' | 'Stomach';
  form: 'Tablet' | 'Capsule' | 'Softgel';
  strength: string;
  packSize: string;
  price: string;
  usage: string;
  prescription: 'OTC' | 'Prescription';
  image: string;
  hidden?: boolean;
}

export interface SyrupBottleItem {
  id: string;
  name: string;
  purpose: string;
  volume: string;
  ageGroup: string;
  flavor: string;
  price: string;
  dosageNote: string;
  bottleTone: 'pine' | 'sage' | 'deep' | 'mint';
  prescription: 'OTC' | 'Prescription';
  image: string;
  hidden?: boolean;
}

export interface InjectionItem {
  id: string;
  name: string;
  category: 'Pain & Fever' | 'Vitamin & Energy' | 'Antibiotic' | 'IV Infusion' | 'Emergency' | 'Vaccine';
  route: string;
  packSize: string;
  storage: string;
  price: string;
  usage: string;
  prescription: 'Prescription' | 'Clinic Administered';
  image: string;
  hidden?: boolean;
}

export interface PharmacyProduct {
  id: string;
  name: string;
  kind: 'Tablet' | 'Syrup' | 'Injection';
  subtitle: string;
  price: string;
  image: string;
  prescription: string;
}

export interface MedicineOrderRecord {
  id: string;
  productId: string;
  productName: string;
  productKind: PharmacyProduct['kind'];
  productImage: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  customerName: string;
  phoneNumber: string;
  fulfillment: 'Clinic Pickup' | 'Home Delivery';
  address?: string;
  notes?: string;
  createdAt: string;
  status: 'Order Placed' | 'Confirmed' | 'Ready' | 'Delivered' | 'Cancelled';
}

export interface MedicalService {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: 'Primary Care' | 'Specialty' | 'Diagnostics' | 'Digital';
  duration: string;
  fee: string;
  included: string[];
  recommendedDoctorId: string;
  image?: string;
  hidden?: boolean;
}

export interface AppointmentRecord {
  id: string;
  patientName: string;
  phoneNumber: string;
  doctorId: string;
  serviceId: string;
  date: string;
  time: string;
  notes?: string;
  createdAt: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface PatientLoginRecord {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  status: 'Signed In' | 'Pending Verification';
  loginCount: number;
  firstSeenAt: string;
  lastLoginAt: string;
}

export interface PatientReview {
  id: string;
  patientName: string;
  initials: string;
  service: string;
  doctorName: string;
  rating: number;
  comment: string;
  date: string;
  permissionGranted: boolean;
  avatarImage?: string;
  hidden?: boolean;
}

export interface ClinicSpace {
  id: string;
  title: string;
  zone: string;
  description: string;
  image: string;
  highlights: string[];
  hidden?: boolean;
}

export interface BlogArticle {
  id: string;
  title: string;
  category: 'Health Tips' | 'Common Diseases' | 'Health Awareness' | 'Medical Articles';
  author: string;
  authorRole: string;
  date: string;
  readTime: string;
  excerpt: string;
  takeaways: string[];
  content: string[];
  image?: string;
  hidden?: boolean;
}

export interface VideoSlide {
  image: string;
  chapter: string;
  caption: string;
}

export interface ClinicVideo {
  id: string;
  title: string;
  category: 'Clinic Tour' | 'Heart Care' | 'Medicine Tips' | 'Child Care';
  speaker: string;
  speakerRole: string;
  duration: string;
  durationSec: number;
  description: string;
  thumbnail: string;
  sourceType: 'reel' | 'youtube' | 'local';
  youtubeId?: string;
  localUrl?: string;
  slides?: VideoSlide[];
  isUserAdded?: boolean;
  hidden?: boolean;
}
