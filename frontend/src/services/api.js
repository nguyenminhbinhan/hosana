import env from '../config/env';

const TOKEN_KEY = 'hosana_admin_token';
let memoryToken = '';

export const DEFAULT_CONTENT = {
  home: {
    badge: 'SÂN KHẤU NGHỆ THUẬT ĐƯƠNG ĐẠI',
    headline: 'Âm thanh chạm vào khoảng lặng ánh sáng',
    subheadline:
      'Hosana Studio là tập thể nghệ sĩ trình diễn và phòng thu sáng tạo — nơi giao thoa giữa acoustic mộc mạc, jazz-noir và không gian âm thanh điện ảnh.',
    heroImageUrl: '',
    spotlightTitle: 'Hosana Live Session — Đêm Ánh Sáng',
    spotlightSubtitle:
      'Phiên thu hình và hòa âm trực tiếp tại phòng thu trung tâm với dàn preamp analog, dây đàn mộc và ánh sáng sân khấu tối giản.',
    ctaPrimaryLabel: 'Khám phá Show diễn',
    ctaSecondaryLabel: 'Đặt lịch biểu diễn',
    stats: [
      { label: 'Đêm diễn trực tiếp', value: '48+' },
      { label: 'Tác phẩm phối khí', value: '120+' },
      { label: 'Nhạc cụ phòng thu', value: '24' },
      { label: 'Năm hoạt động', value: '06' }
    ]
  },
  band: {
    story: {
      title: 'Hành trình ánh sáng & thanh âm của Hosana Studio',
      subtitle: 'Từ phòng thu nhỏ cuối con hẻm đến những đêm nhạc sân khấu đầy tự sự',
      paragraphs: [
        'Khởi nguồn từ niềm đam mê tìm kiếm sự tinh khiết trong từng rung động dây đàn và hơi thở sân khấu, Hosana Studio ra đời như một không gian gặp gỡ của những người làm nhạc coi trọng chiều sâu cảm xúc hơn sự phô trương.',
        'Mỗi đêm diễn của ban nhạc được dàn dựng như một bức tranh ánh sáng: sắc vàng ấm của đèn tungsten hòa cùng vệt neon đỏ thẫm, dẫn dắt người nghe đi qua những bản ballad acoustic tĩnh lặng đến những cao trào điện ảnh giàu nội lực.'
      ],
      pillars: [
        {
          title: 'Âm sắc nguyên bản',
          description: 'Ưu tiên thu âm live-room, giữ trọn hơi thở nhạc cụ mộc và độ động tự nhiên.',
          icon: 'bi-soundwave'
        },
        {
          title: 'Thẩm mỹ sân khấu',
          description: 'Kết hợp ánh sáng tối giản, hình ảnh thơ mộng và kịch bản âm nhạc xuyên suốt.',
          icon: 'bi-stars'
        },
        {
          title: 'Sáng tác & Phối khí',
          description: 'Xây dựng hòa âm riêng cho từng không gian trình diễn, từ lounge ấm cúng đến nhà hát.',
          icon: 'bi-music-note-beamed'
        }
      ]
    },
    members: [
      {
        id: 'member-1',
        name: 'Minh Khôi',
        role: 'Giám đốc âm nhạc & Acoustic Guitar',
        instrument: 'Taylor 814ce / Nylon Classical',
        bio: 'Người định hình màu sắc hòa âm chủ đạo cho Hosana Studio với phong cách fingerstyle tinh tế và lối dẫn chuyện giàu chất thơ.',
        avatarUrl: '',
        signatureQuote: 'Mỗi hợp âm vang lên đều cần một khoảng lặng để người nghe tự soi thấy mình.'
      },
      {
        id: 'member-2',
        name: 'Thảo Vy',
        role: 'Giọng hát chính & Rhodes Keys',
        instrument: 'Vocal / Fender Rhodes MkII',
        bio: 'Sở hữu chất giọng trầm ấm đầy nội lực, Thảo Vy kết nối dòng nhạc soul, jazz-noir và những giai điệu Việt đương đại.',
        avatarUrl: '',
        signatureQuote: 'Hát là cách giữ lại những rung động mong manh nhất của ký ức.'
      },
      {
        id: 'member-3',
        name: 'Hoàng Nam',
        role: 'Electric Guitar & Soundscape',
        instrument: 'Fender Stratocaster / Analog Delay',
        bio: 'Kiến trúc sư không gian âm thanh của band, tạo nên những lớp ambient guitar bồng bềnh và solo sắc nét.',
        avatarUrl: '',
        signatureQuote: 'Ánh sáng trên sân khấu cũng có thể nghe thấy qua từng lớp reverb.'
      },
      {
        id: 'member-4',
        name: 'Gia Bảo',
        role: 'Bass & Bộ gõ phòng thu',
        instrument: 'Fender Precision Bass / Percussion',
        bio: 'Giữ nhịp tim vững chãi cho toàn bộ đội hình với những đường bass mềm mại nhưng đầy chiều sâu.',
        avatarUrl: '',
        signatureQuote: 'Nhịp điệu đẹp nhất là nhịp điệu khiến trái tim khán giả đập cùng tần số.'
      }
    ]
  },
  instruments: [
    {
      id: 'inst-1',
      name: 'Taylor 814ce Grand Auditorium',
      category: 'strings',
      artist: 'Minh Khôi',
      signalChain: 'Neumann KM184 Stereo Pair -> Neve 1073 -> Analog Tape Sim',
      soundProfile: 'acoustic',
      description:
        'Cây đàn chủ lực trong các bản phối acoustic mộc mạc và phần mở màn của mọi đêm nhạc Hosana Studio.',
      imageUrl: '',
      specs: {
        'Mặt đàn': 'Sitka Spruce nguyên tấm',
        'Lưng & hông': 'Indian Rosewood',
        'Pickup': 'Expression System 2',
        'Dây đàn': 'Elixir Phosphor Bronze Light'
      }
    },
    {
      id: 'inst-2',
      name: 'Fender Custom Shop Stratocaster',
      category: 'strings',
      artist: 'Hoàng Nam',
      signalChain: 'Strymon Timeline -> Chase Bliss Mood -> Vox AC30 Hand-Wired',
      soundProfile: 'electric',
      description:
        'Mang đến sắc thái clean lấp lánh lẫn overdrive ấm áp cho các phân đoạn cao trào mang tính điện ảnh.',
      imageUrl: '',
      specs: {
        'Thân đàn': 'Alder tuyển chọn',
        'Cần đàn': 'Roasted Maple C-Shape',
        'Pickup': 'Custom 60s Single-Coil',
        'Hiệu ứng': 'Analog Tape Echo & Spring Reverb'
      }
    },
    {
      id: 'inst-3',
      name: 'Sequential Prophet-6 & Grand Piano',
      category: 'keys',
      artist: 'Thảo Vy',
      signalChain: 'Radial JDI Stereo -> API 3124+ -> Warm Bus Compressor',
      soundProfile: 'piano',
      description:
        'Kết hợp giữa tiếng dương cầm giàu nhạc tính và lớp analog synth ấm dày, tạo nền hòa âm rộng mở.',
      imageUrl: '',
      specs: {
        'Polyphony': '6-Voice True Analog / Acoustic Grand',
        'Bộ lọc': 'Curtis Low-pass / High-pass',
        'Preamp': 'API Discrete Class-A',
        'Ứng dụng': 'Ballad, Ambient, Neo-Soul'
      }
    },
    {
      id: 'inst-4',
      name: 'Neumann U87 Ai & Tube Preamp',
      category: 'studio',
      artist: 'Phòng thu Hosana',
      signalChain: 'Neumann U87 Ai -> Universal Audio LA-610 MkII -> Apollo x8p',
      soundProfile: 'mic',
      description:
        'Chuỗi thu giọng hát chuẩn mực tại Hosana Studio, lưu giữ trọn vẹn hơi thở, độ ấm trung âm và chi tiết không gian.',
      imageUrl: '',
      specs: {
        'Micro': 'Neumann U87 Ai Large-Diaphragm',
        'Hướng thu': 'Cardioid / Omni / Figure-8',
        'Compressor': 'Optical T4 Tube Compression',
        'Tần số lấy mẫu': '96kHz / 24-bit'
      }
    },
    {
      id: 'inst-5',
      name: 'Ludwig Vintage Maple Kit & Percussion',
      category: 'percussion',
      artist: 'Gia Bảo',
      signalChain: 'AKG D112 + Royer R121 Overhead -> SSL SiX Console',
      soundProfile: 'drums',
      description:
        'Bộ trống gỗ maple ấm tiếng kết hợp shaker, cajon và chimes cho nhịp điệu tinh tế không lấn át vocal.',
      imageUrl: '',
      specs: {
        'Vỏ trống': '7-Ply North American Maple',
        'Cymbal': 'Zildjian K Custom Dark',
        'Kick': '20x14 Vintage Warmth',
        'Môi trường': 'Phòng gỗ tiêu âm tự nhiên'
      }
    }
  ],
  shows: [
    {
      id: 'show-1',
      title: 'Đêm Nhạc: Khoảng Lặng Ánh Sáng',
      date: '2026-12-20',
      time: '20:00',
      venue: 'Nhà hát Nhỏ Sân Khấu Nghệ Thuật',
      city: 'TP. Hồ Chí Minh',
      status: 'upcoming',
      ticketPrice: '450.000đ - 850.000đ',
      posterUrl: '',
      description:
        'Đêm diễn đặc biệt cuối năm với hệ thống ánh sáng neon-noir tối giản và 14 bản phối hoàn toàn mới.',
      setlist: [
        'Khúc Dạo Đầu Ánh Vàng',
        'Mưa Trên Phím Đàn',
        'Khoảng Lặng Sau Màn Nhung',
        'Giấc Mơ Phố Đêm',
        'Hosana Encore (Acoustic Version)'
      ]
    },
    {
      id: 'show-2',
      title: 'Acoustic Lounge: Vệt Đỏ Trên Sân Khấu',
      date: '2027-01-17',
      time: '19:30',
      venue: 'The Velvet Room Studio',
      city: 'Đà Lạt',
      status: 'upcoming',
      ticketPrice: '380.000đ',
      posterUrl: '',
      description:
        'Phiên trình diễn thân mật giới hạn 90 khán giả giữa sương lạnh Đà Lạt với bộ dây mộc và Rhodes piano.',
      setlist: [
        'Sương Khuya',
        'Thư Gửi Mùa Đông',
        'Dây Đàn Không Ngủ',
        'Ánh Đèn Sân Ga'
      ]
    },
    {
      id: 'show-3',
      title: 'Hosana Live Session Vol. 03',
      date: '2026-09-12',
      time: '20:00',
      venue: 'Hosana Main Hall',
      city: 'Hà Nội',
      status: 'past',
      ticketPrice: 'Đã bán hết',
      posterUrl: '',
      description:
        'Đêm ghi hình trực tiếp chuỗi tác phẩm tự sự mùa thu cùng tứ tấu đàn dây khách mời.',
      setlist: [
        'Chiều Thu Phố Cổ',
        'Bóng Đèn Vàng',
        'Lời Hứa Bên Hiền Nhà',
        'Thanh Âm Còn Lại'
      ]
    }
  ],
  audio: [
    {
      id: 'audio-1',
      title: 'Khoảng Lặng Ánh Vàng (Live Room)',
      artist: 'Hosana Studio',
      album: 'Ánh Sáng & Thanh Âm',
      duration: '04:18',
      bpm: 76,
      key: 'Dm',
      mode: 'ambient',
      audioUrl: '',
      coverUrl: '',
      description: 'Khúc mở màn mang âm hưởng ambient điện ảnh, kết hợp tiếng đàn dây và pad analog ấm áp.'
    },
    {
      id: 'audio-2',
      title: 'Mưa Trên Phím Đàn (Acoustic)',
      artist: 'Minh Khôi & Thảo Vy',
      album: 'Acoustic Sessions',
      duration: '03:54',
      bpm: 84,
      key: 'Cmaj7',
      mode: 'acoustic',
      audioUrl: '',
      coverUrl: '',
      description: 'Hòa tấu guitar mộc cùng hợp âm mở nhẹ nhàng cho những buổi tối tĩnh tại.'
    },
    {
      id: 'audio-3',
      title: 'Vệt Neon Cuối Phố (Noir Session)',
      artist: 'Hoàng Nam & Hosana',
      album: 'Midnight Stage',
      duration: '04:42',
      bpm: 92,
      key: 'Am',
      mode: 'electric',
      audioUrl: '',
      coverUrl: '',
      description: 'Guitar điện delay không gian hòa quyện với tiết tấu neo-soul trầm lắng.'
    },
    {
      id: 'audio-4',
      title: 'Dương Cầm Đêm Trắng',
      artist: 'Thảo Vy',
      album: 'Piano Sketches',
      duration: '03:36',
      bpm: 72,
      key: 'Fmaj7',
      mode: 'piano',
      audioUrl: '',
      coverUrl: '',
      description: 'Bản độc tấu piano giàu cảm xúc thu trực tiếp bằng cặp micro condenser stereo.'
    }
  ],
  contact: {
    studioName: 'Hosana Studio — Nghệ Thuật & Âm Thanh',
    email: 'booking@hosanastudio.vn',
    phone: '+84 909 686 826',
    address: 'Số 28 Đường Ánh Sáng, Quận 3, TP. Hồ Chí Minh',
    workingHours: 'Thứ 2 – Chủ nhật: 09:00 – 22:00 (Theo lịch hẹn)',
    bookingNote:
      'Nhận lời mời biểu diễn live band, sản xuất âm nhạc, thu âm phòng thu và giữ chỗ vé cho các đêm diễn chính thức của Hosana Studio.',
    socials: {
      facebook: 'https://facebook.com',
      youtube: 'https://youtube.com',
      instagram: 'https://instagram.com',
      spotify: 'https://open.spotify.com',
      tiktok: 'https://tiktok.com'
    }
  }
};

