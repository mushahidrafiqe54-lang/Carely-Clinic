import { supabase } from './client';
import type {
  AppointmentRecord,
  BlogArticle,
  ClinicContactInfo,
  ClinicSpace,
  ClinicVideo,
  Doctor,
  HomeContent,
  InjectionItem,
  MedicalService,
  MedicineItem,
  MedicineOrderRecord,
  PatientLoginRecord,
  PatientReview,
  StaffMember,
  SyrupBottleItem,
} from '../../types';

let tablesReadyCache: boolean | null = null;
let probePromise: Promise<boolean> | null = null;

export async function probeSupabaseTables(): Promise<boolean> {
  if (!supabase) return false;
  if (tablesReadyCache !== null) return tablesReadyCache;
  if (probePromise) return probePromise;

  probePromise = (async () => {
    try {
      const { error } = await supabase
        .from('home_content')
        .select('id')
        .limit(1);
      tablesReadyCache = !error;
      return tablesReadyCache;
    } catch {
      tablesReadyCache = false;
      return false;
    } finally {
      probePromise = null;
    }
  })();

  return probePromise;
}

export function resetSupabaseTableProbe(): void {
  tablesReadyCache = null;
  probePromise = null;
}

async function getCurrentUserId(): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export interface HydratedPublicWebsiteData {
  homeContent?: HomeContent;
  contact?: ClinicContactInfo;
  timeSlots?: { group: string; slots: string[] }[];
  doctors?: Doctor[];
  nurses?: StaffMember[];
  medicalStaff?: StaffMember[];
  services?: MedicalService[];
  medicineTablets?: MedicineItem[];
  syrupBottles?: SyrupBottleItem[];
  injections?: InjectionItem[];
  clinicSpaces?: ClinicSpace[];
  videos?: ClinicVideo[];
  blogArticles?: BlogArticle[];
  reviews?: PatientReview[];
}

