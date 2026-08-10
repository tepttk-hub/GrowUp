/**
 * GROWUP — Centralized Finance & Work Shift System (v4.5)
 * Processes daily work shifts, income, taxes, expenses, and financial logs.
 */
class FinanceSystem {
    constructor(engine) {
        this.engine = engine;
    }

    /**
     * Process daily work shift for employed characters
     */
    processDailyShift(state, dayOfWeek) {
        if (!state.isAlive || !state.job || state.job === 'Nenhum') return;
        if (state.ageYears < 16) return; // Hard safety check

        const currentJob = (this.engine.jobsData || []).find(j => j.title === state.job || j.id === state.jobId);
        if (!currentJob) return;

        // Scheduled workdays (default Monday-Friday 1..5)
        const scheduledDays = currentJob.work_days || [1, 2, 3, 4, 5];
        const isWorkDay = scheduledDays.includes(dayOfWeek);
        if (!isWorkDay) return;

        // Calculate gross salary based on daily_salary or salary
        const grossSalary = currentJob.daily_salary || currentJob.salary || 50;

        // Tax rate based on era and social class (default 10%)
        const taxRate = state.currentEra === 'ModernAge' ? 0.15 : 0.08;
        const taxAmount = Math.round(grossSalary * taxRate);
        const netSalary = grossSalary - taxAmount;

        state.money = (state.money || 0) + netSalary;
        state.totalEarnedSalary = (state.totalEarnedSalary || 0) + netSalary;
        state.totalTaxesPaid = (state.totalTaxesPaid || 0) + taxAmount;
        state.totalWorkShiftsCount = (state.totalWorkShiftsCount || 0) + 1;

        // Energy cost per shift
        if (state.attributes) {
            const energyCost = currentJob.energy_cost || 12;
            state.attributes.energy = Math.max(0, (state.attributes.energy || 100) - energyCost);
        }

        // Add to financial history
        if (!state.financialHistory) state.financialHistory = [];
        state.financialHistory.unshift({
            year: state.year,
            day: state.day,
            type: 'SALARY',
            jobTitle: currentJob.title,
            gross: grossSalary,
            tax: taxAmount,
            net: netSalary,
            balance: state.money,
            dateStr: `Ano ${state.year} (Dia ${state.day})`
        });

        // Limit financial history log size
        if (state.financialHistory.length > 50) {
            state.financialHistory.pop();
        }
    }

    /**
     * Process daily living expenses (food/housing)
     */
    processDailyLivingExpenses(state) {
        if (!state.isAlive) return;

        // Daily cost of living based on era and social class
        let dailyExpense = 2; // Default modest cost
        if (state.socialClass === 'rica') dailyExpense = 15;
        else if (state.socialClass === 'media') dailyExpense = 5;

        state.money = Math.max(0, (state.money || 0) - dailyExpense);
        state.totalLivingExpenses = (state.totalLivingExpenses || 0) + dailyExpense;
    }

    renderFinanceUI(state) {
        const container = document.getElementById('financePanelContainer');
        if (!container) return;

        const historyRows = (state.financialHistory || []).slice(0, 15).map(item => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid rgba(255,255,255,0.05); font-size:0.8rem;">
                <div>
                    <b>${item.jobTitle || item.type}</b>
                    <div style="font-size:0.7rem; color:var(--text-muted);">${item.dateStr}</div>
                </div>
                <div style="text-align:right;">
                    <span style="color:#48bb78; font-weight:700;">+$${item.net}</span>
                    <div style="font-size:0.68rem; color:var(--text-muted);">Bruto: $${item.gross} | Imposto: -$${item.tax}</div>
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:16px;">
                <div style="background:rgba(255,255,255,0.04); padding:10px; border-radius:8px; text-align:center;">
                    <div style="font-size:0.7rem; color:var(--text-muted);">Saldo Atual</div>
                    <div style="font-size:1.2rem; font-weight:700; color:var(--accent-gold);">$${state.money || 0}</div>
                </div>
                <div style="background:rgba(255,255,255,0.04); padding:10px; border-radius:8px; text-align:center;">
                    <div style="font-size:0.7rem; color:var(--text-muted);">Total Salários</div>
                    <div style="font-size:1.2rem; font-weight:700; color:#48bb78;">+$${state.totalEarnedSalary || 0}</div>
                </div>
                <div style="background:rgba(255,255,255,0.04); padding:10px; border-radius:8px; text-align:center;">
                    <div style="font-size:0.7rem; color:var(--text-muted);">Impostos Pagos</div>
                    <div style="font-size:1.2rem; font-weight:700; color:#e53e3e;">-$${state.totalTaxesPaid || 0}</div>
                </div>
            </div>

            <div class="panel-header">💰 Extrato de Turnos & Finanças</div>
            <div style="background:rgba(0,0,0,0.2); padding:12px; border-radius:8px;">
                ${historyRows || '<div style="font-size:0.8rem; color:var(--text-muted);">Nenhuma movimentação registrada.</div>'}
            </div>
        `;
    }
}

window.FinanceSystem = FinanceSystem;
