let benchmarks = null

const valueDrivers = [
    { id: 'revenue-diversity', label: 'Revenue Diversity', weight: 0.15, domain: 'revenue', description: 'Customer concentration, recurring vs project, channel mix', levels: ['One customer >50% of revenue', 'Top 3 customers >60%', 'Moderate diversification', 'No customer >15%', 'Highly diversified, multi-channel'] },
    { id: 'growth', label: 'Growth Trajectory', weight: 0.12, domain: 'revenue', description: 'Revenue growth rate, pipeline, market tailwinds', levels: ['Declining revenue', 'Flat (0-3% growth)', 'Moderate (3-10% growth)', 'Strong (10-20% growth)', 'Rapid (20%+ growth)'] },
    { id: 'owner-independence', label: 'Owner Independence', weight: 0.18, domain: 'people', description: 'How well the business runs without the owner', levels: ['Owner does everything', 'Owner handles key functions', 'Manager layer handles day-to-day', 'Business runs independently for weeks', 'Full management team, owner is strategic only'] },
    { id: 'team', label: 'Team & Management', weight: 0.12, domain: 'people', description: 'Bench strength, key-person risk, talent pipeline', levels: ['No management layer', 'One key manager', 'Small management team', 'Strong team with backup plans', 'Deep bench, succession plans in place'] },
    { id: 'financials', label: 'Financial Documentation', weight: 0.15, domain: 'financial', description: 'Clean books, add-backs, audit-readiness', levels: ['Mixed personal & business', 'Basic bookkeeping, many add-backs', 'Clean books, monthly close', 'CPA-reviewed, clear P&L', 'Audit-ready, QoE available'] },
    { id: 'systems', label: 'Systems & Processes', weight: 0.10, domain: 'operations', description: 'SOPs, tech stack, automation, repeatability', levels: ['Tribal knowledge only', 'Some key processes documented', 'Most operations documented', 'Integrated digital systems', 'Fully automated workflows'] },
    { id: 'legal', label: 'Legal & IP', weight: 0.08, domain: 'market', description: 'Contracts, IP protection, entity structure', levels: ['No formal contracts', 'Basic contracts, no IP protection', 'Standard contracts in place', 'IP protected, clean entity structure', 'Comprehensive legal protection'] },
    { id: 'market-position', label: 'Market Position', weight: 0.10, domain: 'market', description: 'Competitive moat, brand, customer satisfaction', levels: ['Commodity service, no differentiation', 'Some differentiation', 'Known in local market', 'Strong reputation in niche', 'Market leader with defensible moat'] }
]

let scores = {}

export function initScorecard(data) {
    benchmarks = data
    scores = {}
    renderScorecard()
}

function renderScorecard() {
    const container = document.getElementById('scorecardContainer')
    if (!container) return

    const hasScores = Object.keys(scores).length === valueDrivers.length
    const totalScore = hasScores ? calculateTotalScore() : null

    let html = `
    <div class="scorecard-intro">
        <h2>Business Health Scorecard</h2>
        <p>Rate each value driver on a scale of 1–5. Your overall score and improvement roadmap will appear once all 8 drivers are rated.</p>
    </div>
    <div class="scorecard-drivers">`

    valueDrivers.forEach(driver => {
        const score = scores[driver.id]
        html += `
        <div class="scorecard-driver ${score ? 'scored' : ''}">
            <div class="scorecard-driver-header">
                <div class="scorecard-driver-info">
                    <h3 class="scorecard-driver-label">${driver.label}</h3>
                    <p class="scorecard-driver-desc">${driver.description}</p>
                    <span class="scorecard-driver-weight">${Math.round(driver.weight * 100)}% weight</span>
                </div>
                ${score ? `<div class="scorecard-driver-score">${score}<span>/5</span></div>` : ''}
            </div>
            <div class="scorecard-buttons">
                ${[1, 2, 3, 4, 5].map(n => `
                    <button class="scorecard-btn ${score === n ? 'active' : ''}" data-driver="${driver.id}" data-score="${n}" title="${driver.levels[n - 1]}">
                        <span class="scorecard-btn-num">${n}</span>
                        <span class="scorecard-btn-label">${driver.levels[n - 1]}</span>
                    </button>
                `).join('')}
            </div>
        </div>`
    })

    html += `</div>`

    if (hasScores && totalScore !== null) {
        html += renderScorecardResults(totalScore)
    }

    container.innerHTML = html

    // Bind buttons
    container.querySelectorAll('.scorecard-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            scores[btn.dataset.driver] = parseInt(btn.dataset.score)
            renderScorecard()
        })
    })

    // Bind reset
    const resetBtn = container.querySelector('.scorecard-reset-btn')
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            scores = {}
            renderScorecard()
        })
    }
}

