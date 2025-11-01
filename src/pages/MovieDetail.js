import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert, Badge } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const MovieDetail = ({ user }) => {
    const { id } = useParams();
    const [movie, setMovie] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reviewsError, setReviewsError] = useState('');

    useEffect(() => {
        const fetchMovieData = async () => {
            try {
                setLoading(true);
                setError('');
                setReviewsError('');

                console.log('🎬 Fetching movie details for ID:', id);

                // Fetch movie details
                const movieResponse = await axios.get(`http://localhost:5000/api/movies/${id}`);
                console.log('✅ Movie data received:', movieResponse.data.title);
                setMovie(movieResponse.data);

                // Try to fetch reviews, but don't fail if this doesn't work
                try {
                    const reviewsResponse = await axios.get(`http://localhost:5000/api/reviews/movie/${id}`);
                    console.log('✅ Reviews received:', reviewsResponse.data.length);
                    setReviews(reviewsResponse.data);
                } catch (reviewsError) {
                    console.warn('⚠️ Could not fetch reviews:', reviewsError.message);
                    setReviewsError('Could not load reviews, but you can still add one!');
                    setReviews([]); // Set empty array if reviews fail
                }

            } catch (error) {
                console.error('❌ Error fetching movie data:', error);
                const errorMessage = error.response?.data?.error || error.message || 'Failed to load movie details';
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchMovieData();
        }
    }, [id]);

    if (loading) {
        return (
            <Container className="text-center py-5 mt-5">
                <Spinner animation="border" variant="light" />
                <p className="text-light mt-2">Loading cosmic movie data...</p>
            </Container>
        );
    }

    if (error && !movie) {
        return (
            <Container className="py-5 mt-5">
                <Alert variant="danger" className="text-center">
                    <h4>🌌 Cosmic Error!</h4>
                    <p>{error}</p>
                    <div className="mt-3">
                        <Button as={Link} to="/" variant="primary" className="me-2">
                            🏠 Return Home
                        </Button>
                        <Button as={Link} to="/search" variant="outline-primary">
                            🔍 Search Movies
                        </Button>
                    </div>
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="py-5 mt-5 star-background min-vh-100">
            {/* Movie Details Section */}
            {movie && (
                <Row>
                    <Col md={4}>
                        <img
                            src={movie.poster_path
                                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                                : 'https://via.placeholder.com/500x750/1a1a2e/ffffff?text=No+Image+Available'
                            }
                            alt={movie.title}
                            className="img-fluid rounded shadow"
                            style={{ border: '3px solid #667eea', width: '100%' }}
                            onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/500x750/1a1a2e/ffffff?text=No+Image';
                            }}
                        />
                    </Col>
                    <Col md={8}>
                        <div className="text-white">
                            <h1 className="glow-text">{movie.title}</h1>
                            <div className="rating-stars mb-3">
                                {'⭐'.repeat(Math.round(movie.vote_average / 2))}
                                <span className="ms-2">({movie.vote_average?.toFixed(1)}/10)</span>
                                <Badge bg="secondary" className="ms-2">{movie.vote_count} votes</Badge>
                            </div>

                            {movie.release_date && (
                                <p><strong>📅 Release Date:</strong> {new Date(movie.release_date).toLocaleDateString()}</p>
                            )}
                            {movie.runtime && (
                                <p><strong>⏱️ Runtime:</strong> {movie.runtime} minutes</p>
                            )}
                            {movie.genres && movie.genres.length > 0 && (
                                <p>
                                    <strong>🎭 Genres:</strong> {' '}
                                    {movie.genres.map(genre => (
                                        <Badge key={genre.id} bg="outline-light" className="me-1 mb-1">
                                            {genre.name}
                                        </Badge>
                                    ))}
                                </p>
                            )}

                            <p className="lead mt-4">{movie.overview}</p>

                            {user && (
                                <Button
                                    as={Link}
                                    to={`/add-review/${movie.id}`}
                                    className="btn-cosmic me-3 mt-3"
                                >
                                    ✨ Add Your Review
                                </Button>
                            )}
                        </div>
                    </Col>
                </Row>
            )}

            {/* Error for movie loading */}
            {error && movie && (
                <Alert variant="warning" className="mt-4">
                    <strong>Note:</strong> {error}
                </Alert>
            )}

            {/* Reviews Section */}
            <Row className="mt-5">
                <Col>
                    <h3 className="glow-text mb-4">🌠 Cosmic Reviews</h3>

                    {/* Reviews Error */}
                    {reviewsError && (
                        <Alert variant="info">
                            {reviewsError}
                        </Alert>
                    )}

                    {/* No Reviews */}
                    {!reviewsError && reviews.length === 0 && (
                        <Alert variant="info" className="text-center">
                            <h5>No reviews yet in this galaxy!</h5>
                            <p>Be the first space explorer to review this movie.</p>
                            {user && (
                                <Button as={Link} to={`/add-review/${movie.id}`} className="btn-cosmic">
                                    ✍️ Write First Review
                                </Button>
                            )}
                            {!user && (
                                <p className="mt-2">
                                    <small>You need to be logged in to write a review</small>
                                </p>
                            )}
                        </Alert>
                    )}

                    {/* Reviews List */}
                    {!reviewsError && reviews.length > 0 && (
                        <div>
                            {reviews.map(review => (
                                <Card key={review.id} className="review-card mb-3">
                                    <Card.Body>
                                        <Row>
                                            <Col md={8}>
                                                <h5>👤 {review.userName}</h5>
                                                <div className="rating-stars mb-2">
                                                    {'⭐'.repeat(review.rating)}
                                                    <span className="ms-2">({review.rating}/5)</span>
                                                </div>
                                                <p className="mb-0">{review.review}</p>
                                            </Col>
                                            <Col md={4} className="text-end">
                                                <small className="text-muted">
                                                    📅 {new Date(review.createdAt).toLocaleDateString()}
                                                </small>
                                                {user && user.id === review.userId && (
                                                    <div className="mt-2">
                                                        <Link
                                                            to="/my-reviews"
                                                            className="btn btn-outline-light btn-sm"
                                                        >
                                                            ✏️ Manage
                                                        </Link>
                                                    </div>
                                                )}
                                            </Col>
                                        </Row>
                                    </Card.Body>
                                </Card>
                            ))}
                        </div>
                    )}
                </Col>
            </Row>
        </Container>
    );
};

export default MovieDetail;