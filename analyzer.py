import re
from textblob import TextBlob

def detect_clickbait(text):
    flags = []
    # Check for all caps (words with 4+ letters)
    all_caps = re.findall(r'\b[A-Z]{4,}\b', text)
    if len(all_caps) > 2:
        flags.append("Excessive use of ALL CAPS")

    # Check for heavy punctuation
    if text.count('!') > 3 or text.count('?') > 3:
        flags.append("Excessive punctuation detected")

    # Sensational keywords
    sensational_words = ["SHOCKING", "MUST SEE", "SECRET", "SCAM", "KILL", "DROWNS", "UNBELIEVABLE"]
    found_words = [word for word in sensational_words if word.upper() in text.upper()]
    if found_words:
        flags.append(f"Sensational keywords found: {', '.join(found_words)}")

    return flags

def get_sentiment(text):
    blob = TextBlob(text)
    return blob.sentiment.polarity, blob.sentiment.subjectivity

def calculate_score(sentiment_polarity, sentiment_subjectivity, clickbait_flags):
    score = 70  # Base score

    # Sentiment penalty (very negative or very emotional)
    if sentiment_polarity < -0.3:
        score -= 20
    elif sentiment_polarity < 0:
        score -= 10

    if sentiment_subjectivity > 0.7:
        score -= 15

    # Clickbait penalty
    score -= len(clickbait_flags) * 10

    return max(0, min(100, score))

def analyze_content(text, url=""):
    clickbait_flags = detect_clickbait(text[:500]) # Scan beginning for clickbait
    polarity, subjectivity = get_sentiment(text)
    
    trust_score = calculate_score(polarity, subjectivity, clickbait_flags)
    
    verdict = "Trusted"
    if trust_score < 40:
        verdict = "High Risk"
    elif trust_score < 70:
        verdict = "Caution"

    # Placeholder for Google Fact Check API integration
    # Ideally, we would call the API here and adjust score/verdict
    
    return {
        "trust_score": trust_score,
        "verdict": verdict,
        "sentiment": {
            "polarity": round(polarity, 2),
            "subjectivity": round(subjectivity, 2)
        },
        "flags": clickbait_flags,
        "explanation": f"Based on linguistic patterns and sentiment analysis. Sentiment is {'negative' if polarity < 0 else 'positive/neutral'}. Subjectivity is {'high' if subjectivity > 0.5 else 'low'}."
    }