export async function fetchPublicWebsiteDataFromSupabase(): Promise<HydratedPublicWebsiteData | null> {
  if (!supabase) return null;
  const ready = await probeSupabaseTables();
  if (!ready) return null;

  try {
    const [
      homeRes,
      contactRes,
      doctorsRes,
      staffRes,
      servicesRes,
      tabletsRes,
      syrupsRes,
      injectionsRes,
      spacesRes,
      videosRes,
      blogsRes,
      reviewsRes,
    ] = await Promise.all([
      supabase.from('home_content').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('clinic_contact').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('doctors').select('*').order('is_lead', { ascending: false }),
      supabase.from('staff_members').select('*'),
      supabase.from('services').select('*').order('number', { ascending: true }),
      supabase.from('medicine_tablets').select('*'),
      supabase.from('syrup_bottles').select('*'),
      supabase.from('injections').select('*'),
      supabase.from('clinic_spaces').select('*'),
      supabase.from('clinic_videos').select('*'),
      supabase.from('blog_articles').select('*'),
      supabase.from('patient_reviews').select('*'),
    ]);

    const result: HydratedPublicWebsiteData = {};

    if (!homeRes.error && homeRes.data) {
      const r = homeRes.data;
      result.homeContent = {
        tagline: r.tagline,
        headlineTop: r.headline_top,
        headlineAccent: r.headline_accent,
        headlineBottom: r.headline_bottom,
        subtext: r.subtext,
        happyPatientsCount: r.happy_patients_count,
        yearsOfCare: r.years_of_care,
        nextAvailableTime: r.next_available_time,
        introTitle: r.intro_title,
        introDescription: r.intro_description,
      };
    }

    if (!contactRes.error && contactRes.data) {
      const c = contactRes.data;
      result.contact = {
        name: c.name,
        phoneDisplay: c.phone_display,
        phoneHref: c.phone_href,
        landlineDisplay: c.landline_display,
        whatsappNumber: c.whatsapp_number,
        whatsappMessage: c.whatsapp_message,
        email: c.email,
        address: c.address,
        shortAddress: c.short_address,
        mapsUrl: c.maps_url,
        directionsUrl: c.directions_url,
        mapEmbedCode: c.map_embed_code ?? '',
        hours: Array.isArray(c.hours) ? c.hours : [],
        holidays: Array.isArray(c.holidays) ? c.holidays : [],
      };
      if (Array.isArray(c.time_slots) && c.time_slots.length > 0) {
        result.timeSlots = c.time_slots;
      }
    }

    if (!doctorsRes.error && doctorsRes.data?.length) {
      result.doctors = doctorsRes.data.map((d) => ({
        id: d.id,
        name: d.name,
        role: d.role,
        specialty: d.specialty,
        experienceYears: Number(d.experience_years ?? 0),
        qualifications: Array.isArray(d.qualifications) ? d.qualifications : [],
        education: Array.isArray(d.education) ? d.education : [],
        languages: Array.isArray(d.languages) ? d.languages : [],
        intro: d.intro,
        philosophy: d.philosophy,
        image: d.image,
        availability: d.availability,
        fee: d.fee,
        initials: d.initials,
        isLead: Boolean(d.is_lead),
        serviceIds: Array.isArray(d.service_ids) ? d.service_ids : [],
      }));
    }

    if (!staffRes.error && staffRes.data?.length) {
      const mappedNurses: StaffMember[] = [];
      const mappedStaff: StaffMember[] = [];
      for (const s of staffRes.data) {
        const item: StaffMember = {
          id: s.id,
          name: s.name,
          role: s.role,
          department: s.department,
          qualification: s.qualification,
          experienceYears: Number(s.experience_years ?? 0),
          shift: s.shift,
          bio: s.bio,
          initials: s.initials,
        };
        if (s.staff_type === 'nurse') {
          mappedNurses.push(item);
        } else {
          mappedStaff.push(item);
        }
      }
      if (mappedNurses.length) result.nurses = mappedNurses;
      if (mappedStaff.length) result.medicalStaff = mappedStaff;
    }

    if (!servicesRes.error && servicesRes.data?.length) {
      result.services = servicesRes.data.map((s) => ({
        id: s.id,
        number: s.number,
        title: s.title,
        shortDescription: s.short_description,
        fullDescription: s.full_description,
        category: s.category,
        duration: s.duration,
        fee: s.fee,
        included: Array.isArray(s.included) ? s.included : [],
        recommendedDoctorId: s.recommended_doctor_id ?? '',
        image: s.image ?? undefined,
        hidden: Boolean(s.hidden),
      }));
    }

    if (!tabletsRes.error && tabletsRes.data?.length) {
      result.medicineTablets = tabletsRes.data.map((m) => ({
        id: m.id,
        name: m.name,
        category: m.category,
        form: m.form,
        strength: m.strength,
        packSize: m.pack_size,
        price: m.price,
        usage: m.usage,
        prescription: m.prescription,
        image: m.image,
        hidden: Boolean(m.hidden),
      }));
    }

    if (!syrupsRes.error && syrupsRes.data?.length) {
      result.syrupBottles = syrupsRes.data.map((s) => ({
        id: s.id,
        name: s.name,
        purpose: s.purpose,
        volume: s.volume,
        ageGroup: s.age_group,
        flavor: s.flavor,
        price: s.price,
        dosageNote: s.dosage_note,
        bottleTone: s.bottle_tone,
        prescription: s.prescription,
        image: s.image,
        hidden: Boolean(s.hidden),
      }));
    }

    if (!injectionsRes.error && injectionsRes.data?.length) {
      result.injections = injectionsRes.data.map((i) => ({
        id: i.id,
        name: i.name,
        category: i.category,
        route: i.route,
        packSize: i.pack_size,
        storage: i.storage,
        price: i.price,
        usage: i.usage,
        prescription: i.prescription,
        image: i.image,
        hidden: Boolean(i.hidden),
      }));
    }

    if (!spacesRes.error && spacesRes.data?.length) {
      result.clinicSpaces = spacesRes.data.map((c) => ({
        id: c.id,
        title: c.title,
        zone: c.zone,
        description: c.description,
        image: c.image,
        highlights: Array.isArray(c.highlights) ? c.highlights : [],
        hidden: Boolean(c.hidden),
      }));
    }

    if (!videosRes.error && videosRes.data?.length) {
      result.videos = videosRes.data.map((v) => ({
        id: v.id,
        title: v.title,
        category: v.category,
        speaker: v.speaker,
        speakerRole: v.speaker_role,
        duration: v.duration,
        durationSec: Number(v.duration_sec ?? 60),
        description: v.description,
        thumbnail: v.thumbnail,
        sourceType: v.source_type,
        youtubeId: v.youtube_id ?? undefined,
        localUrl: v.local_url ?? undefined,
        slides: Array.isArray(v.slides) ? v.slides : undefined,
        isUserAdded: Boolean(v.is_user_added),
        hidden: Boolean(v.hidden),
      }));
    }

    if (!blogsRes.error && blogsRes.data?.length) {
      result.blogArticles = blogsRes.data.map((b) => ({
        id: b.id,
        title: b.title,
        category: b.category,
        author: b.author,
        authorRole: b.author_role,
        date: b.date,
        readTime: b.read_time,
        excerpt: b.excerpt,
        takeaways: Array.isArray(b.takeaways) ? b.takeaways : [],
        content: Array.isArray(b.content) ? b.content : [],
        image: b.image ?? undefined,
        hidden: Boolean(b.hidden),
      }));
    }

    if (!reviewsRes.error && reviewsRes.data?.length) {
      result.reviews = reviewsRes.data.map((r) => ({
        id: r.id,
        patientName: r.patient_name,
        initials: r.initials,
        service: r.service,
        doctorName: r.doctor_name,
        rating: Number(r.rating ?? 5),
        comment: r.comment,
        date: r.review_date,
        permissionGranted: Boolean(r.permission_granted),
        avatarImage: r.avatar_image ?? undefined,
        hidden: Boolean(r.hidden),
      }));
    }

    return result;
  } catch {
    return null;
  }
}

