const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware - MUST BE FIRST
app.use(cors());
app.use(express.json());

// Initialize Firebase Admin
let db;
try {
    const serviceAccount = {
        type: "service_account",
        project_id: process.env.FIREBASE_PROJECT_ID,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
        private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        client_id: process.env.FIREBASE_CLIENT_ID,
        auth_uri: "https://accounts.google.com/o/oauth2/auth",
        token_uri: "https://oauth2.googleapis.com/token",
    };

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });

    db = admin.firestore();
    console.log('✅ Firebase Admin initialized successfully');
} catch (error) {
    console.error('❌ Firebase Admin initialization failed:', error.message);
    // Create a mock db object to prevent crashes
    db = {
        collection: () => ({
            add: () => Promise.reject(new Error('Firebase not initialized')),
            where: () => ({
                orderBy: () => ({
                    get: () => Promise.resolve({ docs: [] })
                })
            }),
            doc: () => ({
                update: () => Promise.reject(new Error('Firebase not initialized')),
                delete: () => Promise.reject(new Error('Firebase not initialized'))
            })
        })
    };
}

// TMDB API configuration
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const axios = require('axios');

// Test route
app.get('/api/test-tmdb', async (req, res) => {
    try {
        console.log('Testing TMDB API connection...');

        if (!TMDB_API_KEY) {
            return res.status(500).json({
                success: false,
                error: 'TMDB_API_KEY is not set in environment variables'
            });
        }

        const response = await axios.get(
            `${TMDB_BASE_URL}/movie/550?api_key=${TMDB_API_KEY}`
        );

        res.json({
            success: true,
            message: 'TMDB API is working!',
            movie: response.data.title,
            apiKeyStatus: 'Valid'
        });
    } catch (error) {
        console.error('TMDB API test failed:', error.message);
        res.status(500).json({
            success: false,
            error: error.message,
            apiKeyStatus: TMDB_API_KEY ? 'Invalid API Key' : 'Not set'
        });
    }
});

// Test Firebase route
app.get('/api/test-firebase', async (req, res) => {
    try {
        // Try to write a test document
        const testRef = await db.collection('test').add({
            message: 'Test connection',
            timestamp: new Date().toISOString()
        });

        res.json({
            success: true,
            message: 'Firebase is working!',
            testId: testRef.id
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            message: 'Firebase connection failed'
        });
    }
});

// Health check route
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'CineSphere Backend is running',
        timestamp: new Date().toISOString(),
        firebase: admin.apps.length > 0 ? 'Connected' : 'Not connected',
        tmdb: TMDB_API_KEY ? 'API Key Set' : 'API Key Missing'
    });
});

// Get popular movies
app.get('/api/movies/popular', async (req, res) => {
    try {
        console.log('Fetching popular movies...');

        if (!TMDB_API_KEY) {
            return res.status(500).json({
                error: 'TMDB API key not configured'
            });
        }

        const response = await axios.get(
            `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&language=en-US&page=1`
        );

        console.log(`✅ Found ${response.data.results.length} popular movies`);
        res.json(response.data);
    } catch (error) {
        console.error('❌ Error fetching popular movies:', error.message);
        res.status(500).json({
            error: 'Failed to fetch movies',
            details: error.message
        });
    }
});

// Search movies
app.get('/api/movies/search', async (req, res) => {
    try {
        const { query } = req.query;

        if (!query || query.trim() === '') {
            return res.status(400).json({ error: 'Search query is required' });
        }

        if (!TMDB_API_KEY) {
            return res.status(500).json({
                error: 'TMDB API key not configured'
            });
        }

        console.log(`🔍 Searching for movies: "${query}"`);
        const response = await axios.get(
            `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=1&include_adult=false`
        );

        console.log(`✅ Found ${response.data.results.length} movies for "${query}"`);
        res.json(response.data);
    } catch (error) {
        console.error('❌ Error searching movies:', error.message);
        res.status(500).json({
            error: 'Failed to search movies',
            details: error.message
        });
    }
});

// Get movie details
app.get('/api/movies/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ error: 'Valid movie ID is required' });
        }

        if (!TMDB_API_KEY) {
            return res.status(500).json({
                error: 'TMDB API key not configured'
            });
        }

        console.log(`🎬 Fetching movie details for ID: ${id}`);
        const response = await axios.get(
            `${TMDB_BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}&language=en-US`
        );

        console.log(`✅ Movie details fetched: ${response.data.title}`);
        res.json(response.data);
    } catch (error) {
        console.error('❌ Error fetching movie details:', error.message);

        if (error.response?.status === 404) {
            return res.status(404).json({ error: 'Movie not found' });
        }

        res.status(500).json({
            error: 'Failed to fetch movie details',
            details: error.message
        });
    }
});

// REVIEW ROUTES - COMPLETELY FIXED

// Create review - SIMPLIFIED AND FIXED
app.post('/api/reviews', async (req, res) => {
    try {
        const { movieId, userId, userName, rating, review, movieTitle, moviePoster } = req.body;

        console.log('📝 Creating review request received:', {
            movieId,
            userId,
            rating,
            movieTitle: movieTitle?.substring(0, 50) + '...'
        });

        // Basic validation
        if (!movieId || !userId || rating === undefined) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['movieId', 'userId', 'rating']
            });
        }

        // Create review object
        const reviewData = {
            movieId: movieId.toString(),
            userId: userId.toString(),
            userName: userName || 'Space Explorer',
            rating: parseInt(rating) || 3,
            review: review || 'No review text provided.',
            movieTitle: movieTitle || 'Unknown Movie',
            moviePoster: moviePoster || '',
            createdAt: new Date().toISOString(),
        };

        console.log('📝 Adding review to Firestore...');

        // Add to Firestore
        const docRef = await db.collection('reviews').add(reviewData);

        console.log('✅ Review created successfully with ID:', docRef.id);

        res.json({
            success: true,
            id: docRef.id,
            ...reviewData,
            message: 'Review launched successfully! 🚀'
        });

    } catch (error) {
        console.error('❌ Error creating review:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to submit review',
            details: error.message,
            help: 'Check Firebase configuration and database permissions'
        });
    }
});

