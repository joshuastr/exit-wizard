import { initWizard, renderWizard, resetWizard } from './wizard.js'
import { initKnowledge, renderKnowledge } from './knowledge.js'
import { initCalculator, renderCalculator } from './calculator.js'
import { initScorecard } from './scorecard.js'
import { initDirectory, renderDirectory } from './directory.js'

let activeDomain = 'revenue'
let activeCountry = 'US'
let activeCurrency = 'USD'

export function getSettings() {
    return { country: activeCountry, currency: activeCurrency }
}

export function formatCurrency(amount) {
    const symbols = { USD: '$', CAD: 'C$' }
    const rates = { USD: 1, CAD: 1.37 }
    const converted = amount * (rates[activeCurrency] || 1)
    return `${symbols[activeCurrency] || '$'}${Math.round(converted).toLocaleString('en')}`
}

const domainNames = {
    revenue: 'Revenue & Growth',
    operations: 'Operations & Efficiency',
    financial: 'Financial Performance',
    people: 'People & Leadership',
    market: 'Market & Competitive Position'
}
const tabContexts = {
    advisor: { suffix: 'Advisor', desc: 'Answer a few questions about your business and get tailored recommendations to increase efficiency and valuation.' },
    knowledge: { suffix: 'Knowledge Base', desc: 'Browse FAQs and guides covering business growth, operations, and valuation fundamentals.' },
    calculator: { suffix: 'Calculators', desc: 'Estimate your business valuation, efficiency ROI, and net proceeds from a transaction.' },
    scorecard: { suffix: 'Scorecard', desc: 'Rate 8 key value drivers to get your overall business health score and improvement roadmap.' },
    directory: { suffix: 'Directory', desc: 'Find business brokers, consultants, CPAs, attorneys, and wealth managers.' }
}
let activeTab = 'advisor'

function updateContextBar() {
    const contextTitle = document.getElementById('domainContextTitle')
    const contextDesc = document.getElementById('domainContextDesc')
    const domain = domainNames[activeDomain] || 'Business'
    const tab = tabContexts[activeTab] || tabContexts.advisor
    if (contextTitle) contextTitle.textContent = `${domain} ${tab.suffix}`
    if (contextDesc) contextDesc.textContent = tab.desc
}

function initTabs() {
    const tabs = document.querySelectorAll('.tool-tab')
    const panels = document.querySelectorAll('.tab-panel')
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab
            activeTab = target
            tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false') })
            tab.classList.add('active')
            tab.setAttribute('aria-selected', 'true')
            panels.forEach(p => p.classList.remove('active'))
            const panel = document.getElementById(target + 'Panel')
            if (panel) panel.classList.add('active')
            updateContextBar()
        })
    })
}

function initDomainSelector() {
    const btns = document.querySelectorAll('.domain-btn')
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            const domain = btn.dataset.domain
            if (domain === activeDomain) return
            activeDomain = domain
            btns.forEach(b => b.classList.remove('active'))
            btn.classList.add('active')
            document.body.dataset.domain = domain
            resetWizard()
            refreshAllModules()
            updateContextBar()
        })
    })
    document.body.dataset.domain = activeDomain
}

function initSettingsBar() {
    const countryBtns = document.querySelectorAll('.country-btn')
    const currencyDisplay = document.getElementById('currencyDisplay')
    countryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const country = btn.dataset.country
            if (country === activeCountry) return
            activeCountry = country
            activeCurrency = country === 'CA' ? 'CAD' : 'USD'
            countryBtns.forEach(b => b.classList.remove('active'))
            btn.classList.add('active')
            if (currencyDisplay) currencyDisplay.textContent = activeCurrency
            refreshAllModules()
        })
    })
}

function refreshAllModules() {
    const settings = getSettings()
    renderWizard(activeDomain, settings)
    renderKnowledge(activeDomain)
    renderCalculator(activeDomain, settings)
    renderDirectory(activeDomain)
}

const BASE = import.meta.env.BASE_URL

async function loadJSON(path) {
    const res = await fetch(path)
    return res.json()
}

document.addEventListener('DOMContentLoaded', async () => {
    initTabs()
    initDomainSelector()
    initSettingsBar()
    const [treeData, faqData, benchmarkData, directoryListings] = await Promise.all([
        loadJSON(`${BASE}data/decision-tree.json`),
        loadJSON(`${BASE}data/faq.json`),
        loadJSON(`${BASE}data/benchmarks.json`),
        loadJSON(`${BASE}data/directory.json`),
    ])
    const settings = getSettings()
    initWizard(treeData, activeDomain)
    initKnowledge(faqData, activeDomain)
    initCalculator(benchmarkData, activeDomain, settings)
    initScorecard(benchmarkData)
    initDirectory(directoryListings)
    renderDirectory(activeDomain)
})
