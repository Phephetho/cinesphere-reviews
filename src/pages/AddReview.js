import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AddReview = ({ user }) => {
    const { movieId } = useParams();
    const navigate = useNavigate();
    const [movie, setMovie] = useState(null);
    const [rating, setRating] = useState(5);
    const [review, setReview] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchMovie = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/movies/${movieId}`);
                setMovie(response.data);
            } catch (error) {
                console.error('Error fetching movie:', error);
                setError('Failed to load movie details');
            }
        };

        fetchMovie();
    }, [movieId]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!review.trim()) {
            setError('Please write your cosmic review');
            return;
        }

        if (!user) {
            setError('You need to be logged in to submit a review');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const reviewData = {
                movieId: movieId,
                userId: user.id,
                userName: user.name,
                rating: rating,
                review: review,
                movieTitle: movie?.title || 'Unknown Movie',
                moviePoster: movie?.poster_path || ''
            };

            console.log('Submitting review:', reviewData);

            const response = await axios.post('http://localhost:5000/api/reviews', reviewData);

            console.log('Review submission response:', response.data);

            if (response.data.success) {
                setSuccess('🎉 Your review has been launched into the cosmos!');
                setTimeout(() => {
                    navigate(`/movie/${movieId}`);
                }, 2000);
            } else {
                setError(response.data.error || 'Failed to submit review');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            const errorMessage = error.response?.data?.error ||
                error.response?.data?.details ||
                'Failed to connect to server';
            setError(`Launch failed: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    if (!movie) {
        return (
            <Container className="text-center py-5 mt-5">
                <Spinner animation="border" variant="light" />
                <p className="text-light mt-2">Preparing launch sequence...</p>
            </Container>
        );
    }

    return (
        <Container className="py-5 mt-5 star-background min-vh-100">
            <Row className="justify-content-center">
                <Col md={8}>
                    <Card className="movie-card">
                        <Card.Body className="p-4">
                            <h2 className="text-center glow-text mb-4">🚀 Launch Your Cosmic Review</h2>

                            <div className="text-center mb-4">
                                <img
                                    src={movie.poster_path
                                        ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
                                        : 'https://via.placeholder.com/300x450/1a1a2e/ffffff?text=No+Image'
                                    }
                                    alt={movie.title}
                                    className="img-fluid rounded mb-3"
                                    style={{ maxHeight: '200px', border: '2px solid #667eea' }}
                                />
                                <h4 className="text-white">{movie.title}</h4>
                                <p className="text-muted">{movie.overview?.substring(0, 100)}...</p>
                            </div>

                            {error && (
                                <Alert variant="danger" className="text-center">
                                    <strong>🌌 Launch Aborted:</strong> {error}
                                </Alert>
                            )}

                            {success && (
                                <Alert variant="success" className="text-center">
                                    <strong>{success}</strong>
                                    <div>Redirecting you back to the movie...</div>
                                </Alert>
                            )}

                            {!success && (
                                <Form onSubmit={handleSubmit}>
                                    <Form.Group className="mb-4">
                                        <Form.Label className="fw-bold text-white">⭐ Your Cosmic Rating</Form.Label>
                                        <div className="text-center">
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <Button
                                                    key={star}
                                                    type="button"
                                                    variant={star <= rating ? "warning" : "outline-warning"}
                                                    onClick={() => setRating(star)}
                                                    className="me-2 mb-2"
                                                    style={{ borderRadius: '50%', width: '50px', height: '50px' }}
                                                >
                                                    {star}
                                                </Button>
                                            ))}
                                        </div>
                                        <div className="text-center text-white mt-2">
                                            Selected: {rating} / 5 stars
                                        </div>
                                    </Form.Group>

                                    <Form.Group className="mb-4">
                                        <Form.Label className="fw-bold text-white">📝 Your Cosmic Review</Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows={6}
                                            value={review}
                                            onChange={(e) => setReview(e.target.value)}
                                            placeholder="Share your interstellar thoughts about this movie... What cosmic journey did it take you on? What stellar performances caught your eye?"
                                            style={{
                                                background: 'rgba(255,255,255,0.1)',
                                                border: '1px solid rgba(255,255,255,0.3)',
                                                color: 'white',
                                                borderRadius: '10px'
                                            }}
                                        />
                                        <Form.Text className="text-muted">
                                            {review.length}/500 characters
                                        </Form.Text>
                                    </Form.Group>

                                    <div className="text-center">
                                        <Button
                                            type="submit"
                                            className="btn-cosmic me-3"
                                            disabled={loading}
                                            style={{ minWidth: '150px' }}
                                        >
                                            {loading ? (
                                                <>
                                                    <Spinner animation="border" size="sm" className="me-2" />
                                                    Launching...
                                                </>
                                            ) : (
                                                '🚀 Launch Review'
                                            )}
                                        </Button>
                                        <Button
                                            variant="outline-light"
                                            onClick={() => navigate(`/movie/${movieId}`)}
                                            disabled={loading}
                                        >
                                            Cancel Mission
                                        </Button>
                                    </div>
                                </Form>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AddReview;