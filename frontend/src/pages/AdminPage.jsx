import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import audioEngine from '../services/audioEngine';
import env from '../config/env';
import CloudinaryImageField from '../components/CloudinaryImageField';
import StageSpinner from '../components/StageSpinner';
import { getSafeAudioUrl, getSafeUrl } from '../utils/safeUrl';

const CloudinaryPicker = lazy(() => import('../components/CloudinaryPicker'));
const AdminAccountManager = lazy(() => import('../components/AdminAccountManager'));

const TABS = [
  { key: 'home', label: 'Trang chủ', icon: 'bi-house-door' },
  { key: 'band', label: 'Nghệ thuật & Band', icon: 'bi-people' },
  { key: 'instruments', label: 'Nhạc cụ', icon: 'bi-vinyl' },
  { key: 'shows', label: 'Show diễn', icon: 'bi-ticket-perforated' },
  { key: 'audio', label: 'Âm thanh', icon: 'bi-soundwave' },
  { key: 'contact', label: 'Liên hệ & Booking', icon: 'bi-envelope-paper' },
  { key: 'admins', label: 'Tài khoản Admin', icon: 'bi-shield-lock' }
];

const BOOKING_STATUS_OPTIONS = [
  { value: 'new', label: 'Mới nhận' },
  { value: 'pending', label: 'Chờ xử lý' },
  { value: 'contacted', label: 'Đã liên hệ' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'archived', label: 'Lưu trữ' },
  { value: 'cancelled', label: 'Đã hủy' }
];

const BOOKING_FILTER_PILLS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'new', label: 'Mới' },
  { key: 'contacted', label: 'Đã liên hệ' },
  { key: 'confirmed', label: 'Đã xác nhận' },
  { key: 'cancelled', label: 'Đã hủy' }
];

const EMPTY_MEMBER = {
  id: null,
  name: '',
  role: '',
  instrument: '',
  bio: '',
  avatarUrl: '',
  signatureQuote: ''
};

const EMPTY_INSTRUMENT = {
  id: null,
  name: '',
  category: 'strings',
  artist: '',
  signalChain: '',
  soundProfile: 'acoustic',
  description: '',
  imageUrl: '',
  specsList: [{ key: '', value: '' }]
};

const EMPTY_SHOW = {
  id: null,
  title: '',
  date: '',
  time: '20:00',
  venue: '',
  city: '',
  status: 'upcoming',
  ticketPrice: '',
  posterUrl: '',
  description: '',
  setlistText: ''
};

const EMPTY_AUDIO = {
  id: null,
  title: '',
  artist: 'Hosana Studio',
  album: '',
  duration: '04:00',
  bpm: 80,
  key: 'Dm',
  mode: 'ambient',
  audioUrl: '',
  coverUrl: '',
  description: ''
};