export async function fetchPrivateRecordsFromSupabase(): Promise<{
  appointments?: AppointmentRecord[];
  orders?: MedicineOrderRecord[];
  patientLogins?: PatientLoginRecord[];
} | null> {
  if (!supabase) return null;
  const ready = await probeSupabaseTables();
  if (!ready) return null;

  try {
    const [aptRes, orderRes, loginRes] = await Promise.all([
      supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('medicine_orders')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('patient_logins')
        .select('*')
        .order('last_login_at', { ascending: false }),
    ]);

    const result: {
      appointments?: AppointmentRecord[];
      orders?: MedicineOrderRecord[];
      patientLogins?: PatientLoginRecord[];
    } = {};

    if (!aptRes.error && aptRes.data) {
      result.appointments = aptRes.data.map((a) => ({
        id: a.id,
        patientName: a.patient_name,
        phoneNumber: a.phone_number,
        doctorId: a.doctor_id,
        serviceId: a.service_id,
        date: a.appointment_date,
        time: a.appointment_time,
        notes: a.notes ?? undefined,
        createdAt: a.created_at,
        status: a.status,
      }));
    }

    if (!orderRes.error && orderRes.data) {
      result.orders = orderRes.data.map((o) => ({
        id: o.id,
        productId: o.product_id,
        productName: o.product_name,
        productKind: o.product_kind,
        productImage: o.product_image,
        unitPrice: Number(o.unit_price),
        quantity: Number(o.quantity),
        totalPrice: Number(o.total_price),
        customerName: o.customer_name,
        phoneNumber: o.phone_number,
        fulfillment: o.fulfillment,
        address: o.address ?? undefined,
        notes: o.notes ?? undefined,
        createdAt: o.created_at,
        status: o.status,
      }));
    }

    if (!loginRes.error && loginRes.data) {
      result.patientLogins = loginRes.data.map((p) => ({
        id: p.user_id || p.id,
        email: p.email,
        fullName: p.full_name,
        phone: p.phone ?? undefined,
        status: p.status,
        loginCount: Number(p.login_count ?? 1),
        firstSeenAt: p.first_seen_at,
        lastLoginAt: p.last_login_at,
      }));
    }

    return result;
  } catch {
    return null;
  }
}

function toIsoTimestamp(value?: string): string {
  if (value) {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString();
    }
  }
  return new Date().toISOString();
}

function toSqlDate(value?: string): string {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  if (value) {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10);
}

export async function insertOrderToSupabase(order: MedicineOrderRecord): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    const userId = await getCurrentUserId();
    await supabase.from('medicine_orders').insert({
      id: order.id,
      user_id: userId,
      product_id: order.productId,
      product_name: order.productName,
      product_kind: order.productKind,
      product_image: order.productImage,
      unit_price: Number(order.unitPrice) || 0,
      quantity: Math.max(1, Number(order.quantity) || 1),
      total_price: Number(order.totalPrice) || 0,
      customer_name: order.customerName,
      phone_number: order.phoneNumber,
      fulfillment: order.fulfillment,
      address: order.address ?? null,
      notes: order.notes ?? null,
      status: order.status,
      created_at: toIsoTimestamp(order.createdAt),
    });
  } catch {
    // non-blocking sync
  }
}

