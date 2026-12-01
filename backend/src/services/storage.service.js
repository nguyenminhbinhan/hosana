import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import mysql from 'mysql2/promise';
import env from '../config/env.js';
import {
  isValidHttpsOrRelativeUrlOrEmpty,
  isValidUrlOrEmpty,
} from '../utils/url.js';

export function createSeedData() {
  const now = new Date().toISOString();
  return {
    version: 1,
    updatedAt: now,
    home: {
      badge: 'Sài Gòn • Indie Worship & Ambient Acoustic',
      headline: 'HOSANA STUDIO',
      subheadline: 'Nơi âm thanh chạm vào tĩnh lặng',
      description:
        'Tập thể nghệ sĩ, nhà sản xuất và kỹ sư âm thanh tại TP. Hồ Chí Minh — kiến tạo những đêm nhạc thính phòng ấm áp, phối khí analog và không gian thu âm giàu cảm xúc.',
      spotlightTitle: 'Đêm Nhạc Tháng 12 — Ánh Sáng & Dây Đàn',
      spotlightSubtitle: 'Live Acoustic Session tại Nhà Hát Nhỏ Sài Gòn • Phiên bản thu âm trực tiếp',
      heroImageUrl: '',
      ctaPrimaryLabel: 'Khám phá Show diễn',
      ctaSecondaryLabel: 'Đặt lịch biểu diễn',
      featuredShowId: 'show-1',
      stats: [
        { label: 'Show diễn Live', value: '48+' },
        { label: 'Nhạc cụ phòng thu', value: '24' },
        { label: 'Nghệ sĩ cốt cán', value: '06' },
        { label: 'Năm hoạt động', value: '07' },
      ],
    },
    band: {
      story: {
        title: 'Hành Trình Âm Thanh Của Hosana Studio',
        subtitle: 'Từ căn phòng thu nhỏ đầy dây cáp đến sân khấu thính phòng đương đại',
        paragraphs: [
          'Khởi nguồn từ năm 2019 tại một phòng thu gác mái ở Quận 3, Hosana Studio bắt đầu như nơi gặp gỡ của những người bạn yêu thích chất âm mộc mạc của gỗ đàn acoustic hòa quyện cùng không gian reverb mênh mang của synthesizer analog.',
          'Chúng tôi tin rằng mỗi bản nhạc không chỉ là sự sắp đặt của nhịp điệu và hòa âm, mà là một câu chuyện được kể bằng hơi thở, tiếng vang của căn phòng và độ rung chân thật của từng nhạc cụ.',
          'Trải qua hơn 7 năm hoạt động, Hosana Studio vừa là ban nhạc biểu diễn trực tiếp, vừa là xưởng sáng tác – thu âm độc lập, nơi mọi thanh âm đều được tinh chỉnh tỉ mỉ từ nguồn thu đến sân khấu.',
        ],
        pillars: [
          {
            id: 'pillar-1',
            title: 'Âm Sắc Nguyên Bản',
            icon: 'waveform',
            description:
              'Ưu tiên nhạc cụ thật, preamp đèn và kỹ thuật thu âm giữ trọn độ động tự nhiên của người chơi.',
          },
          {
            id: 'pillar-2',
            title: 'Không Gian Thính Phòng',
            icon: 'sparkles',
            description:
              'Thiết kế sân khấu tối giản với ánh sáng vàng ấm, đưa khán giả vào cự ly gần nhất với ban nhạc.',
          },
          {
            id: 'pillar-3',
            title: 'Cộng Hưởng Tập Thể',
            icon: 'users',
            description:
              'Mỗi thành viên là một mảnh ghép độc lập nhưng luôn đối thoại và nâng đỡ nhau trong từng bản phối.',
          },
        ],
      },
      members: [
        {
          id: 'mem-1',
          name: 'Nguyễn Minh Khôi',
          initials: 'MK',
          role: 'Giám đốc Âm nhạc • Acoustic Guitar & Vocal',
          instrument: 'Taylor 814ce / Nylon Classical',
          bio: 'Người sáng lập Hosana Studio, phụ trách sáng tác chính, hòa âm tổng thể và dẫn dắt chất âm mộc mạc đặc trưng của ban nhạc.',
          avatarUrl: '',
          signatureQuote: 'Mỗi hợp âm vang lên đều cần một khoảng lặng để người nghe tự soi thấy mình.',
        },
        {
          id: 'mem-2',
          name: 'Trần Thảo Vy',
          initials: 'TV',
          role: 'Lead Vocal • Piano & Rhodes',
          instrument: 'Nord Stage 4 / Fender Rhodes',
          bio: 'Sở hữu giọng hát nội lực giàu chất tự sự cùng lối chơi piano tinh tế, tạo điểm tựa cảm xúc cho các bản ballad và ambient.',
          avatarUrl: '',
          signatureQuote: 'Hát là cách giữ lại những rung động mong manh nhất của ký ức.',
        },
        {
          id: 'mem-3',
          name: 'Lê Hoàng Nam',
          initials: 'HN',
          role: 'Electric Guitar • Soundscape Design',
          instrument: 'Fender Jazzmaster / Analog Delay',
          bio: 'Kiến trúc sư của những lớp âm thanh vang rộng với hệ thống pedalboard analog, delay băng từ và volume swell.',
          avatarUrl: '',
          signatureQuote: 'Ánh sáng trên sân khấu cũng có thể nghe thấy qua từng lớp reverb.',
        },
        {
          id: 'mem-4',
          name: 'Phạm Đức Anh',
          initials: 'ĐA',
          role: 'Bass Guitar • Upright & Synth Bass',
          instrument: 'Fender ’60s Jazz Bass',
          bio: 'Giữ nhịp cầu nối giữa hòa âm và tiết tấu, kết hợp linh hoạt giữa Fender Jazz Bass cổ điển và Sub Synth dày ấm.',
          avatarUrl: '',
          signatureQuote: 'Nhịp điệu đẹp nhất là nhịp điệu khiến trái tim khán giả đập cùng tần số.',
        },
        {
          id: 'mem-5',
          name: 'Vũ Gia Bảo',
          initials: 'GB',
          role: 'Drums • Percussion & Hybrid Kit',
          instrument: 'Ludwig Legacy Mahogany Kit',
          bio: 'Theo đuổi phong cách đánh tiết chế và giàu sắc thái, kết hợp trống acoustic cùng bộ gõ thủ công và sample pad.',
          avatarUrl: '',
          signatureQuote: 'Tiết tấu tinh tế giúp vocal và dây đàn có không gian thở tự nhiên.',
        },
        {
          id: 'mem-6',
          name: 'Đỗ Ngọc Lan',
          initials: 'NL',
          role: 'Synthesizer • Cello & Audio Engineer',
          instrument: 'Sequential Prophet-6 / Cello',
          bio: 'Phụ trách mảng dây, lớp pad không gian và trực tiếp cân chỉnh FOH/thu âm cho toàn bộ các phiên live session của studio.',
          avatarUrl: '',
          signatureQuote: 'Thanh âm trung thực bắt đầu từ sự tôn trọng từng rung động nhỏ nhất.',
        },
      ],
    },
    instruments: [
      {
        id: 'inst-1',
        name: 'Taylor 814ce Builder’s Edition',
        category: 'strings',
        categoryLabel: 'Dây & Guitar',
        artist: 'Nguyễn Minh Khôi',
        glow: 'gold',
        soundProfile: 'acoustic',
        description:
          'Cây đàn acoustic chủ lực cho mọi bản thu mộc và sân khấu unplugged với dải trung ấm áp, chi tiết.',
        shortDesc:
          'Cây đàn acoustic chủ lực cho mọi bản thu mộc và sân khấu unplugged với dải trung ấm áp, chi tiết.',
        signalChain: 'Taylor 814ce → Neve 1073 Preamp → Neumann KM184 Stereo Pair → Warm Reverb',
        specs: {
          'Mặt gỗ': 'Sitka Spruce V-Class Bracing',
          'Lưng & Hông': 'Indian Rosewood nguyên tấm',
          'Pickup': 'Expression System 2 kết hợp thu micro đôi',
        },
        imageUrl: '',
      },
      {
        id: 'inst-2',
        name: 'Fender Jazzmaster American Vintage II',
        category: 'strings',
        categoryLabel: 'Dây & Guitar',
        artist: 'Lê Hoàng Nam',
        glow: 'crimson',
        soundProfile: 'electric',
        description:
          'Tạo nên những mảng âm thanh ambient lấp lánh, dày dặn và đầy chiều sâu trong các đoạn cao trào.',
        shortDesc:
          'Tạo nên những mảng âm thanh ambient lấp lánh, dày dặn và đầy chiều sâu trong các đoạn cao trào.',
        signalChain: 'Jazzmaster 66 → Strymon Timeline & BigSky → Vox AC30 Handwired → Royer R-121',
        specs: {
          'Pickup': 'Pure Vintage ’66 Single-Coil',
          'Pedalboard': 'Stereo True-Bypass Analog & Delay',
          'Sở trường': 'Volume swell & Shimmer reverb',
        },
        imageUrl: '',
      },
      {
        id: 'inst-3',
        name: 'Fender American Original ’60s Jazz Bass',
        category: 'strings',
        categoryLabel: 'Dây & Guitar',
        artist: 'Phạm Đức Anh',
        glow: 'gold',
        soundProfile: 'bass',
        description:
          'Nền trầm chắc gọn, tròn trịa và giàu độ nảy, giữ vững cấu trúc groove cho toàn bộ ban nhạc.',
        shortDesc:
          'Nền trầm chắc gọn, tròn trịa và giàu độ nảy, giữ vững cấu trúc groove cho toàn bộ ban nhạc.',
        signalChain: '’60s Jazz Bass → Noble Tube Bass DI → Universal Audio LA-2A → Ampeg B-15',
        specs: {
          'Dây đàn': 'Flatwound Thomastik-Infeld Vintage',
          'Preamp': 'Tube DI giữ dải low-end sạch sẽ',
          'Phong cách': 'Fingerstyle & Muted Groove',
        },
        imageUrl: '',
      },
      {
        id: 'inst-4',
        name: 'Nord Stage 4 88 Hammer Action',
        category: 'keys',
        categoryLabel: 'Phím & Synth',
        artist: 'Trần Thảo Vy',
        glow: 'gold',
        soundProfile: 'piano',
        description:
          'Trái tim hòa âm của sân khấu live với tiếng grand piano cảm xúc và electric piano Rhodes cổ điển.',
        shortDesc:
          'Trái tim hòa âm của sân khấu live với tiếng grand piano cảm xúc và electric piano Rhodes cổ điển.',
        signalChain: 'Nord Stage 4 → Radial JDI Stereo → Rupert Neve Designs 542 Tape Emulator',
        specs: {
          'Bàn phím': '88 phím búa Triple Sensor độ nhạy cao',
          'Âm sắc': 'White Grand & Vintage EP73 Mark I',
          'Biểu diễn': 'Chia lớp layer mượt mà theo từng show',
        },
        imageUrl: '',
      },
      {
        id: 'inst-5',
        name: 'Sequential Prophet-6 Analog Poly Synth',
        category: 'keys',
        categoryLabel: 'Phím & Synth',
        artist: 'Đỗ Ngọc Lan',
        glow: 'crimson',
        soundProfile: 'synth',
        description:
          'Bộ tổng hợp analog thuần túy mang lại những dải pad ấm áp, arpeggio sống động và sắc thái điện ảnh.',
        shortDesc:
          'Bộ tổng hợp analog thuần túy mang lại những dải pad ấm áp, arpeggio sống động và sắc thái điện ảnh.',
        signalChain: 'Prophet-6 → Eventide H90 Harmonizer → SSL Six Stereo Line Input',
        specs: {
          'Kiến trúc': '6-voice Pure Analog VCO & Discrete Filter',
          'Điều biến': 'Biến tấu âm sắc trực tiếp theo thời gian thực',
          'Đồng bộ': 'MIDI Clock cùng hệ thống live',
        },
        imageUrl: '',
      },
      {
        id: 'inst-6',
        name: 'Ludwig Legacy Mahogany Drum Kit',
        category: 'percussion',
        categoryLabel: 'Bộ Gõ & Trống',
        artist: 'Vũ Gia Bảo',
        glow: 'crimson',
        soundProfile: 'drums',
        description:
          'Bộ trống vỏ gỗ mahogany cho tiếng kick sâu lắng, snare giòn ấm phù hợp không gian thính phòng.',
        shortDesc:
          'Bộ trống vỏ gỗ mahogany cho tiếng kick sâu lắng, snare giòn ấm phù hợp không gian thính phòng.',
        signalChain: 'Ludwig Legacy → Shure Beta 52A + Coles 4038 Overhead → API 3124+ Preamp',
        specs: {
          'Cấu hình': '20" Kick, 14" Snare đồng thau, 12" & 14" Tom',
          'Cymbal': 'Istanbul Agop Traditional mỏng, độ ngân êm',
          'Hybrid': 'Kết hợp Roland SPD-SX cho lớp percussion điện tử',
        },
        imageUrl: '',
      },
      {
        id: 'inst-7',
        name: 'Neumann U87 Ai & Neve 1073 Chain',
        category: 'studio',
        categoryLabel: 'Phòng Thu & Micro',
        artist: 'Hosana Studio Control Room',
        glow: 'gold',
        soundProfile: 'mic',
        description:
          'Chuỗi thu giọng hát và nhạc cụ chuẩn tham chiếu tại phòng thu Hosana, tái tạo trọn vẹn hơi thở nghệ sĩ.',
        shortDesc:
          'Chuỗi thu giọng hát và nhạc cụ chuẩn tham chiếu tại phòng thu Hosana, tái tạo trọn vẹn hơi thở nghệ sĩ.',
        signalChain: 'Neumann U87 Ai → AMS Neve 1073SPX → Tube-Tech CL 1B → Lynx Aurora(n)',
        specs: {
          'Micro': 'Condenser màng lớn 3 hướng thu linh hoạt',
          'Compressor': 'Optical Tube mượt mà tự nhiên',
          'Chuyển đổi': 'AD/DA 24-bit / 96kHz độ trễ siêu thấp',
        },
        imageUrl: '',
      },
    ],
    shows: [
      {
        id: 'show-1',
        date: '2026-12-20',
        day: '20',
        month: 'TH12',
        year: '2026',
        time: '19:30',
        title: 'Ánh Sáng & Dây Đàn',
        subtitle: 'Hosana Winter Acoustic Session',
        venue: 'Nhà Hát Nhỏ Sài Gòn (5B Võ Văn Tần)',
        city: 'TP. Hồ Chí Minh',
        status: 'upcoming',
        statusLabel: 'Đang mở vé',
        ticketPrice: '450.000đ – 850.000đ',
        format: 'Live Acoustic & String Quartet',
        description:
          'Đêm nhạc khép lại năm 2026 trong không gian thính phòng ấm cúng 250 chỗ ngồi, nơi Hosana Studio trình diễn trọn vẹn EP mới cùng tứ tấu dây và phần giao lưu hậu trường.',
        setlist: [
          'Khúc Dạo Đầu Trên Gác Mái',
          'Ánh Sáng Trong Tĩnh Lặng',
          'Phố Đêm Mưa Nhẹ',
          'Lời Hứa Mùa Đông',
          'Chạm Vào Bình Minh (Encore)',
        ],
        gearHighlight: 'Taylor 814ce, Nord Stage 4, Prophet-6 & Neumann KM184 Stereo',
        posterUrl: '',
      },
      {
        id: 'show-2',
        date: '2027-01-18',
        day: '18',
        month: 'TH01',
        year: '2027',
        time: '20:00',
        title: 'Tĩnh Lặng Giữa Phố',
        subtitle: 'Midnight Ambient & Piano Showcase',
        venue: 'Phòng Trà Đương Đại Soul Live Project',
        city: 'TP. Hồ Chí Minh',
        status: 'upcoming',
        statusLabel: 'Sắp hết vé',
        ticketPrice: '520.000đ',
        format: 'Intimate Full-Band Session',
        description:
          'Buổi trình diễn giới hạn chỉ 120 khán giả với hệ thống âm thanh vòm gần, tập trung vào những bản phối giàu không gian giữa piano, synth analog và electric guitar.',
        setlist: [
          'Dòng Chảy Không Tên',
          'Hơi Thở Của Gỗ',
          'Khoảng Lặng Tháng Giêng',
          'Về Phía Ánh Đèn',
        ],
        gearHighlight: 'Fender Jazzmaster, Sequential Prophet-6, Ludwig Legacy',
        posterUrl: '',
      },
      {
        id: 'show-3',
        date: '2027-02-14',
        day: '14',
        month: 'TH02',
        year: '2027',
        time: '19:00',
        title: 'Giai Điệu Cao Nguyên',
        subtitle: 'Hosana Unplugged at Đà Lạt',
        venue: 'Khu Rừng Thông Phố Bên Đồi',
        city: 'Đà Lạt',
        status: 'upcoming',
        statusLabel: 'Đang mở vé',
        ticketPrice: '600.000đ',
        format: 'Outdoor Sunset Acoustic',
        description:
          'Chuyến lưu diễn đầu xuân giữa tiết trời se lạnh Đà Lạt, mang âm thanh mộc mạc hòa vào tiếng thông reo lúc hoàng hôn.',
        setlist: [
          'Sương Sớm Trên Đồi',
          'Những Mùa Đi Qua',
          'Bài Ca Cho Người Ở Lại',
          'Bình Yên Nơi Này',
        ],
        gearHighlight: 'Hệ thống thu thanh di động Neve + Acoustic Rig',
        posterUrl: '',
      },
      {
        id: 'show-4',
        date: '2026-10-08',
        day: '08',
        month: 'TH10',
        year: '2026',
        time: '20:00',
        title: 'Đêm Thu Analog',
        subtitle: 'Live Studio Recording & Fan Gathering',
        venue: 'Hosana Studio Live Room (Quận 3)',
        city: 'TP. Hồ Chí Minh',
        status: 'past',
        statusLabel: 'Đã diễn ra',
        ticketPrice: '380.000đ',
        format: 'Live-to-Tape Studio Session',
        description:
          'Buổi thu âm trực tiếp trước 60 khán giả thân thiết ngay tại phòng thu của Hosana, ghi lại toàn bộ phiên bản live cho album sắp phát hành.',
        setlist: [
          'Tín Hiệu Đầu Tiên',
          'Mưa Trên Mái Tôn',
          'Ánh Sáng Trong Tĩnh Lặng',
          'Đêm Thu Analog',
        ],
        gearHighlight: 'Full Studio Analog Chain — Neumann U87 Ai & Neve 1073',
        posterUrl: '',
      },
    ],
    audio: [
      {
        id: 'audio-1',
        title: 'Ánh Sáng Trong Tĩnh Lặng',
        artist: 'Hosana Studio',
        album: 'Ánh Sáng & Thanh Âm',
        bpm: 74,
        key: 'D Major',
        keySignature: 'D Major',
        mode: 'acoustic',
        duration: '04:28',
        audioUrl: '',
        coverUrl: '',
        description:
          'Bản thu acoustic chủ đề với tiếng đàn Taylor 814ce kết hợp cùng dây cello mộc và hòa âm giọng bè ấm áp.',
      },
      {
        id: 'audio-2',
        title: 'Khoảng Trời Sau Cơn Mưa',
        artist: 'Hosana Studio feat. Trần Thảo Vy',
        album: 'Live Room Sessions',
        bpm: 88,
        key: 'A Minor',
        keySignature: 'A Minor',
        mode: 'electric',
        duration: '05:12',
        audioUrl: '',
        coverUrl: '',
        description:
          'Không gian indie rock tiết chế, nổi bật với những câu riff delay băng từ của Jazzmaster và tiết tấu chắc gọn từ bộ trống Ludwig.',
      },
      {
        id: 'audio-3',
        title: 'Dòng Chảy Lúc Nửa Đêm',
        artist: 'Hosana Studio Soundscape',
        album: 'Midnight Synth',
        bpm: 64,
        key: 'F Major',
        keySignature: 'F Major',
        mode: 'ambient',
        duration: '06:05',
        audioUrl: '',
        coverUrl: '',
        description:
          'Tác phẩm ambient thiền định dựng từ Prophet-6 analog pad, Rhodes piano và âm thanh tự nhiên thu tại phòng live.',
      },
    ],
    contact: {
      studioName: 'Hosana Studio',
      email: 'booking@hosanastudio.vn',
      phone: '+84 909 482 716',
      managerName: 'Nguyễn Minh Khôi (Studio Director)',
      address: '214/18 Nguyễn Đình Chiểu, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
      hours: 'Thứ 2 – Thứ 7: 09:30 – 21:30 (Đặt lịch trước vào Chủ Nhật)',
      workingHours: 'Thứ 2 – Thứ 7: 09:30 – 21:30 (Đặt lịch trước vào Chủ Nhật)',
      bookingNote: 'Nhận đặt lịch biểu diễn Live Show, Acoustic Night và thu âm phòng thu chuyên nghiệp.',
      socials: {
        youtube: 'https://youtube.com/@hosanastudio',
        spotify: 'https://open.spotify.com/artist/hosanastudio',
        facebook: 'https://facebook.com/hosanastudio.vn',
        instagram: 'https://instagram.com/hosanastudio.vn',
        tiktok: 'https://tiktok.com/@hosanastudio',
      },
    },
    bookings: [],
    admins: [buildDefaultAdminRecord()],
  };
}