function calculateTotalScore() {
    let total = 0
    valueDrivers.forEach(d => {
        const raw = (scores[d.id] || 1) - 1 // 0-4 scale
        total += (raw / 4) * d.weight * 100
    })
    return Math.round(total)
}

function getGrade(score) {
    if (score >= 85) return { letter: 'A', label: 'Excellent', color: '#2d8a6e' }
    if (score >= 70) return { letter: 'B', label: 'Good', color: '#c07a38' }
    if (score >= 55) return { letter: 'C', label: 'Solid foundation, room to grow', color: '#d97706' }
    if (score >= 40) return { letter: 'D', label: 'Significant gaps to address', color: '#ea580c' }
    return { letter: 'F', label: 'Major improvements needed', color: '#dc2626' }
}

function renderScorecardResults(totalScore) {
    const grade = getGrade(totalScore)

    // Find top 3 weakest drivers
    const ranked = valueDrivers
        .map(d => ({ ...d, score: scores[d.id] || 1, weighted: ((scores[d.id] || 1) - 1) / 4 * d.weight }))
        .sort((a, b) => a.score - b.score)
    const weakest = ranked.slice(0, 3)

    const recommendations = {
        'revenue-diversity': 'Diversify your customer base. No single customer should represent more than 15-20% of revenue. Pursue new segments or geographies.',
        'growth': 'Invest in sales and marketing to accelerate growth. Build a documented pipeline and track conversion rates.',
        'owner-independence': 'This is your #1 priority. Hire or promote someone to own at least one key function. Document your top 5 daily tasks.',
        'team': 'Build management depth. Define clear roles with KPIs. Consider phantom equity to retain key people.',
        'financials': 'Clean up your books immediately. Separate personal expenses, hire a bookkeeper, and start monthly closes.',
        'systems': 'Document your core processes. Build a Digital OS — CRM, project management, and knowledge base connected together.',
        'legal': 'Get your contracts reviewed. Protect your IP. Ensure your entity structure is clean and appropriate.',
        'market-position': 'Document your competitive advantages. Build case studies and testimonials. Invest in your reputation in your niche.'
    }

    // Score bar segments
    const driverBars = valueDrivers.map(d => {
        const s = scores[d.id] || 1
        const pct = ((s - 1) / 4 * 100)
        const barColor = s >= 4 ? '#2d8a6e' : s >= 3 ? '#c07a38' : s >= 2 ? '#d97706' : '#dc2626'
        return `
        <div class="scorecard-bar-row">
            <span class="scorecard-bar-label">${d.label}</span>
            <div class="scorecard-bar-track">
                <div class="scorecard-bar-fill" style="width:${pct}%; background:${barColor}"></div>
            </div>
            <span class="scorecard-bar-score">${s}/5</span>
        </div>`
    }).join('')

    return `
    <div class="scorecard-results">
        <div class="scorecard-results-header">
            <div class="scorecard-gauge">
                <div class="scorecard-gauge-circle" style="--score-color: ${grade.color}">
                    <span class="scorecard-gauge-number">${totalScore}</span>
                    <span class="scorecard-gauge-label">/100</span>
                </div>
                <div class="scorecard-gauge-grade" style="color: ${grade.color}">
                    <span class="scorecard-grade-letter">${grade.letter}</span>
                    <span class="scorecard-grade-label">${grade.label}</span>
                </div>
            </div>
        </div>

        <div class="scorecard-breakdown">
            <h4>Score Breakdown</h4>
            ${driverBars}
        </div>

        <div class="scorecard-gaps">
            <h4>Top Improvement Areas</h4>
            ${weakest.map((d, i) => `
                <div class="scorecard-gap-item">
                    <div class="scorecard-gap-header">
                        <span class="scorecard-gap-rank">${i + 1}</span>
                        <div>
                            <strong>${d.label}</strong> <span class="scorecard-gap-score">${d.score}/5</span>
                        </div>
                    </div>
                    <p class="scorecard-gap-rec">${recommendations[d.id] || 'Focus on improving this area.'}</p>
                </div>
            `).join('')}
        </div>

        <div class="scorecard-cta">
            <p>These gaps represent real opportunities. Want help building the systems to close them?</p>
            <a href="https://www.joshuastrub.com/consulting" target="_blank" rel="noopener noreferrer" class="scorecard-cta-btn">
                Let's talk about these gaps
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
            </a>
        </div>

        <button class="scorecard-reset-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
            </svg>
            Reset Scorecard
        </button>
    </div>`
}