export function getStoredToken() {
  if (memoryToken) return memoryToken;
  try {
    const saved = sessionStorage.getItem(TOKEN_KEY);
    if (saved) {
      memoryToken = saved;
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return '';
}

export function setStoredToken(token) {
  memoryToken = token || '';
  try {
    if (memoryToken) {
      sessionStorage.setItem(TOKEN_KEY, memoryToken);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage access restrictions
  }
}

export function clearStoredToken() {
  setStoredToken('');
}

function normalizeError(status, payload, fallbackMessage) {
  const message =
    (payload && (payload.message || payload.error)) ||
    (Array.isArray(payload?.errors) && payload.errors[0]?.msg) ||
    fallbackMessage ||
    'Đã xảy ra lỗi kết nối đến máy chủ.';
  const err = new Error(message);
  err.status = status;
  err.data = payload;
  return err;
}

function unwrapPayload(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload && payload.data !== undefined) {
    return payload.data;
  }
  return payload;
}

async function request(path, options = {}) {
  const { method = 'GET', body, headers = {}, isFormData = false } = options;
  const token = getStoredToken();
  const requestHeaders = { ...headers };

  if (token && !requestHeaders.Authorization) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let finalBody = body;
  if (body !== undefined && !isFormData && typeof body !== 'string') {
    requestHeaders['Content-Type'] = 'application/json';
    finalBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers: requestHeaders,
      body: finalBody,
      credentials: 'include'
    });
  } catch {
    throw normalizeError(0, null, 'Không thể kết nối đến máy chủ Hosana Studio.');
  }

  const contentType = response.headers.get('content-type') || '';
  let payload = null;
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    payload = text ? { message: text } : null;
  }

  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/login') {
      clearStoredToken();
    }
    throw normalizeError(response.status, payload, `Lỗi máy chủ (${response.status})`);
  }

  if (payload?.token && (path === '/auth/login' || path.startsWith('/auth/admins/'))) {
    setStoredToken(payload.token);
  }

  return unwrapPayload(payload);
}

