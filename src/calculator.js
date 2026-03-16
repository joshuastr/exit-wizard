import { formatCurrency } from './main.js'

let benchmarks = null
let currentDomain = 'revenue'
let currentSettings = { country: 'US', currency: 'USD' }
let currentCalcMode = 'valuation'

// Valuation calculator state
const valState = { revenue: 2000000, sde: 400000, industry: 'field-services', method: 'sde' }
// Efficiency ROI state
const effState = { annualOverhead: 200000, wastePercent: 15, improvementTarget: 40, implementationCost: 50000, industry: 'field-services' }
// Net Proceeds state
const netState = { salePrice: 1500000, outstandingDebt: 200000, brokerPercent: 8, industry: 'field-services' }

function safeFmt(val, decimals = 0) {
    if (!isFinite(val) || isNaN(val)) return '—'
    return decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('en')
}

export function initCalculator(data, domain, settings) {
    benchmarks = data
    currentDomain = domain
    currentSettings = settings
    renderCalculator(domain, settings)
}

export function renderCalculator(domain, settings) {
    currentDomain = domain
    currentSettings = settings || currentSettings
    const container = document.getElementById('calculatorContainer')
    if (!container) return
    renderCurrentCalc(container)
}

function renderCurrentCalc(container) {
    const modeHtml = `
    <div class="calc-mode-toggle">
        <button class="calc-mode-btn ${currentCalcMode === 'valuation' ? 'active' : ''}" data-mode="valuation">Business Valuation</button>
        <button class="calc-mode-btn ${currentCalcMode === 'efficiency' ? 'active' : ''}" data-mode="efficiency">Efficiency ROI</button>
        <button class="calc-mode-btn ${currentCalcMode === 'proceeds' ? 'active' : ''}" data-mode="proceeds">Seller's Net Proceeds</button>
    </div>`

    let calcHtml = ''
    if (currentCalcMode === 'valuation') calcHtml = renderValuationCalc()
    else if (currentCalcMode === 'efficiency') calcHtml = renderEfficiencyCalc()
    else calcHtml = renderProceedsCalc()

    container.innerHTML = modeHtml + calcHtml

    container.querySelectorAll('.calc-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentCalcMode = btn.dataset.mode
            renderCurrentCalc(container)
        })
    })

    if (currentCalcMode === 'valuation') bindValuationInputs(container)
    else if (currentCalcMode === 'efficiency') bindEfficiencyInputs(container)
    else bindProceedsInputs(container)

    // Copy button
    const outputs = container.querySelector('.calc-outputs')
    if (outputs) {
        const copyBtn = document.createElement('button')
        copyBtn.className = 'calc-copy-btn'
        copyBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy Results`
        copyBtn.addEventListener('click', () => {
            const cards = outputs.querySelectorAll('.calc-card')
            const lines = []
            const modeLabels = { valuation: 'Business Valuation', efficiency: 'Efficiency ROI', proceeds: "Seller's Net Proceeds" }
            lines.push(`Business Growth Wizard — ${modeLabels[currentCalcMode] || 'Calculator'} Results`)
            lines.push('─'.repeat(40))
            cards.forEach(card => {
                const label = card.querySelector('.calc-card-label')?.textContent || ''
                const value = card.querySelector('.calc-card-value')?.textContent || ''
                const note = card.querySelector('.calc-card-note')?.textContent || ''
                lines.push(`${label}: ${value}${note ? ` (${note})` : ''}`)
            })
            navigator.clipboard.writeText(lines.join('\n')).then(() => {
                copyBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> Copied!`
                copyBtn.classList.add('copied')
                setTimeout(() => {
                    copyBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy Results`
                    copyBtn.classList.remove('copied')
                }, 1500)
            })
        })
        outputs.appendChild(copyBtn)
    }
}

// ── Business Valuation Calculator ──────────────
function renderValuationCalc() {
    const s = valState
    if (!benchmarks) return '<p>Loading...</p>'
    const ind = benchmarks.industries[s.industry] || benchmarks.industries['other']
    const isEbitda = s.method === 'ebitda'
    const earnings = isEbitda ? s.sde * 0.7 : s.sde // rough EBITDA ~ 70% of SDE
    const multLow = isEbitda ? ind.ebitda_low : ind.sde_low
    const multHigh = isEbitda ? ind.ebitda_high : ind.sde_high
    const multMid = (multLow + multHigh) / 2
    const valLow = earnings * multLow
    const valMid = earnings * multMid
    const valHigh = earnings * multHigh
    const revenueMultiple = s.revenue > 0 ? valMid / s.revenue : 0
    const margin = s.revenue > 0 ? (s.sde / s.revenue * 100) : 0

    const industryOptions = Object.entries(benchmarks.industries).map(([key, val]) =>
        `<option value="${key}" ${s.industry === key ? 'selected' : ''}>${val.label}</option>`
    ).join('')

    return `
    <div class="calc-container">
        <div class="calc-inputs">
            <h3>Business Valuation Inputs</h3>
            <div class="calc-group">
                <label class="calc-label">Annual Revenue <span class="calc-value" id="revenueVal">${formatCurrency(s.revenue)}</span></label>
                <input type="range" class="calc-slider" id="revenueSlider" min="100000" max="20000000" step="100000" value="${s.revenue}">
            </div>
            <div class="calc-group">
                <label class="calc-label">Owner's SDE <span class="calc-value" id="sdeVal">${formatCurrency(s.sde)}</span></label>
                <input type="range" class="calc-slider" id="sdeSlider" min="50000" max="5000000" step="25000" value="${s.sde}">
            </div>
            <div class="calc-group">
                <label class="calc-label">Industry</label>
                <select class="calc-select" id="industrySelect">${industryOptions}</select>
            </div>
            <div class="calc-group">
                <label class="calc-label">Valuation Method</label>
                <select class="calc-select" id="methodSelect">
                    <option value="sde" ${s.method === 'sde' ? 'selected' : ''}>SDE Multiple (owner-operated)</option>
                    <option value="ebitda" ${s.method === 'ebitda' ? 'selected' : ''}>EBITDA Multiple (management in place)</option>
                </select>
            </div>
        </div>
        <div class="calc-outputs">
            <div class="calc-card highlight">
                <div class="calc-card-label">Estimated Value (Mid)</div>
                <div class="calc-card-value">${formatCurrency(valMid)}</div>
                <div class="calc-card-note">${safeFmt(multMid, 1)}× ${isEbitda ? 'EBITDA' : 'SDE'}</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Low Estimate</div>
                <div class="calc-card-value">${formatCurrency(valLow)}</div>
                <div class="calc-card-note">${safeFmt(multLow, 1)}× multiple</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">High Estimate</div>
                <div class="calc-card-value">${formatCurrency(valHigh)}</div>
                <div class="calc-card-note">${safeFmt(multHigh, 1)}× multiple</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">${isEbitda ? 'EBITDA' : 'SDE'}</div>
                <div class="calc-card-value">${formatCurrency(earnings)}</div>
                <div class="calc-card-note">${safeFmt(margin, 1)}% margin</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Revenue Multiple</div>
                <div class="calc-card-value">${safeFmt(revenueMultiple, 2)}×</div>
                <div class="calc-card-note">Implied from mid estimate</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Industry Typical Margin</div>
                <div class="calc-card-value">${ind.typical_margin}%</div>
                <div class="calc-card-note">${margin > ind.typical_margin ? 'You are above average' : 'Room to improve'}</div>
            </div>
            <div class="calc-disclaimer">
                <p>This is a simplified model using industry averages. Actual valuations depend on recurring revenue, growth rate, owner dependency, and many other factors.</p>
                <a href="https://www.joshuastrub.com/consulting" target="_blank" rel="noopener noreferrer" class="calc-cta-link">Want to run real numbers? Let's talk →</a>
            </div>
        </div>
    </div>`
}

function bindValuationInputs(container) {
    function update() { renderCurrentCalc(document.getElementById('calculatorContainer')) }
    bindSlider(container, 'revenueSlider', 'revenueVal', v => { valState.revenue = +v; return formatCurrency(+v) }, update)
    bindSlider(container, 'sdeSlider', 'sdeVal', v => { valState.sde = +v; return formatCurrency(+v) }, update)
    const indSel = container.querySelector('#industrySelect')
    if (indSel) indSel.addEventListener('change', () => { valState.industry = indSel.value; update() })
    const methSel = container.querySelector('#methodSelect')
    if (methSel) methSel.addEventListener('change', () => { valState.method = methSel.value; update() })
}

// ── Efficiency ROI Calculator ──────────────────
function renderEfficiencyCalc() {
    const s = effState
    const ind = benchmarks?.industries[s.industry] || { sde_low: 2.5, sde_high: 3.5 }
    const currentWaste = s.annualOverhead * (s.wastePercent / 100)
    const annualSavings = currentWaste * (s.improvementTarget / 100)
    const paybackMonths = annualSavings > 0 ? (s.implementationCost / annualSavings) * 12 : 0
    const multMid = (ind.sde_low + ind.sde_high) / 2
    const valuationImpact = annualSavings * multMid
    const threeYearROI = annualSavings > 0 ? ((annualSavings * 3 - s.implementationCost) / s.implementationCost * 100) : 0

    return `
    <div class="calc-container">
        <div class="calc-inputs">
            <h3>Efficiency ROI Inputs</h3>
            <div class="calc-group">
                <label class="calc-label">Annual Overhead / Operating Cost <span class="calc-value" id="overheadVal">${formatCurrency(s.annualOverhead)}</span></label>
                <input type="range" class="calc-slider" id="overheadSlider" min="50000" max="5000000" step="25000" value="${s.annualOverhead}">
            </div>
            <div class="calc-group">
                <label class="calc-label">Estimated Waste / Inefficiency <span class="calc-value" id="wasteVal">${s.wastePercent}%</span></label>
                <input type="range" class="calc-slider" id="wasteSlider" min="5" max="40" step="1" value="${s.wastePercent}">
            </div>
            <div class="calc-group">
                <label class="calc-label">Improvement Target <span class="calc-value" id="improvementVal">${s.improvementTarget}%</span></label>
                <input type="range" class="calc-slider" id="improvementSlider" min="10" max="80" step="5" value="${s.improvementTarget}">
            </div>
            <div class="calc-group">
                <label class="calc-label">Implementation Cost <span class="calc-value" id="implCostVal">${formatCurrency(s.implementationCost)}</span></label>
                <input type="range" class="calc-slider" id="implCostSlider" min="5000" max="500000" step="5000" value="${s.implementationCost}">
            </div>
        </div>
        <div class="calc-outputs">
            <div class="calc-card highlight">
                <div class="calc-card-label">Annual Savings</div>
                <div class="calc-card-value">${formatCurrency(annualSavings)}</div>
                <div class="calc-card-note">Hits your bottom line directly</div>
            </div>
            <div class="calc-card highlight">
                <div class="calc-card-label">Valuation Impact</div>
                <div class="calc-card-value">+${formatCurrency(valuationImpact)}</div>
                <div class="calc-card-note">${safeFmt(multMid, 1)}× multiple on savings</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Current Waste</div>
                <div class="calc-card-value">${formatCurrency(currentWaste)}</div>
                <div class="calc-card-note">${s.wastePercent}% of ${formatCurrency(s.annualOverhead)}</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Payback Period</div>
                <div class="calc-card-value">${safeFmt(paybackMonths, 1)}<span class="calc-card-unit">months</span></div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">3-Year ROI</div>
                <div class="calc-card-value">${safeFmt(threeYearROI, 0)}%</div>
                <div class="calc-card-note">${formatCurrency(annualSavings * 3 - s.implementationCost)} net return</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Implementation Cost</div>
                <div class="calc-card-value">${formatCurrency(s.implementationCost)}</div>
            </div>
            <div class="calc-disclaimer">
                <p>Every dollar saved hits your bottom line and multiplies through your valuation. Systems scale without headcount.</p>
                <a href="https://www.joshuastrub.com/consulting" target="_blank" rel="noopener noreferrer" class="calc-cta-link">Want to talk about automating these savings? Let's talk →</a>
            </div>
        </div>
    </div>`
}

function bindEfficiencyInputs(container) {
    function update() { renderCurrentCalc(document.getElementById('calculatorContainer')) }
    bindSlider(container, 'overheadSlider', 'overheadVal', v => { effState.annualOverhead = +v; return formatCurrency(+v) }, update)
    bindSlider(container, 'wasteSlider', 'wasteVal', v => { effState.wastePercent = +v; return v + '%' }, update)
    bindSlider(container, 'improvementSlider', 'improvementVal', v => { effState.improvementTarget = +v; return v + '%' }, update)
    bindSlider(container, 'implCostSlider', 'implCostVal', v => { effState.implementationCost = +v; return formatCurrency(+v) }, update)
}

// ── Seller's Net Proceeds Calculator ───────────
function renderProceedsCalc() {
    const s = netState
    const taxRates = benchmarks?.tax_rates[currentSettings.country] || { federal_capital_gains: 20, state_avg: 5 }
    const totalTaxRate = (taxRates.federal_capital_gains + (taxRates.state_avg || taxRates.provincial_avg || 0)) / 100
    const grossProceeds = s.salePrice - s.outstandingDebt
    const brokerFee = s.salePrice * (s.brokerPercent / 100)
    const legalAccounting = Math.min(s.salePrice * 0.02, 75000) // ~2% capped
    const taxableGain = grossProceeds - brokerFee - legalAccounting
    const taxBill = Math.max(0, taxableGain * totalTaxRate)
    const netProceeds = grossProceeds - brokerFee - legalAccounting - taxBill
    const netPercent = s.salePrice > 0 ? (netProceeds / s.salePrice * 100) : 0

    return `
    <div class="calc-container">
        <div class="calc-inputs">
            <h3>Seller's Net Proceeds Inputs</h3>
            <div class="calc-group">
                <label class="calc-label">Sale Price <span class="calc-value" id="salePriceVal">${formatCurrency(s.salePrice)}</span></label>
                <input type="range" class="calc-slider" id="salePriceSlider" min="100000" max="20000000" step="50000" value="${s.salePrice}">
            </div>
            <div class="calc-group">
                <label class="calc-label">Outstanding Debt <span class="calc-value" id="debtVal">${formatCurrency(s.outstandingDebt)}</span></label>
                <input type="range" class="calc-slider" id="debtSlider" min="0" max="5000000" step="25000" value="${s.outstandingDebt}">
            </div>
            <div class="calc-group">
                <label class="calc-label">Broker Commission <span class="calc-value" id="brokerVal">${s.brokerPercent}%</span></label>
                <input type="range" class="calc-slider" id="brokerSlider" min="0" max="12" step="0.5" value="${s.brokerPercent}">
            </div>
        </div>
        <div class="calc-outputs">
            <div class="calc-card highlight">
                <div class="calc-card-label">Net Proceeds (Estimated)</div>
                <div class="calc-card-value">${formatCurrency(netProceeds)}</div>
                <div class="calc-card-note">${safeFmt(netPercent, 1)}% of sale price</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Gross After Debt</div>
                <div class="calc-card-value">${formatCurrency(grossProceeds)}</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Broker Fee</div>
                <div class="calc-card-value">${formatCurrency(brokerFee)}</div>
                <div class="calc-card-note">${s.brokerPercent}% commission</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Legal & Accounting</div>
                <div class="calc-card-value">${formatCurrency(legalAccounting)}</div>
                <div class="calc-card-note">Estimated transaction costs</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Estimated Tax</div>
                <div class="calc-card-value">${formatCurrency(taxBill)}</div>
                <div class="calc-card-note">${safeFmt(totalTaxRate * 100, 1)}% effective rate (${currentSettings.country})</div>
            </div>
            <div class="calc-card">
                <div class="calc-card-label">Sale Price</div>
                <div class="calc-card-value">${formatCurrency(s.salePrice)}</div>
            </div>
            <div class="calc-disclaimer">
                <p>Tax estimates are simplified. Actual taxes depend on deal structure (asset vs stock sale), installment terms, state/provincial rates, and your specific situation. Always consult a tax professional.</p>
                <a href="https://www.joshuastrub.com/consulting" target="_blank" rel="noopener noreferrer" class="calc-cta-link">Want to model your specific scenario? Let's talk →</a>
            </div>
        </div>
    </div>`
}

function bindProceedsInputs(container) {
    function update() { renderCurrentCalc(document.getElementById('calculatorContainer')) }
    bindSlider(container, 'salePriceSlider', 'salePriceVal', v => { netState.salePrice = +v; return formatCurrency(+v) }, update)
    bindSlider(container, 'debtSlider', 'debtVal', v => { netState.outstandingDebt = +v; return formatCurrency(+v) }, update)
    bindSlider(container, 'brokerSlider', 'brokerVal', v => { netState.brokerPercent = +v; return v + '%' }, update)
}

// ── Shared slider utility ──────────────────────
function bindSlider(container, sliderId, valueId, format, onChange) {
    const slider = container.querySelector('#' + sliderId)
    const display = container.querySelector('#' + valueId)
    if (!slider) return
    slider.addEventListener('input', () => {
        if (display) display.textContent = format(slider.value)
    })
    slider.addEventListener('change', onChange)
}
