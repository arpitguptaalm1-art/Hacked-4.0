document.getElementById('analyzeBtn').addEventListener('click', async () => {
    const input = document.getElementById('newsInput').value.trim();
    if (!input) return;

    const btn = document.getElementById('analyzeBtn');
    const loader = document.getElementById('btnLoader');
    const btnText = btn.querySelector('.btn-text');
    const resultSection = document.getElementById('resultSection');

    // Show loading state
    btn.disabled = true;
    loader.style.display = 'block';
    btnText.style.opacity = '0.5';

    try {
        const payload = input.startsWith('http') ? { url: input } : { text: input };
        
        const response = await fetch('http://localhost:5000/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('Analysis failed');

        const data = await response.json();
        displayResults(data);
    } catch (error) {
        console.error(error);
        alert('Error: Could not connect to the backend. Make sure app.py is running.');
    } finally {
        btn.disabled = false;
        loader.style.display = 'none';
        btnText.style.opacity = '1';
    }
});

function displayResults(data) {
    const resultSection = document.getElementById('resultSection');
    resultSection.classList.remove('hidden');

    // Update Score
    const scoreVal = document.getElementById('scoreValue');
    const gaugeFill = document.getElementById('gaugeFill');
    let currentScore = 0;
    const targetScore = data.trust_score;

    const interval = setInterval(() => {
        if (currentScore >= targetScore) {
            clearInterval(interval);
        } else {
            currentScore++;
            scoreVal.innerText = currentScore;
            const hue = (currentScore / 100) * 120; // 0 (red) to 120 (green)
            gaugeFill.style.background = `conic-gradient(hsl(${hue}, 70%, 50%) ${currentScore}%, transparent 0%)`;
        }
    }, 15);

    // Update Verdict
    const verdict = document.getElementById('verdictLabel');
    verdict.innerText = data.verdict;
    verdict.style.color = data.trust_score > 70 ? 'var(--success)' : 
                         data.trust_score > 40 ? 'var(--warning)' : 'var(--danger)';

    // Update Flags
    const flagsContainer = document.getElementById('flagsContainer');
    flagsContainer.innerHTML = '';
    if (data.flags && data.flags.length > 0) {
        data.flags.forEach(flag => {
            const span = document.createElement('span');
            span.className = 'flag-badge';
            span.innerText = flag;
            flagsContainer.appendChild(span);
        });
    } else {
        flagsContainer.innerHTML = '<p style="color: var(--success)">No suspicious patterns detected.</p>';
    }

    // Update Sentiment
    document.getElementById('polarityValue').innerText = 
        data.sentiment.polarity > 0.1 ? 'Positive' : 
        data.sentiment.polarity < -0.1 ? 'Negative' : 'Neutral';
    
    document.getElementById('subjectivityValue').innerText = 
        data.sentiment.subjectivity > 0.6 ? 'Subjective (Opinion)' : 'Objective (Fact-based)';

    // Update Explanation
    document.getElementById('explanationText').innerText = data.explanation;

    // Scroll to results
    resultSection.scrollIntoView({ behavior: 'smooth' });
}
