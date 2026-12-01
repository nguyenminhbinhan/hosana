import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';
import audioEngine from '../services/audioEngine';
import api, { DEFAULT_CONTENT } from '../services/api';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      ...actual.default,
      getContent: vi.fn(),
      getMe: vi.fn()
    }
  };
});

function createMockAudioContext() {
  const makeParam = (initial = 0) => ({
    value: initial,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn()
  });
  const makeNode = () => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    gain: makeParam(0.5),
    frequency: makeParam(440),
    threshold: makeParam(-16),
    knee: makeParam(18),
    ratio: makeParam(4),
    type: 'sine',
    fftSize: 128,
    smoothingTimeConstant: 0.82,
    frequencyBinCount: 64,
    getByteFrequencyData: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    onended: null
  });
  return vi.fn(() => ({
    state: 'running',
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),
    createDynamicsCompressor: vi.fn(makeNode),
    createGain: vi.fn(makeNode),
    createAnalyser: vi.fn(makeNode),
    createOscillator: vi.fn(makeNode),
    createBiquadFilter: vi.fn(makeNode),
    createBuffer: vi.fn(() => ({ getChannelData: () => new Float32Array(100) })),
    createBufferSource: vi.fn(makeNode)
  }));
}

describe('AudioEngine & Route Navigation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    audioEngine.stopAll();
    audioEngine.ctx = null;
    window.AudioContext = createMockAudioContext();
    api.getContent.mockResolvedValue(DEFAULT_CONTENT);
    api.getMe.mockRejectedValue(new Error('Unauthorized'));
  });

  afterEach(() => {
    audioEngine.stopAll();
    vi.restoreAllMocks();
  });

  it('calls audioEngine.stopTrackAndPreviews() when navigating between routes', async () => {
    const stopSpy = vi.spyOn(audioEngine, 'stopTrackAndPreviews');

    render(
      <MemoryRouter initialEntries={['/audio']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(stopSpy).toHaveBeenCalledTimes(1);
    });

    const showsLinks = screen.getAllByRole('link', { name: /Show diễn/i });
    fireEvent.click(showsLinks[0]);

    await waitFor(() => {
      expect(stopSpy).toHaveBeenCalledTimes(2);
    });
    expect(
      await screen.findByText(/Các đêm diễn của Hosana Studio/i)
    ).toBeInTheDocument();
  });

  it('stops previous playback cleanly when switching tracks', async () => {
    const stopSpy = vi.spyOn(audioEngine, 'stopTrackAndPreviews');

    const track1 = { id: 'track-1', title: 'Track 1', mode: 'ambient', bpm: 80, audioUrl: '' };
    const track2 = { id: 'track-2', title: 'Track 2', mode: 'piano', bpm: 90, audioUrl: '' };

    const state1 = await audioEngine.toggleTrack(track1);
    expect(state1.currentTrackId).toBe('track-1');
    expect(state1.isPlayingTrack).toBe(true);
    expect(stopSpy).toHaveBeenCalledTimes(1);

    const state2 = await audioEngine.toggleTrack(track2);
    expect(stopSpy).toHaveBeenCalledTimes(2);
    expect(state2.currentTrackId).toBe('track-2');
    expect(state2.isPlayingTrack).toBe(true);

    audioEngine.stopTrackAndPreviews();
    const stoppedState = audioEngine.getState();
    expect(stoppedState.currentTrackId).toBeNull();
    expect(stoppedState.isPlayingTrack).toBe(false);
  });
});
