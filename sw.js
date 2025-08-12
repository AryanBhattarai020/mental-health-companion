// MindCare Mental Health Companion - Service Worker
// Provides basic PWA functionality and offline support

const CACHE_NAME = 'mindcare-v1.0.0';
const urlsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/script.js',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// Install event - cache resources
self.addEventListener('install', function(event) {
    console.log('MindCare Service Worker installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
            .catch(function(error) {
                console.log('Cache installation failed:', error);
            })
    );
});

// Fetch event - serve cached resources when offline
self.addEventListener('fetch', function(event) {
    event.respondWith(
        caches.match(event.request)
            .then(function(response) {
                // Cache hit - return response
                if (response) {
                    return response;
                }

                // Clone the request because it's a stream and can only be consumed once
                const fetchRequest = event.request.clone();

                return fetch(fetchRequest).then(function(response) {
                    // Check if we received a valid response
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // Clone the response because it's a stream and can only be consumed once
                    const responseToCache = response.clone();

                    caches.open(CACHE_NAME)
                        .then(function(cache) {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                }).catch(function() {
                    // Network failed, try to serve a fallback if it's a navigation request
                    if (event.request.destination === 'document') {
                        return caches.match('/index.html');
                    }
                });
            })
    );
});

// Activate event - cleanup old caches
self.addEventListener('activate', function(event) {
    console.log('MindCare Service Worker activating...');
    
    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(cacheName) {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Background sync for future offline functionality
self.addEventListener('sync', function(event) {
    if (event.tag === 'background-sync') {
        console.log('Background sync triggered');
        // Future: Sync mood data or conversations when back online
    }
});

// Push notification handling (for future crisis alerts)
self.addEventListener('push', function(event) {
    const options = {
        body: event.data ? event.data.text() : 'MindCare is here to support you',
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        vibrate: [200, 100, 200],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'open-app',
                title: 'Open MindCare',
                icon: '/favicon.ico'
            },
            {
                action: 'crisis-help',
                title: 'Get Crisis Support',
                icon: '/favicon.ico'
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification('MindCare', options)
    );
});

// Handle notification click
self.addEventListener('notificationclick', function(event) {
    console.log('Notification click received.');

    event.notification.close();

    if (event.action === 'open-app') {
        event.waitUntil(
            clients.openWindow('/')
        );
    } else if (event.action === 'crisis-help') {
        event.waitUntil(
            clients.openWindow('tel:988') // Suicide Prevention Lifeline
        );
    } else {
        // Default action - open the app
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Message handling for communication with main app
self.addEventListener('message', function(event) {
    console.log('Service Worker received message:', event.data);
    
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    // Future: Handle mood data backup, crisis alerts, etc.
});

console.log('MindCare Service Worker loaded successfully');
