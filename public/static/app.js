// Wax Radio - Main JavaScript Application

class WaxRadio {
  constructor() {
    this.currentTrack = null;
    this.audioPlayer = null;
    this.timer = null;
    this.timeLeft = 30;
    this.isPlaying = false;
    this.userVote = null;
    this.userId = '1'; // TODO: Get from authentication
    this.trackLoaded = false; // Prevent multiple loads
    
    this.init();
  }

  init() {
    // Initialize audio player
    this.audioPlayer = document.getElementById('audioPlayer');
    if (this.audioPlayer) {
      this.setupAudioPlayer();
    }

    // Load the demo track once
    if (!this.trackLoaded) {
      this.loadDemoTrack();
    }

    // Setup event listeners
    this.setupEventListeners();
  }

  setupAudioPlayer() {
    this.audioPlayer.addEventListener('loadeddata', () => {
      console.log('Audio loaded successfully:', this.currentTrack?.title);
      this.updatePlayButton();
    });

    this.audioPlayer.addEventListener('ended', () => {
      console.log('Audio ended');
      this.isPlaying = false;
      this.audioPlayer.currentTime = 0;
      this.updatePlayButton();
      this.stopTimer();
      
      // Auto-advance to next track when song ends
      setTimeout(() => {
        this.nextTrack();
      }, 1000);
    });

    this.audioPlayer.addEventListener('error', (e) => {
      console.error('Audio playback error:', e, 'Track:', this.currentTrack?.title);
      showError(`Audio playback failed for ${this.currentTrack?.title || 'track'}`);
      
      // Try to load next track on error
      setTimeout(() => {
        this.nextTrack();
      }, 2000);
    });

    this.audioPlayer.addEventListener('canplay', () => {
      console.log('Audio can play:', this.currentTrack?.title);
    });
  }

