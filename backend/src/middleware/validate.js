import path from 'node:path';
import multer from 'multer';
import env from '../config/env.js';
import { isValidCloudinaryPublicId } from '../services/cloudinary.service.js';
import { validateDatabaseStructure } from '../services/storage.service.js';
import {
  isValidHttpsOrRelativeUrlOrEmpty,
  isValidUrlOrEmpty,
} from '../utils/url.js';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function sanitizeString(str) {
  let current = str;
  for (let i = 0; i < 10; i += 1) {
    const next = current
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
      .replace(/<\/?script\b[^>]*>/gi, '')
      .replace(/\bon[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\b(?:javascript|vbscript)\s*:/gi, '')
      .replace(/data\s*:\s*text\/html/gi, '');
    if (next === current) {
      return next;
    }
    current = next;
  }
  return current;
}

export function sanitizeValue(value) {
  if (typeof value === 'string') {
    return sanitizeString(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }
  if (value !== null && typeof value === 'object') {
    const cleanObj = {};
    for (const [key, val] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      cleanObj[key] = sanitizeValue(val);
    }
    return cleanObj;
  }
  return value;
}

export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    for (const [key, val] of Object.entries(req.query)) {
      if (FORBIDDEN_KEYS.has(key)) {
        delete req.query[key];
      } else {
        req.query[key] = sanitizeValue(val);
      }
    }
  }
  next();
}

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function isValidEmail(val) {
  if (typeof val !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function validationFailure(res, message, details = []) {
  return res.status(400).json({
    ok: false,
    error: message,
    ...(details.length > 0 ? { details } : {}),
  });
}

function normalizeStringArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
}

export function validateLogin(req, res, next) {
  const { username, password } = req.body || {};
  if (!isNonEmptyString(username) || !isNonEmptyString(password)) {
    return validationFailure(res, 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
  }
  req.body.username = username.trim();
  next();
}

const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{3,40}$/;
const VALID_ADMIN_ROLES = new Set(['super_admin', 'editor']);

export function validateAdminCreate(req, res, next) {
  const body = req.body || {};
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const displayName =
    typeof body.displayName === 'string' ? body.displayName.trim().slice(0, 80) : '';
  const role =
    body.role === undefined || body.role === null || body.role === ''
      ? 'editor'
      : String(body.role).trim();

  if (!USERNAME_REGEX.test(username)) {
    return validationFailure(
      res,
      'Tên đăng nhập dài 3–40 ký tự, chỉ gồm chữ cái, số và các ký tự _, ., -.'
    );
  }
  if (password.length < 8 || password.length > 128) {
    return validationFailure(res, 'Mật khẩu mới phải có độ dài từ 8 đến 128 ký tự.');
  }
  if (!VALID_ADMIN_ROLES.has(role)) {
    return validationFailure(
      res,
      'Vai trò quản trị phải là "super_admin" hoặc "editor".'
    );
  }

  req.validatedBody = {
    username,
    password,
    displayName: displayName || username,
    role,
  };
  next();
}

export function validateAdminUpdate(req, res, next) {
  const body = req.body || {};
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const newPassword =
    typeof body.newPassword === 'string'
      ? body.newPassword
      : typeof body.password === 'string'
        ? body.password
        : '';
  const currentPassword =
    typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const displayName =
    typeof body.displayName === 'string' ? body.displayName.trim().slice(0, 80) : '';
  const hasRole =
    body.role !== undefined && body.role !== null && String(body.role).trim() !== '';
  const role = hasRole ? String(body.role).trim() : undefined;

  if (!USERNAME_REGEX.test(username)) {
    return validationFailure(
      res,
      'Tên đăng nhập dài 3–40 ký tự, chỉ gồm chữ cái, số và các ký tự _, ., -.'
    );
  }
  if (newPassword && (newPassword.length < 8 || newPassword.length > 128)) {
    return validationFailure(res, 'Mật khẩu mới phải có độ dài từ 8 đến 128 ký tự.');
  }
  if (!currentPassword) {
    return validationFailure(
      res,
      'Vui lòng nhập mật khẩu quản trị hiện tại để xác nhận thay đổi.'
    );
  }
  if (hasRole && !VALID_ADMIN_ROLES.has(role)) {
    return validationFailure(
      res,
      'Vai trò quản trị phải là "super_admin" hoặc "editor".'
    );
  }

  req.validatedBody = {
    username,
    displayName: displayName || username,
    newPassword,
    currentPassword,
    ...(hasRole ? { role } : {}),
  };
  next();
}

export function validateHome(req, res, next) {
  const body = req.body || {};
  const requiredFields = ['badge', 'headline', 'subheadline'];
  const missing = requiredFields.filter((f) => !isNonEmptyString(body[f]));
  if (missing.length > 0) {
    return validationFailure(
      res,
      `Thiếu thông tin trang chủ: ${missing.join(', ')}.`
    );
  }

  let cleanStats = [];
  if (Array.isArray(body.stats)) {
    cleanStats = body.stats
      .map((item) => ({
        label: isNonEmptyString(item?.label) ? item.label.trim().slice(0, 80) : '',
        value: item?.value !== undefined && item?.value !== null ? String(item.value).trim().slice(0, 40) : '',
      }))
      .filter((item) => item.label && item.value);
  } else if (body.stats && typeof body.stats === 'object') {
    const statKeys = ['showsCount', 'instrumentsCount', 'membersCount', 'yearsActive'];
    const objStats = {};
    for (const key of statKeys) {
      const num = Number(body.stats[key]);
      if (!Number.isFinite(num) || num < 0) {
        return validationFailure(res, `Chỉ số "${key}" phải là số không âm hợp lệ.`);
      }
      objStats[key] = Math.round(num);
    }
    cleanStats = objStats;
  }

  if (!isValidUrlOrEmpty(body.heroImageUrl)) {
    return validationFailure(res, 'URL ảnh tiêu điểm trang chủ không hợp lệ.');
  }

  req.validatedBody = {
    badge: body.badge.trim(),
    headline: body.headline.trim(),
    subheadline: body.subheadline.trim(),
    description: isNonEmptyString(body.description)
      ? body.description.trim()
      : body.subheadline.trim(),
    ...(body.heroImageUrl !== undefined
      ? { heroImageUrl: typeof body.heroImageUrl === 'string' ? body.heroImageUrl.trim() : '' }
      : {}),
    spotlightTitle: isNonEmptyString(body.spotlightTitle)
      ? body.spotlightTitle.trim()
      : '',
    spotlightSubtitle: isNonEmptyString(body.spotlightSubtitle)
      ? body.spotlightSubtitle.trim()
      : '',
    ctaPrimaryLabel: isNonEmptyString(body.ctaPrimaryLabel)
      ? body.ctaPrimaryLabel.trim()
      : 'Khám phá Show diễn',
    ctaSecondaryLabel: isNonEmptyString(body.ctaSecondaryLabel)
      ? body.ctaSecondaryLabel.trim()
      : 'Đặt lịch biểu diễn',
    featuredShowId: isNonEmptyString(body.featuredShowId)
      ? body.featuredShowId.trim()
      : '',
    stats: cleanStats,
  };
  next();
}

export function validateStory(req, res, next) {
  const body = req.body || {};
  if (!isNonEmptyString(body.title) || !isNonEmptyString(body.subtitle)) {
    return validationFailure(res, 'Tiêu đề và phụ đề câu chuyện là bắt buộc.');
  }

  const paragraphs = normalizeStringArray(body.paragraphs);
  if (paragraphs.length === 0) {
    return validationFailure(res, 'Cần ít nhất một đoạn văn bản cho câu chuyện ban nhạc.');
  }

  if (!Array.isArray(body.pillars)) {
    return validationFailure(res, 'Danh sách giá trị cốt lõi (pillars) phải là một mảng.');
  }

  const pillars = body.pillars.map((pillar, idx) => ({
    id: isNonEmptyString(pillar?.id) ? pillar.id.trim() : `pillar-${idx + 1}`,
    title: isNonEmptyString(pillar?.title) ? pillar.title.trim() : '',
    icon: isNonEmptyString(pillar?.icon) ? pillar.icon.trim() : 'sparkles',
    description: isNonEmptyString(pillar?.description) ? pillar.description.trim() : '',
  }));

  if (pillars.some((p) => !p.title || !p.description)) {
    return validationFailure(res, 'Mỗi giá trị cốt lõi phải có tiêu đề và mô tả.');
  }

  req.validatedBody = {
    title: body.title.trim(),
    subtitle: body.subtitle.trim(),
    paragraphs,
    pillars,
  };
  next();
}

function buildInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function validateMember(req, res, next) {
  const body = req.body || {};
  if (!isNonEmptyString(body.name) || !isNonEmptyString(body.role)) {
    return validationFailure(res, 'Tên thành viên và vai trò là bắt buộc.');
  }
  if (!isValidUrlOrEmpty(body.avatarUrl)) {
    return validationFailure(res, 'URL ảnh đại diện không hợp lệ.');
  }

  const name = body.name.trim();
  req.validatedBody = {
    name,
    initials: isNonEmptyString(body.initials)
      ? body.initials.trim().slice(0, 4).toUpperCase()
      : buildInitials(name),
    role: body.role.trim(),
    instrument: typeof body.instrument === 'string' ? body.instrument.trim() : '',
    bio: typeof body.bio === 'string' ? body.bio.trim() : '',
    avatarUrl: typeof body.avatarUrl === 'string' ? body.avatarUrl.trim() : '',
    signatureQuote:
      typeof body.signatureQuote === 'string' ? body.signatureQuote.trim() : '',
  };
  next();
}

const VALID_INSTRUMENT_CATEGORIES = new Set(['strings', 'keys', 'percussion', 'studio']);
const CATEGORY_LABELS = {
  strings: 'Dây & Guitar',
  keys: 'Phím & Synth',
  percussion: 'Bộ Gõ & Trống',
  studio: 'Phòng Thu & Micro',
};
const VALID_GLOW = new Set(['gold', 'crimson']);
const VALID_SOUND_PROFILES = new Set([
  'acoustic',
  'electric',
  'piano',
  'synth',
  'bass',
  'drums',
  'mic',
]);

export function validateInstrument(req, res, next) {
  const body = req.body || {};
  const desc = isNonEmptyString(body.description)
    ? body.description.trim()
    : isNonEmptyString(body.shortDesc)
      ? body.shortDesc.trim()
      : '';
  if (!isNonEmptyString(body.name) || !isNonEmptyString(body.category) || !desc) {
    return validationFailure(
      res,
      'Tên nhạc cụ, danh mục và mô tả là bắt buộc.'
    );
  }

  const category = body.category.trim();
  if (!VALID_INSTRUMENT_CATEGORIES.has(category)) {
    return validationFailure(
      res,
      'Danh mục nhạc cụ phải thuộc: strings, keys, percussion hoặc studio.'
    );
  }

  const glow = isNonEmptyString(body.glow) ? body.glow.trim() : 'gold';
  if (!VALID_GLOW.has(glow)) {
    return validationFailure(res, 'Hiệu ứng glow chỉ chấp nhận "gold" hoặc "crimson".');
  }

  const soundProfile = isNonEmptyString(body.soundProfile)
    ? body.soundProfile.trim()
    : 'acoustic';
  if (!VALID_SOUND_PROFILES.has(soundProfile)) {
    return validationFailure(
      res,
      'soundProfile phải thuộc: acoustic, electric, piano, synth, bass, drums hoặc mic.'
    );
  }

  if (!isValidUrlOrEmpty(body.imageUrl)) {
    return validationFailure(res, 'URL hình ảnh nhạc cụ không hợp lệ.');
  }

  let normalizedSpecs = {};
  if (Array.isArray(body.specs)) {
    normalizedSpecs = normalizeStringArray(body.specs);
  } else if (body.specs && typeof body.specs === 'object') {
    for (const [k, v] of Object.entries(body.specs)) {
      if (isNonEmptyString(k)) {
        normalizedSpecs[k.trim().slice(0, 80)] = typeof v === 'string' ? v.trim().slice(0, 240) : String(v ?? '');
      }
    }
  }

  req.validatedBody = {
    name: body.name.trim(),
    category,
    categoryLabel: isNonEmptyString(body.categoryLabel)
      ? body.categoryLabel.trim()
      : CATEGORY_LABELS[category],
    artist: isNonEmptyString(body.artist) ? body.artist.trim() : 'Hosana Studio',
    glow,
    soundProfile,
    description: desc,
    shortDesc: desc,
    signalChain: typeof body.signalChain === 'string' ? body.signalChain.trim() : '',
    specs: normalizedSpecs,
    imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '',
  };
  next();
}

const VALID_SHOW_STATUS = new Set(['upcoming', 'open', 'limited', 'past']);
const SHOW_STATUS_LABELS = {
  upcoming: 'Sắp diễn ra',
  open: 'Đang mở vé',
  limited: 'Sắp hết vé',
  past: 'Đã diễn ra',
};

export function validateShow(req, res, next) {
  const body = req.body || {};
  const hasIsoDate = isNonEmptyString(body.date);
  const hasParts =
    isNonEmptyString(String(body.day ?? '')) &&
    isNonEmptyString(String(body.month ?? '')) &&
    isNonEmptyString(String(body.year ?? ''));

  if ((!hasIsoDate && !hasParts) || !isNonEmptyString(body.title) || !isNonEmptyString(body.venue)) {
    return validationFailure(
      res,
      'Tên show, ngày diễn và địa điểm là bắt buộc.'
    );
  }

  let dateStr = hasIsoDate ? body.date.trim() : '';
  let day = hasParts ? String(body.day).trim() : '';
  let month = hasParts ? String(body.month).trim().toUpperCase() : '';
  let year = hasParts ? String(body.year).trim() : '';

  if (hasIsoDate && !hasParts) {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) {
      return validationFailure(res, 'Ngày diễn không hợp lệ.');
    }
    day = String(parsed.getDate()).padStart(2, '0');
    month = `TH${String(parsed.getMonth() + 1).padStart(2, '0')}`;
    year = String(parsed.getFullYear());
  }

  const status = isNonEmptyString(body.status) ? body.status.trim() : 'upcoming';
  if (!VALID_SHOW_STATUS.has(status)) {
    return validationFailure(
      res,
      'Trạng thái show phải thuộc: upcoming, open, limited hoặc past.'
    );
  }

  if (!isValidUrlOrEmpty(body.posterUrl)) {
    return validationFailure(res, 'URL poster show diễn không hợp lệ.');
  }

  req.validatedBody = {
    date: dateStr,
    day,
    month,
    year,
    time: isNonEmptyString(body.time) ? String(body.time).trim() : '20:00',
    title: body.title.trim(),
    subtitle: typeof body.subtitle === 'string' ? body.subtitle.trim() : '',
    venue: body.venue.trim(),
    city: isNonEmptyString(body.city) ? body.city.trim() : 'TP. Hồ Chí Minh',
    status,
    statusLabel: isNonEmptyString(body.statusLabel)
      ? body.statusLabel.trim()
      : SHOW_STATUS_LABELS[status],
    ticketPrice: typeof body.ticketPrice === 'string' ? body.ticketPrice.trim() : '',
    format: typeof body.format === 'string' ? body.format.trim() : '',
    description: typeof body.description === 'string' ? body.description.trim() : '',
    setlist: normalizeStringArray(body.setlist),
    gearHighlight:
      typeof body.gearHighlight === 'string' ? body.gearHighlight.trim() : '',
    posterUrl: typeof body.posterUrl === 'string' ? body.posterUrl.trim() : '',
  };
  next();
}

const VALID_AUDIO_MODES = new Set(['acoustic', 'electric', 'ambient', 'piano', 'synth']);

export function validateAudio(req, res, next) {
  const body = req.body || {};
  if (!isNonEmptyString(body.title)) {
    return validationFailure(res, 'Tên bản thu là bắt buộc.');
  }

  const mode = isNonEmptyString(body.mode) ? body.mode.trim() : 'acoustic';
  if (!VALID_AUDIO_MODES.has(mode)) {
    return validationFailure(
      res,
      'Chế độ âm thanh (mode) phải thuộc: acoustic, electric, ambient, piano hoặc synth.'
    );
  }

  const bpm = body.bpm !== undefined && body.bpm !== '' ? Number(body.bpm) : 80;
  if (!Number.isFinite(bpm) || bpm < 30 || bpm > 260) {
    return validationFailure(res, 'BPM phải nằm trong khoảng 30 – 260.');
  }

  if (!isValidHttpsOrRelativeUrlOrEmpty(body.audioUrl) || !isValidUrlOrEmpty(body.coverUrl)) {
    return validationFailure(
      res,
      'URL audio phải dùng https:// hoặc đường dẫn nội bộ /..., và URL ảnh bìa phải hợp lệ.'
    );
  }

  const keyVal = isNonEmptyString(body.key)
    ? body.key.trim()
    : isNonEmptyString(body.keySignature)
      ? body.keySignature.trim()
      : 'Dm';

  req.validatedBody = {
    title: body.title.trim(),
    artist: isNonEmptyString(body.artist) ? body.artist.trim() : 'Hosana Studio',
    album: typeof body.album === 'string' ? body.album.trim() : '',
    bpm: Math.round(bpm),
    key: keyVal,
    keySignature: keyVal,
    mode,
    duration: isNonEmptyString(body.duration) ? body.duration.trim() : '04:00',
    audioUrl: typeof body.audioUrl === 'string' ? body.audioUrl.trim() : '',
    coverUrl: typeof body.coverUrl === 'string' ? body.coverUrl.trim() : '',
    description: typeof body.description === 'string' ? body.description.trim() : '',
  };
  next();
}

export function validateContact(req, res, next) {
  const body = req.body || {};
  if (
    !isValidEmail(body.email) ||
    !isNonEmptyString(body.phone) ||
    !isNonEmptyString(body.address)
  ) {
    return validationFailure(
      res,
      'Email hợp lệ, số điện thoại và địa chỉ studio là bắt buộc.'
    );
  }

  const socials = body.socials || {};
  const socialKeys = ['youtube', 'spotify', 'facebook', 'instagram', 'tiktok'];
  const cleanSocials = {};
  for (const key of socialKeys) {
    const val = socials[key];
    if (!isValidUrlOrEmpty(val)) {
      return validationFailure(res, `Liên kết mạng xã hội "${key}" không hợp lệ.`);
    }
    cleanSocials[key] = typeof val === 'string' ? val.trim() : '';
  }

  const hoursVal = isNonEmptyString(body.workingHours)
    ? body.workingHours.trim()
    : isNonEmptyString(body.hours)
      ? body.hours.trim()
      : '';

  req.validatedBody = {
    studioName: isNonEmptyString(body.studioName)
      ? body.studioName.trim()
      : 'Hosana Studio',
    email: body.email.trim(),
    phone: body.phone.trim(),
    managerName: isNonEmptyString(body.managerName) ? body.managerName.trim() : '',
    address: body.address.trim(),
    hours: hoursVal,
    workingHours: hoursVal,
    bookingNote: typeof body.bookingNote === 'string' ? body.bookingNote.trim() : '',
    socials: cleanSocials,
  };
  next();
}

export function validateBooking(req, res, next) {
  const body = req.body || {};
  if (!isNonEmptyString(body.name) || body.name.trim().length < 2) {
    return validationFailure(res, 'Vui lòng nhập họ tên (ít nhất 2 ký tự).');
  }
  if (!isValidEmail(body.email)) {
    return validationFailure(res, 'Vui lòng cung cấp địa chỉ email hợp lệ.');
  }
  if (!isNonEmptyString(body.message) || body.message.trim().length < 5) {
    return validationFailure(res, 'Vui lòng mô tả nội dung yêu cầu (ít nhất 5 ký tự).');
  }

  const typeStr = isNonEmptyString(body.bookingType)
    ? body.bookingType.trim().slice(0, 100)
    : typeof body.eventType === 'string'
      ? body.eventType.trim().slice(0, 100)
      : '';

  req.validatedBody = {
    name: body.name.trim().slice(0, 120),
    email: body.email.trim().slice(0, 160),
    phone: typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '',
    bookingType: typeStr,
    eventType: typeStr,
    eventDate:
      typeof body.eventDate === 'string' ? body.eventDate.trim().slice(0, 60) : '',
    venue: typeof body.venue === 'string' ? body.venue.trim().slice(0, 200) : '',
    budget: typeof body.budget === 'string' ? body.budget.trim().slice(0, 100) : '',
    showId: typeof body.showId === 'string' ? body.showId.trim().slice(0, 80) : '',
    message: body.message.trim().slice(0, 2000),
  };
  next();
}

const VALID_BOOKING_STATUS = new Set([
  'new',
  'pending',
  'contacted',
  'confirmed',
  'completed',
  'archived',
  'cancelled',
]);

export function validateBookingStatus(req, res, next) {
  const body = req.body || {};
  const hasStatus = body.status !== undefined;
  const hasInternalNote = body.internalNote !== undefined;

  if (!hasStatus && !hasInternalNote) {
    return validationFailure(
      res,
      'Vui lòng cung cấp trạng thái hoặc ghi chú nội bộ để cập nhật.'
    );
  }

  const validated = {};

  if (hasStatus) {
    if (!isNonEmptyString(body.status) || !VALID_BOOKING_STATUS.has(body.status.trim())) {
      return validationFailure(res, 'Trạng thái booking không hợp lệ.');
    }
    validated.status = body.status.trim();
  }

  if (hasInternalNote) {
    if (typeof body.internalNote !== 'string') {
      return validationFailure(res, 'Ghi chú nội bộ phải là chuỗi văn bản.');
    }
    validated.internalNote = body.internalNote.trim().slice(0, 1000);
  }

  if (typeof body.adminNote === 'string') {
    validated.adminNote = body.adminNote.trim().slice(0, 1000);
  }

  req.validatedBody = validated;
  next();
}

export function validateImport(req, res, next) {
  const payload = req.body;
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    delete payload.admins;
  }
  const hasNestedData =
    payload &&
    typeof payload === 'object' &&
    !Array.isArray(payload) &&
    payload.data !== undefined;
  const candidate = hasNestedData ? payload.data : payload;
  if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
    delete candidate.admins;
  }
  const errMsg = validateDatabaseStructure(candidate);
  if (errMsg) {
    return validationFailure(res, errMsg);
  }
  next();
}