export default function AdminPage({ content, reloadContent }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isSuperAdmin = user?.role === 'super_admin';
  const isEditor = !isSuperAdmin;

  const [activeTab, setActiveTab] = useState('home');
  const [notice, setNotice] = useState({ type: '', message: '' });
  const [conflictError, setConflictError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const [importingJson, setImportingJson] = useState(false);

  // 1. Home state
  const [homeForm, setHomeForm] = useState({
    badge: '',
    headline: '',
    subheadline: '',
    heroImageUrl: '',
    spotlightTitle: '',
    spotlightSubtitle: '',
    ctaPrimaryLabel: '',
    ctaSecondaryLabel: '',
    stats: []
  });

  // 2. Band Story & Members state
  const [storyForm, setStoryForm] = useState({
    title: '',
    subtitle: '',
    paragraphsText: '',
    pillars: []
  });
  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER);

  // 3. Instruments state
  const [instrumentForm, setInstrumentForm] = useState(EMPTY_INSTRUMENT);

  // 4. Shows state
  const [showForm, setShowForm] = useState(EMPTY_SHOW);

  // 5. Audio state
  const [audioForm, setAudioForm] = useState(EMPTY_AUDIO);

  // 6. Contact & Bookings state
  const [contactForm, setContactForm] = useState({
    studioName: '',
    email: '',
    phone: '',
    address: '',
    workingHours: '',
    bookingNote: '',
    socials: {
      facebook: '',
      youtube: '',
      instagram: '',
      spotify: '',
      tiktok: ''
    }
  });
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingNotes, setBookingNotes] = useState({});
  const [savingBookingId, setSavingBookingId] = useState('');

  useEffect(() => {
    if (isEditor && activeTab === 'admins') {
      setActiveTab('home');
    }
  }, [isEditor, activeTab]);

  useEffect(() => {
    if (!content) return;
    const h = content.home || {};
    setHomeForm({
      badge: h.badge || '',
      headline: h.headline || '',
      subheadline: h.subheadline || '',
      heroImageUrl: h.heroImageUrl || '',
      spotlightTitle: h.spotlightTitle || '',
      spotlightSubtitle: h.spotlightSubtitle || '',
      ctaPrimaryLabel: h.ctaPrimaryLabel || '',
      ctaSecondaryLabel: h.ctaSecondaryLabel || '',
      stats: Array.isArray(h.stats) ? h.stats.map((s) => ({ ...s })) : []
    });

    const st = content.band?.story || {};
    setStoryForm({
      title: st.title || '',
      subtitle: st.subtitle || '',
      paragraphsText: Array.isArray(st.paragraphs) ? st.paragraphs.join('\n\n') : '',
      pillars: Array.isArray(st.pillars) ? st.pillars.map((p) => ({ ...p })) : []
    });

    const ct = content.contact || {};
    setContactForm({
      studioName: ct.studioName || '',
      email: ct.email || '',
      phone: ct.phone || '',
      address: ct.address || '',
      workingHours: ct.workingHours || '',
      bookingNote: ct.bookingNote || '',
      socials: {
        facebook: ct.socials?.facebook || '',
        youtube: ct.socials?.youtube || '',
        instagram: ct.socials?.instagram || '',
        spotify: ct.socials?.spotify || '',
        tiktok: ct.socials?.tiktok || ''
      }
    });
  }, [content]);

  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const list = await api.getBookings();
      setBookings(list);
      const notesMap = {};
      list.forEach((b) => {
        notesMap[b.id] = b.internalNote ?? b.adminNote ?? '';
      });
      setBookingNotes(notesMap);
    } catch (err) {
      setNotice({
        type: 'danger',
        message: err.message || 'Không tải được danh sách booking.'
      });
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'contact') {
      loadBookings();
    }
  }, [activeTab, loadBookings]);

  const handleReloadLatest = async () => {
    setConflictError(false);
    setNotice({ type: '', message: '' });
    await reloadContent();
    setNotice({
      type: 'success',
      message: 'Đã tải lại dữ liệu mới nhất từ máy chủ.'
    });
  };

  const runAction = async (fn, successMsg) => {
    setSaving(true);
    setNotice({ type: '', message: '' });
    setConflictError(false);
    try {
      await fn();
      await reloadContent();
      if (successMsg) {
        setNotice({ type: 'success', message: successMsg });
      }
      return true;
    } catch (err) {
      if (err?.status === 409) {
        setConflictError(true);
      } else {
        setNotice({
          type: 'danger',
          message: err.message || 'Thao tác không thành công.'
        });
      }
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Top Toolbar Actions
  const handleExportJson = async () => {
    setNotice({ type: '', message: '' });
    try {
      const data = await api.exportContent();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hosana-cms-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice({ type: 'success', message: 'Đã xuất toàn bộ dữ liệu CMS ra tệp JSON.' });
    } catch (err) {
      setNotice({ type: 'danger', message: err.message || 'Xuất JSON thất bại.' });
    }
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice({ type: '', message: '' });
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const previewRes = await api.importContent(parsed, { dryRun: true });

      const currentCounts = previewRes?.current || previewRes?.counts?.current || {
        members: (content?.band?.members || []).length,
        instruments: (content?.instruments || []).length,
        shows: (content?.shows || []).length,
        audio: (content?.audio || []).length,
        bookings: bookings.length
      };
      const incomingCounts = previewRes?.incoming || previewRes?.counts?.incoming || {
        members: Array.isArray(parsed?.band?.members) ? parsed.band.members.length : 0,
        instruments: Array.isArray(parsed?.instruments) ? parsed.instruments.length : 0,
        shows: Array.isArray(parsed?.shows) ? parsed.shows.length : 0,
        audio: Array.isArray(parsed?.audio) ? parsed.audio.length : 0,
        bookings: Array.isArray(parsed?.bookings) ? parsed.bookings.length : 0
      };

      setImportPreview({
        fileName: file.name,
        parsed,
        currentCounts,
        incomingCounts
      });
    } catch (err) {
      setNotice({
        type: 'danger',
        message: err.message || 'Tệp JSON không hợp lệ hoặc kiểm tra dry-run thất bại.'
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmImport = async () => {
    if (!importPreview?.parsed) return;
    setImportingJson(true);
    const ok = await runAction(
      () => api.importContent(importPreview.parsed, { dryRun: false }),
      'Đã nhập dữ liệu JSON vào hệ thống thành công!'
    );
    setImportingJson(false);
    if (ok) {
      setImportPreview(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  // Tab 1: Home Save
  const handleSaveHome = (e) => {
    e.preventDefault();
    runAction(
      () => api.updateHome(homeForm, content?.version),
      'Đã cập nhật nội dung Trang chủ!'
    );
  };

  // Tab 2: Story & Members
  const handleSaveStory = (e) => {
    e.preventDefault();
    const paragraphs = storyForm.paragraphsText
      .split(/\n{2,}|\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    runAction(
      () =>
        api.updateStory(
          {
            title: storyForm.title,
            subtitle: storyForm.subtitle,
            paragraphs,
            pillars: storyForm.pillars
          },
          content?.version
        ),
      'Đã lưu Câu chuyện nghệ thuật!'
    );
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    if (!memberForm.name.trim() || !memberForm.role.trim()) {
      setNotice({ type: 'danger', message: 'Vui lòng nhập Tên thành viên và Vai trò.' });
      return;
    }
    const payload = {
      name: memberForm.name.trim(),
      role: memberForm.role.trim(),
      instrument: memberForm.instrument.trim(),
      bio: memberForm.bio.trim(),
      avatarUrl: memberForm.avatarUrl.trim(),
      signatureQuote: memberForm.signatureQuote.trim()
    };
    const ok = await runAction(
      () =>
        memberForm.id
          ? api.updateMember(memberForm.id, payload, content?.version)
          : api.createMember(payload),
      memberForm.id ? 'Đã cập nhật thành viên!' : 'Đã thêm thành viên mới!'
    );
    if (ok) setMemberForm(EMPTY_MEMBER);
  };

  const handleDeleteMember = (member) => {
    if (!window.confirm(`Xóa thành viên "${member.name}"?`)) return;
    runAction(() => api.deleteMember(member.id), 'Đã xóa thành viên.');
  };

  // Tab 3: Instruments
  const handleSaveInstrument = async (e) => {
    e.preventDefault();
    if (!instrumentForm.name.trim()) {
      setNotice({ type: 'danger', message: 'Vui lòng nhập Tên nhạc cụ.' });
      return;
    }
    const specs = {};
    instrumentForm.specsList.forEach(({ key, value }) => {
      if (key.trim()) specs[key.trim()] = value.trim();
    });

    const payload = {
      name: instrumentForm.name.trim(),
      category: instrumentForm.category,
      artist: instrumentForm.artist.trim(),
      signalChain: instrumentForm.signalChain.trim(),
      soundProfile: instrumentForm.soundProfile,
      description: instrumentForm.description.trim(),
      imageUrl: instrumentForm.imageUrl.trim(),
      specs
    };

    const ok = await runAction(
      () =>
        instrumentForm.id
          ? api.updateInstrument(instrumentForm.id, payload, content?.version)
          : api.createInstrument(payload),
      instrumentForm.id ? 'Đã cập nhật nhạc cụ!' : 'Đã thêm nhạc cụ mới!'
    );
    if (ok) setInstrumentForm(EMPTY_INSTRUMENT);
  };

  const handleEditInstrument = (item) => {
    const entries = Object.entries(item.specs || {});
    setInstrumentForm({
      id: item.id,
      name: item.name || '',
      category: item.category || 'strings',
      artist: item.artist || '',
      signalChain: item.signalChain || '',
      soundProfile: item.soundProfile || 'acoustic',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      specsList:
        entries.length > 0
          ? entries.map(([key, value]) => ({ key, value }))
          : [{ key: '', value: '' }]
    });
  };

  const handleDeleteInstrument = (item) => {
    if (!window.confirm(`Xóa nhạc cụ "${item.name}"?`)) return;
    runAction(() => api.deleteInstrument(item.id), 'Đã xóa nhạc cụ.');
  };

  // Tab 4: Shows
  const handleSaveShow = async (e) => {
    e.preventDefault();
    if (!showForm.title.trim() || !showForm.date) {
      setNotice({ type: 'danger', message: 'Vui lòng nhập Tên show và Ngày diễn.' });
      return;
    }
    const setlist = showForm.setlistText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title: showForm.title.trim(),
      date: showForm.date,
      time: showForm.time.trim(),
      venue: showForm.venue.trim(),
      city: showForm.city.trim(),
      status: showForm.status,
      ticketPrice: showForm.ticketPrice.trim(),
      posterUrl: showForm.posterUrl.trim(),
      description: showForm.description.trim(),
      setlist
    };

    const ok = await runAction(
      () =>
        showForm.id
          ? api.updateShow(showForm.id, payload, content?.version)
          : api.createShow(payload),
      showForm.id ? 'Đã cập nhật show diễn!' : 'Đã thêm show diễn mới!'
    );
    if (ok) setShowForm(EMPTY_SHOW);
  };

  const handleEditShow = (item) => {
    setShowForm({
      id: item.id,
      title: item.title || '',
      date: item.date || '',
      time: item.time || '20:00',
      venue: item.venue || '',
      city: item.city || '',
      status: item.status || 'upcoming',
      ticketPrice: item.ticketPrice || '',
      posterUrl: item.posterUrl || '',
      description: item.description || '',
      setlistText: Array.isArray(item.setlist) ? item.setlist.join('\n') : ''
    });
  };

  const handleDeleteShow = (item) => {
    if (!window.confirm(`Xóa show "${item.title}"?`)) return;
    runAction(() => api.deleteShow(item.id), 'Đã xóa show diễn.');
  };

  // Tab 5: Audio
  const handleSaveAudio = async (e) => {
    e.preventDefault();
    if (!audioForm.title.trim()) {
      setNotice({ type: 'danger', message: 'Vui lòng nhập Tên bản nhạc.' });
      return;
    }
    const rawAudioUrl = audioForm.audioUrl.trim();
    if (rawAudioUrl && !getSafeAudioUrl(rawAudioUrl)) {
      setNotice({
        type: 'danger',
        message: 'URL Audio không hợp lệ. Chỉ chấp nhận https:// hoặc đường dẫn nội bộ /...'
      });
      return;
    }
    const payload = {
      title: audioForm.title.trim(),
      artist: audioForm.artist.trim(),
      album: audioForm.album.trim(),
      duration: audioForm.duration.trim(),
      bpm: Number(audioForm.bpm) || 80,
      key: audioForm.key.trim(),
      mode: audioForm.mode,
      audioUrl: rawAudioUrl,
      coverUrl: audioForm.coverUrl.trim(),
      description: audioForm.description.trim()
    };

    const ok = await runAction(
      () =>
        audioForm.id
          ? api.updateAudio(audioForm.id, payload, content?.version)
          : api.createAudio(payload),
      audioForm.id ? 'Đã cập nhật bản thu!' : 'Đã thêm bản thu mới!'
    );
    if (ok) setAudioForm(EMPTY_AUDIO);
  };

  const handleEditAudio = (item) => {
    setAudioForm({
      id: item.id,
      title: item.title || '',
      artist: item.artist || 'Hosana Studio',
      album: item.album || '',
      duration: item.duration || '04:00',
      bpm: item.bpm || 80,
      key: item.key || 'Dm',
      mode: item.mode || 'ambient',
      audioUrl: item.audioUrl || '',
      coverUrl: item.coverUrl || '',
      description: item.description || ''
    });
  };

  const handleDeleteAudio = (item) => {
    if (!window.confirm(`Xóa bản nhạc "${item.title}"?`)) return;
    runAction(() => api.deleteAudio(item.id), 'Đã xóa bản nhạc.');
  };

  // Tab 6: Contact & Bookings
  const handleSaveContact = (e) => {
    e.preventDefault();
    runAction(
      () => api.updateContact(contactForm, content?.version),
      'Đã lưu thông tin liên hệ!'
    );
  };

  const handleBookingStatusChange = async (booking, status) => {
    const id = booking.id;
    const internalNote = bookingNotes[id] ?? booking.internalNote ?? booking.adminNote ?? '';
    setSavingBookingId(id);
    try {
      const updated = await api.updateBooking(id, { status, internalNote });
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, ...(updated || {}), status, internalNote } : b
        )
      );
      if (selectedBooking?.id === id) {
        setSelectedBooking((prev) => (prev ? { ...prev, status, internalNote } : prev));
      }
      setNotice({ type: 'success', message: 'Đã cập nhật trạng thái booking.' });
    } catch (err) {
      setNotice({ type: 'danger', message: err.message || 'Cập nhật trạng thái thất bại.' });
    } finally {
      setSavingBookingId('');
    }
  };

  const handleSaveBookingNote = async (booking) => {
    const id = booking.id;
    const internalNote = bookingNotes[id] ?? '';
    const status = booking.status || 'new';
    setSavingBookingId(id);
    try {
      const updated = await api.updateBooking(id, { status, internalNote });
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, ...(updated || {}), status, internalNote } : b
        )
      );
      if (selectedBooking?.id === id) {
        setSelectedBooking((prev) => (prev ? { ...prev, internalNote } : prev));
      }
      setNotice({
        type: 'success',
        message: `Đã lưu ghi chú nội bộ cho "${booking.name}".`
      });
    } catch (err) {
      setNotice({ type: 'danger', message: err.message || 'Lưu ghi chú thất bại.' });
    } finally {
      setSavingBookingId('');
    }
  };

  const handleDeleteBooking = async (booking) => {
    if (!window.confirm(`Xóa yêu cầu booking của "${booking.name}"?`)) return;
    try {
      await api.deleteBooking(booking.id);
      setBookings((prev) => prev.filter((b) => b.id !== booking.id));
      if (selectedBooking?.id === booking.id) {
        setSelectedBooking(null);
      }
      setNotice({ type: 'success', message: 'Đã xóa yêu cầu booking.' });
    } catch (err) {
      setNotice({ type: 'danger', message: err.message || 'Xóa booking thất bại.' });
    }
  };

  const visibleTabs = useMemo(
    () => (isEditor ? TABS.filter((tab) => tab.key !== 'admins') : TABS),
    [isEditor]
  );

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus =
        bookingStatusFilter === 'all' || (b.status || 'new') === bookingStatusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        String(b.name || '').toLowerCase().includes(q) ||
        String(b.phone || '').toLowerCase().includes(q) ||
        String(b.email || '').toLowerCase().includes(q) ||
        String(b.message || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  const members = content?.band?.members || [];
  const instruments = content?.instruments || [];
  const shows = content?.shows || [];
  const audioList = content?.audio || [];

  return (
    <div className="stage-section">
      <div className="container">
        {/* Top Toolbar */}
        <div className="spotlight-card p-4 mb-4">
          <div className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-center gap-3">
            <div>
              <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                <span className="stage-kicker">HOSANA STUDIO CMS</span>
                <span className="status-pill status-pill--gold">
                  <i className="bi bi-person-check" />
                  {user?.username || 'admin'}
                </span>
                <span className={`status-pill ${isEditor ? 'status-pill--past' : 'status-pill--upcoming'}`}>
                  {isEditor ? 'Editor' : 'Super Admin'}
                </span>
                {content?.version !== null && content?.version !== undefined && (
                  <span className="font-mono small text-stage-muted">
                    v{content.version}
                  </span>
                )}
              </div>
              <h1 className="font-display fs-1 text-ivory mb-0">
                Bảng điều khiển Quản trị Nội dung
              </h1>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                onClick={handleExportJson}
              >
                <i className="bi bi-download text-gold me-2" />
                Xuất JSON
              </button>

              {!isEditor && (
                <label className="btn btn-stage-outline btn-sm mb-0">
                  <i className="bi bi-upload text-gold me-2" />
                  Nhập JSON
                  <input
                    type="file"
                    accept="application/json,.json"
                    className="d-none"
                    onChange={handleImportJson}
                  />
                </label>
              )}

              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => setMediaModalOpen(true)}
              >
                <i className="bi bi-cloud-check me-2" />
                Thư viện Cloudinary ({env.cloudinaryFolder})
              </button>

              <button
                type="button"
                className="btn btn-crimson btn-sm"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-2" />
                Đăng xuất
              </button>
            </div>
          </div>
        </div>

        {/* 409 Conflict Optimistic Locking Banner */}
        {conflictError && (
          <div
            className="alert d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4"
            role="alert"
            style={{
              background: 'rgba(239, 43, 79, 0.14)',
              border: '1px solid rgba(239, 43, 79, 0.5)',
              color: '#f7f4ee'
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-exclamation-triangle-fill text-crimson fs-5" />
              <span>
                <strong>Dữ liệu vừa được cập nhật ở phiên khác.</strong> Vui lòng tải lại bản mới nhất trước khi lưu thay đổi.
              </span>
            </div>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={handleReloadLatest}
            >
              <i className="bi bi-arrow-clockwise me-1" />
              Tải lại dữ liệu mới nhất
            </button>
          </div>
        )}

        {/* Feedback Banner */}
        {notice.message && (
          <div className={`alert alert-${notice.type} d-flex justify-content-between align-items-center mb-4`}>
            <span>{notice.message}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Đóng"
              onClick={() => setNotice({ type: '', message: '' })}
            />
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="d-flex flex-wrap gap-2 mb-4">
          {visibleTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
                activeTab === tab.key ? 'btn-gold' : 'btn-stage-outline'
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              <i className={`bi ${tab.icon}`} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <form onSubmit={handleSaveHome} className="stage-card p-4">
            <h2 className="font-display fs-2 text-gold mb-3">Quản lý Trang chủ</h2>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Nhãn mở đầu (Badge)</label>
                <input
                  type="text"
                  className="form-control"
                  value={homeForm.badge}
                  onChange={(e) => setHomeForm({ ...homeForm, badge: e.target.value })}
                />
              </div>
              <div className="col-md-8">
                <label className="form-label">Tiêu đề chính (Headline)</label>
                <input
                  type="text"
                  className="form-control"
                  value={homeForm.headline}
                  onChange={(e) => setHomeForm({ ...homeForm, headline: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label">Mô tả phụ (Subheadline)</label>
                <textarea
                  rows="2"
                  className="form-control"
                  value={homeForm.subheadline}
                  onChange={(e) => setHomeForm({ ...homeForm, subheadline: e.target.value })}
                />
              </div>
              <div className="col-12">
                <CloudinaryImageField
                  label="Ảnh tiêu điểm Hero (để trống sẽ hiển thị /logo.jpg)"
                  value={homeForm.heroImageUrl}
                  onChange={(url) => setHomeForm({ ...homeForm, heroImageUrl: url })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Tiêu đề Spotlight Card</label>
                <input
                  type="text"
                  className="form-control"
                  value={homeForm.spotlightTitle}
                  onChange={(e) => setHomeForm({ ...homeForm, spotlightTitle: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Mô tả Spotlight Card</label>
                <input
                  type="text"
                  className="form-control"
                  value={homeForm.spotlightSubtitle}
                  onChange={(e) =>
                    setHomeForm({ ...homeForm, spotlightSubtitle: e.target.value })
                  }
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Nhãn nút chính (CTA Primary)</label>
                <input
                  type="text"
                  className="form-control"
                  value={homeForm.ctaPrimaryLabel}
                  onChange={(e) => setHomeForm({ ...homeForm, ctaPrimaryLabel: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Nhãn nút phụ (CTA Secondary)</label>
                <input
                  type="text"
                  className="form-control"
                  value={homeForm.ctaSecondaryLabel}
                  onChange={(e) =>
                    setHomeForm({ ...homeForm, ctaSecondaryLabel: e.target.value })
                  }
                />
              </div>

              <div className="col-12 mt-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label mb-0 text-gold">Các chỉ số nổi bật (Stats)</label>
                  <button
                    type="button"
                    className="btn btn-stage-outline btn-sm"
                    onClick={() =>
                      setHomeForm({
                        ...homeForm,
                        stats: [...homeForm.stats, { label: '', value: '' }]
                      })
                    }
                  >
                    <i className="bi bi-plus-lg me-1" />
                    Thêm chỉ số
                  </button>
                </div>
                <div className="row g-2">
                  {homeForm.stats.map((st, idx) => (
                    <div className="col-md-6" key={idx}>
                      <div className="input-group">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Giá trị (VD: 48+)"
                          style={{ maxWidth: '120px' }}
                          value={st.value}
                          onChange={(e) => {
                            const next = [...homeForm.stats];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setHomeForm({ ...homeForm, stats: next });
                          }}
                        />
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Nhãn mô tả"
                          value={st.label}
                          onChange={(e) => {
                            const next = [...homeForm.stats];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setHomeForm({ ...homeForm, stats: next });
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          onClick={() =>
                            setHomeForm({
                              ...homeForm,
                              stats: homeForm.stats.filter((_, i) => i !== idx)
                            })
                          }
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end mt-4">
              <button type="submit" className="btn btn-gold" disabled={saving}>
                <i className="bi bi-check2-circle me-2" />
                Lưu Trang chủ
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: BAND STORY & MEMBERS */}
        {activeTab === 'band' && (
          <div className="row g-4">
            <div className="col-12">
              <form onSubmit={handleSaveStory} className="stage-card p-4">
                <h2 className="font-display fs-2 text-gold mb-3">Câu chuyện Nghệ thuật</h2>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Tiêu đề câu chuyện</label>
                    <input
                      type="text"
                      className="form-control"
                      value={storyForm.title}
                      onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Phụ đề</label>
                    <input
                      type="text"
                      className="form-control"
                      value={storyForm.subtitle}
                      onChange={(e) => setStoryForm({ ...storyForm, subtitle: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">
                      Nội dung các đoạn văn (mỗi đoạn cách nhau bằng một dòng trống)
                    </label>
                    <textarea
                      rows="5"
                      className="form-control"
                      value={storyForm.paragraphsText}
                      onChange={(e) =>
                        setStoryForm({ ...storyForm, paragraphsText: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label className="form-label mb-0 text-gold">Giá trị cốt lõi (Pillars)</label>
                      <button
                        type="button"
                        className="btn btn-stage-outline btn-sm"
                        onClick={() =>
                          setStoryForm({
                            ...storyForm,
                            pillars: [
                              ...storyForm.pillars,
                              { title: '', description: '', icon: 'bi-stars' }
                            ]
                          })
                        }
                      >
                        <i className="bi bi-plus-lg me-1" />
                        Thêm giá trị
                      </button>
                    </div>
                    <div className="row g-2">
                      {storyForm.pillars.map((pillar, idx) => (
                        <div className="col-md-4" key={idx}>
                          <div className="p-3 rounded-3 border border-secondary border-opacity-25">
                            <input
                              type="text"
                              className="form-control form-control-sm mb-2"
                              placeholder="Tiêu đề"
                              value={pillar.title}
                              onChange={(e) => {
                                const next = [...storyForm.pillars];
                                next[idx] = { ...next[idx], title: e.target.value };
                                setStoryForm({ ...storyForm, pillars: next });
                              }}
                            />
                            <textarea
                              rows="2"
                              className="form-control form-control-sm mb-2"
                              placeholder="Mô tả"
                              value={pillar.description}
                              onChange={(e) => {
                                const next = [...storyForm.pillars];
                                next[idx] = { ...next[idx], description: e.target.value };
                                setStoryForm({ ...storyForm, pillars: next });
                              }}
                            />
                            <div className="d-flex gap-2">
                              <input
                                type="text"
                                className="form-control form-control-sm font-mono"
                                placeholder="bi-stars"
                                value={pillar.icon || ''}
                                onChange={(e) => {
                                  const next = [...storyForm.pillars];
                                  next[idx] = { ...next[idx], icon: e.target.value };
                                  setStoryForm({ ...storyForm, pillars: next });
                                }}
                              />
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() =>
                                  setStoryForm({
                                    ...storyForm,
                                    pillars: storyForm.pillars.filter((_, i) => i !== idx)
                                  })
                                }
                              >
                                <i className="bi bi-trash" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="d-flex justify-content-end mt-3">
                  <button type="submit" className="btn btn-gold" disabled={saving}>
                    <i className="bi bi-check2-circle me-2" />
                    Lưu Câu chuyện
                  </button>
                </div>
              </form>
            </div>

            <div className="col-lg-5">
              <form onSubmit={handleSaveMember} className="stage-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h3 className="font-display fs-3 text-ivory mb-0">
                    {memberForm.id ? 'Chỉnh sửa thành viên' : 'Thêm thành viên mới'}
                  </h3>
                  {memberForm.id && (
                    <button
                      type="button"
                      className="btn btn-stage-outline btn-sm"
                      onClick={() => setMemberForm(EMPTY_MEMBER)}
                    >
                      Hủy sửa
                    </button>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Họ tên / Nghệ danh *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Vai trò *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={memberForm.role}
                    onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Nhạc cụ phụ trách</label>
                  <input
                    type="text"
                    className="form-control"
                    value={memberForm.instrument}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, instrument: e.target.value })
                    }
                  />
                </div>
                <CloudinaryImageField
                  label="Ảnh chân dung (Avatar)"
                  value={memberForm.avatarUrl}
                  onChange={(url) => setMemberForm({ ...memberForm, avatarUrl: url })}
                />
                <div className="mb-3">
                  <label className="form-label">Tiểu sử ngắn</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    value={memberForm.bio}
                    onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Câu nói đặc trưng</label>
                  <input
                    type="text"
                    className="form-control"
                    value={memberForm.signatureQuote}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, signatureQuote: e.target.value })
                    }
                  />
                </div>

                {/* Soft Checklist Reminder for Member */}
                {(!memberForm.avatarUrl.trim() || !memberForm.bio.trim()) && (
                  <div
                    className="p-2 px-3 rounded-3 small mb-3"
                    style={{
                      background: 'rgba(247, 198, 94, 0.06)',
                      border: '1px solid rgba(247, 198, 94, 0.22)'
                    }}
                  >
                    <div className="text-gold fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>
                      <i className="bi bi-lightbulb me-1" />
                      Gợi ý hoàn thiện hồ sơ thành viên:
                    </div>
                    <ul className="list-unstyled mb-0 text-stage-muted" style={{ fontSize: '0.78rem' }}>
                      {!memberForm.avatarUrl.trim() && (
                        <li>
                          <i className="bi bi-dot text-warning me-1" />
                          Chưa có ảnh chân dung (Avatar)
                        </li>
                      )}
                      {!memberForm.bio.trim() && (
                        <li>
                          <i className="bi bi-dot text-warning me-1" />
                          Chưa có tiểu sử ngắn
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                <button type="submit" className="btn btn-gold w-100" disabled={saving}>
                  <i className="bi bi-person-plus me-2" />
                  {memberForm.id ? 'Cập nhật thành viên' : 'Thêm thành viên'}
                </button>
              </form>
            </div>

            <div className="col-lg-7">
              <div className="stage-card p-4">
                <h3 className="font-display fs-3 text-ivory mb-3">
                  Danh sách thành viên ({members.length})
                </h3>
                <div className="d-flex flex-column gap-3">
                  {members.map((m) => (
                    <div
                      key={m.id || m.name}
                      className="p-3 rounded-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(247,244,238,0.08)'
                      }}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-3 overflow-hidden flex-shrink-0 d-flex align-items-center justify-content-center"
                          style={{ width: '56px', height: '56px', background: '#0e0e12' }}
                        >
                          {getSafeUrl(m.avatarUrl) ? (
                            <img
                              src={getSafeUrl(m.avatarUrl)}
                              alt={m.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <i className="bi bi-person text-gold fs-4" />
                          )}
                        </div>
                        <div>
                          <div className="fw-semibold text-ivory">{m.name}</div>
                          <div className="small text-gold">{m.role}</div>
                          <div className="small text-stage-muted">{m.instrument}</div>
                        </div>
                      </div>
                      <div className="d-flex gap-2 flex-shrink-0">
                        <button
                          type="button"
                          className="btn btn-stage-outline btn-sm"
                          onClick={() => setMemberForm({ ...EMPTY_MEMBER, ...m })}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteMember(m)}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: INSTRUMENTS */}
        {activeTab === 'instruments' && (
          <div className="row g-4">
            <div className="col-lg-5">
              <form onSubmit={handleSaveInstrument} className="stage-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h3 className="font-display fs-3 text-ivory mb-0">
                    {instrumentForm.id ? 'Chỉnh sửa nhạc cụ' : 'Thêm nhạc cụ mới'}
                  </h3>
                  {instrumentForm.id && (
                    <button
                      type="button"
                      className="btn btn-stage-outline btn-sm"
                      onClick={() => setInstrumentForm(EMPTY_INSTRUMENT)}
                    >
                      Hủy sửa
                    </button>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Tên nhạc cụ / Thiết bị *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={instrumentForm.name}
                    onChange={(e) => setInstrumentForm({ ...instrumentForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Nhóm danh mục</label>
                    <select
                      className="form-select"
                      value={instrumentForm.category}
                      onChange={(e) =>
                        setInstrumentForm({ ...instrumentForm, category: e.target.value })
                      }
                    >
                      <option value="strings">Bộ dây (strings)</option>
                      <option value="keys">Phím &amp; Synth (keys)</option>
                      <option value="percussion">Bộ gõ (percussion)</option>
                      <option value="studio">Phòng thu (studio)</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label">Âm sắc Web Audio</label>
                    <div className="input-group">
                      <select
                        className="form-select"
                        value={instrumentForm.soundProfile}
                        onChange={(e) =>
                          setInstrumentForm({
                            ...instrumentForm,
                            soundProfile: e.target.value
                          })
                        }
                      >
                        <option value="acoustic">acoustic</option>
                        <option value="electric">electric</option>
                        <option value="piano">piano</option>
                        <option value="synth">synth</option>
                        <option value="bass">bass</option>
                        <option value="drums">drums</option>
                        <option value="mic">mic</option>
                      </select>
                      <button
                        type="button"
                        className="btn btn-stage-outline"
                        title="Nghe thử"
                        onClick={() =>
                          audioEngine.playInstrumentPreview(instrumentForm.soundProfile)
                        }
                      >
                        <i className="bi bi-volume-up text-gold" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Nghệ sĩ sử dụng</label>
                  <input
                    type="text"
                    className="form-control"
                    value={instrumentForm.artist}
                    onChange={(e) =>
                      setInstrumentForm({ ...instrumentForm, artist: e.target.value })
                    }
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Chuỗi tín hiệu (Signal Chain)</label>
                  <input
                    type="text"
                    className="form-control font-mono"
                    value={instrumentForm.signalChain}
                    onChange={(e) =>
                      setInstrumentForm({ ...instrumentForm, signalChain: e.target.value })
                    }
                  />
                </div>

                <CloudinaryImageField
                  label="Ảnh nhạc cụ"
                  value={instrumentForm.imageUrl}
                  onChange={(url) => setInstrumentForm({ ...instrumentForm, imageUrl: url })}
                />

                <div className="mb-3">
                  <label className="form-label">Mô tả</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={instrumentForm.description}
                    onChange={(e) =>
                      setInstrumentForm({ ...instrumentForm, description: e.target.value })
                    }
                  />
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <label className="form-label mb-0 text-gold">Thông số kỹ thuật (Specs)</label>
                    <button
                      type="button"
                      className="btn btn-stage-outline btn-sm"
                      onClick={() =>
                        setInstrumentForm({
                          ...instrumentForm,
                          specsList: [...instrumentForm.specsList, { key: '', value: '' }]
                        })
                      }
                    >
                      + Thông số
                    </button>
                  </div>
                  <div className="d-flex flex-column gap-2">
                    {instrumentForm.specsList.map((row, idx) => (
                      <div className="input-group input-group-sm" key={idx}>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Thuộc tính"
                          value={row.key}
                          onChange={(e) => {
                            const next = [...instrumentForm.specsList];
                            next[idx] = { ...next[idx], key: e.target.value };
                            setInstrumentForm({ ...instrumentForm, specsList: next });
                          }}
                        />
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Giá trị"
                          value={row.value}
                          onChange={(e) => {
                            const next = [...instrumentForm.specsList];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setInstrumentForm({ ...instrumentForm, specsList: next });
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          onClick={() =>
                            setInstrumentForm({
                              ...instrumentForm,
                              specsList: instrumentForm.specsList.filter((_, i) => i !== idx)
                            })
                          }
                        >
                          <i className="bi bi-x" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn btn-gold w-100" disabled={saving}>
                  <i className="bi bi-check2-circle me-2" />
                  {instrumentForm.id ? 'Cập nhật nhạc cụ' : 'Thêm nhạc cụ'}
                </button>
              </form>
            </div>

            <div className="col-lg-7">
              <div className="stage-card p-4">
                <h3 className="font-display fs-3 text-ivory mb-3">
                  Danh sách nhạc cụ ({instruments.length})
                </h3>
                <div className="d-flex flex-column gap-3">
                  {instruments.map((item) => (
                    <div
                      key={item.id || item.name}
                      className="p-3 rounded-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(247,244,238,0.08)'
                      }}
                    >
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="status-pill status-pill--gold">{item.category}</span>
                          <span className="font-mono small text-stage-muted">
                            {item.soundProfile}
                          </span>
                        </div>
                        <div className="fw-semibold text-ivory">{item.name}</div>
                        <div className="small text-stage-muted">{item.artist}</div>
                      </div>
                      <div className="d-flex gap-2 flex-shrink-0">
                        <button
                          type="button"
                          className="btn btn-stage-outline btn-sm"
                          onClick={() => handleEditInstrument(item)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteInstrument(item)}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SHOWS */}
        {activeTab === 'shows' && (
          <div className="row g-4">
            <div className="col-lg-5">
              <form onSubmit={handleSaveShow} className="stage-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h3 className="font-display fs-3 text-ivory mb-0">
                    {showForm.id ? 'Chỉnh sửa show diễn' : 'Thêm show diễn mới'}
                  </h3>
                  {showForm.id && (
                    <button
                      type="button"
                      className="btn btn-stage-outline btn-sm"
                      onClick={() => setShowForm(EMPTY_SHOW)}
                    >
                      Hủy sửa
                    </button>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Tên đêm diễn *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={showForm.title}
                    onChange={(e) => setShowForm({ ...showForm, title: e.target.value })}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Ngày diễn *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={showForm.date}
                      onChange={(e) => setShowForm({ ...showForm, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Giờ diễn</label>
                    <input
                      type="text"
                      className="form-control"
                      value={showForm.time}
                      onChange={(e) => setShowForm({ ...showForm, time: e.target.value })}
                    />
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-7">
                    <label className="form-label">Sân khấu / Địa điểm</label>
                    <input
                      type="text"
                      className="form-control"
                      value={showForm.venue}
                      onChange={(e) => setShowForm({ ...showForm, venue: e.target.value })}
                    />
                  </div>
                  <div className="col-5">
                    <label className="form-label">Thành phố</label>
                    <input
                      type="text"
                      className="form-control"
                      value={showForm.city}
                      onChange={(e) => setShowForm({ ...showForm, city: e.target.value })}
                    />
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Trạng thái</label>
                    <select
                      className="form-select"
                      value={showForm.status}
                      onChange={(e) => setShowForm({ ...showForm, status: e.target.value })}
                    >
                      <option value="upcoming">Sắp diễn ra (upcoming)</option>
                      <option value="past">Đã diễn ra (past)</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label">Giá vé</label>
                    <input
                      type="text"
                      className="form-control"
                      value={showForm.ticketPrice}
                      onChange={(e) =>
                        setShowForm({ ...showForm, ticketPrice: e.target.value })
                      }
                    />
                  </div>
                </div>

                <CloudinaryImageField
                  label="Poster đêm diễn"
                  value={showForm.posterUrl}
                  onChange={(url) => setShowForm({ ...showForm, posterUrl: url })}
                />

                <div className="mb-3">
                  <label className="form-label">Mô tả đêm diễn</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={showForm.description}
                    onChange={(e) => setShowForm({ ...showForm, description: e.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Setlist (mỗi bài hát một dòng)</label>
                  <textarea
                    rows="4"
                    className="form-control"
                    placeholder="Khúc Dạo Đầu&#10;Mưa Trên Phím Đàn"
                    value={showForm.setlistText}
                    onChange={(e) => setShowForm({ ...showForm, setlistText: e.target.value })}
                  />
                </div>

                {/* Soft Checklist Reminder for Show */}
                {(!showForm.posterUrl.trim() ||
                  !showForm.date ||
                  !showForm.time.trim() ||
                  !showForm.ticketPrice.trim()) && (
                  <div
                    className="p-2 px-3 rounded-3 small mb-3"
                    style={{
                      background: 'rgba(247, 198, 94, 0.06)',
                      border: '1px solid rgba(247, 198, 94, 0.22)'
                    }}
                  >
                    <div className="text-gold fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>
                      <i className="bi bi-lightbulb me-1" />
                      Gợi ý thông tin Show diễn trước khi lưu:
                    </div>
                    <ul className="list-unstyled mb-0 text-stage-muted" style={{ fontSize: '0.78rem' }}>
                      {!showForm.posterUrl.trim() && (
                        <li>
                          <i className="bi bi-dot text-warning me-1" />
                          Chưa có Poster đêm diễn
                        </li>
                      )}
                      {!showForm.date && (
                        <li>
                          <i className="bi bi-dot text-warning me-1" />
                          Chưa chọn ngày diễn
                        </li>
                      )}
                      {!showForm.time.trim() && (
                        <li>
                          <i className="bi bi-dot text-warning me-1" />
                          Chưa nhập giờ diễn
                        </li>
                      )}
                      {!showForm.ticketPrice.trim() && (
                        <li>
                          <i className="bi bi-dot text-warning me-1" />
                          Chưa nhập giá vé
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                <button type="submit" className="btn btn-gold w-100" disabled={saving}>
                  <i className="bi bi-calendar-plus me-2" />
                  {showForm.id ? 'Cập nhật show diễn' : 'Thêm show diễn'}
                </button>
              </form>
            </div>

            <div className="col-lg-7">
              <div className="stage-card p-4">
                <h3 className="font-display fs-3 text-ivory mb-3">
                  Danh sách show diễn ({shows.length})
                </h3>
                <div className="d-flex flex-column gap-3">
                  {shows.map((item) => (
                    <div
                      key={item.id || item.title}
                      className="p-3 rounded-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(247,244,238,0.08)'
                      }}
                    >
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span
                            className={`status-pill ${
                              item.status === 'upcoming'
                                ? 'status-pill--upcoming'
                                : 'status-pill--past'
                            }`}
                          >
                            {item.status === 'upcoming' ? 'Sắp diễn ra' : 'Đã diễn ra'}
                          </span>
                          <span className="font-mono small text-gold">{item.date}</span>
                        </div>
                        <div className="fw-semibold text-ivory">{item.title}</div>
                        <div className="small text-stage-muted">
                          {item.venue} · {item.city}
                        </div>
                      </div>
                      <div className="d-flex gap-2 flex-shrink-0">
                        <button
                          type="button"
                          className="btn btn-stage-outline btn-sm"
                          onClick={() => handleEditShow(item)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteShow(item)}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: AUDIO */}
        {activeTab === 'audio' && (
          <div className="row g-4">
            <div className="col-lg-5">
              <form onSubmit={handleSaveAudio} className="stage-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h3 className="font-display fs-3 text-ivory mb-0">
                    {audioForm.id ? 'Chỉnh sửa bản nhạc' : 'Thêm bản nhạc mới'}
                  </h3>
                  {audioForm.id && (
                    <button
                      type="button"
                      className="btn btn-stage-outline btn-sm"
                      onClick={() => setAudioForm(EMPTY_AUDIO)}
                    >
                      Hủy sửa
                    </button>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Tên tác phẩm *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={audioForm.title}
                    onChange={(e) => setAudioForm({ ...audioForm, title: e.target.value })}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Nghệ sĩ</label>
                    <input
                      type="text"
                      className="form-control"
                      value={audioForm.artist}
                      onChange={(e) => setAudioForm({ ...audioForm, artist: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Album / Session</label>
                    <input
                      type="text"
                      className="form-control"
                      value={audioForm.album}
                      onChange={(e) => setAudioForm({ ...audioForm, album: e.target.value })}
                    />
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-4">
                    <label className="form-label">Thời lượng</label>
                    <input
                      type="text"
                      className="form-control font-mono"
                      value={audioForm.duration}
                      onChange={(e) => setAudioForm({ ...audioForm, duration: e.target.value })}
                    />
                  </div>
                  <div className="col-4">
                    <label className="form-label">BPM</label>
                    <input
                      type="number"
                      className="form-control font-mono"
                      value={audioForm.bpm}
                      onChange={(e) => setAudioForm({ ...audioForm, bpm: e.target.value })}
                    />
                  </div>
                  <div className="col-4">
                    <label className="form-label">Tone (Key)</label>
                    <input
                      type="text"
                      className="form-control font-mono"
                      value={audioForm.key}
                      onChange={(e) => setAudioForm({ ...audioForm, key: e.target.value })}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Chế độ tổng hợp (Web Audio fallback)</label>
                  <select
                    className="form-select"
                    value={audioForm.mode}
                    onChange={(e) => setAudioForm({ ...audioForm, mode: e.target.value })}
                  >
                    <option value="ambient">ambient</option>
                    <option value="acoustic">acoustic</option>
                    <option value="electric">electric</option>
                    <option value="piano">piano</option>
                    <option value="synth">synth</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    Đường dẫn Audio URL (MP3/WAV, để trống sẽ tự tổng hợp bằng Web Audio)
                  </label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://.../track.mp3"
                    value={audioForm.audioUrl}
                    onChange={(e) => setAudioForm({ ...audioForm, audioUrl: e.target.value })}
                  />
                </div>

                <CloudinaryImageField
                  label="Ảnh bìa bản nhạc (Cover)"
                  value={audioForm.coverUrl}
                  onChange={(url) => setAudioForm({ ...audioForm, coverUrl: url })}
                />

                <div className="mb-3">
                  <label className="form-label">Mô tả</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={audioForm.description}
                    onChange={(e) => setAudioForm({ ...audioForm, description: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-gold w-100" disabled={saving}>
                  <i className="bi bi-music-note-beamed me-2" />
                  {audioForm.id ? 'Cập nhật bản nhạc' : 'Thêm bản nhạc'}
                </button>
              </form>
            </div>

            <div className="col-lg-7">
              <div className="stage-card p-4">
                <h3 className="font-display fs-3 text-ivory mb-3">
                  Danh sách bản thu ({audioList.length})
                </h3>
                <div className="d-flex flex-column gap-3">
                  {audioList.map((track) => (
                    <div
                      key={track.id || track.title}
                      className="p-3 rounded-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(247,244,238,0.08)'
                      }}
                    >
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="status-pill status-pill--gold">
                            {getSafeAudioUrl(track.audioUrl) ? 'Audio URL' : track.mode}
                          </span>
                          <span className="font-mono small text-stage-muted">
                            {track.bpm} BPM · {track.duration}
                          </span>
                        </div>
                        <div className="fw-semibold text-ivory">{track.title}</div>
                        <div className="small text-stage-muted">{track.artist}</div>
                      </div>
                      <div className="d-flex gap-2 flex-shrink-0">
                        <button
                          type="button"
                          className="btn btn-stage-outline btn-sm"
                          onClick={() => handleEditAudio(track)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteAudio(track)}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: CONTACT & BOOKINGS */}
        {activeTab === 'contact' && (
          <div className="row g-4">
            <div className="col-lg-5">
              <form onSubmit={handleSaveContact} className="stage-card p-4">
                <h3 className="font-display fs-3 text-gold mb-3">Thông tin Liên hệ Studio</h3>
                <div className="mb-3">
                  <label className="form-label">Tên Studio</label>
                  <input
                    type="text"
                    className="form-control"
                    value={contactForm.studioName}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, studioName: e.target.value })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Số điện thoại</label>
                  <input
                    type="text"
                    className="form-control"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Địa chỉ</label>
                  <input
                    type="text"
                    className="form-control"
                    value={contactForm.address}
                    onChange={(e) => setContactForm({ ...contactForm, address: e.target.value })}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Giờ hoạt động</label>
                  <input
                    type="text"
                    className="form-control"
                    value={contactForm.workingHours}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, workingHours: e.target.value })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Ghi chú Booking</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    value={contactForm.bookingNote}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, bookingNote: e.target.value })
                    }
                  />
                </div>

                <div className="font-mono small text-gold text-uppercase mb-2">Mạng xã hội</div>
                {['facebook', 'youtube', 'instagram', 'spotify', 'tiktok'].map((key) => (
                  <div className="input-group input-group-sm mb-2" key={key}>
                    <span
                      className="input-group-text text-capitalize"
                      style={{
                        background: '#121217',
                        color: '#f7c65e',
                        borderColor: 'rgba(247,244,238,0.15)',
                        minWidth: '94px'
                      }}
                    >
                      {key}
                    </span>
                    <input
                      type="url"
                      className="form-control"
                      value={contactForm.socials[key] || ''}
                      onChange={(e) =>
                        setContactForm({
                          ...contactForm,
                          socials: { ...contactForm.socials, [key]: e.target.value }
                        })
                      }
                    />
                  </div>
                ))}

                <button type="submit" className="btn btn-gold w-100 mt-2" disabled={saving}>
                  <i className="bi bi-check2-circle me-2" />
                  Lưu thông tin liên hệ
                </button>
              </form>
            </div>

            <div className="col-lg-7">
              <div className="stage-card p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <h3 className="font-display fs-3 text-ivory mb-0">
                    Yêu cầu Booking ({filteredBookings.length}/{bookings.length})
                  </h3>
                  <button
                    type="button"
                    className="btn btn-stage-outline btn-sm"
                    onClick={loadBookings}
                    disabled={loadingBookings}
                  >
                    <i className="bi bi-arrow-clockwise me-1" />
                    Tải lại
                  </button>
                </div>

                {/* Status Filter Pills + Search */}
                <div className="d-flex flex-column gap-2 mb-3">
                  <div className="stage-filter-pills">
                    {BOOKING_FILTER_PILLS.map((pill) => {
                      const count =
                        pill.key === 'all'
                          ? bookings.length
                          : bookings.filter((b) => (b.status || 'new') === pill.key).length;
                      return (
                        <button
                          key={pill.key}
                          type="button"
                          className={`stage-filter-btn ${
                            bookingStatusFilter === pill.key ? 'active' : ''
                          }`}
                          onClick={() => setBookingStatusFilter(pill.key)}
                        >
                          {pill.label} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="input-group input-group-sm">
                    <span
                      className="input-group-text"
                      style={{
                        background: '#121217',
                        borderColor: 'rgba(247,244,238,0.15)',
                        color: '#f7c65e'
                      }}
                    >
                      <i className="bi bi-search" />
                    </span>
                    <input
                      type="search"
                      className="form-control"
                      placeholder="Tìm nhanh theo tên khách, số điện thoại, nội dung..."
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                    />
                  </div>
                </div>

                {loadingBookings ? (
                  <div className="text-center py-4 text-stage-muted">
                    <div className="spinner-border text-warning mb-2" role="status" />
                    <div className="small">Đang tải danh sách booking...</div>
                  </div>
                ) : filteredBookings.length === 0 ? (
                  <p className="text-stage-muted mb-0">
                    {bookings.length === 0
                      ? 'Chưa có yêu cầu booking nào.'
                      : 'Không có booking nào khớp với bộ lọc hiện tại.'}
                  </p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {filteredBookings.map((b) => {
                      const noteValue =
                        bookingNotes[b.id] !== undefined
                          ? bookingNotes[b.id]
                          : b.internalNote ?? b.adminNote ?? '';
                      const isSavingThis = savingBookingId === b.id;

                      return (
                        <div
                          key={b.id}
                          className="p-3 rounded-3"
                          style={{
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(247,244,238,0.09)'
                          }}
                        >
                          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-2 mb-2">
                            <div>
                              <div className="fw-semibold text-ivory">{b.name}</div>
                              <div className="small text-stage-muted">
                                {b.email}
                                {b.phone ? (
                                  <>
                                    {' · '}
                                    <span className="text-gold">{b.phone}</span>
                                  </>
                                ) : null}
                              </div>
                              <div className="small text-stage-muted font-mono mt-1">
                                <span className="text-ivory">{b.bookingType || b.eventType}</span>
                                {' · '}
                                {b.eventDate || 'Chưa chọn ngày'}
                              </div>
                            </div>

                            <div className="d-flex align-items-center gap-2 flex-shrink-0">
                              <select
                                className="form-select form-select-sm"
                                style={{ minWidth: '142px' }}
                                value={b.status || 'new'}
                                disabled={isSavingThis}
                                onChange={(e) => handleBookingStatusChange(b, e.target.value)}
                              >
                                {BOOKING_STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                className="btn btn-stage-outline btn-sm"
                                title="Xem chi tiết"
                                onClick={() => setSelectedBooking(b)}
                              >
                                <i className="bi bi-eye" />
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                title="Xóa"
                                onClick={() => handleDeleteBooking(b)}
                              >
                                <i className="bi bi-trash" />
                              </button>
                            </div>
                          </div>

                          {b.message && (
                            <div className="small text-stage-muted p-2 rounded-2 bg-black bg-opacity-25 mb-2">
                              {b.message}
                            </div>
                          )}

                          <div className="mt-2">
                            <label className="form-label small text-gold mb-1" style={{ fontSize: '0.76rem' }}>
                              Ghi chú nội bộ
                            </label>
                            <div className="d-flex flex-column flex-sm-row gap-2 align-items-stretch align-items-sm-end">
                              <textarea
                                rows="2"
                                className="form-control form-control-sm"
                                placeholder="Ghi chú nội bộ của ekip Hosana Studio..."
                                value={noteValue}
                                onChange={(e) =>
                                  setBookingNotes((prev) => ({
                                    ...prev,
                                    [b.id]: e.target.value
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="btn btn-stage-outline btn-sm flex-shrink-0"
                                disabled={isSavingThis}
                                onClick={() => handleSaveBookingNote(b)}
                              >
                                <i className="bi bi-journal-check text-gold me-1" />
                                {isSavingThis ? 'Đang lưu...' : 'Lưu ghi chú'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: ADMIN ACCOUNTS */}
        {activeTab === 'admins' && !isEditor && (
          <Suspense fallback={<StageSpinner label="Đang tải quản lý tài khoản..." />}>
            <AdminAccountManager />
          </Suspense>
        )}
      </div>

      {/* Global Cloudinary Library Modal */}
      {mediaModalOpen && (
        <Suspense
          fallback={
            <div className="stage-modal-backdrop">
              <div className="stage-modal-dialog p-5 text-center">
                <div className="spinner-border text-warning mb-2" role="status" />
                <div className="small text-stage-muted">Đang mở thư viện Cloudinary...</div>
              </div>
            </div>
          }
        >
          <CloudinaryPicker onClose={() => setMediaModalOpen(false)} />
        </Suspense>
      )}

      {/* Import JSON Dry-Run Preview Modal */}
      {importPreview && (
        <div
          className="stage-modal-backdrop"
          onClick={() => !importingJson && setImportPreview(null)}
        >
          <div
            className="stage-modal-dialog p-4"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Xem trước dữ liệu nhập JSON"
          >
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span className="stage-kicker mb-2">XEM TRƯỚC NHẬP JSON (DRY-RUN)</span>
                <h3 className="font-display fs-2 text-ivory mb-0">
                  Xác nhận ghi đè dữ liệu CMS
                </h3>
                <div className="small text-stage-muted font-mono mt-1">
                  Tệp: {importPreview.fileName}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                disabled={importingJson}
                onClick={() => setImportPreview(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div
              className="alert small py-2 mb-3"
              style={{
                background: 'rgba(239, 43, 79, 0.12)',
                border: '1px solid rgba(239, 43, 79, 0.38)',
                color: '#f7f4ee'
              }}
            >
              <i className="bi bi-exclamation-triangle-fill text-crimson me-2" />
              Thao tác này sẽ ghi đè dữ liệu hiện tại trên máy chủ theo số lượng dưới đây.
            </div>

            <div className="table-responsive mb-4">
              <table className="table table-stage table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Danh mục</th>
                    <th className="text-end">Hiện tại</th>
                    <th className="text-end">Sẽ nhập (JSON)</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: 'members', label: 'Thành viên Band' },
                    { key: 'instruments', label: 'Nhạc cụ' },
                    { key: 'shows', label: 'Show diễn' },
                    { key: 'audio', label: 'Bản thu âm' },
                    { key: 'bookings', label: 'Yêu cầu Booking' }
                  ].map((row) => (
                    <tr key={row.key}>
                      <td className="text-ivory">{row.label}</td>
                      <td className="text-end font-mono text-stage-muted">
                        {importPreview.currentCounts?.[row.key] ?? 0}
                      </td>
                      <td className="text-end font-mono text-gold fw-semibold">
                        {importPreview.incomingCounts?.[row.key] ?? 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                disabled={importingJson}
                onClick={() => setImportPreview(null)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-crimson btn-sm"
                disabled={importingJson || saving}
                onClick={handleConfirmImport}
              >
                <i className="bi bi-check2-circle me-1" />
                {importingJson ? 'Đang ghi đè...' : 'Xác nhận ghi đè'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="stage-modal-backdrop" onClick={() => setSelectedBooking(null)}>
          <div
            className="stage-modal-dialog p-4"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span className="stage-kicker mb-2">CHI TIẾT BOOKING</span>
                <h3 className="font-display fs-2 text-ivory mb-0">
                  {selectedBooking.name}
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                onClick={() => setSelectedBooking(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>
            <div className="row g-2 small mb-3">
              <div className="col-sm-6">
                <span className="text-stage-muted">Email:</span>{' '}
                <span className="text-ivory">{selectedBooking.email}</span>
              </div>
              <div className="col-sm-6">
                <span className="text-stage-muted">Điện thoại:</span>{' '}
                <span className="text-ivory">{selectedBooking.phone || '—'}</span>
              </div>
              <div className="col-sm-6">
                <span className="text-stage-muted">Loại yêu cầu:</span>{' '}
                <span className="text-gold">{selectedBooking.bookingType || selectedBooking.eventType}</span>
              </div>
              <div className="col-sm-6">
                <span className="text-stage-muted">Ngày dự kiến:</span>{' '}
                <span className="text-ivory">{selectedBooking.eventDate || '—'}</span>
              </div>
              <div className="col-sm-6">
                <span className="text-stage-muted">Địa điểm:</span>{' '}
                <span className="text-ivory">{selectedBooking.venue || '—'}</span>
              </div>
              <div className="col-sm-6">
                <span className="text-stage-muted">Ngân sách / Số chỗ:</span>{' '}
                <span className="text-ivory">{selectedBooking.budget || '—'}</span>
              </div>
            </div>
            <div className="p-3 rounded-3 bg-black bg-opacity-50 text-ivory small mb-3">
              {selectedBooking.message}
            </div>
            <div className="mb-3">
              <label className="form-label small text-gold">Ghi chú nội bộ</label>
              <textarea
                rows="3"
                className="form-control form-control-sm mb-2"
                placeholder="Nhập ghi chú nội bộ..."
                value={
                  bookingNotes[selectedBooking.id] !== undefined
                    ? bookingNotes[selectedBooking.id]
                    : selectedBooking.internalNote ?? selectedBooking.adminNote ?? ''
                }
                onChange={(e) =>
                  setBookingNotes((prev) => ({
                    ...prev,
                    [selectedBooking.id]: e.target.value
                  }))
                }
              />
              <button
                type="button"
                className="btn btn-gold btn-sm"
                disabled={savingBookingId === selectedBooking.id}
                onClick={() => handleSaveBookingNote(selectedBooking)}
              >
                <i className="bi bi-journal-check me-1" />
                {savingBookingId === selectedBooking.id ? 'Đang lưu...' : 'Lưu ghi chú'}
              </button>
            </div>
            <div className="text-end">
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                onClick={() => setSelectedBooking(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
