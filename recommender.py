"""
AI-Powered Session Recommendation Engine
Uses TF-IDF Vectorization + Cosine Similarity for content-based filtering.
"""

import json
import os
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class SessionRecommender:
    """
    Content-based recommendation engine that uses TF-IDF and cosine similarity
    to match user interests with relevant knowledge-sharing sessions.
    """

    def __init__(self, data_path=None):
        if data_path is None:
            data_path = os.path.join(os.path.dirname(__file__), "data", "sessions.json")

        with open(data_path, "r", encoding="utf-8") as f:
            self.sessions = json.load(f)

        self.vectorizer = TfidfVectorizer(
            stop_words="english",
            max_features=5000,
            ngram_range=(1, 2),  # Unigrams and bigrams for better context
            sublinear_tf=True,   # Apply log normalization to term frequencies
        )

        # Build document corpus from session metadata
        self.corpus = self._build_corpus()
        self.tfidf_matrix = self.vectorizer.fit_transform(self.corpus)

    def _build_corpus(self):
        """
        Build a text corpus for each session by combining title, description,
        tags, and category — weighted to prioritize tags and title.
        """
        corpus = []
        for session in self.sessions:
            # Weight: title x3, tags x4, category x2, description x1
            tags_text = " ".join(session["tags"])
            doc = (
                f"{session['title']} {session['title']} {session['title']} "
                f"{tags_text} {tags_text} {tags_text} {tags_text} "
                f"{session['category']} {session['category']} "
                f"{session['description']}"
            )
            corpus.append(doc)
        return corpus

    def recommend(self, user_interests, top_n=10):
        """
        Recommend sessions based on user's selected interests.

        Args:
            user_interests: list of interest strings (e.g., ["python", "machine learning"])
            top_n: number of recommendations to return

        Returns:
            list of session dicts with added 'match_score' field, sorted by relevance
        """
        if not user_interests:
            return []

        # Build user profile as a combined interest string
        user_profile = " ".join(user_interests)

        # Transform user profile using the fitted vectorizer
        user_vector = self.vectorizer.transform([user_profile])

        # Compute cosine similarity between user profile and all sessions
        similarities = cosine_similarity(user_vector, self.tfidf_matrix).flatten()

        # Get top N indices sorted by similarity score (descending)
        top_indices = np.argsort(similarities)[::-1][:top_n]

        recommendations = []
        for idx in top_indices:
            if similarities[idx] > 0:  # Only include sessions with positive similarity
                session = self.sessions[idx].copy()
                session["match_score"] = round(float(similarities[idx]) * 100, 1)
                recommendations.append(session)

        return recommendations

    def get_all_sessions(self):
        """Return all available sessions."""
        return self.sessions

    def get_categories(self):
        """Return unique categories."""
        return sorted(set(s["category"] for s in self.sessions))

    def get_all_tags(self):
        """Return all unique tags across sessions."""
        tags = set()
        for session in self.sessions:
            tags.update(session["tags"])
        return sorted(tags)

    def get_session_by_id(self, session_id):
        """Get a single session by its ID."""
        for session in self.sessions:
            if session["id"] == session_id:
                return session
        return None


# Quick test
if __name__ == "__main__":
    engine = SessionRecommender()
    print("Categories:", engine.get_categories())
    print("\nAll Tags:", engine.get_all_tags())
    print(f"\nTotal sessions: {len(engine.get_all_sessions())}")

    # Test recommendation
    interests = ["python", "machine learning", "ai"]
    results = engine.recommend(interests, top_n=5)
    print(f"\nRecommendations for {interests}:")
    for r in results:
        print(f"  [{r['match_score']}%] {r['title']}")