function buildDefaultAdminRecord() {
  const now = new Date().toISOString();
  return {
    id: 'adm-1',
    username: env.admin.username,
    displayName: 'Quản trị viên chính',
    role: 'super_admin',
    passwordHash: env.admin.passwordHash,
    createdAt: now,
    updatedAt: now,
  };
}

const VALID_ADMIN_ROLES = new Set(['super_admin', 'editor']);

function normalizeAdminsArray(admins) {
  if (!Array.isArray(admins) || admins.length === 0) {
    return { admins: [buildDefaultAdminRecord()], changed: true };
  }

  let changed = false;
  const normalized = admins.map((admin, idx) => {
    if (VALID_ADMIN_ROLES.has(admin?.role)) {
      return admin;
    }
    changed = true;
    const isPrimary = admin?.id === 'adm-1' || idx === 0;
    return {
      ...admin,
      role: isPrimary ? 'super_admin' : 'editor',
    };
  });

  if (!normalized.some((admin) => admin.role === 'super_admin')) {
    normalized[0] = { ...normalized[0], role: 'super_admin' };
    changed = true;
  }

  return { admins: normalized, changed };
}

function normalizeDatabase(rawDb) {
  const db = rawDb && typeof rawDb === 'object' ? { ...rawDb } : createSeedData();
  let changed = false;

  const parsedVersion = Number(db.version);
  if (!Number.isInteger(parsedVersion) || parsedVersion < 1) {
    db.version = 1;
    changed = true;
  } else if (db.version !== parsedVersion) {
    db.version = parsedVersion;
    changed = true;
  }

  if (typeof db.updatedAt !== 'string' || db.updatedAt.trim().length === 0) {
    db.updatedAt = new Date().toISOString();
    changed = true;
  }

  const { admins, changed: adminsChanged } = normalizeAdminsArray(db.admins);
  if (adminsChanged) {
    db.admins = admins;
    changed = true;
  }

  return { db, changed };
}

