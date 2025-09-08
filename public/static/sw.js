// Wax Radio Service Worker
const CACHE_NAME = 'wax-radio-v1';
const urlsToCache = [
  '/',
  '/static/style.css',
  '/static/app.js',
  '/static/manifest.json',
  '/static/icon-192.png',
  '/static/default-avatar.png'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        return self.skipWaiting();
      })
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }
        
        // Clone the request
        const fetchRequest = event.request.clone();
        
        return fetch(fetchRequest).then((response) => {
          // Check if valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // Clone the response
          const responseToCache = response.clone();
          
          // Cache API responses for offline support
          if (event.request.url.includes('/api/')) {
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });
          }
          
          return response;
        }).catch(() => {
          // Return offline page or cached content
          if (event.request.destination === 'document') {
            return caches.match('/');
          }
        });
      })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'vote-sync') {
    event.waitUntil(syncVotes());
  }
  if (event.tag === 'playlist-sync') {
    event.waitUntil(syncPlaylistAdditions());
  }
});

// Sync offline votes when back online
async function syncVotes() {
  try {
    // Get offline votes from IndexedDB or localStorage
    const offlineVotes = JSON.parse(localStorage.getItem('offlineVotes') || '[]');
    
    for (const vote of offlineVotes) {
      try {
        await fetch(`/api/tracks/${vote.trackId}/vote`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': vote.userId
          },
          body: JSON.stringify({ voteType: vote.voteType })
        });
      } catch (error) {
        console.error('Failed to sync vote:', error);
      }
    }
    
    // Clear synced votes
    localStorage.setItem('offlineVotes', '[]');
  } catch (error) {
    console.error('Vote sync failed:', error);
  }
}

// Sync offline playlist additions
async function syncPlaylistAdditions() {
  try {
    const offlinePlaylistAdds = JSON.parse(localStorage.getItem('offlinePlaylistAdds') || '[]');
    
    for (const addition of offlinePlaylistAdds) {
      try {
        await fetch(`/api/tracks/${addition.trackId}/playlist`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': addition.userId
          },
          body: JSON.stringify({ playlistUrl: addition.playlistUrl })
        });
      } catch (error) {
        console.error('Failed to sync playlist addition:', error);
      }
    }
    
    localStorage.setItem('offlinePlaylistAdds', '[]');
  } catch (error) {
    console.error('Playlist sync failed:', error);
  }
}

// Push notification handling
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'New music available!',
    icon: '/static/icon-192.png',
    badge: '/static/icon-72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Listen Now',
        icon: '/static/icon-72.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/static/icon-72.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('Wax Radio', options)
  );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});