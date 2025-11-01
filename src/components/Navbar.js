import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const CustomNavbar = ({ user }) => {
    return (
        <Navbar expand="lg" className="navbar-cosmic fixed-top">
            <Container>
                <Navbar.Brand as={Link} to="/" className="glow-text fw-bold">
                    🌌 CineSphere Reviews
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto">
                        <Nav.Link as={Link} to="/" className="text-light">
                            Home
                        </Nav.Link>
                        <Nav.Link as={Link} to="/search" className="text-light">
                            Discover Movies
                        </Nav.Link>
                        {user && (
                            <Nav.Link as={Link} to="/my-reviews" className="text-light">
                                My Space Reviews
                            </Nav.Link>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default CustomNavbar;