import { PlayableDataResponse, Zone, SequenceItem } from '../shared/models';

declare global {
  interface Window {
    api: {
      getConfig: () => Promise<PlayableDataResponse | { error: string }>;
      downloadMedia: (url: string, id: string) => Promise<string | null>;
    };
  }
}

class ZoneController {
  private container: HTMLDivElement;
  private currentContentEl: HTMLElement | null = null;
  private currentIndex = -1;
  private items: SequenceItem[];
  private timerId: number | null = null;
  public isPaused = false;
  private remainingTime = 0;
  private startTime = 0;
  private currentDuration = 0;

  constructor(private zone: Zone, parent: HTMLElement) {
    this.items = zone.sequence.data;
    
    this.container = document.createElement('div');
    this.container.className = 'zone-container';
    this.container.id = `zone-${zone.id}`;
    parent.appendChild(this.container);

    this.updateLayout();

    window.addEventListener('resize', () => {
      this.updateLayout();
    });
  }

  private updateLayout() {
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    const { x, y, w, h, z } = this.zone.config;

    this.container.style.left = `${x * cw}px`;
    this.container.style.top = `${y * ch}px`;
    this.container.style.width = `${w * cw}px`;
    this.container.style.height = `${h * ch}px`;
    this.container.style.zIndex = z.toString();
  }

  public async start() {
    if (this.items.length === 0) return;
    this.currentIndex = -1;
    await this.playNext();
  }

  public async playNext() {
    if (this.items.length === 0) return;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }

    this.currentIndex = (this.currentIndex + 1) % this.items.length;
    const item = this.items[this.currentIndex];

    let mediaUrl = item.path;

    if (item.type === 'image' || item.type === 'video') {
      const localUrl = await window.api.downloadMedia(item.path, item.id);
      if (!localUrl) {
        console.warn(`Failed to download ${item.path}, skipping to next item.`);
        this.playNext();
        return;
      }
      mediaUrl = localUrl;
    }

    this.renderContent(item, mediaUrl);
  }

  public pause() {
    if (this.isPaused) return;
    this.isPaused = true;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      const elapsed = Date.now() - this.startTime;
      this.remainingTime = Math.max(0, this.currentDuration - elapsed);
    }
    
    if (this.currentContentEl && this.currentContentEl.tagName === 'VIDEO') {
      (this.currentContentEl as HTMLVideoElement).pause();
    }
  }

  public resume() {
    if (!this.isPaused) return;
    this.isPaused = false;
    
    if (this.currentContentEl && this.currentContentEl.tagName === 'VIDEO') {
      (this.currentContentEl as HTMLVideoElement).play();
    }
    
    if (this.remainingTime > 0) {
      this.scheduleNext(this.remainingTime / 1000);
    } else {
      this.playNext();
    }
  }

  private renderContent(item: SequenceItem, src: string) {
    const stretchClass = this.zone.isZoneContentStretchToFitEnabled ? 'stretch-fit' : 'preserve-aspect';
    let newEl: HTMLElement;

    if (item.type === 'image') {
      const img = document.createElement('img');
      img.src = src;
      img.className = `zone-content ${stretchClass}`;
      newEl = img;
    } 
    else if (item.type === 'video') {
      const video = document.createElement('video');
      video.src = src;
      video.autoplay = !this.isPaused;
      video.muted = this.zone.isZoneContentMuted;
      video.className = `zone-content ${stretchClass}`;
      newEl = video;
    }
    else {
      const webview = document.createElement('webview');
      webview.setAttribute('src', item.path);
      webview.setAttribute('webpreferences', 'autoplayPolicy=no-user-gesture-required');
      webview.className = 'zone-content';
      
      webview.addEventListener('dom-ready', () => {
        if (item.isWebPageTransparent) {
          webview.insertCSS('body { background-color: transparent !important; }');
        }
      });
      newEl = webview;
    }

    this.container.appendChild(newEl);
    
    // Fade in animation
    // Force reflow before adding active class
    void newEl.offsetWidth; 
    newEl.classList.add('active');

    const previousEl = this.currentContentEl;
    this.currentContentEl = newEl;

    // Clean up old element after fade transition
    if (previousEl) {
      previousEl.classList.remove('active');
      setTimeout(() => {
        if (previousEl.parentNode === this.container) {
          if (previousEl.tagName === 'VIDEO') {
            const v = previousEl as HTMLVideoElement;
            v.pause();
            v.removeAttribute('src');
            v.load();
          } else if (previousEl.tagName === 'IMG') {
            previousEl.removeAttribute('src');
          }
          this.container.removeChild(previousEl);
        }
      }, 1500); // 1.5s match CSS transition
    }

    if (!this.isPaused) {
      this.scheduleNext(item.duration);
    } else {
      this.currentDuration = item.duration * 1000;
      this.remainingTime = this.currentDuration;
    }
  }

  private scheduleNext(durationInSeconds: number) {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
    }
    this.currentDuration = durationInSeconds * 1000;
    this.startTime = Date.now();
    this.timerId = window.setTimeout(() => {
      this.playNext();
    }, this.currentDuration);
  }
}

async function init() {
  const data = await window.api.getConfig();
  const errorContainer = document.getElementById('error-container');
  const layoutContainer = document.getElementById('layout-container');
  const overlayControls = document.getElementById('overlay-controls');

  if (!layoutContainer || !errorContainer || !overlayControls) return;

  if ('error' in data) {
    errorContainer.textContent = `Error loading config: ${data.error}`;
    errorContainer.style.display = 'block';
    return;
  }

  const controllers: ZoneController[] = [];

  try {
    const playlist = data.playable_data.playlists[0];
    const layout = playlist.layouts[0];
    const zones = layout.zones;

    for (const zone of zones) {
      const controller = new ZoneController(zone, layoutContainer);
      controller.start();
      controllers.push(controller);
    }

  } catch (err: any) {
    errorContainer.textContent = `Error parsing config structure: ${err.message}`;
    errorContainer.style.display = 'block';
  }

  // Interactivity Logic
  let isPausedAll = false;
  const btnPause = document.getElementById('btn-pause');
  const btnSkip = document.getElementById('btn-skip');
  const btnExit = document.getElementById('btn-exit');

  btnPause?.addEventListener('click', () => {
    isPausedAll = !isPausedAll;
    btnPause.textContent = isPausedAll ? 'Resume All' : 'Pause All';
    controllers.forEach(c => isPausedAll ? c.pause() : c.resume());
  });

  btnSkip?.addEventListener('click', () => {
    controllers.forEach(c => c.playNext());
  });

  btnExit?.addEventListener('click', () => {
    window.close(); // Closes the app safely
  });

  // Global Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.close();
    } else if (e.key === 'ArrowRight') {
      controllers.forEach(c => c.playNext());
    } else if (e.key === ' ') {
      btnPause?.click();
    }
  });

  // Handle cursor and overlay hiding logic
  let cursorTimeout: number;
  const hideOverlay = () => {
    document.body.classList.remove('cursor-visible');
    overlayControls.classList.add('hidden');
  };
  
  const showOverlay = () => {
    document.body.classList.add('cursor-visible');
    overlayControls.classList.remove('hidden');
    window.clearTimeout(cursorTimeout);
    cursorTimeout = window.setTimeout(hideOverlay, 3000);
  };

  window.addEventListener('mousemove', showOverlay);
  showOverlay(); // Show initially
}

init();
