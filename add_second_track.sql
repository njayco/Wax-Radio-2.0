-- Add System The One as second demo artist and "N08 Freestyle" track

-- Insert System The One as artist
INSERT INTO users (spotify_id, spotify_url, email, display_name, role, bio, location, spotify_followers, avatar_url, credits, premium_tier) VALUES 
  ('spotify:user:systemtheone', 'https://open.spotify.com/artist/5pKpVqb0Hoz84sJZySk8U8', 'systemtheone@example.com', 'System The One', 'artist', 'Underground hip-hop with raw energy 🎤', 'Los Angeles, CA', 2800, '/static/system-the-one-album-cover.jpg', 800, 'silver');

-- Insert "N08 Freestyle" track (no Spotify link - unreleased track)
INSERT INTO tracks (artist_id, title, album, artist_name, spotify_link, mp3_url, duration, genre, is_public, heat_score, total_votes, upvotes, downvotes, total_plays) VALUES 
  ((SELECT id FROM users WHERE display_name = 'System The One'), 'N08 Freestyle', 'Underground Tapes', 'System The One', NULL, '/static/n08-freestyle.mp3', 30, 'Hip-Hop', 1, 88, 35, 30, 5, 890);