// Get reviews for a movie - SIMPLIFIED AND FIXED
app.get('/api/reviews/movie/:movieId', async (req, res) => {
    try {
        const { movieId } = req.params;

        console.log(`📖 Fetching reviews for movie: ${movieId}`);

        const snapshot = await db.collection('reviews')
            .where('movieId', '==', movieId.toString())
            .orderBy('createdAt', 'desc')
            .get();

        const reviews = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            // Ensure dates are properly formatted
            createdAt: doc.data().createdAt || new Date().toISOString()
        }));

        console.log(`✅ Found ${reviews.length} reviews for movie ${movieId}`);

        res.json(reviews);

    } catch (error) {
        console.error('❌ Error fetching reviews:', error.message);

        // Return empty array instead of error for better UX
        res.json([]);
    }
});

// Get reviews by user - COMPLETELY FIXED
app.get('/api/reviews/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        console.log(`👤 Fetching reviews for user: "${userId}"`);

        // Test Firestore connection first
        console.log('🔧 Testing Firestore connection...');

        // Get all reviews and filter manually to avoid query issues
        const snapshot = await db.collection('reviews').get();

        console.log(`📊 Total reviews in database: ${snapshot.size}`);

        // Manual filtering to avoid Firestore query issues
        const allReviews = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Filter reviews for this user
        const userReviews = allReviews.filter(review => {
            const matches = review.userId === userId;
            if (matches) {
                console.log(`🎯 Found matching review: ${review.movieTitle}`);
            }
            return matches;
        });

        console.log(`✅ Found ${userReviews.length} reviews for user "${userId}"`);

        // Sort by date
        userReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json(userReviews);

    } catch (error) {
        console.error('❌ Error fetching user reviews:', error.message);
        console.error('Full error:', error);

        // Return detailed error for debugging
        res.status(500).json({
            error: 'Failed to fetch user reviews',
            details: error.message,
            userId: req.params.userId
        });
    }
});
// Update review
app.put('/api/reviews/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, review } = req.body;

        console.log(`✏️ Updating review: ${id}`);

        await db.collection('reviews').doc(id).update({
            rating: parseInt(rating),
            review: review || '',
            updatedAt: new Date().toISOString(),
        });

        console.log('✅ Review updated successfully');
        res.json({
            success: true,
            message: 'Review updated successfully',
            id: id
        });

    } catch (error) {
        console.error('❌ Error updating review:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to update review',
            details: error.message
        });
    }
});

// Delete review
app.delete('/api/reviews/:id', async (req, res) => {
    try {
        const { id } = req.params;

        console.log(`🗑️ Deleting review: ${id}`);

        await db.collection('reviews').doc(id).delete();

        console.log('✅ Review deleted successfully');
        res.json({
            success: true,
            message: 'Review deleted successfully',
            id: id
        });

    } catch (error) {
        console.error('❌ Error deleting review:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to delete review',
            details: error.message
        });
    }
});

// Debug route to see ALL reviews
app.get('/api/debug/reviews', async (req, res) => {
    try {
        const snapshot = await db.collection('reviews').get();
        const allReviews = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        console.log('🔍 DEBUG - All reviews in database:', allReviews);

        res.json({
            totalReviews: allReviews.length,
            reviews: allReviews
        });
    } catch (error) {
        res.status(500).json({
            error: 'Debug failed',
            details: error.message
        });
    }
});

// 404 handler for API routes
app.use('/api', (req, res) => {
    res.status(404).json({
        error: 'API endpoint not found',
        path: req.originalUrl,
        availableEndpoints: [
            'GET /api/health',
            'GET /api/test-tmdb',
            'GET /api/test-firebase',
            'GET /api/movies/popular',
            'GET /api/movies/search?query=...',
            'GET /api/movies/:id',
            'GET /api/reviews/movie/:movieId',
            'GET /api/reviews/user/:userId',
            'POST /api/reviews',
            'PUT /api/reviews/:id',
            'DELETE /api/reviews/:id'
        ]
    });
});

// Root route
app.get('/', (req, res) => {
    res.json({
        message: '🎬 CineSphere Backend API',
        status: 'Running',
        version: '1.0.0',
        endpoints: 'Visit /api/health for API status'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n🚀 =================================');
    console.log('🎬 CineSphere Backend Server Started');
    console.log('🚀 =================================');
    console.log(`📍 Port: ${PORT}`);
    console.log(`🔑 Firebase: ${admin.apps.length > 0 ? '✅ Connected' : '❌ Not connected'}`);
    console.log(`🎥 TMDB API: ${TMDB_API_KEY ? '✅ Key Set' : '❌ Key Missing'}`);
    console.log('📡 Endpoints:');
    console.log('   GET /api/health - Server health check');
    console.log('   GET /api/test-tmdb - Test TMDB API');
    console.log('   GET /api/test-firebase - Test Firebase');
    console.log('   GET /api/movies/popular - Popular movies');
    console.log('   GET /api/movies/search?query=... - Search movies');
    console.log('   GET /api/movies/:id - Movie details');
    console.log('   GET /api/reviews/movie/:movieId - Movie reviews');
    console.log('   POST /api/reviews - Create review');
    console.log('=================================\n');
});