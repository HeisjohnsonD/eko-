export class GameHud {
    private readonly root: HTMLDivElement;
    private readonly pauseOverlay: HTMLDivElement;
    private readonly pauseButton: HTMLButtonElement;
    private paused = false;
    private readonly onPauseChange: (paused: boolean) => void;
    private readonly onRestart: () => void;

    constructor(onPauseChange: (paused: boolean) => void, onRestart: () => void) {
        this.onPauseChange = onPauseChange;
        this.onRestart = onRestart;
        this.root = document.createElement('div');
        this.root.className = 'hud-root';
        this.root.innerHTML = [
            '<header class="hud-top">',
            '  <section class="brand-card" aria-label="Game title and location">',
            '    <div class="brand-mark" aria-hidden="true">E</div>',
            '    <div class="brand-copy">',
            '      <p class="eyebrow">Aiyetoro • Mainland, Lagos</p>',
            '      <h1>EKO <span>Life on the Mainland</span></h1>',
            '      <p class="brand-subtitle">A neighbourhood of your own.</p>',
            '    </div>',
            '  </section>',
            '  <div class="hud-actions">',
            '    <div class="session-tag"><span class="live-dot"></span> FREE ROAM</div>',
            '    <button class="pause-button" type="button" aria-label="Pause game">Ⅱ</button>',
            '  </div>',
            '</header>',
            '<aside class="controls-card" aria-label="Game controls">',
            '  <p class="eyebrow">ON FOOT</p>',
            '  <div class="control-row"><span class="key-group"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>Move</span></div>',
            '  <div class="control-row"><kbd class="wide-key">SHIFT</kbd><span>Run</span></div>',
            '  <div class="control-row"><kbd class="wide-key">MOUSE</kbd><span>Look around</span></div>',
            '  <div class="control-row"><kbd class="wide-key">P</kbd><span>Pause</span></div>',
            '</aside>',
            '<div class="look-hint"><span class="mouse-icon" aria-hidden="true"></span><span>Click to capture or drag to look <i>•</i> Esc to release</span></div>',
            '<div class="pause-overlay" hidden>',
            '  <section class="pause-card" role="dialog" aria-modal="true" aria-labelledby="pause-title">',
            '    <p class="eyebrow">CATCH YOUR BREATH</p>',
            '    <h2 id="pause-title">Game paused</h2>',
            '    <p class="pause-copy">The street will be right here when you are ready.</p>',
            '    <div class="pause-actions">',
            '      <button class="primary-button" type="button" data-action="resume">Back to the street</button>',
            '      <button class="secondary-button" type="button" data-action="restart">Return to starting point</button>',
            '    </div>',
            '    <p class="pause-footnote">Press <kbd>P</kbd> to resume</p>',
            '  </section>',
            '</div>',
            '<div class="corner-note"><span class="note-line"></span> A small corner of a bigger city</div>'
        ].join('');
        document.body.appendChild(this.root);

        this.pauseOverlay = this.root.querySelector('.pause-overlay') as HTMLDivElement;
        this.pauseButton = this.root.querySelector('.pause-button') as HTMLButtonElement;
        this.pauseButton.addEventListener('click', () => this.toggle());
        this.root.querySelector('[data-action="resume"]')?.addEventListener('click', () => this.setPaused(false));
        this.root.querySelector('[data-action="restart"]')?.addEventListener('click', () => {
            this.onRestart();
            this.setPaused(false);
        });
    }

    get isPaused(): boolean {
        return this.paused;
    }

    toggle(): void {
        this.setPaused(!this.paused);
    }

    setPaused(paused: boolean): void {
        if (this.paused === paused) return;
        this.paused = paused;
        this.pauseOverlay.hidden = !paused;
        this.root.classList.toggle('is-paused', paused);
        this.pauseButton.setAttribute('aria-label', paused ? 'Resume game' : 'Pause game');
        this.onPauseChange(paused);
    }

    destroy(): void {
        this.root.remove();
    }
}
