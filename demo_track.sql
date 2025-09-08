-- Add Naww G as demo artist and "Grateful to Be Alive" as the single demo track

-- Insert Naww G as artist
INSERT INTO users (spotify_id, spotify_url, email, display_name, role, bio, location, spotify_followers, avatar_url, credits, premium_tier) VALUES 
  ('spotify:user:nawwg', 'https://open.spotify.com/artist/nawwg', 'nawwg@example.com', 'Naww G', 'artist', 'Hip-hop artist with mountain vibes 🏔️', 'Colorado, USA', 5000, '/static/naww-g-album-cover.jpg', 1500, 'gold');

-- Insert "Grateful to Be Alive" track
INSERT INTO tracks (artist_id, title, album, artist_name, spotify_link, mp3_url, duration, genre, is_public, heat_score, total_votes, upvotes, downvotes, total_plays) VALUES 
  ((SELECT id FROM users WHERE display_name = 'Naww G'), 'Grateful to Be Alive', 'Mountain Vibes', 'Naww G', 'https://open.spotify.com/track/3G6Yjh5IzRdk7VMHO9vz4K', '/static/grateful-to-be-alive.mp3', 30, 'Hip-Hop', 1, 95, 50, 47, 3, 1250);