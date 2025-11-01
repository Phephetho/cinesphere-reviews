import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import MovieSearch from './pages/MovieSearch';
import MovieDetail from './pages/MovieDetail';
import MyReviews from './pages/MyReviews';
import AddReview from './pages/AddReview';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Simple user simulation - in real app, use Firebase Auth
    const mockUser = {
      id: 'user123',
      name: 'Space Explorer',
      email: 'explorer@cinesphere.com'
    };
    setUser(mockUser);
  }, []);

  return (
    <Router>
      <div className="App cosmic-theme">
        <Navbar user={user} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<MovieSearch />} />
          <Route path="/movie/:id" element={<MovieDetail user={user} />} />
          <Route path="/add-review/:movieId" element={<AddReview user={user} />} />
          <Route path="/my-reviews" element={<MyReviews user={user} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;