# 🎧 Wax Radio - Underground Music Discovery Platform

## Project Overview
- **Name**: Wax Radio
- **Goal**: A next-generation social music discovery and promotion platform that bridges Spotify's streaming capabilities with community-powered curation, artist promotion tools, and a gamified fan experience
- **Features**: Mobile-first PWA, 30s music previews, heat score voting system, credit-based economy, artist campaigns

## 🌐 URLs
- **Development**: https://3000-ix5900cj44cjsok3hjj8u-6532622b.e2b.dev
- **GitHub**: (Coming soon - awaiting repository setup)

## 🔥 Currently Completed Features

### ✅ Core Radio Experience
- **Mobile-first Progressive Web App (PWA)** with native app-like experience
- **Vinyl record interface** with spinning animation and heat indicator
- **Stable demo track**: "Grateful to Be Alive" by Naww G with custom album artwork
- **Manual playback control** - no auto-advancing or flickering
- **Real-time heat score visualization** (30° - 110°) based on community votes
- **Spotify playlist integration** with direct "Add to Playlist" button

### ✅ Voting & Engagement System
- **Upvote/Downvote functionality** with immediate heat score updates
- **Credit earning system** based on Spotify follower count:
  - 1,000+ followers: 100 credits per playlist add, 10 per vote/comment
  - 100+ followers: 10 credits per playlist add, 1 per vote/comment
  - <100 followers: 1 credit per playlist add, 1 per vote/comment
- **Spotify playlist integration** with verification system
- **Real-time credit notifications** with visual feedback

### ✅ User System & Profiles
- **Dual role support**: Fans and Artists with different capabilities
- **User profile pages** with stats (tracks, followers, credits)
- **Artist track management** and public/private toggle system
- **Genre preferences** for personalized music discovery

### ✅ Mobile Experience
- **Progressive Web App (PWA)** with offline support
- **Service Worker** for caching and background sync
- **Mobile-optimized interface** matching iOS design standards
- **Touch-friendly controls** with haptic feedback simulation
- **App manifest** for "Add to Home Screen" functionality

## 📊 Data Architecture

### Data Models
- **Users**: Dual-role system (fans/artists) with Spotify integration
- **Tracks**: 30s previews with metadata, heat scores, and engagement stats
- **Votes**: Upvote/downvote system with credit rewards
- **Credits**: Gamified currency system with follower-based multipliers
- **Campaigns**: Artist promotion system using credit spending
- **Comments**: Community engagement with credit rewards
- **Playlists**: Spotify integration with verification system

### Storage Services
- **Cloudflare D1 Database**: SQLite-based globally distributed database for all relational data
- **Cloudflare R2 Storage**: Planned for MP3 file storage and user avatars
- **Local Development**: Uses `--local` flag for D1 development with automatic SQLite creation

### Heat Score Algorithm
```javascript
// Heat score calculation (30° - 110°)
heatScore = Math.round(30 + (upvotes / totalVotes) * 80)
// Default: 70° for tracks with no votes
// Example: 10 upvotes out of 11 total = 30 + (10/11) * 80 = 103°
```

## 🎯 Functional Entry URIs

### API Endpoints
- `GET /api/radio/next` - Get next track for radio (requires x-user-id header)
- `POST /api/tracks/:id/vote` - Vote on track (body: `{"voteType": "up|down"}`)
- `POST /api/tracks/:id/playlist` - Add to playlist (body: `{"playlistUrl": "spotify_url"}`)
- `GET /api/users/:id` - Get user profile information
- `GET /api/artists/:id/tracks` - Get artist's track collection

### Pages
- `/` - Main radio interface with vinyl player
- `/profile/:id` - User/artist profile pages with tracks and stats

### Features Working
- ✅ Track discovery with genre preferences and voting history
- ✅ Heat score calculation and real-time updates
- ✅ Credit earning system with Spotify follower multipliers
- ✅ Voting system with duplicate vote prevention
- ✅ Mobile-responsive design with PWA capabilities
- ✅ Database seeded with sample artists and tracks

## 🚧 Features Not Yet Implemented

### High Priority
- **Spotify OAuth Integration**: Real authentication with Spotify API
- **Real MP3 Audio Files**: Currently using placeholder audio URLs
- **Artist Upload System**: Interface for artists to upload tracks and metadata
- **Campaign Management**: Artist dashboard for creating and managing promotion campaigns
- **Spotify Playlist Verification**: Automated checking of playlist additions

### Medium Priority
- **Search Functionality**: Search tracks, artists, and genres
- **User Dashboard**: Credits management, voting history, and settings
- **Real-time Notifications**: Push notifications for new music and campaign results
- **Social Features**: Following artists, activity feeds, and community interactions
- **Advanced Analytics**: Track performance metrics and campaign analytics

### Low Priority
- **Premium Subscription Tiers**: Gold/Platinum subscriptions with enhanced features
- **Payment Integration**: Credit purchasing system with Stripe/PayPal
- **Leaderboards**: Top tracks, artists, and listeners
- **Advanced Equalizer**: Audio enhancement controls
- **Voice Comments**: Audio comments on tracks

## 🚀 Recommended Next Steps

### 1. Spotify API Integration (Priority: High)
```bash
# Add Spotify Web API SDK
npm install @spotify/web-api-sdk

# Set up OAuth flow for real user authentication
# Configure Spotify App credentials in Cloudflare secrets
```

