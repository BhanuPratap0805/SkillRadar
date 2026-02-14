"""
Flask Web Server for the AI Session Recommendation Engine.
Serves the frontend and provides API endpoints for session recommendations.
"""

from flask import Flask, render_template, request, jsonify
from recommender import SessionRecommender

app = Flask(__name__)
engine = SessionRecommender()


@app.route("/")
def index():
    """Serve the main frontend page."""
    return render_template("index.html")


@app.route("/api/sessions", methods=["GET"])
def get_sessions():
    """Return all available sessions."""
    return jsonify({"sessions": engine.get_all_sessions()})


@app.route("/api/categories", methods=["GET"])
def get_categories():
    """Return all unique session categories."""
    return jsonify({"categories": engine.get_categories()})


@app.route("/api/tags", methods=["GET"])
def get_tags():
    """Return all unique tags for interest selection."""
    return jsonify({"tags": engine.get_all_tags()})


@app.route("/api/recommend", methods=["POST"])
def recommend():
    """
    Get AI-powered session recommendations based on user interests.

    Expects JSON body: { "interests": ["python", "machine learning", ...] }
    Returns: { "recommendations": [...], "meta": {...} }
    """
    data = request.get_json()
    interests = data.get("interests", [])

    if not interests:
        return jsonify({"error": "No interests provided"}), 400

    recommendations = engine.recommend(interests, top_n=12)

    return jsonify({
        "recommendations": recommendations,
        "meta": {
            "total_sessions": len(engine.get_all_sessions()),
            "interests_used": interests,
            "results_count": len(recommendations),
            "algorithm": "TF-IDF + Cosine Similarity",
        },
    })


@app.route("/api/session/<int:session_id>", methods=["GET"])
def get_session(session_id):
    """Get details for a specific session."""
    session = engine.get_session_by_id(session_id)
    if session:
        return jsonify({"session": session})
    return jsonify({"error": "Session not found"}), 404


if __name__ == "__main__":
    print("\n[*] SkillRadar - AI Recommendation Engine")
    print("=" * 45)
    print(f"[+] Loaded {len(engine.get_all_sessions())} sessions")
    print(f"[+] {len(engine.get_all_tags())} unique tags")
    print(f"[+] {len(engine.get_categories())} categories")
    print("=" * 45)
    print("[>] Open http://localhost:5000 in your browser\n")
    app.run(debug=True, port=5000)