  setupEventListeners() {
    // Set axios default headers
    axios.defaults.headers.common['x-user-id'] = this.userId;

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      switch(e.key) {
        case ' ':
          e.preventDefault();
          this.togglePlayPause();
          break;
        case 'ArrowUp':
          e.preventDefault();
          this.vote('up');
          break;
        case 'ArrowDown':
          e.preventDefault();
          this.vote('down');
          break;
        case 'ArrowRight':
          e.preventDefault();
          this.nextTrack();
          break;
      }
    });
  }

  async loadDemoTrack() {
    try {
      showLoading(true);
      
      // Set headers to avoid repeating the same track  
      const config = {
        headers: {
          'x-user-id': this.userId
        }
      };
      
      if (this.currentTrack && this.currentTrack.id) {
        config.headers['x-last-track-id'] = this.currentTrack.id.toString();
        console.log('Loading next track, excluding ID:', this.currentTrack.id, 'Title:', this.currentTrack.title);
      } else {
        console.log('Loading first track');
      }
      
      // Load a demo track (will cycle between available tracks)
      const response = await axios.get('/api/radio/next', config);
      console.log('Loaded track:', response.data.title, 'ID:', response.data.id);
      
      this.currentTrack = response.data;
      
      this.updateUI();
      this.loadAudio();
      
      showLoading(false);
    } catch (error) {
      console.error('Error loading demo track:', error);
      showError('Failed to load track');
      showLoading(false);
    }
  }

  async loadNextTrack() {
    // Reset voting state and load next track
    this.resetVoteButtons();
    this.loadDemoTrack();
  }

  updateUI() {
    if (!this.currentTrack) return;

    // Update track info
    const titleEl = document.getElementById('trackTitle');
    const artistEl = document.getElementById('trackArtist');
    const avatarEl = document.getElementById('artistAvatar');
    const heatScoreEl = document.getElementById('heatScore');
    const tempFillEl = document.getElementById('tempFill');
    const playlistBtnTextEl = document.getElementById('playlistBtnText');

    if (titleEl) titleEl.textContent = this.currentTrack.title;
    if (artistEl) artistEl.textContent = this.currentTrack.artist_name;
    if (heatScoreEl) heatScoreEl.textContent = `${this.currentTrack.heat_score}°`;
    
    // Update playlist button text based on Spotify availability
    if (playlistBtnTextEl) {
      if (this.currentTrack.spotify_link) {
        playlistBtnTextEl.textContent = 'Add to Playlist';
      } else {
        playlistBtnTextEl.textContent = 'View Artist';
      }
    }
    
    // Update heat indicator
    if (tempFillEl) {
      const percentage = ((this.currentTrack.heat_score - 30) / 80) * 100;
      tempFillEl.style.height = `${Math.max(5, Math.min(100, percentage))}%`;
    }

    // Update artist avatar
    if (avatarEl && this.currentTrack.avatar_url) {
      avatarEl.style.backgroundImage = `url('${this.currentTrack.avatar_url}')`;
    }

    // Reset vote buttons and timer
    this.resetVoteButtons();
    this.timeLeft = 30;
    this.updateTimer();
  }

  loadAudio() {
    if (this.audioPlayer && this.currentTrack?.mp3_url) {
      console.log('Loading audio:', this.currentTrack.mp3_url);
      
      // Stop current audio if playing
      this.audioPlayer.pause();
      this.audioPlayer.currentTime = 0;
      this.isPlaying = false;
      
      // Load new audio source
      this.audioPlayer.src = this.currentTrack.mp3_url;
      this.audioPlayer.load();
      
      // Update play button state
      this.updatePlayButton();
    }
  }

  startTimer() {
    this.timeLeft = 30;
    this.updateTimer();
    
    this.timer = setInterval(() => {
      this.timeLeft--;
      this.updateTimer();
      
      if (this.timeLeft <= 0) {
        // Don't auto-advance, just stop playback
        this.audioPlayer.pause();
        this.isPlaying = false;
        this.updatePlayButton();
        this.stopTimer();
        this.timeLeft = 30;
        this.updateTimer();
      }
    }, 1000);
  }

  updateTimer() {
    const timerEl = document.getElementById('timerNumber');
    if (timerEl) {
      timerEl.textContent = typeof this.timeLeft === 'number' ? this.timeLeft : this.timeLeft;
    }
  }

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async vote(voteType) {
    if (!this.currentTrack) return;
    
    try {
      const response = await axios.post(`/api/tracks/${this.currentTrack.id}/vote`, {
        voteType
      });

      if (response.data.success) {
        this.userVote = voteType;
        this.updateVoteButtons();
        
        // Update heat score
        this.currentTrack.heat_score = response.data.heatScore;
        const heatScoreEl = document.getElementById('heatScore');
        const tempFillEl = document.getElementById('tempFill');
        
        if (heatScoreEl) {
          heatScoreEl.textContent = `${response.data.heatScore}°`;
        }
        
        if (tempFillEl) {
          const percentage = ((response.data.heatScore - 30) / 80) * 100;
          tempFillEl.style.height = `${Math.max(5, Math.min(100, percentage))}%`;
        }

        // Show credits earned if any
        if (response.data.creditsEarned > 0) {
          showCreditsEarned(response.data.creditsEarned);
        }

        // Show vote confirmation
        showSuccess(`Vote recorded! +${response.data.creditsEarned} credits`);
        
        // Handle voting behavior
        if (voteType === 'up') {
          // When liked, play full song (remove 30s limit)
          this.stopTimer();
          this.timeLeft = '∞';
          this.updateTimer();
          showSuccess('❤️ Track liked! Playing full song...');
        } else if (voteType === 'down') {
          // When disliked, advance to next track after 2 seconds
          showSuccess('👎 Loading next track...');
          setTimeout(() => {
            this.nextTrack();
          }, 2000);
        }
      }
    } catch (error) {
      console.error('Error voting:', error);
      showError('Failed to vote');
    }
  }

  updateVoteButtons() {
    const upvoteBtn = document.getElementById('upvoteBtn');
    const downvoteBtn = document.getElementById('downvoteBtn');

    if (upvoteBtn) {
      upvoteBtn.classList.toggle('active', this.userVote === 'up');
    }
    if (downvoteBtn) {
      downvoteBtn.classList.toggle('active', this.userVote === 'down');
    }
  }

  resetVoteButtons() {
    this.userVote = null;
    const upvoteBtn = document.getElementById('upvoteBtn');
    const downvoteBtn = document.getElementById('downvoteBtn');

    if (upvoteBtn) upvoteBtn.classList.remove('active');
    if (downvoteBtn) downvoteBtn.classList.remove('active');
  }

  togglePlayPause() {
    if (!this.audioPlayer) return;

    if (this.isPlaying) {
      this.audioPlayer.pause();
      this.isPlaying = false;
      this.stopTimer();
    } else {
      this.audioPlayer.play().catch(e => {
        console.error('Play error:', e);
        showError('Audio playback failed - please try again');
      });
      this.isPlaying = true;
      this.startTimer();
    }
    
    this.updatePlayButton();
  }

  updatePlayButton() {
    const playBtn = document.getElementById('playPauseBtn');
    if (playBtn) {
      const icon = playBtn.querySelector('i');
      if (icon) {
        icon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
      }
    }
  }

  nextTrack() {
    console.log('Loading next track...');
    
    // Stop current playback
    this.stopTimer();
    
    if (this.audioPlayer) {
      this.audioPlayer.pause();
      this.audioPlayer.currentTime = 0;
    }
    
    this.isPlaying = false;
    this.timeLeft = 30;
    this.updateTimer();
    this.updatePlayButton();
    
    // Load the next track
    this.loadNextTrack();
  }

  previousTrack() {
    // For now, just reload current track
    this.stopTimer();
    if (this.audioPlayer) {
      this.audioPlayer.currentTime = 0;
      this.audioPlayer.play();
    }
    this.startTimer();
  }

  async addToPlaylist() {
    if (!this.currentTrack) return;

    const playlistUrl = prompt('Enter your Spotify playlist URL:');
    if (!playlistUrl) return;

    try {
      const response = await axios.post(`/api/tracks/${this.currentTrack.id}/playlist`, {
        playlistUrl
      });

      if (response.data.success) {
        showCreditsEarned(response.data.creditsEarned);
        showSuccess('Added to playlist! +' + response.data.creditsEarned + ' credits');
      }
    } catch (error) {
      console.error('Error adding to playlist:', error);
      showError('Failed to add to playlist');
    }
  }

  toggleHeart() {
    const heartBtn = document.getElementById('heartBtn');
    if (heartBtn) {
      heartBtn.classList.toggle('active');
      const icon = heartBtn.querySelector('i');
      if (icon) {
        icon.className = heartBtn.classList.contains('active') ? 'fas fa-heart' : 'far fa-heart';
      }
    }
  }
}