### 2. Audio File Management (Priority: High)
- Set up Cloudflare R2 bucket for MP3 storage
- Implement file upload system for artists
- Add audio processing for 30-second preview generation

### 3. Artist Dashboard (Priority: Medium)
- Build track upload interface
- Implement campaign creation and management
- Add analytics and performance metrics

### 4. Enhanced Mobile Experience (Priority: Medium)
- Add haptic feedback for iOS/Android
- Implement offline voting with background sync
- Add audio visualizer component

## 🛠 Tech Stack
- **Backend**: Hono framework on Cloudflare Workers
- **Frontend**: Vanilla JavaScript with mobile-first CSS
- **Database**: Cloudflare D1 (SQLite) with local development support
- **Storage**: Cloudflare R2 (planned for audio files)
- **Deployment**: Cloudflare Pages with edge deployment
- **PWA**: Service Worker, Web App Manifest, offline support

## 📱 User Guide

### For Fans
1. **Open Wax Radio** in your mobile browser
2. **Listen to 30s previews** of underground tracks
3. **Vote up/down** on tracks to earn credits and influence heat scores
4. **Add tracks to Spotify playlists** for additional credit rewards
5. **Follow artists** you discover to support them
6. **Earn credits** based on your Spotify follower count for engagement

### For Artists
1. **Sign up as an artist** and link your Spotify profile
2. **Upload tracks** with metadata and Spotify links (coming soon)
3. **Set tracks as public** to include them in the radio rotation
4. **Use credits** to create promotion campaigns
5. **Target specific genres** and user types with your campaigns
6. **Track performance** through heat scores and engagement metrics

## 🔧 Development Setup

### Local Development
```bash
# Install dependencies
npm install

# Set up local database
npm run db:migrate:local
npm run db:seed

# Start development server
npm run build
npm run dev:d1

# Access at http://localhost:3000
```

### Database Management
```bash
# Reset local database
npm run db:reset

# Check database content
npm run db:console:local

# Apply new migrations
npm run db:migrate:local
```

## 📊 Deployment Status
- **Platform**: Cloudflare Pages (ready for deployment)
- **Status**: ✅ Development Active - MVP Complete
- **Database**: ✅ Local D1 with migrations and seed data
- **API**: ✅ All core endpoints functional
- **Frontend**: ✅ Mobile-first PWA with full radio interface
- **Last Updated**: September 8, 2025

## 🎵 Demo Tracks
The application features two demo tracks showcasing different scenarios:

### Track 1: "Grateful to Be Alive" by Naww G 
- **Released track** with full Spotify integration
- **Spotify track link**: https://open.spotify.com/track/3G6Yjh5IzRdk7VMHO9vz4K
- **Artist profile**: https://open.spotify.com/artist/3gDUlEodRJdrSKP9BqkqiI
- **Mountain-themed album artwork** with purple/gold gradients
- **95° heat score** - High community rating

### Track 2: "N08 Freestyle" by System The One
- **Unreleased track** demonstrating unreleased music support  
- **No Spotify track link** - Shows "View Artist" instead of "Add to Playlist"
- **Artist profile**: https://open.spotify.com/artist/5pKpVqb0Hoz84sJZySk8U8
- **Dark, moody album artwork** with red pill aesthetic
- **88° heat score** - Strong underground following

## 🎧 User Experience Improvements
- ✅ **Optimized mobile layout** - All controls fit on one screen without scrolling
- ✅ **Smart voting behavior** - Upvote plays full song, downvote skips to next
- ✅ **Track cycling** - Two demo tracks that alternate automatically
- ✅ **Spotify integration** - Released tracks link to Spotify, unreleased link to artist profile
- ✅ **Responsive design** - Scales perfectly on different mobile screen sizes
- ✅ **Visual feedback** - Clear notifications for all user actions

## 🎮 Interactive Features
- **👍 Upvote Behavior**: When you like a track, timer shows ∞ and plays full song
- **👎 Downvote Behavior**: When you dislike a track, automatically loads next track after 2 seconds
- **🔄 Track Switching**: Properly cycles between "Grateful to Be Alive" and "N08 Freestyle"
- **🎧 Dual Scenarios**: Experience both released (Spotify link) and unreleased (artist profile) tracks
- **📱 Mobile Optimized**: Everything fits on screen - no scrolling needed
- **🔊 Audio Loading**: Proper audio file loading with error handling and debugging
- **▶️ Auto-Advance**: Tracks automatically advance when songs end or are disliked

## 🔧 Track Switching Fix Applied
- ✅ **Fixed N08 Freestyle loading issue** - Second track now properly loads after first track
- ✅ **Improved audio handling** - Better error handling and loading states
- ✅ **Enhanced debugging** - Console logging for track transitions
- ✅ **Proper API headers** - Correct track ID exclusion for cycling
- ✅ **Auto-advance behavior** - Songs advance naturally when ended or disliked

## 🎵 How to Test Track Switching
1. **Load the app** - First track loads automatically
2. **Play the track** - Click play button to start audio
3. **Vote down (👎)** - Watch it automatically switch to the other track after 2 seconds
4. **Or wait for song to end** - Track will auto-advance to next song
5. **Vote up (👍)** - Timer shows ∞ and plays full song without time limit
6. **Use skip controls** - Forward/backward buttons to manually switch tracks

Ready to experience the future of underground music discovery! 🔥