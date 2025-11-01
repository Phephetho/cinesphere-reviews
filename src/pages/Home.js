import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
    const [popularMovies, setPopularMovies] = useState([]);

    useEffect(() => {
        const fetchPopularMovies = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/movies/popular');
                setPopularMovies(response.data.results.slice(0, 6));
            } catch (error) {
                console.error('Error fetching popular movies:', error);
            }
        };

        fetchPopularMovies();
    }, []);

    return (
        <div className="star-background">
            {/* Hero Section */}
            <section className="hero-section">
                <Container>
                    <Row className="text-center">
                        <Col>
                            <h1 className="display-3 fw-bold mb-4 glow-text">
                                Explore the Universe of Cinema
                            </h1>
                            <p className="lead mb-4">
                                Discover, review, and share your cosmic journey through the world of movies
                            </p>
                            <Button as={Link} to="/search" size="lg" className="btn-cosmic">
                                🚀 Launch Discovery
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Popular Movies Section */}
            <Container className="py-5">
                <Row className="mb-4">
                    <Col>
                        <h2 className="text-center glow-text">Trending Across the Galaxy</h2>
                    </Col>
                </Row>
                <Row>
                    {popularMovies.map(movie => (
                        <Col key={movie.id} md={4} className="mb-4">
                            <Card className="movie-card h-100 text-white">
                                <Card.Img
                                    variant="top"
                                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                                    alt={movie.title}
                                    style={{ height: '300px', objectFit: 'cover' }}
                                />
                                <Card.Body className="d-flex flex-column">
                                    <Card.Title className="fw-bold">{movie.title}</Card.Title>
                                    <Card.Text className="flex-grow-1">
                                        {movie.overview.substring(0, 100)}...
                                    </Card.Text>
                                    <div className="mt-auto">
                                        <div className="rating-stars mb-2">
                                            {'⭐'.repeat(Math.round(movie.vote_average / 2))}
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
            </Container>
        </div>
    );
};

export default Home;