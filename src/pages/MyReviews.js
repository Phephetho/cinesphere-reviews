import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Modal, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

const MyReviews = ({ user }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingReview, setEditingReview] = useState(null);
    const [editRating, setEditRating] = useState(5);
    const [editReview, setEditReview] = useState('');

    useEffect(() => {
        if (user) {
            fetchUserReviews();
        }
    }, [user]);

    const fetchUserReviews = async () => {
        try {
            setLoading(true);
            console.log('👤 Fetching reviews for user:', user.id);

            const response = await axios.get(`http://localhost:5000/api/reviews/user/${user.id}`);
            console.log('✅ User reviews received:', response.data);
            setReviews(response.data);
        } catch (error) {
            console.error('❌ Error fetching user reviews:', error);
            // Don't set error, just show empty state
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (reviewId) => {
        if (window.confirm('Are you sure you want to delete this cosmic review?')) {
            try {
                await axios.delete(`http://localhost:5000/api/reviews/${reviewId}`);
                setReviews(reviews.filter(review => review.id !== reviewId));
            } catch (error) {
                console.error('Error deleting review:', error);
                alert('Failed to delete review. Please try again.');
            }
        }
    };

    const handleEdit = (review) => {
        setEditingReview(review);
        setEditRating(review.rating);
        setEditReview(review.review);
        setShowEditModal(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:5000/api/reviews/${editingReview.id}`, {
                rating: editRating,
                review: editReview
            });

            setReviews(reviews.map(review =>
                review.id === editingReview.id
                    ? { ...review, rating: editRating, review: editReview }
                    : review
            ));

            setShowEditModal(false);
            setEditingReview(null);
        } catch (error) {
            console.error('Error updating review:', error);
            alert('Failed to update review. Please try again.');
        }
    };

    // Debug function to check what's in Firestore
    const debugFirestore = async () => {
        try {
            console.log('🔍 Debug: Checking all reviews in Firestore...');
            const response = await axios.get('http://localhost:5000/api/reviews/user/user123');
            console.log('All reviews for user123:', response.data);
        } catch (error) {
            console.error('Debug failed:', error);
        }
    };

    if (!user) {
        return (
            <Container className="py-5 mt-5 text-center">
                <Alert variant="info">
                    <h4>🚀 Access Required</h4>
                    <p>Please log in to view your cosmic reviews</p>
                    <Button as={Link} to="/" className="btn-cosmic">
                        Return Home
                    </Button>
                </Alert>
            </Container>
        );
    }

    if (loading) {
        return (
            <Container className="text-center py-5 mt-5">
                <Spinner animation="border" variant="light" />
                <p className="text-light mt-2">Scanning the cosmos for your reviews...</p>
            </Container>
        );
    }

    return (
        <Container className="py-5 mt-5 star-background min-vh-100">
            <Row>
                <Col>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h1 className="glow-text">My Space Reviews</h1>
                        <Button
                            variant="outline-info"
                            size="sm"
                            onClick={debugFirestore}
                            title="Debug - Check console"
                        >
                            🔍 Debug
                        </Button>
                    </div>

                    {reviews.length === 0 ? (
                        <Alert variant="info" className="text-center">
                            <h4>🌌 No Reviews Found!</h4>
                            <p>We couldn't find any reviews for user: <strong>{user.id}</strong></p>
                            <p className="mb-3">This could be because:</p>
                            <ul className="text-start">
                                <li>Your reviews are under a different user ID</li>
                                <li>There's a connection issue with the database</li>
                                <li>You haven't written any reviews yet</li>
                            </ul>
                            <div className="mt-3">
                                <Button as={Link} to="/search" className="btn-cosmic me-2">
                                    🎬 Discover Movies
                                </Button>
                                <Button
                                    variant="outline-light"
                                    onClick={fetchUserReviews}
                                >
                                    🔄 Retry
                                </Button>
                            </div>
                        </Alert>
                    ) : (
                        <Row>
                            <Col>
                                <Alert variant="success" className="text-center">
                                    <strong>🎉 Found {reviews.length} cosmic review{reviews.length !== 1 ? 's' : ''}!</strong>
                                </Alert>
                            </Col>
                        </Row>
                    )}

                    {/* Reviews Grid */}
                    <Row>
                        {reviews.map(review => (
                            <Col key={review.id} lg={6} className="mb-4">
                                <Card className="review-card h-100">
                                    <Card.Body>
                                        <Row>
                                            <Col md={3}>
                                                <img
                                                    src={review.moviePoster
                                                        ? `https://image.tmdb.org/t/p/w200${review.moviePoster}`
                                                        : 'https://via.placeholder.com/200x300/1a1a2e/ffffff?text=No+Image'
                                                    }
                                                    alt={review.movieTitle}
                                                    className="img-fluid rounded"
                                                    style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/200x300/1a1a2e/ffffff?text=No+Image';
                                                    }}
                                                />
                                            </Col>
                                            <Col md={9}>
                                                <h5>
                                                    <Link
                                                        to={`/movie/${review.movieId}`}
                                                        className="text-white text-decoration-none"
                                                    >
                                                        {review.movieTitle}
                                                    </Link>
                                                </h5>
                                                <div className="rating-stars mb-2">
                                                    {'⭐'.repeat(review.rating)}
                                                    <span className="ms-2">({review.rating}/5)</span>
                                                </div>
                                                <p className="mb-2" style={{ minHeight: '60px' }}>
                                                    {review.review}
                                                </p>
                                                <small className="text-muted d-block">
                                                    📅 Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                                                </small>
                                                <div className="mt-3">
                                                    <Button
                                                        variant="outline-warning"
                                                        size="sm"
                                                        className="me-2"
                                                        onClick={() => handleEdit(review)}
                                                    >
                                                        ✏️ Edit
                                                    </Button>
                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => handleDelete(review.id)}
                                                    >
                                                        🗑️ Delete
                                                    </Button>
                                                </div>
                                            </Col>
                                        </Row>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Col>
            </Row>

            {/* Edit Review Modal */}
            <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
                <Modal.Header closeButton className="bg-dark text-white">
                    <Modal.Title>✏️ Edit Your Cosmic Review</Modal.Title>
                </Modal.Header>
                <Modal.Body className="bg-dark text-white">
                    {editingReview && (
                        <Form onSubmit={handleUpdate}>
                            <Form.Group className="mb-3">
                                <Form.Label>⭐ Rating</Form.Label>
                                <div>
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <Button
                                            key={star}
                                            type="button"
                                            variant={star <= editRating ? "warning" : "outline-warning"}
                                            onClick={() => setEditRating(star)}
                                            className="me-2 mb-2"
                                            size="sm"
                                        >
                                            {star} ⭐
                                        </Button>
                                    ))}
                                </div>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>📝 Review</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={4}
                                    value={editReview}
                                    onChange={(e) => setEditReview(e.target.value)}
                                    className="bg-secondary text-white"
                                    placeholder="Share your updated cosmic thoughts..."
                                />
                            </Form.Group>

                            <div className="text-end">
                                <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="primary" className="ms-2">
                                    🚀 Update Review
                                </Button>
                            </div>
                        </Form>
                    )}
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default MyReviews;