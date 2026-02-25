/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Detail from './pages/Detail';
import Flashcards from './pages/Flashcards';
import Quiz from './pages/Quiz';
import Admin from './pages/Admin';
import AllRecipes from './pages/AllRecipes';
import Login from './pages/Login';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu/:id" element={<Detail />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/all" element={<AllRecipes />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </Layout>
    </Router>
  );
}
