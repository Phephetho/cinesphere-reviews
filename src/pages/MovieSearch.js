import React, { useState } from 'react';
import { Container, Row, Col, Form, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

const MovieSearch = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            setError('Please enter a movie title to search');
            return;
        }

        setLoading(true);
        setError('');
        setHasSearched(true);

        try {
            console.log('Searching for:', searchQuery);
            const response = await axios.get(
                `http://localhost:5000/api/movies/search?query=${encodeURIComponent(searchQuery)}`
            );

            console.log('Search results:', response.data.results);
            setMovies(response.data.results || []);

            if (!response.data.results || response.data.results.length === 0) {
                setError(`No movies found for "${searchQuery}"`);
            }
        } catch (error) {
            console.error('Error searching movies:', error);
            setError(error.response?.data?.error || 'Failed to search movies. Please try again.');
            setMovies([]);
        } finally {
            setLoading(false);
        }
    };

    const clearSearch = () => {
        setSearchQuery('');
        setMovies([]);
        setError('');
        setHasSearched(false);
    };

    return (
        <Container className="py-5 mt-5 star-background min-vh-100">
            <Row className="mb-4">
                <Col>
                    <h1 className="text-center glow-text">Discover Cosmic Cinema</h1>
                    <Form onSubmit={handleSearch} className="mt-4">
                        <Form.Group>
                            <Form.Control
                                type="text"
                                placeholder="🔍 Enter movie title..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                size="lg"
                                className="text-center"
                                style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    color: 'white',
                                    borderRadius: '25px'
                                }}
                            />
                        </Form.Group>
                        <div className="text-center mt-3">
                            <Button type="submit" className="btn-cosmic me-2" disabled={loading}>
                                {loading ? <Spinner animation="border" size="sm" /> : 'Search Universe'}
                            </Button>
                            {hasSearched && (
                                <Button variant="outline-light" onClick={clearSearch}>
                                    Clear Search
                                </Button>
                            )}
                        </div>
                    </Form>
                </Col>
            </Row>

            {/* Error Message */}
            {error && (
                <Row>
                    <Col>
                        <Alert variant="info" className="text-center">
                            {error}
                        </Alert>
                    </Col>
                </Row>
            )}

            {/* Search Results */}
            <Row>
                {movies.map(movie => (
                    <Col key={movie.id} lg={3} md={4} sm={6} className="mb-4">
                        <Card className="movie-card h-100 text-white">
                            <Card.Img
                                variant="top"
                                src={movie.poster_path
                                    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                                    : 'https://via.placeholder.com/500x750/1a1a2e/ffffff?text=No+Image'
                                }
                                alt={movie.title}
                                style={{ height: '400px', objectFit: 'cover' }}
                                onError={(e) => {
                                    e.target.src = 'https://via.placeholder.com/500x750/1a1a2e/ffffff?text=No+Image';
                                }}
                            />
                            <Card.Body className="d-flex flex-column">
                                <Card.Title className="fw-bold" style={{ minHeight: '60px' }}>
                                    {movie.title}
                                </Card.Title>
                                <Card.Text className="flex-grow-1" style={{ minHeight: '80px' }}>
                                    {movie.overview?.substring(0, 100)}...
                                </Card.Text>
                                <div className="mt-auto">
                                    <div className="rating-stars mb-2">
                                        {'⭐'.repeat(Math.round(movie.vote_average / 2))}
                                        <span className="ms-2">({movie.vote_average}/10)</span>
                                    </div>
                                    <Button
                                        as={Link}
                                        to={`/movie/${movie.id}`}
                                        variant="outline-light"
                                        size="sm"
                                        className="w-100"
                                    >
                                        Explore Movie
                                    </Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* No Results Message */}
            {hasSearched && !loading && movies.length === 0 && !error && (
                <Row>
                    <Col>
                        <Alert variant="info" className="text-center">
                            <h5>No movies found!</h5>
                            <p>Try searching with different keywords.</p>
                        </Alert>
                    </Col>
                </Row>
            )}
        </Container>
    );
};

export default MovieSearch;