export async function insertAppointmentToSupabase(
  apt: AppointmentRecord
): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    const userId = await getCurrentUserId();
    await supabase.from('appointments').insert({
      id: apt.id,
      user_id: userId,
      patient_name: apt.patientName,
      phone_number: apt.phoneNumber,
      doctor_id: apt.doctorId,
      service_id: apt.serviceId,
      appointment_date: toSqlDate(apt.date),
      appointment_time: apt.time,
      notes: apt.notes ?? null,
      status: apt.status,
      created_at: toIsoTimestamp(apt.createdAt),
    });
  } catch {
    // non-blocking sync
  }
}

export async function insertReviewToSupabase(review: PatientReview): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    const userId = await getCurrentUserId();
    await supabase.from('patient_reviews').insert({
      id: review.id,
      user_id: userId,
      patient_name: review.patientName,
      initials: review.initials,
      service: review.service,
      doctor_name: review.doctorName,
      rating: review.rating,
      comment: review.comment,
      review_date: review.date,
      permission_granted: review.permissionGranted,
      avatar_image: review.avatarImage ?? null,
      hidden: Boolean(review.hidden),
    });
  } catch {
    // non-blocking sync
  }
}

export async function syncOrderUpdateToSupabase(
  id: string,
  patch: Partial<{ status: MedicineOrderRecord['status'] }>
): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('medicine_orders').update(patch).eq('id', id);
  } catch {
    // ignore
  }
}

export async function syncAppointmentUpdateToSupabase(
  id: string,
  patch: Partial<{
    status: AppointmentRecord['status'];
    appointment_date: string;
    appointment_time: string;
  }>
): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('appointments').update(patch).eq('id', id);
  } catch {
    // ignore
  }
}

export async function syncDeleteByIdToSupabase(
  table:
    | 'appointments'
    | 'medicine_orders'
    | 'patient_reviews'
    | 'services'
    | 'medicine_tablets'
    | 'syrup_bottles'
    | 'injections'
    | 'doctors'
    | 'staff_members'
    | 'clinic_spaces'
    | 'blog_articles'
    | 'clinic_videos',
  id: string
): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from(table).delete().eq('id', id);
  } catch {
    // ignore
  }
}

export async function syncDeletePatientLoginToSupabase(idOrEmail: string): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    if (idOrEmail.includes('@')) {
      await supabase.from('patient_logins').delete().eq('email', idOrEmail);
    } else {
      await supabase.from('patient_logins').delete().eq('user_id', idOrEmail);
    }
  } catch {
    // ignore
  }
}

export async function syncToggleHiddenToSupabase(
  table:
    | 'services'
    | 'medicine_tablets'
    | 'syrup_bottles'
    | 'injections'
    | 'clinic_spaces'
    | 'blog_articles'
    | 'clinic_videos'
    | 'patient_reviews',
  id: string,
  hidden: boolean
): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from(table).update({ hidden }).eq('id', id);
  } catch {
    // ignore
  }
}

