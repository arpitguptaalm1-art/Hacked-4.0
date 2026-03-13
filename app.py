from flask import Flask, request, jsonify
from flask_cors import CORS
from analyzer import analyze_content
import requests
from bs4 import BeautifulSoup
from newspaper import Article

app = Flask(__name__)
CORS(app)

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json
    text = data.get('text', '')
    url = data.get('url', '')

    if url:
        try:
            article = Article(url)
            article.download()
            article.parse()
            text = article.text
        except Exception as e:
            return jsonify({'error': f'Failed to fetch URL: {str(e)}'}), 400

    if not text:
        return jsonify({'error': 'No text or URL provided'}), 400

    result = analyze_content(text, url)
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
