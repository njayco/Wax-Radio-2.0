import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { renderer } from './renderer'

type Bindings = {
  DB: D1Database;
  R2: R2Bucket;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// Use JSX renderer for HTML pages
app.use(renderer)

// Database helper functions
const calculateHeatScore = (upvotes: number, totalVotes: number): number => {
  if (totalVotes === 0) return 70; // Default score
  return Math.round(30 + (upvotes / totalVotes) * 80);
}

const getCreditsByFollowers = (followers: number): { vote: number, comment: number, playlistAdd: number } => {
  if (followers >= 1000) {
    return { vote: 10, comment: 10, playlistAdd: 100 };
  } else if (followers >= 100) {
    return { vote: 1, comment: 1, playlistAdd: 10 };
  }
  return { vote: 1, comment: 1, playlistAdd: 1 };
}

// Main radio interface
app.get('/', (c) => {
  return c.render(
    <div className="mobile-app">
      <div className="header">
        <div className="logo">
          <span className="wax-text">
            <span style="color: #ff4444;">W</span>
            <span style="color: #ffaa00;">a</span>
            <span style="color: #44ff44;">x</span>
          </span>
          <span className="radio-text">Radio</span>
        </div>
        <div className="nav-icons">
          <i className="fas fa-search" onclick="showSearch()"></i>
        </div>
      </div>

      <div className="radio-player" id="radioPlayer">
        <div className="vinyl-container">
          <div className="vinyl-record" id="vinylRecord">
            <div className="vinyl-center">
              <div className="artist-avatar" id="artistAvatar"></div>
            </div>
          </div>
          <div className="heat-indicator">
            <div className="temperature-bar">
              <div className="temp-fill" id="tempFill" style="height: 60%"></div>
            </div>
            <div className="heat-score" id="heatScore">110°</div>
          </div>
        </div>

        <div className="track-info" id="trackInfo">
          <div className="track-title" id="trackTitle">.ALONE</div>
          <div className="track-artist" id="trackArtist">NO. 1 DRUG</div>
        </div>

        <div className="player-actions">
          <button className="action-btn upvote" id="upvoteBtn" onclick="vote('up')">
            <i className="fas fa-thumbs-up"></i>
          </button>
          <button className="action-btn heart" id="heartBtn" onclick="toggleHeart()">
            <i className="far fa-heart"></i>
          </button>
        </div>

        <div className="playlist-section">
          <button className="playlist-add-btn" id="addToPlaylistBtn" onclick="addToSpotifyPlaylist()">
            <i className="fab fa-spotify"></i>
            Add to Playlist
          </button>
        </div>

        <div className="timer-section">
          <div className="timer-circle">
            <span className="timer-number" id="timerNumber">24</span>
            <span className="timer-label">seconds</span>
          </div>
          <button className="action-btn downvote" id="downvoteBtn" onclick="vote('down')">
            <i className="fas fa-thumbs-down"></i>
          </button>
        </div>

        <div className="controls">
          <button className="control-btn" onclick="previousTrack()">
            <i className="fas fa-step-backward"></i>
          </button>
          <button className="control-btn playlist-btn" onclick="showPlaylist()">
            <i className="fas fa-list"></i>
          </button>
          <button className="control-btn play-pause" id="playPauseBtn" onclick="togglePlayPause()">
            <i className="fas fa-pause"></i>
          </button>
          <button className="control-btn equalizer" onclick="showEqualizer()">
            <i className="fas fa-sliders-h"></i>
          </button>
          <button className="control-btn" onclick="nextTrack()">
            <i className="fas fa-step-forward"></i>
          </button>
        </div>
      </div>

      <div className="bottom-nav">
        <div className="nav-item active" onclick="showRadio()">
          <i className="fas fa-home"></i>
        </div>
        <div className="nav-item" onclick="showProfile()">
          <i className="fas fa-user"></i>
        </div>
        <div className="nav-item" onclick="showRadio()">
          <i className="fas fa-radio"></i>
        </div>
        <div className="nav-item" onclick="showNotes()">
          <i className="fas fa-sticky-note"></i>
        </div>
        <div className="nav-item" onclick="showEdit()">
          <i className="fas fa-edit"></i>
        </div>
      </div>

      <audio id="audioPlayer" preload="metadata"></audio>
    </div>
  )
})

// Artist profile page
app.get('/profile/:id', async (c) => {
  const userId = c.req.param('id')
  
  try {
    // Get user info
    const user = await c.env.DB.prepare(`
      SELECT * FROM users WHERE id = ?
    `).bind(userId).first()
    
    if (!user) {
      return c.text('User not found', 404)
    }

    // Get user's tracks if artist
    const tracks = await c.env.DB.prepare(`
      SELECT * FROM tracks WHERE artist_id = ? AND is_public = 1 ORDER BY created_at DESC
    `).bind(userId).all()

    return c.render(
      <div className="mobile-app profile-page">
        <div className="header">
          <button className="back-btn" onclick="history.back()">
            <i className="fas fa-arrow-left"></i>
          </button>
          <div className="logo">
            <span className="wax-text">
              <span style="color: #ff4444;">W</span>
              <span style="color: #ffaa00;">a</span>
              <span style="color: #44ff44;">x</span>
            </span>
          </div>
        </div>

        <div className="profile-content">
          <div className="profile-avatar">
            <img src={user.avatar_url || '/static/default-avatar.png'} alt={user.display_name} />
          </div>
          <h2 className="profile-name">{user.display_name}</h2>
          
          <div className="profile-stats">
            <div className="stat">
              <span className="stat-number">{tracks.results?.length || 0}</span>
              <span className="stat-label">TRACKS</span>
            </div>
            <div className="stat">
              <span className="stat-number">{user.spotify_followers}</span>
              <span className="stat-label">FOLLOWERS</span>
            </div>
            <div className="stat">
              <span className="stat-number">{user.credits}</span>
              <span className="stat-label">CREDITS</span>
            </div>
          </div>

          {user.role === 'artist' && (
            <div className="track-list">
              <h3>RECENTLY RELEASED</h3>
              {tracks.results?.map((track: any, index: number) => (
                <div key={track.id} className="track-item" onclick={`playTrack(${track.id})`}>
                  <span className="track-number">{index + 1}</span>
                  <div className="track-details">
                    <span className="track-name">{track.title}</span>
                    <span className="track-duration">3:{Math.floor(Math.random() * 60).toString().padStart(2, '0')}</span>
                  </div>
                  <div className="track-heat">{track.heat_score}°</div>
                  <button className="play-btn">
                    <i className="fas fa-play"></i>
                  </button>
                </div>
              )) || []}
            </div>
          )}
        </div>

        <div className="bottom-nav">
          <div className="nav-item" onclick="showRadio()">
            <i className="fas fa-home"></i>
          </div>
          <div className="nav-item active" onclick="showProfile()">
            <i className="fas fa-user"></i>
          </div>
          <div className="nav-item" onclick="showRadio()">
            <i className="fas fa-radio"></i>
          </div>
          <div className="nav-item" onclick="showNotes()">
            <i className="fas fa-sticky-note"></i>
          </div>
          <div className="nav-item" onclick="showEdit()">
            <i className="fas fa-edit"></i>
          </div>
        </div>
      </div>
    )
  } catch (error) {
    return c.text('Error loading profile', 500)
  }
})

// API Routes

// Get random track for radio
app.get('/api/radio/next', async (c) => {
  try {
    const userId = c.req.header('x-user-id') || '1' // TODO: Get from auth
    
    // Get user preferences
    const userGenres = await c.env.DB.prepare(`
      SELECT genre FROM user_genres WHERE user_id = ?
    `).bind(userId).all()
    
    let track = null
    
    if (userGenres.results && userGenres.results.length > 0) {
      const genres = userGenres.results.map((g: any) => g.genre)
      const genrePlaceholders = genres.map(() => '?').join(',')
      
      // First try to get track from user's preferred genres that they haven't voted on
      track = await c.env.DB.prepare(`
        SELECT t.*, u.display_name as artist_display_name, u.avatar_url
        FROM tracks t
        JOIN users u ON t.artist_id = u.id
        LEFT JOIN votes v ON t.id = v.track_id AND v.user_id = ?
        WHERE t.is_public = 1 AND t.genre IN (${genrePlaceholders}) AND v.id IS NULL
        ORDER BY RANDOM()
        LIMIT 1
      `).bind(userId, ...genres).first()
    }
    
    // If no preferred tracks available, get any track they haven't voted on
    if (!track) {
      track = await c.env.DB.prepare(`
        SELECT t.*, u.display_name as artist_display_name, u.avatar_url
        FROM tracks t
        JOIN users u ON t.artist_id = u.id
        LEFT JOIN votes v ON t.id = v.track_id AND v.user_id = ?
        WHERE t.is_public = 1 AND v.id IS NULL
        ORDER BY RANDOM()
        LIMIT 1
      `).bind(userId).first()
    }
    
    // If still no track (user has voted on everything), reset and get any track
    if (!track) {
      track = await c.env.DB.prepare(`
        SELECT t.*, u.display_name as artist_display_name, u.avatar_url
        FROM tracks t
        JOIN users u ON t.artist_id = u.id
        WHERE t.is_public = 1
        ORDER BY RANDOM()
        LIMIT 1
      `).first()
    }
    
    if (!track) {
      return c.json({ error: 'No tracks available in the database' }, 404)
    }
    
    return c.json(track)
  } catch (error) {
    return c.json({ error: 'Failed to get next track' }, 500)
  }
})

// Vote on track
app.post('/api/tracks/:id/vote', async (c) => {
  try {
    const trackId = c.req.param('id')
    const userId = c.req.header('x-user-id') || '1' // TODO: Get from auth
    const { voteType } = await c.req.json()
    
    if (!['up', 'down'].includes(voteType)) {
      return c.json({ error: 'Invalid vote type' }, 400)
    }
    
    // Get user's follower count for credit calculation
    const user = await c.env.DB.prepare(`
      SELECT spotify_followers FROM users WHERE id = ?
    `).bind(userId).first()
    
    const credits = getCreditsByFollowers(user?.spotify_followers || 0)
    
    // Check if user already voted on this track
    const existingVote = await c.env.DB.prepare(`
      SELECT * FROM votes WHERE user_id = ? AND track_id = ?
    `).bind(userId, trackId).first()
    
    if (existingVote) {
      // Update existing vote
      await c.env.DB.prepare(`
        UPDATE votes SET vote_type = ?, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ? AND track_id = ?
      `).bind(voteType, userId, trackId).run()
    } else {
      // Create new vote
      await c.env.DB.prepare(`
        INSERT INTO votes (user_id, track_id, vote_type, credits_earned)
        VALUES (?, ?, ?, ?)
      `).bind(userId, trackId, voteType, credits.vote).run()
      
      // Add credits to user
      await c.env.DB.prepare(`
        UPDATE users SET credits = credits + ?, total_credits_earned = total_credits_earned + ?
        WHERE id = ?
      `).bind(credits.vote, credits.vote, userId).run()
      
      // Log credit transaction
      await c.env.DB.prepare(`
        INSERT INTO credit_transactions (user_id, transaction_type, amount, source, source_id, description)
        VALUES (?, 'earned', ?, 'vote', ?, ?)
      `).bind(userId, credits.vote, trackId, `Voted ${voteType} on track`).run()
    }
    
    // Recalculate track stats and heat score
    const voteStats = await c.env.DB.prepare(`
      SELECT 
        COUNT(*) as total_votes,
        SUM(CASE WHEN vote_type = 'up' THEN 1 ELSE 0 END) as upvotes,
        SUM(CASE WHEN vote_type = 'down' THEN 1 ELSE 0 END) as downvotes
      FROM votes WHERE track_id = ?
    `).bind(trackId).first()
    
    const heatScore = calculateHeatScore(voteStats?.upvotes || 0, voteStats?.total_votes || 0)
    
    // Update track with new stats
    await c.env.DB.prepare(`
      UPDATE tracks SET 
        total_votes = ?, 
        upvotes = ?, 
        downvotes = ?, 
        heat_score = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(voteStats?.total_votes, voteStats?.upvotes, voteStats?.downvotes, heatScore, trackId).run()
    
    return c.json({ 
      success: true, 
      heatScore, 
      creditsEarned: existingVote ? 0 : credits.vote
    })
  } catch (error) {
    return c.json({ error: 'Failed to process vote' }, 500)
  }
})

// Add track to playlist
app.post('/api/tracks/:id/playlist', async (c) => {
  try {
    const trackId = c.req.param('id')
    const userId = c.req.header('x-user-id') || '1'
    const { playlistUrl } = await c.req.json()
    
    // Get user's follower count for credit calculation
    const user = await c.env.DB.prepare(`
      SELECT spotify_followers FROM users WHERE id = ?
    `).bind(userId).first()
    
    const credits = getCreditsByFollowers(user?.spotify_followers || 0)
    
    // Record playlist addition
    await c.env.DB.prepare(`
      INSERT INTO playlist_additions (user_id, track_id, playlist_url, credits_earned)
      VALUES (?, ?, ?, ?)
    `).bind(userId, trackId, playlistUrl, credits.playlistAdd).run()
    
    // Add credits to user
    await c.env.DB.prepare(`
      UPDATE users SET credits = credits + ?, total_credits_earned = total_credits_earned + ?
      WHERE id = ?
    `).bind(credits.playlistAdd, credits.playlistAdd, userId).run()
    
    // Log credit transaction
    await c.env.DB.prepare(`
      INSERT INTO credit_transactions (user_id, transaction_type, amount, source, source_id, description)
      VALUES (?, 'earned', ?, 'playlist_add', ?, 'Added track to Spotify playlist')
    `).bind(userId, credits.playlistAdd, trackId).run()
    
    // Update track stats
    await c.env.DB.prepare(`
      UPDATE tracks SET total_playlist_adds = total_playlist_adds + 1
      WHERE id = ?
    `).bind(trackId).run()
    
    return c.json({ 
      success: true, 
      creditsEarned: credits.playlistAdd 
    })
  } catch (error) {
    return c.json({ error: 'Failed to add to playlist' }, 500)
  }
})

// Get user profile
app.get('/api/users/:id', async (c) => {
  try {
    const userId = c.req.param('id')
    
    const user = await c.env.DB.prepare(`
      SELECT id, display_name, role, bio, location, spotify_followers, avatar_url, credits, premium_tier
      FROM users WHERE id = ?
    `).bind(userId).first()
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404)
    }
    
    return c.json(user)
  } catch (error) {
    return c.json({ error: 'Failed to get user' }, 500)
  }
})

// Artist dashboard - get artist's tracks
app.get('/api/artists/:id/tracks', async (c) => {
  try {
    const artistId = c.req.param('id')
    
    const tracks = await c.env.DB.prepare(`
      SELECT * FROM tracks WHERE artist_id = ? ORDER BY created_at DESC
    `).bind(artistId).all()
    
    return c.json(tracks.results || [])
  } catch (error) {
    return c.json({ error: 'Failed to get tracks' }, 500)
  }
})

export default app
