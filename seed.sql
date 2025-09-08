-- Wax Radio Seed Data
-- Test data for development

-- Sample users (fans and artists)
INSERT OR IGNORE INTO users (spotify_id, spotify_url, email, display_name, role, bio, location, spotify_followers, avatar_url, credits) VALUES 
  ('spotify:user:1', 'https://open.spotify.com/user/testfan1', 'fan1@example.com', 'Music Lover 🎵', 'fan', 'Love discovering new underground artists!', 'Los Angeles, CA', 150, '/static/avatars/fan1.png', 500),
  ('spotify:user:2', 'https://open.spotify.com/user/testartist1', 'artist1@example.com', 'DJ Wax Master', 'artist', 'Hip-hop producer from the underground scene.', 'Atlanta, GA', 2500, '/static/avatars/artist1.png', 1200),
  ('spotify:user:3', 'https://open.spotify.com/user/testartist2', 'artist2@example.com', 'Indie Waves', 'artist', 'Indie rock band making waves in the music scene.', 'Brooklyn, NY', 8500, '/static/avatars/artist2.png', 800),
  ('spotify:user:4', 'https://open.spotify.com/user/testfan2', 'fan2@example.com', 'Beat Hunter', 'fan', 'Always hunting for the next hot track.', 'Chicago, IL', 1200, '/static/avatars/fan2.png', 750);

-- User genres
INSERT OR IGNORE INTO user_genres (user_id, genre) VALUES 
  (1, 'Hip-Hop'),
  (1, 'R&B'),
  (1, 'Electronic'),
  (2, 'Hip-Hop'),
  (2, 'Rap'),
  (3, 'Indie Rock'),
  (3, 'Alternative'),
  (4, 'Hip-Hop'),
  (4, 'Electronic'),
  (4, 'Pop');

-- Sample tracks
INSERT OR IGNORE INTO tracks (artist_id, title, album, artist_name, spotify_link, mp3_url, genre, is_public, heat_score, total_votes, upvotes, downvotes, total_plays) VALUES 
  (2, 'Underground Flow', 'Street Tapes Vol. 1', 'DJ Wax Master', 'https://open.spotify.com/track/sample1', '/static/audio/underground_flow.mp3', 'Hip-Hop', 1, 85, 20, 17, 3, 450),
  (2, 'City Lights', 'Street Tapes Vol. 1', 'DJ Wax Master', 'https://open.spotify.com/track/sample2', '/static/audio/city_lights.mp3', 'Hip-Hop', 1, 92, 25, 23, 2, 380),
  (3, 'Midnight Dreams', 'Nocturnal EP', 'Indie Waves', 'https://open.spotify.com/track/sample3', '/static/audio/midnight_dreams.mp3', 'Indie Rock', 1, 78, 15, 12, 3, 220),
  (3, 'Electric Sunset', 'Nocturnal EP', 'Indie Waves', 'https://open.spotify.com/track/sample4', '/static/audio/electric_sunset.mp3', 'Alternative', 1, 88, 30, 26, 4, 510);

-- Sample votes
INSERT OR IGNORE INTO votes (user_id, track_id, vote_type, credits_earned) VALUES 
  (1, 1, 'up', 1),
  (1, 2, 'up', 1),
  (1, 4, 'up', 1),
  (4, 1, 'up', 10),
  (4, 2, 'up', 10),
  (4, 3, 'down', 10);

-- Sample comments
INSERT OR IGNORE INTO comments (user_id, track_id, content, credits_earned) VALUES 
  (1, 1, 'This beat is fire! 🔥', 1),
  (1, 2, 'Love the atmosphere in this track', 1),
  (4, 1, 'Pure underground gold right here', 10),
  (4, 4, 'Indie vibes are on point!', 10);

-- Sample follows
INSERT OR IGNORE INTO follows (follower_id, followed_id) VALUES 
  (1, 2),
  (1, 3),
  (4, 2);

-- Sample playlist additions
INSERT OR IGNORE INTO playlist_additions (user_id, track_id, playlist_url, credits_earned, verified) VALUES 
  (1, 1, 'https://open.spotify.com/playlist/test1', 10, 1),
  (1, 2, 'https://open.spotify.com/playlist/test1', 10, 1),
  (4, 1, 'https://open.spotify.com/playlist/test2', 100, 1);

-- Sample campaigns
INSERT OR IGNORE INTO campaigns (artist_id, track_id, title, description, credits_spent, target_genre, status, target_plays, actual_plays) VALUES 
  (2, 1, 'Underground Flow Promo', 'Push this track to hip-hop fans', 500, 'Hip-Hop', 'active', 1000, 450),
  (3, 4, 'Electric Sunset Campaign', 'Promote to indie and alternative fans', 300, 'Alternative', 'active', 500, 200);

-- Sample credit transactions
INSERT OR IGNORE INTO credit_transactions (user_id, transaction_type, amount, source, source_id, description) VALUES 
  (1, 'earned', 1, 'vote', 1, 'Upvoted Underground Flow'),
  (1, 'earned', 1, 'vote', 2, 'Upvoted City Lights'),
  (1, 'earned', 1, 'comment', 1, 'Commented on Underground Flow'),
  (1, 'earned', 10, 'playlist_add', 1, 'Added Underground Flow to playlist'),
  (2, 'spent', -500, 'campaign', 1, 'Started Underground Flow campaign'),
  (4, 'earned', 10, 'vote', 1, 'Upvoted Underground Flow'),
  (4, 'earned', 100, 'playlist_add', 1, 'Added Underground Flow to playlist');

-- Sample listening sessions
INSERT OR IGNORE INTO listening_sessions (user_id, track_id, listened_duration, completed, credits_earned) VALUES 
  (1, 1, 30, 1, 1),
  (1, 2, 30, 1, 1),
  (1, 3, 15, 0, 0),
  (4, 1, 30, 1, 1),
  (4, 2, 30, 1, 1),
  (4, 4, 30, 1, 1);