async function requestWithFallback(paths, options = {}) {
  let lastError;
  for (let i = 0; i < paths.length; i += 1) {
    try {
      return await request(paths[i], options);
    } catch (err) {
      lastError = err;
      if (err.status !== 404 || i === paths.length - 1) {
        throw err;
      }
    }
  }
  throw lastError;
}

function withExpectedVersion(payload, expectedVersion) {
  const resolved =
    expectedVersion !== undefined && expectedVersion !== null
      ? expectedVersion
      : payload?.expectedVersion;
  if (resolved === undefined || resolved === null) {
    return payload;
  }
  return {
    ...(payload || {}),
    expectedVersion: resolved
  };
}

export const api = {
  // Public Content
  async getContent() {
    const data = await request('/content');
    return {
      ...DEFAULT_CONTENT,
      ...data,
      version: data?.version ?? null,
      updatedAt: data?.updatedAt || null,
      home: { ...DEFAULT_CONTENT.home, ...(data?.home || {}) },
      band: {
        story: { ...DEFAULT_CONTENT.band.story, ...(data?.band?.story || {}) },
        members: Array.isArray(data?.band?.members) ? data.band.members : DEFAULT_CONTENT.band.members
      },
      instruments: Array.isArray(data?.instruments) ? data.instruments : DEFAULT_CONTENT.instruments,
      shows: Array.isArray(data?.shows) ? data.shows : DEFAULT_CONTENT.shows,
      audio: Array.isArray(data?.audio) ? data.audio : DEFAULT_CONTENT.audio,
      contact: {
        ...DEFAULT_CONTENT.contact,
        ...(data?.contact || {}),
        socials: { ...DEFAULT_CONTENT.contact.socials, ...(data?.contact?.socials || {}) }
      }
    };
  },

  // Auth
  async login(credentials) {
    const res = await request('/auth/login', {
      method: 'POST',
      body: credentials
    });
    if (res?.token) {
      setStoredToken(res.token);
    }
    return res;
  },

  async logout() {
    try {
      await request('/auth/logout', { method: 'POST' });
    } finally {
      clearStoredToken();
    }
  },

  async getMe() {
    return request('/auth/me');
  },

  async getAdmins() {
    const res = await request('/auth/admins');
    return Array.isArray(res) ? res : res?.admins || [];
  },

  createAdmin(payload) {
    return request('/auth/admins', { method: 'POST', body: payload });
  },

  updateAdmin(id, payload) {
    return request(`/auth/admins/${id}`, { method: 'PUT', body: payload });
  },

  deleteAdmin(id) {
    return request(`/auth/admins/${id}`, { method: 'DELETE' });
  },

  // CMS Content Updates
  updateHome(payload, expectedVersion) {
    return request('/content/home', {
      method: 'PUT',
      body: withExpectedVersion(payload, expectedVersion)
    });
  },

  updateStory(payload, expectedVersion) {
    return requestWithFallback(['/content/band/story', '/content/story'], {
      method: 'PUT',
      body: withExpectedVersion(payload, expectedVersion)
    });
  },

  // Band Members CRUD
  createMember(payload) {
    return requestWithFallback(['/content/band/members', '/members'], {
      method: 'POST',
      body: payload
    });
  },
  updateMember(id, payload, expectedVersion) {
    return requestWithFallback([`/content/band/members/${id}`, `/members/${id}`], {
      method: 'PUT',
      body: withExpectedVersion(payload, expectedVersion)
    });
  },
  deleteMember(id) {
    return requestWithFallback([`/content/band/members/${id}`, `/members/${id}`], {
      method: 'DELETE'
    });
  },

  // Instruments CRUD
  createInstrument(payload) {
    return requestWithFallback(['/content/instruments', '/instruments'], {
      method: 'POST',
      body: payload
    });
  },
  updateInstrument(id, payload, expectedVersion) {
    return requestWithFallback([`/content/instruments/${id}`, `/instruments/${id}`], {
      method: 'PUT',
      body: withExpectedVersion(payload, expectedVersion)
    });
  },
  deleteInstrument(id) {
    return requestWithFallback([`/content/instruments/${id}`, `/instruments/${id}`], {
      method: 'DELETE'
    });
  },

  // Shows CRUD
  createShow(payload) {
    return requestWithFallback(['/content/shows', '/shows'], {
      method: 'POST',
      body: payload
    });
  },
  updateShow(id, payload, expectedVersion) {
    return requestWithFallback([`/content/shows/${id}`, `/shows/${id}`], {
      method: 'PUT',
      body: withExpectedVersion(payload, expectedVersion)
    });
  },
  deleteShow(id) {
    return requestWithFallback([`/content/shows/${id}`, `/shows/${id}`], {
      method: 'DELETE'
    });
  },

  // Audio CRUD
  createAudio(payload) {
    return requestWithFallback(['/content/audio', '/audio'], {
      method: 'POST',
      body: payload
    });
  },
  updateAudio(id, payload, expectedVersion) {
    return requestWithFallback([`/content/audio/${id}`, `/audio/${id}`], {
      method: 'PUT',
      body: withExpectedVersion(payload, expectedVersion)
    });
  },
  deleteAudio(id) {
    return requestWithFallback([`/content/audio/${id}`, `/audio/${id}`], {
      method: 'DELETE'
    });
  },

  // Contact
  updateContact(payload, expectedVersion) {
    return request('/content/contact', {
      method: 'PUT',
      body: withExpectedVersion(payload, expectedVersion)
    });
  },

  // Bookings
  createBooking(payload) {
    return request('/bookings', { method: 'POST', body: payload });
  },
  async getBookings(params = {}) {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'all') query.set('status', params.status);
    if (params.search && params.search.trim()) query.set('search', params.search.trim());
    const qs = query.toString() ? `?${query.toString()}` : '';
    const data = await request(`/bookings${qs}`);
    return Array.isArray(data) ? data : data?.bookings || data?.items || [];
  },
  updateBooking(id, payload) {
    return requestWithFallback([`/bookings/${id}/status`, `/bookings/${id}`], {
      method: 'PATCH',
      body: payload
    });
  },
  updateBookingStatus(id, status) {
    return this.updateBooking(id, { status });
  },
  deleteBooking(id) {
    return request(`/bookings/${id}`, { method: 'DELETE' });
  },

  // Export / Import JSON
  exportContent() {
    return requestWithFallback(['/content/export', '/export']);
  },
  importContent(payload, { dryRun = false } = {}) {
    const suffix = dryRun ? '?dryRun=true' : '';
    return requestWithFallback([`/content/import${suffix}`, `/import${suffix}`], {
      method: 'POST',
      body: payload
    });
  },

  // Cloudinary Media (folder: hosana)
  async listMedia() {
    const res = await request(`/media/list?folder=${encodeURIComponent(env.cloudinaryFolder)}`);
    const items = Array.isArray(res) ? res : res?.resources || res?.items || [];
    return items.map((item) => ({
      publicId: item.public_id || item.publicId || item.id || '',
      url: item.secure_url || item.url || '',
      format: item.format || '',
      width: item.width || null,
      height: item.height || null,
      createdAt: item.created_at || item.createdAt || ''
    }));
  },

  signMediaUpload() {
    return request('/media/sign', {
      method: 'POST',
      body: { folder: env.cloudinaryFolder }
    });
  },

  async uploadMediaFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', env.cloudinaryFolder);
    const res = await request('/media/upload', {
      method: 'POST',
      body: formData,
      isFormData: true
    });
    return {
      publicId: res?.public_id || res?.publicId || '',
      url: res?.secure_url || res?.url || ''
    };
  },

  deleteMedia(publicId, force = false) {
    return request('/media', {
      method: 'DELETE',
      body: { publicId, force: Boolean(force) }
    });
  }
};

export default api;
