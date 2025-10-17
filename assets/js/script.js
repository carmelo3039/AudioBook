// ========================================
// AUDIOBOOK PLAYER - Refatorado
// ========================================

const chapters = [
    { id: 1, title: 'Capítulo 1', file: 'assets/audios/1.mp3' },
    { id: 2, title: 'Capítulo 2', file: 'assets/audios/2.mp3' },
    { id: 3, title: 'Capítulo 3', file: 'assets/audios/3.mp3' },
    { id: 4, title: 'Capítulo 4', file: 'assets/audios/4.mp3' },
    { id: 5, title: 'Capítulo 5', file: 'assets/audios/5.mp3' },
    { id: 6, title: 'Capítulo 6', file: 'assets/audios/6.mp3' },
    { id: 7, title: 'Capítulo 7', file: 'assets/audios/7.mp3' },
    { id: 8, title: 'Capítulo 8', file: 'assets/audios/8.mp3' },
    { id: 9, title: 'Capítulo 9', file: 'assets/audios/9.mp3' },
    { id: 10, title: 'Capítulo 10', file: 'assets/audios/10.mp3' }
];

const $ = id => document.getElementById(id);

const el = {
    audio: $('audioPlayer'),
    playPause: $('playPauseBtn'),
    prev: $('prevBtn'),
    next: $('nextBtn'),
    rewind: $('rewindBtn'),
    forward: $('forwardBtn'),
    progressBar: $('progressBar'),
    progressFill: $('progressFill'),
    currentTime: $('currentTime'),
    totalTime: $('totalTime'),
    volumeSlider: $('volumeSlider'),
    volumeIcon: $('volumeIcon'),
    volumeValue: $('volumeValue'),
    speedSelect: $('speedSelect'),
    currentChapter: $('currentChapter'),
    playlist: $('playlist'),
    togglePlaylist: $('togglePlaylist')
};

const state = {
    currentIndex: 0,
    isPlaying: false,
    durations: {}
};

// ========================================
// INICIALIZAÇÃO
// ========================================

const init = () => {
    loadPlaylist();
    loadChapter(state.currentIndex);
    setupEventListeners();
    loadSavedSettings();
    preloadDurations();
}

// ========================================
// UTILITÁRIOS
// ========================================