let writeQueue = Promise.resolve();
let tidbPool = null;
let tidbInitPromise = null;

const TIDB_STORE_KEY = 'main';
const TIDB_BACKUP_KEY = 'backup_before_import';
const SYSTEM_SCHEMAS = new Set([
  'sys',
  'mysql',
  'information_schema',
  'performance_schema',
]);

function sanitizeDatabaseName(rawName) {
  const cleaned = String(rawName || '')
    .trim()
    .replace(/[^a-zA-Z0-9_]/g, '');
  if (!cleaned || SYSTEM_SCHEMAS.has(cleaned.toLowerCase())) {
    return 'hosana';
  }
  return cleaned;
}

function buildTidbConfig({ includeDatabase = true } = {}) {
  const sslConfig = env.db.ssl
    ? {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: env.db.sslRejectUnauthorized,
        ...(env.db.caCert ? { ca: env.db.caCert } : {}),
      }
    : undefined;

  if (env.db.url) {
    const parsed = new URL(env.db.url);
    const dbName = sanitizeDatabaseName(parsed.pathname.replace(/^\/+/, '') || env.db.name);
    return {
      host: parsed.hostname,
      port: parsed.port ? Number.parseInt(parsed.port, 10) : 4000,
      user: decodeURIComponent(parsed.username || ''),
      password: decodeURIComponent(parsed.password || ''),
      ...(includeDatabase ? { database: dbName } : {}),
      ssl: sslConfig,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      enableKeepAlive: true,
    };
  }

  const dbName = sanitizeDatabaseName(env.db.name);
  return {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    ...(includeDatabase ? { database: dbName } : {}),
    ssl: sslConfig,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    enableKeepAlive: true,
  };
}

