let faqData = null
let currentDomain = 'revenue'

export function initKnowledge(data, domain) {
    faqData = data
    currentDomain = domain
    renderKnowledge(domain)
}

export function renderKnowledge(domain) {
    currentDomain = domain
    const container = document.getElementById('knowledgeContainer')
    if (!container || !faqData) return

    const items = faqData.categories[domain] || []

    let html = `<div class="knowledge-section">`
    if (items.length === 0) {
        html += `<div class="knowledge-empty"><p>No knowledge base entries for this domain yet. Check back soon.</p></div>`
    } else {
        html += items.map((item, i) => `
            <div class="knowledge-item" data-index="${i}">
                <button class="knowledge-question" aria-expanded="false">
                    <span>${item.q}</span>
                    <svg class="knowledge-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </button>
                <div class="knowledge-answer">
                    <p>${item.a}</p>
                </div>
            </div>
        `).join('')
    }
    html += `</div>`

    container.innerHTML = html

    container.querySelectorAll('.knowledge-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.knowledge-item')
            const isOpen = item.classList.contains('open')
            // Close all others
            container.querySelectorAll('.knowledge-item.open').forEach(el => {
                el.classList.remove('open')
                el.querySelector('.knowledge-question').setAttribute('aria-expanded', 'false')
            })
            if (!isOpen) {
                item.classList.add('open')
                btn.setAttribute('aria-expanded', 'true')
            }
        })
    })
}