export function validateMediaDelete(req, res, next) {
  const rawPublicId = req.body?.publicId ?? req.query?.publicId;
  const rawForce = req.body?.force ?? req.query?.force;

  if (typeof rawPublicId !== 'string') {
    return validationFailure(res, 'Thiếu hoặc sai định dạng publicId.');
  }

  const folderPrefix = `${env.cloudinary.folder}/`;

  if (!isValidCloudinaryPublicId(rawPublicId)) {
    return validationFailure(
      res,
      `publicId không hợp lệ. Phải bắt đầu bằng "${folderPrefix}" và chỉ chứa chữ cái, số, /, _, -.`
    );
  }

  req.validatedMediaDelete = {
    publicId: rawPublicId,
    force: rawForce === true || rawForce === 'true',
  };
  next();
}

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MIME_TO_FORMAT = {
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

function detectImageFormat(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  // GIF87a or GIF89a
  const header6 = buffer.subarray(0, 6).toString('ascii');
  if (header6 === 'GIF87a' || header6 === 'GIF89a') {
    return 'gif';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function createUploadValidationError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      return cb(
        createUploadValidationError(
          'Định dạng ảnh không được hỗ trợ. Chỉ chấp nhận JPEG, PNG, WEBP hoặc GIF.'
        ),
        false
      );
    }
    const ext = path.extname(String(file.originalname || '')).toLowerCase();
    if (ext && !ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
      return cb(
        createUploadValidationError(
          'Phần mở rộng tệp không hợp lệ. Chỉ chấp nhận .jpg, .jpeg, .png, .webp hoặc .gif.'
        ),
        false
      );
    }
    return cb(null, true);
  },
});

export function uploadImageMiddleware(req, res, next) {
  const handler = multerUpload.any();
  handler(req, res, (err) => {
    if (err) {
      return next(err);
    }
    const files = Array.isArray(req.files) ? req.files : [];
    const matched =
      files.find((f) => f.fieldname === 'file' || f.fieldname === 'image') ||
      files[0];
    if (matched) {
      const detected = detectImageFormat(matched.buffer);
      const expected = MIME_TO_FORMAT[matched.mimetype];
      if (!detected || (expected && detected !== expected)) {
        return next(
          createUploadValidationError(
            'Nội dung tệp không khớp với định dạng ảnh hợp lệ (JPEG, PNG, WEBP, GIF).'
          )
        );
      }
      req.file = matched;
    }
    return next();
  });
}