function getTidbPool() {
  if (!tidbPool) {
    tidbPool = mysql.createPool(buildTidbConfig({ includeDatabase: true }));
  }
  return tidbPool;
}

async function ensureTidbReady() {
  if (!tidbInitPromise) {
    tidbInitPromise = (async () => {
      const targetConfig = buildTidbConfig({ includeDatabase: true });
      const bootstrapConn = await mysql.createConnection(
        buildTidbConfig({ includeDatabase: false })
      );
      try {
        await bootstrapConn.query(
          `CREATE DATABASE IF NOT EXISTS \`${targetConfig.database}\``
        );
      } finally {
        await bootstrapConn.end();
      }

      const pool = getTidbPool();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS hosana_store (
          store_key VARCHAR(64) PRIMARY KEY,
          payload LONGTEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      const seedJson = JSON.stringify(createSeedData());
      await pool.query(
        'INSERT IGNORE INTO hosana_store (store_key, payload) VALUES (?, ?)',
        [TIDB_STORE_KEY, seedJson]
      );
      const [rows] = await pool.query(
        'SELECT payload FROM hosana_store WHERE store_key = ? LIMIT 1',
        [TIDB_STORE_KEY]
      );
      if (Array.isArray(rows) && rows.length > 0) {
        const parsed = JSON.parse(rows[0].payload);
        const { db: normalized, changed } = normalizeDatabase(parsed);
        if (changed) {
          await pool.query(
            'UPDATE hosana_store SET payload = ? WHERE store_key = ?',
            [JSON.stringify(normalized), TIDB_STORE_KEY]
          );
        }
      }
    })().catch((err) => {
      tidbInitPromise = null;
      throw err;
    });
  }
  return tidbInitPromise;
}

function enqueueWrite(task) {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => {});
  return next;
}