const formatTime = (seconds) => {
    if (isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const getVolumeIcon = (volume) => {
    if (volume === 0) return 'fas fa-volume-mute';
    return volume < 0.5 ? 'fas fa-volume-down' : 'fas fa-volume-up';
};

// ========================================
// PLAYLIST
// ========================================

const createChapterHTML = (chapter, index) => `
    <div class="chapter-number">${chapter.id}</div>
    <div class="chapter-info">
        <div class="chapter-title">${chapter.title}</div>
        <div class="chapter-duration" id="duration-${index}">Carregando...</div>
    </div>
    ${index === state.currentIndex && state.isPlaying ? '<div class="chapter-status"><i class="fas fa-play"></i></div>' : ''}
`;

const createChapterItem = (chapter, index) => {
    const item = document.createElement('div');
    item.className = 'chapter-item';
    if (index === state.currentIndex) item.classList.add('active');
    
    item.innerHTML = createChapterHTML(chapter, index);
    item.addEventListener('click', () => {
        loadChapter(index);
        if (state.isPlaying) el.audio.play();
    });
    
    return item;
};

const loadPlaylist = () => {
    el.playlist.innerHTML = '';
    chapters.forEach((chapter, index) => {
        el.playlist.appendChild(createChapterItem(chapter, index));
    });
};

const updatePlaylistActive = () => {
    document.querySelectorAll('.chapter-item').forEach((item, index) => {
        item.classList.toggle('active', index === state.currentIndex);
    });
};

const preloadDurations = () => {
    chapters.forEach((chapter, index) => {
        const audio = new Audio(chapter.file);
        audio.addEventListener('loadedmetadata', () => {
            state.durations[index] = audio.duration;
            const durationEl = $(`duration-${index}`);
            if (durationEl) durationEl.textContent = formatTime(audio.duration);
        });
    });
};

// ========================================
// CONTROLE DE CAPÍTULOS
// ========================================

const loadChapter = (index) => {
    if (index < 0 || index >= chapters.length) return;
    
    const wasPlaying = state.isPlaying;
    state.currentIndex = index;
    const chapter = chapters[state.currentIndex];
    
    el.audio.src = chapter.file;
    el.currentChapter.textContent = chapter.title;
    
    updatePlaylistActive();
    saveProgress();
    
    if (wasPlaying) el.audio.play();
};

const nextChapter = () => {
    if (state.currentIndex < chapters.length - 1) {
        loadChapter(state.currentIndex + 1);
        if (state.isPlaying) el.audio.play();
    }
};

const prevChapter = () => {
    if (state.currentIndex > 0) {
        loadChapter(state.currentIndex - 1);
        if (state.isPlaying) el.audio.play();
    }
};

// ========================================
// CONTROLES DE REPRODUÇÃO
// ========================================

const togglePlayPause = () => {
    state.isPlaying ? el.audio.pause() : el.audio.play();
};

const updatePlayPauseButton = () => {
    const icon = el.playPause.querySelector('i');
    icon.className = state.isPlaying ? 'fas fa-pause' : 'fas fa-play';
    loadPlaylist();
};

const rewind = () => {
    el.audio.currentTime = Math.max(0, el.audio.currentTime - 10);
};

const forward = () => {
    el.audio.currentTime = Math.min(el.audio.duration, el.audio.currentTime + 10);
};

// ========================================
// BARRA DE PROGRESSO
// ========================================

const updateProgress = () => {
    if (!el.audio.duration) return;
    
    const progress = (el.audio.currentTime / el.audio.duration) * 100;
    el.progressFill.style.width = `${progress}%`;
    
    el.currentTime.textContent = formatTime(el.audio.currentTime);
    el.totalTime.textContent = formatTime(el.audio.duration);
};

const setProgress = (e) => {
    const rect = el.progressBar.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    el.audio.currentTime = pos * el.audio.duration;
};

// ========================================
// CONTROLE DE VOLUME
// ========================================

const updateVolume = () => {
    const volume = el.volumeSlider.value / 100;
    el.audio.volume = volume;
    el.volumeValue.textContent = `${el.volumeSlider.value}%`;
    el.volumeIcon.className = getVolumeIcon(volume);
    
    localStorage.setItem('audiobook_volume', el.volumeSlider.value);
};

const toggleMute = () => {
    if (el.audio.volume > 0) {
        el.audio.volume = 0;
        el.volumeSlider.value = 0;
    } else {
        el.audio.volume = 0.7;
        el.volumeSlider.value = 70;
    }
    updateVolume();
};

// ========================================
// VELOCIDADE
// ========================================

const updateSpeed = () => {
    el.audio.playbackRate = parseFloat(el.speedSelect.value);
    localStorage.setItem('audiobook_speed', el.speedSelect.value);
};

// ========================================
// PERSISTÊNCIA
// ========================================

const saveProgress = () => {
    const progress = {
        chapterIndex: state.currentIndex,
        currentTime: el.audio.currentTime
    };
    localStorage.setItem('audiobook_progress', JSON.stringify(progress));
};

const loadSavedVolume = () => {
    const saved = localStorage.getItem('audiobook_volume');
    if (saved) {
        el.volumeSlider.value = saved;
        updateVolume();
    }
};

const loadSavedSpeed = () => {
    const saved = localStorage.getItem('audiobook_speed');
    if (saved) {
        el.speedSelect.value = saved;
        updateSpeed();
    }
};

const loadSavedProgress = () => {
    const saved = localStorage.getItem('audiobook_progress');
    if (!saved) return;
    
    const progress = JSON.parse(saved);
    state.currentIndex = progress.chapterIndex || 0;
    loadChapter(state.currentIndex);
    
    el.audio.addEventListener('loadedmetadata', () => {
        if (progress.currentTime) el.audio.currentTime = progress.currentTime;
    }, { once: true });
};

const loadSavedSettings = () => {
    loadSavedVolume();
    loadSavedSpeed();
    loadSavedProgress();
};

// ========================================
// EVENT LISTENERS
// ========================================

const setupAudioEvents = () => {
    el.audio.addEventListener('play', () => {
        state.isPlaying = true;
        updatePlayPauseButton();
    });
    
    el.audio.addEventListener('pause', () => {
        state.isPlaying = false;
        updatePlayPauseButton();
    });
    
    el.audio.addEventListener('timeupdate', () => {
        updateProgress();
        saveProgress();
    });
    
    el.audio.addEventListener('ended', () => {
        if (state.currentIndex < chapters.length - 1) {
            nextChapter();
            el.audio.play();
        } else {
            state.isPlaying = false;
            updatePlayPauseButton();
        }
    });
    
    el.audio.addEventListener('loadedmetadata', () => {
        el.totalTime.textContent = formatTime(el.audio.duration);
    });
};

const setupControlEvents = () => {
    el.playPause.addEventListener('click', togglePlayPause);
    el.prev.addEventListener('click', prevChapter);
    el.next.addEventListener('click', nextChapter);
    el.rewind.addEventListener('click', rewind);
    el.forward.addEventListener('click', forward);
    el.progressBar.addEventListener('click', setProgress);
};

const setupVolumeEvents = () => {
    el.volumeSlider.addEventListener('input', updateVolume);
    el.volumeIcon.addEventListener('click', toggleMute);
};

const setupPlaylistEvents = () => {
    el.togglePlaylist.addEventListener('click', () => {
        el.playlist.classList.toggle('collapsed');
        el.togglePlaylist.classList.toggle('active');
    });
};

const keyActions = {
    'Space': togglePlayPause,
    'ArrowLeft': rewind,
    'ArrowRight': forward,
    'ArrowUp': () => {
        el.volumeSlider.value = Math.min(100, parseInt(el.volumeSlider.value) + 5);
        updateVolume();
    },
    'ArrowDown': () => {
        el.volumeSlider.value = Math.max(0, parseInt(el.volumeSlider.value) - 5);
        updateVolume();
    }
};

const setupKeyboardEvents = () => {
    document.addEventListener('keydown', (e) => {
        const action = keyActions[e.code];
        if (action) {
            e.preventDefault();
            action();
        }
    });
};

const setupEventListeners = () => {
    setupAudioEvents();
    setupControlEvents();
    setupVolumeEvents();
    el.speedSelect.addEventListener('change', updateSpeed);
    setupPlaylistEvents();
    setupKeyboardEvents();
};

// ========================================
// INICIAR APLICAÇÃO
// ========================================

document.readyState === 'loading' 
    ? document.addEventListener('DOMContentLoaded', init)
    : init();