export async function syncHomeContentToSupabase(content: HomeContent): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('home_content').upsert(
      {
        id: 'default',
        tagline: content.tagline,
        headline_top: content.headlineTop,
        headline_accent: content.headlineAccent,
        headline_bottom: content.headlineBottom,
        subtext: content.subtext,
        happy_patients_count: content.happyPatientsCount,
        years_of_care: content.yearsOfCare,
        next_available_time: content.nextAvailableTime,
        intro_title: content.introTitle,
        intro_description: content.introDescription,
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncContactToSupabase(
  contact: ClinicContactInfo,
  timeSlots: { group: string; slots: string[] }[]
): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('clinic_contact').upsert(
      {
        id: 'default',
        name: contact.name,
        phone_display: contact.phoneDisplay,
        phone_href: contact.phoneHref,
        landline_display: contact.landlineDisplay,
        whatsapp_number: contact.whatsappNumber,
        whatsapp_message: contact.whatsappMessage,
        email: contact.email,
        address: contact.address,
        short_address: contact.shortAddress,
        maps_url: contact.mapsUrl,
        directions_url: contact.directionsUrl,
        map_embed_code: contact.mapEmbedCode,
        hours: contact.hours,
        holidays: contact.holidays,
        time_slots: timeSlots,
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncServiceToSupabase(service: MedicalService): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('services').upsert(
      {
        id: service.id,
        number: service.number,
        title: service.title,
        short_description: service.shortDescription,
        full_description: service.fullDescription,
        category: service.category,
        duration: service.duration,
        fee: service.fee,
        included: service.included,
        recommended_doctor_id: service.recommendedDoctorId || null,
        image: service.image ?? null,
        hidden: Boolean(service.hidden),
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncTabletToSupabase(item: MedicineItem): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('medicine_tablets').upsert(
      {
        id: item.id,
        name: item.name,
        category: item.category,
        form: item.form,
        strength: item.strength,
        pack_size: item.packSize,
        price: item.price,
        usage: item.usage,
        prescription: item.prescription,
        image: item.image,
        hidden: Boolean(item.hidden),
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncSyrupToSupabase(item: SyrupBottleItem): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('syrup_bottles').upsert(
      {
        id: item.id,
        name: item.name,
        purpose: item.purpose,
        volume: item.volume,
        age_group: item.ageGroup,
        flavor: item.flavor,
        price: item.price,
        dosage_note: item.dosageNote,
        bottle_tone: item.bottleTone,
        prescription: item.prescription,
        image: item.image,
        hidden: Boolean(item.hidden),
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncInjectionToSupabase(item: InjectionItem): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('injections').upsert(
      {
        id: item.id,
        name: item.name,
        category: item.category,
        route: item.route,
        pack_size: item.packSize,
        storage: item.storage,
        price: item.price,
        usage: item.usage,
        prescription: item.prescription,
        image: item.image,
        hidden: Boolean(item.hidden),
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncDoctorToSupabase(doc: Doctor): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('doctors').upsert(
      {
        id: doc.id,
        name: doc.name,
        role: doc.role,
        specialty: doc.specialty,
        experience_years: doc.experienceYears,
        qualifications: doc.qualifications,
        education: doc.education,
        languages: doc.languages,
        intro: doc.intro,
        philosophy: doc.philosophy,
        image: doc.image,
        availability: doc.availability,
        fee: doc.fee,
        initials: doc.initials,
        is_lead: Boolean(doc.isLead),
        service_ids: doc.serviceIds,
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncStaffToSupabase(
  member: StaffMember,
  staffType: 'nurse' | 'medical_staff'
): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('staff_members').upsert(
      {
        id: member.id,
        staff_type: staffType,
        name: member.name,
        role: member.role,
        department: member.department,
        qualification: member.qualification,
        experience_years: member.experienceYears,
        shift: member.shift,
        bio: member.bio,
        initials: member.initials,
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncClinicSpaceToSupabase(space: ClinicSpace): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('clinic_spaces').upsert(
      {
        id: space.id,
        title: space.title,
        zone: space.zone,
        description: space.description,
        image: space.image,
        highlights: space.highlights,
        hidden: Boolean(space.hidden),
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncBlogArticleToSupabase(article: BlogArticle): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('blog_articles').upsert(
      {
        id: article.id,
        title: article.title,
        category: article.category,
        author: article.author,
        author_role: article.authorRole,
        date: article.date,
        read_time: article.readTime,
        excerpt: article.excerpt,
        takeaways: article.takeaways,
        content: article.content,
        image: article.image ?? null,
        hidden: Boolean(article.hidden),
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}

export async function syncVideoToSupabase(video: ClinicVideo): Promise<void> {
  if (!supabase || !(await probeSupabaseTables())) return;
  try {
    await supabase.from('clinic_videos').upsert(
      {
        id: video.id,
        title: video.title,
        category: video.category,
        speaker: video.speaker,
        speaker_role: video.speakerRole,
        duration: video.duration,
        duration_sec: video.durationSec,
        description: video.description,
        thumbnail: video.thumbnail,
        source_type: video.sourceType,
        youtube_id: video.youtubeId ?? null,
        local_url: video.localUrl?.startsWith('data:') ? video.localUrl : null,
        slides: video.slides ?? [],
        is_user_added: Boolean(video.isUserAdded),
        hidden: Boolean(video.hidden),
      },
      { onConflict: 'id' }
    );
  } catch {
    // ignore
  }
}
