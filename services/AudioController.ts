
import { TrackType, SegmentMetadata } from '../types';
import { AUDIO_ASSETS } from '../constants';

interface TrackState {
  source: AudioBufferSourceNode | null;
  buffer: AudioBuffer | null;
  gainNode: GainNode;
  url: string | null;
}

export class AudioController {
  private audioContext: AudioContext | null = null;
  private tracks: Record<TrackType, TrackState>;
  private masterGain: GainNode | null = null;
  private buffers: Map<string, AudioBuffer> = new Map();
  private silentBuffer: AudioBuffer | null = null;

  constructor() {
    this.tracks = {
      vo: this.createEmptyTrackState(),
      ambience: this.createEmptyTrackState(),
      ui: this.createEmptyTrackState(),
      music: this.createEmptyTrackState()
    };
  }

  private createEmptyTrackState(): TrackState {
    return { source: null, buffer: null, gainNode: (null as any), url: null };
  }

  public async ensureContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);

      for (const key of Object.keys(this.tracks)) {
        const track = key as TrackType;
        const gn = this.audioContext.createGain();
        gn.connect(this.masterGain!);
        this.tracks[track].gainNode = gn;
      }
      this.silentBuffer = this.audioContext.createBuffer(1, this.audioContext.sampleRate, this.audioContext.sampleRate);
    }
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
    return this.audioContext;
  }

  public async playSFX(type: 'click' | 'hover' | 'error') {
    const ctx = await this.ensureContext();
    const url = AUDIO_ASSETS[type];
    const buffer = await this.fetchBuffer(url);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.tracks.ui.gainNode);
    source.start();
  }

  private async fetchBuffer(url: string): Promise<AudioBuffer> {
    if (this.buffers.has(url)) return this.buffers.get(url)!;
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer);
      this.buffers.set(url, audioBuffer);
      return audioBuffer;
    } catch (e) {
      console.warn(`Audio fetch failed for ${url}, using silent buffer.`);
      return this.silentBuffer || this.audioContext!.createBuffer(1, 1, 44100);
    }
  }

  public async playSegment(metadata: SegmentMetadata) {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime;
    const tracksToProcess = Object.entries(metadata.audio) as [TrackType, string | undefined][];

    for (const [trackType, url] of tracksToProcess) {
      if (!url) {
        this.fadeOutTrack(trackType, 1.0);
        continue;
      }
      if (trackType === 'music' && this.tracks.music.url === url) continue;

      const buffer = await this.fetchBuffer(url);
      this.fadeOutTrack(trackType, 0.5);
      
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = trackType === 'ambience' || trackType === 'music';
      source.connect(this.tracks[trackType].gainNode);
      
      const gain = this.tracks[trackType].gainNode.gain;
      gain.setValueAtTime(0, now);
      gain.linearRampToValueAtTime(1, now + 0.5);
      source.start(now);

      this.tracks[trackType].source = source;
      this.tracks[trackType].url = url;
    }
  }

  private fadeOutTrack(trackType: TrackType, duration: number) {
    if (!this.audioContext || !this.tracks[trackType].source) return;
    const now = this.audioContext.currentTime;
    const gain = this.tracks[trackType].gainNode.gain;
    const oldSource = this.tracks[trackType].source;

    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0, now + duration);
    if (oldSource) {
      setTimeout(() => {
        try { oldSource.stop(); oldSource.disconnect(); } catch(e) {}
      }, duration * 1000);
    }
    this.tracks[trackType].source = null;
    this.tracks[trackType].url = null;
  }

  public async pause() { if (this.audioContext) await this.audioContext.suspend(); }
}