// Global functions for UI interactions
function vote(voteType) {
  if (window.waxRadio) {
    window.waxRadio.vote(voteType);
  }
}

function togglePlayPause() {
  if (window.waxRadio) {
    window.waxRadio.togglePlayPause();
  }
}

function nextTrack() {
  if (window.waxRadio) {
    window.waxRadio.nextTrack();
  }
}

function previousTrack() {
  if (window.waxRadio) {
    window.waxRadio.previousTrack();
  }
}

function toggleHeart() {
  if (window.waxRadio) {
    window.waxRadio.toggleHeart();
  }
}

function addToPlaylist() {
  if (window.waxRadio) {
    window.waxRadio.addToPlaylist();
  }
}

function addToSpotifyPlaylist() {
  if (window.waxRadio && window.waxRadio.currentTrack) {
    const track = window.waxRadio.currentTrack;
    
    if (track.spotify_link) {
      // Track is available on Spotify - open track page
      window.open(track.spotify_link, '_blank');
      showSuccess('Opening Spotify track! Add to your playlist to earn credits.');
    } else if (track.artist_spotify_url) {
      // Track not on Spotify but artist has profile - open artist page
      window.open(track.artist_spotify_url, '_blank');
      showSuccess(`Opening ${track.artist_name}'s Spotify profile! This is an unreleased track - follow the artist for more music.`);
    } else {
      showError('Spotify link not available');
    }
  }
}

// Navigation functions
function showRadio() {
  window.location.href = '/';
}

function showProfile() {
  window.location.href = '/profile/1'; // TODO: Use actual user ID
}

function showSearch() {
  // TODO: Implement search functionality
  console.log('Search functionality coming soon');
}

function showNotes() {
  // TODO: Implement notes functionality
  console.log('Notes functionality coming soon');
}

function showEdit() {
  // TODO: Implement edit functionality (artist dashboard)
  console.log('Edit functionality coming soon');
}

function showPlaylist() {
  // Open Spotify playlist integration
  if (window.waxRadio && window.waxRadio.currentTrack) {
    window.waxRadio.addToPlaylist();
  }
}

function showEqualizer() {
  // TODO: Implement equalizer
  console.log('Equalizer coming soon');
}

// Utility functions
function showLoading(show) {
  const player = document.getElementById('radioPlayer');
  if (player) {
    player.classList.toggle('loading', show);
  }
}

function showError(message) {
  // Simple error notification
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #ff4444;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    z-index: 10000;
    font-size: 14px;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    document.body.removeChild(notification);
  }, 3000);
}

function showSuccess(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #44ff44;
    color: black;
    padding: 12px 20px;
    border-radius: 8px;
    z-index: 10000;
    font-size: 14px;
    font-weight: 600;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    document.body.removeChild(notification);
  }, 3000);
}

function showCreditsEarned(credits) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: linear-gradient(135deg, #ffaa00, #ff4444);
    color: white;
    padding: 20px;
    border-radius: 12px;
    z-index: 10000;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  `;
  notification.innerHTML = `
    <i class="fas fa-coins" style="font-size: 24px; margin-bottom: 8px; display: block;"></i>
    +${credits} Credits Earned!
  `;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    document.body.removeChild(notification);
  }, 2000);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  window.waxRadio = new WaxRadio();
});

// Handle page visibility for audio playback
document.addEventListener('visibilitychange', () => {
  if (window.waxRadio && document.hidden) {
    // Pause when page is hidden (optional)
    // window.waxRadio.audioPlayer?.pause();
  }
});