async function writeFileAtomically(filePath, dataObj) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = path.join(
    dir,
    `.${path.basename(filePath)}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  const serialized = `${JSON.stringify(dataObj, null, 2)}\n`;
  await fs.writeFile(tempPath, serialized, 'utf8');
  await fs.rename(tempPath, filePath);
}

export async function ensureDatabase() {
  if (env.db.enabled) {
    return ensureTidbReady();
  }

  return enqueueWrite(async () => {
    try {
      const raw = await fs.readFile(env.dataFilePath, 'utf8');
      if (raw.trim().length > 0) {
        const parsed = JSON.parse(raw);
        const { db: normalized, changed } = normalizeDatabase(parsed);
        if (changed) {
          await writeFileAtomically(env.dataFilePath, normalized);
        }
        return;
      }
    } catch (err) {
      if (err.code !== 'ENOENT' && !(err instanceof SyntaxError)) {
        throw err;
      }
      if (err instanceof SyntaxError) {
        throw new Error(`Corrupted database JSON at ${env.dataFilePath}: ${err.message}`);
      }
    }

    const seed = createSeedData();
    await writeFileAtomically(env.dataFilePath, seed);
  });
}

export async function readDatabase() {
  await ensureDatabase();

  if (env.db.enabled) {
    const pool = getTidbPool();
    const [rows] = await pool.query(
      'SELECT payload FROM hosana_store WHERE store_key = ? LIMIT 1',
      [TIDB_STORE_KEY]
    );
    if (!Array.isArray(rows) || rows.length === 0) {
      const seed = createSeedData();
      await pool.query(
        'INSERT IGNORE INTO hosana_store (store_key, payload) VALUES (?, ?)',
        [TIDB_STORE_KEY, JSON.stringify(seed)]
      );
      return seed;
    }
    const parsed = JSON.parse(rows[0].payload);
    return normalizeDatabase(parsed).db;
  }

  const raw = await fs.readFile(env.dataFilePath, 'utf8');
  const parsed = JSON.parse(raw);
  return normalizeDatabase(parsed).db;
}

export async function writeDatabase(nextData) {
  if (env.db.enabled) {
    await ensureDatabase();
    const pool = getTidbPool();
    await pool.query(
      'INSERT INTO hosana_store (store_key, payload) VALUES (?, ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)',
      [TIDB_STORE_KEY, JSON.stringify(nextData)]
    );
    return nextData;
  }

  return enqueueWrite(async () => {
    await writeFileAtomically(env.dataFilePath, nextData);
    return nextData;
  });
}

export async function updateDatabase(mutator, { backupBeforeWrite = false } = {}) {
  if (env.db.enabled) {
    return enqueueWrite(async () => {
      await ensureDatabase();
      const pool = getTidbPool();
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const [rows] = await conn.query(
          'SELECT payload FROM hosana_store WHERE store_key = ? FOR UPDATE',
          [TIDB_STORE_KEY]
        );
        const rawCurrent =
          Array.isArray(rows) && rows.length > 0
            ? JSON.parse(rows[0].payload)
            : createSeedData();
        const current = normalizeDatabase(rawCurrent).db;
        const updated = await mutator(structuredClone(current));
        if (backupBeforeWrite) {
          await conn.query(
            'INSERT INTO hosana_store (store_key, payload) VALUES (?, ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)',
            [TIDB_BACKUP_KEY, JSON.stringify(current)]
          );
        }
        await conn.query(
          'INSERT INTO hosana_store (store_key, payload) VALUES (?, ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)',
          [TIDB_STORE_KEY, JSON.stringify(updated)]
        );
        await conn.commit();
        return updated;
      } catch (err) {
        await conn.rollback().catch(() => {});
        throw err;
      } finally {
        conn.release();
      }
    });
  }

  return enqueueWrite(async () => {
    try {
      await fs.access(env.dataFilePath);
    } catch (err) {
      if (err.code === 'ENOENT') {
        await writeFileAtomically(env.dataFilePath, createSeedData());
      } else {
        throw err;
      }
    }

    const raw = await fs.readFile(env.dataFilePath, 'utf8');
    const current = normalizeDatabase(JSON.parse(raw)).db;
    const updated = await mutator(structuredClone(current));
    if (backupBeforeWrite) {
      const backupPath = path.join(path.dirname(env.dataFilePath), 'hosana-db.backup.json');
      await writeFileAtomically(backupPath, current);
    }
    await writeFileAtomically(env.dataFilePath, updated);
    return updated;
  });
}

export async function getPublicContent() {
  const db = await readDatabase();
  const { home, band, instruments, shows, audio, contact, version, updatedAt } = db;
  return { home, band, instruments, shows, audio, contact, version, updatedAt };
}

export async function exportDatabase() {
  const db = await readDatabase();
  const { admins: _omitAdmins, ...exportable } = db;
  return {
    exportedAt: new Date().toISOString(),
    version: 1,
    data: exportable,
  };
}

function isPlainObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

export function validateDatabaseStructure(candidate) {
  if (!isPlainObject(candidate)) {
    return 'Dữ liệu import phải là một đối tượng JSON hợp lệ.';
  }

  const requiredSections = ['home', 'band', 'instruments', 'shows', 'audio', 'contact'];
  for (const key of requiredSections) {
    if (!(key in candidate)) {
      return `Thiếu mục bắt buộc: "${key}".`;
    }
  }

  if (
    !isPlainObject(candidate.home) ||
    (!isPlainObject(candidate.home.stats) && !Array.isArray(candidate.home.stats))
  ) {
    return 'Mục "home" hoặc "home.stats" không đúng định dạng.';
  }
  if (!isValidUrlOrEmpty(candidate.home.heroImageUrl)) {
    return 'URL ảnh tiêu điểm trang chủ (heroImageUrl) không hợp lệ.';
  }

  if (
    !isPlainObject(candidate.band) ||
    !isPlainObject(candidate.band.story) ||
    !Array.isArray(candidate.band.story.paragraphs) ||
    !Array.isArray(candidate.band.story.pillars) ||
    !Array.isArray(candidate.band.members)
  ) {
    return 'Mục "band" (story/members) không đúng định dạng.';
  }

  for (const member of candidate.band.members) {
    if (!isPlainObject(member) || !isValidUrlOrEmpty(member.avatarUrl)) {
      return 'Dữ liệu thành viên hoặc URL avatar trong bản import không hợp lệ.';
    }
  }

  if (!Array.isArray(candidate.instruments)) {
    return 'Mục "instruments" phải là một mảng.';
  }
  for (const inst of candidate.instruments) {
    if (!isPlainObject(inst) || !isValidUrlOrEmpty(inst.imageUrl)) {
      return 'Dữ liệu nhạc cụ hoặc URL hình ảnh trong bản import không hợp lệ.';
    }
  }

  if (!Array.isArray(candidate.shows)) {
    return 'Mục "shows" phải là một mảng.';
  }
  for (const show of candidate.shows) {
    if (!isPlainObject(show) || !isValidUrlOrEmpty(show.posterUrl)) {
      return 'Dữ liệu show diễn hoặc URL poster trong bản import không hợp lệ.';
    }
  }

  if (!Array.isArray(candidate.audio)) {
    return 'Mục "audio" phải là một mảng.';
  }
  for (const track of candidate.audio) {
    if (
      !isPlainObject(track) ||
      !isValidHttpsOrRelativeUrlOrEmpty(track.audioUrl) ||
      !isValidUrlOrEmpty(track.coverUrl)
    ) {
      return 'Dữ liệu bản thu hoặc URL audio/cover trong bản import không hợp lệ.';
    }
  }

  if (!isPlainObject(candidate.contact) || !isPlainObject(candidate.contact.socials)) {
    return 'Mục "contact" hoặc "contact.socials" không đúng định dạng.';
  }
  for (const [key, urlVal] of Object.entries(candidate.contact.socials)) {
    if (!isValidUrlOrEmpty(urlVal)) {
      return `Liên kết mạng xã hội "${key}" trong bản import không hợp lệ.`;
    }
  }

  if (candidate.bookings !== undefined) {
    if (!Array.isArray(candidate.bookings) || candidate.bookings.some((b) => !isPlainObject(b))) {
      return 'Mục "bookings" phải là một mảng hợp lệ.';
    }
  }

  return null;
}

function extractValidatedImportCandidate(payload) {
  if (isPlainObject(payload)) {
    delete payload.admins;
  }
  const hasNestedData = isPlainObject(payload) && payload.data !== undefined;
  const candidate = hasNestedData ? payload.data : payload;
  if (isPlainObject(candidate)) {
    delete candidate.admins;
  }

  const validationError = validateDatabaseStructure(candidate);
  if (validationError) {
    const err = new Error(validationError);
    err.statusCode = 400;
    throw err;
  }

  return candidate;
}

export async function previewImportDatabase(payload) {
  const candidate = extractValidatedImportCandidate(payload);
  const current = await readDatabase();

  return {
    currentCounts: {
      members: Array.isArray(current.band?.members) ? current.band.members.length : 0,
      instruments: Array.isArray(current.instruments) ? current.instruments.length : 0,
      shows: Array.isArray(current.shows) ? current.shows.length : 0,
      audio: Array.isArray(current.audio) ? current.audio.length : 0,
      bookings: Array.isArray(current.bookings) ? current.bookings.length : 0,
    },
    importCounts: {
      members: candidate.band.members.length,
      instruments: candidate.instruments.length,
      shows: candidate.shows.length,
      audio: candidate.audio.length,
      bookings: Array.isArray(candidate.bookings) ? candidate.bookings.length : 0,
    },
  };
}

export async function importDatabase(payload) {
  const candidate = extractValidatedImportCandidate(payload);

  const saved = await updateDatabase(
    (current) => {
      const currentVersion =
        Number.isInteger(current.version) && current.version >= 1 ? current.version : 1;
      return {
        version: currentVersion + 1,
        updatedAt: new Date().toISOString(),
        home: candidate.home,
        band: candidate.band,
        instruments: candidate.instruments,
        shows: candidate.shows,
        audio: candidate.audio,
        contact: candidate.contact,
        bookings: Array.isArray(candidate.bookings) ? candidate.bookings : current.bookings || [],
        admins: normalizeAdminsArray(current.admins).admins,
      };
    },
    { backupBeforeWrite: true }
  );

  const { home, band, instruments, shows, audio, contact, version, updatedAt } = saved;
  return { home, band, instruments, shows, audio, contact, version, updatedAt };
}
