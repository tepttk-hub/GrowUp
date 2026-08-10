/**
 * GROWUP — Historical News & Media System
 * Clean 5-layer decoupled architecture:
 * 1. NewsRelevanceScorer: Calculates relevance scores for candidates.
 * 2. HistoricalNewsGenerator: Generates news from real simulation state and events.
 * 3. HistoricalNewsManager: Manages stable edition persistence in state.newsHistory.
 * 4. HistoricalNewsRenderer: Period-authentic visual artifacts for all 6 eras.
 */

// -----------------------------------------------------------------------------
// 1. SCORER DE RELEVÂNCIA CONTEXTUAL (NewsRelevanceScorer)
// -----------------------------------------------------------------------------
class NewsRelevanceScorer {
    static calculateScore(candidate, state) {
        let score = 10; // Pontuação base

        if (candidate.scope === 'Você') score += 50;
        if (candidate.scope === 'Família') score += 40;
        if (candidate.scope === 'Guerra') score += 45;
        if (candidate.scope === 'País') score += 30;
        if (candidate.scope === 'Mundo') score += 20;

        if (candidate.impact === 'Extraordinário') score += 35;
        if (candidate.impact === 'Alto') score += 25;
        if (candidate.impact === 'Médio') score += 15;

        // Bônus se for relevante ao país atual do personagem
        const playerCountry = state.birthRegion || state.nationality || 'Brasil';
        if (candidate.country === playerCountry) score += 20;

        return score;
    }
}

// -----------------------------------------------------------------------------
// 2. GERADOR DE NOTÍCIAS DA SIMULAÇÃO REAL (HistoricalNewsGenerator)
// -----------------------------------------------------------------------------
class HistoricalNewsGenerator {
    static generateCandidates(state) {
        const candidates = [];
        const era = state.currentEra || 'ModernAge';
        const country = state.birthRegion || state.nationality || 'Brasil';
        const year = state.year || 2026;
        const name = `${state.playerName} ${state.playerSurname}`;

        // A) Eventos de Guerra Mundial e Conflitos Globais Reais
        if (era === 'WorldWar2' || (year >= 1939 && year <= 1945)) {
            candidates.push({
                sourceEventId: `WAR_WW2_${year}`,
                category: '⚔️ Guerra Mundial',
                headline: `BOLETIM DO FRONT DA 2ª GUERRA MUNDIAL (${year})`,
                summary: `Conflito de proporções globais altera a rotina nas cidades de ${country}. Racionamento e mobilização militar intensificam-se.`,
                impact: 'Extraordinário',
                scope: 'Guerra',
                country: country
            });
        } else if (era === 'WorldWar1' || (year >= 1914 && year <= 1918)) {
            candidates.push({
                sourceEventId: `WAR_WW1_${year}`,
                category: '⚔️ Grande Guerra',
                headline: `DECLARAÇÕES DE GUERRA E MOBILIZAÇÃO DAS TROPAS (${year})`,
                summary: `Relatos do front europeu movimentam governos e populações em ${country}.`,
                impact: 'Extraordinário',
                scope: 'Guerra',
                country: country
            });
        }

        // B) Conquistas e Feitos Reais do Personagem (Você Virou Notícia)
        if (state.money >= 500000) {
            candidates.push({
                sourceEventId: `PLAYER_WEALTH_${state.money}`,
                category: '👤 Você na Capa',
                headline: `DESTAQUE PATRIMONIAL: ${name.toUpperCase()} ACUMULA GRANDE FORTUNA`,
                summary: `Com patrimônio avaliado em $${state.money} moedas, ${name} destaca-se como uma das figuras mais prósperas de ${country}.`,
                impact: 'Alto',
                scope: 'Você',
                country: country
            });
        }
        
        if (state.job && state.job !== 'Nenhum' && (state.jobLevel || 1) >= 2) {
            candidates.push({
                sourceEventId: `PLAYER_PROMOTION_${state.jobLevel}`,
                category: '👤 Você na Capa',
                headline: `RECONHECIMENTO PROFISSIONAL: ${name.toUpperCase()} É PROMOVIDO A ${state.job.toUpperCase()}`,
                summary: `Devido a seu desempenho profissional notável, ${name} alcançou um novo patamar de liderança em ${country}.`,
                impact: 'Alto',
                scope: 'Você',
                country: country
            });
        }

        // C) Acontecimentos Reais da Família (Nascimentos, Marcos)
        if (state.childrenData && state.childrenData.length > 0) {
            const lastChild = state.childrenData[state.childrenData.length - 1];
            if (lastChild.age === 0 || lastChild.age === 1) {
                candidates.push({
                    sourceEventId: `FAMILY_BIRTH_${lastChild.full}_${year}`,
                    category: '👨‍👩‍👧 Família',
                    headline: `REGISTRO DE NASCIMENTO NA FAMÍLIA ${state.playerSurname.toUpperCase()}`,
                    summary: `A comunidade local de ${country} celebra o nascimento de ${lastChild.full}, herdeiro da linhagem de ${name}.`,
                    impact: 'Médio',
                    scope: 'Família',
                    country: country
                });
            }
        }

        // D) Notícias Ambientais e Históricas Específicas por Era
        const eraPool = HistoricalNewsGenerator._getEraPool(era, country, year);
        eraPool.forEach((item, idx) => {
            candidates.push({
                ...item,
                sourceEventId: `HIST_ERA_${era}_${year}_${idx}`,
                country: country
            });
        });

        return candidates;
    }

    static _getEraPool(era, country, year) {
        const pools = {
            StoneAge: [
                { category: '🪨 Tribo', headline: 'NOVA MANADA DE ANIMAIS AVISTADA NO VALE', summary: 'Caçadores da aldeia relatam abundância de suprimentos perto do rio principal.', impact: 'Alto', scope: 'Mundo' },
                { category: '🌧️ Clima', headline: 'MUDANÇA DE ESTAÇÃO E RITUAIS DO CLÃ', summary: `Os anciãos da tribo em ${country} reúnem a comunidade ao redor da fogueira para celebrar a colheita.`, impact: 'Médio', scope: 'Local' }
            ],
            MiddleAges: [
                { category: '🏛️ Feudo', headline: 'FEIRA COMUNITÁRIA E CHEGADA DE MERCADORES', summary: `Viajantes de províncias vizinhas chegam a ${country} trazendo tecidos, ferramentas e especiarias.`, impact: 'Alto', scope: 'País' },
                { category: '📜 Decreto', headline: 'DECRETO SOBRE A ARMAZENAGEM DE GRÃOS E TRIBUTOS', summary: 'Autoridades feudais estabelecem novas regras de armazenamento para proteger o vilarejo.', impact: 'Médio', scope: 'Local' }
            ],
            AgeOfExploration: [
                { category: '🧭 Navegação', headline: 'CARAVELAS RETORNAM COM MAPAS DE NOVOS TERRITÓRIOS', summary: `Navegadores em ${country} anunciam a descoberta de rotas marítimas além-mar.`, impact: 'Alto', scope: 'Mundo' },
                { category: '🗺️ Diário de Bordo', headline: 'RELATOS DE MARINHEIROS EM PORTO DISTANTE', summary: 'Cartas aportadas descrevem mares desafiadores e novas feitorias comerciais.', impact: 'Médio', scope: 'Mundo' }
            ],
            IndustrialAge: [
                { category: '🏭 Indústria', headline: 'AVANÇO DAS MÁQUINAS A VAPOR E LINHAS FÉRREAS', summary: `A expansão industrial em ${country} acelera o transporte de produtos e a urbanização nas cidades.`, impact: 'Alto', scope: 'País' },
                { category: '🗞️ Imprensa', headline: 'EXPANSÃO DA IMPRENSA E JORNAIS TIPOGRÁFICOS', summary: 'Cidadãos acompanham os debates políticos e comerciais através das novas gazetas diárias.', impact: 'Médio', scope: 'Sociedade' }
            ],
            ModernAge: [
                { category: '🌐 Conectividade', headline: 'TECNOLOGIA E INOVAÇÃO NAS REDES DE COMUNICAÇÃO', summary: `Centros urbanos em ${country} registram avanço rápido no acesso a informações em tempo real.`, impact: 'Alto', scope: 'Mundo' },
                { category: '💰 Economia', headline: 'DADOS DO MERCADO E GERAÇÃO DE OPORTUNIDADES', summary: 'Analistas apontam estabilidade e dinamismo na geração de empregos na região.', impact: 'Médio', scope: 'País' }
            ]
        };
        return pools[era] || pools.ModernAge;
    }
}

// -----------------------------------------------------------------------------
// 3. GERENCIADOR DE EDIÇÕES E PERSISTÊNCIA DADOS (HistoricalNewsManager)
// -----------------------------------------------------------------------------
class HistoricalNewsManager {
    constructor(engine) {
        this.engine = engine;
    }

    /**
     * Gera e persiste uma edição estável durante o avanço do tempo.
     * NUNCA chamado ao abrir a aba da interface (leitura passiva).
     */
    generateEditionForCurrentStep(state) {
        if (!state) return null;
        if (!state.newsHistory) state.newsHistory = {};

        const dateKey = typeof GameDate !== 'undefined'
            ? GameDate.formatDateString(state.year, state.month || 1, state.dayInMonth || 1)
            : `Ano_${state.year}`;

        // Se já existe para esta data exata, reutilizar sem alterar o estado
        if (state.newsHistory[dateKey]) {
            return state.newsHistory[dateKey];
        }

        const candidates = HistoricalNewsGenerator.generateCandidates(state);
        
        // Ordenar candidatos por pontuação de relevância
        candidates.forEach(c => {
            c.relevanceScore = NewsRelevanceScorer.calculateScore(c, state);
        });

        candidates.sort((a, b) => b.relevanceScore - a.relevanceScore);

        // Selecionar de 2 a 4 manchetes de maior relevância
        const selectedItems = candidates.slice(0, 4);

        const edition = {
            id: `news_${dateKey}_${Date.now()}`,
            dateKey: dateKey,
            year: state.year,
            month: state.month || 1,
            era: state.currentEra || 'ModernAge',
            country: state.birthRegion || state.nationality || 'Brasil',
            age: state.ageYears || 0,
            items: selectedItems
        };

        state.newsHistory[dateKey] = edition;
        return edition;
    }

    /**
     * Obtém a edição atual para exibição passiva na UI sem criar novas notícias.
     */
    getLatestEdition(state) {
        if (!state || !state.newsHistory) return null;
        const keys = Object.keys(state.newsHistory);
        if (keys.length === 0) {
            // Se ainda não houver nenhuma edição salva, gerar a primeira edição estática
            return this.generateEditionForCurrentStep(state);
        }
        return state.newsHistory[keys[keys.length - 1]];
    }
}

// -----------------------------------------------------------------------------
// 4. RENDERIZADOR HISTÓRICO DE MÍDIA DE ÉPOCA (HistoricalNewsRenderer)
// -----------------------------------------------------------------------------
class HistoricalNewsRenderer {
    static renderEdition(edition, state) {
        if (state && state.ageYears < 6) {
            return `
                <div class="card-option-btn" style="text-align:center; padding:30px;">
                    <div style="font-size:2.5rem; margin-bottom:10px;">🔒</div>
                    <b>Notícias Indisponíveis</b>
                    <div style="font-size:0.85rem; color:var(--text-muted); margin-top:6px;">
                        Notícias ficam disponíveis a partir dos 6 anos de idade.
                    </div>
                </div>
            `;
        }

        if (!edition || !edition.items || edition.items.length === 0) {
            return `
                <div style="text-align:center; padding:40px; color:var(--text-muted);">
                    <div style="font-size:2.5rem; margin-bottom:10px;">📜</div>
                    <h3>Nenhum registro público notificado neste período.</h3>
                    <p style="font-size:0.85rem; margin-top:6px;">A vida segue seu fluxo tranquilo na região.</p>
                </div>
            `;
        }

        const era = edition.era || 'ModernAge';

        if (era === 'StoneAge') return HistoricalNewsRenderer._renderStoneAge(edition);
        if (era === 'MiddleAges') return HistoricalNewsRenderer._renderMiddleAges(edition);
        if (era === 'AgeOfExploration') return HistoricalNewsRenderer._renderAgeOfExploration(edition);
        if (era === 'IndustrialAge') return HistoricalNewsRenderer._renderIndustrialAge(edition);
        if (era === 'WorldWar1' || era === 'WorldWar2') return HistoricalNewsRenderer._renderWarEdition(edition);
        return HistoricalNewsRenderer._renderModernDigital(edition);
    }

    static _renderStoneAge(edition) {
        return `
            <div style="background:#261d18; border:3px solid #d27d2d; border-radius:12px; padding:20px; color:#f7fafc; font-family:serif; box-shadow:0 8px 24px rgba(0,0,0,0.6);">
                <div style="text-align:center; border-bottom:2px dashed #d27d2d; padding-bottom:10px; margin-bottom:16px;">
                    <div style="font-size:3rem;">🪨</div>
                    <h2 style="color:#d27d2d; font-size:1.5rem; margin:6px 0 2px 0;">NOTÍCIAS DA TRIBO · ${edition.dateKey}</h2>
                    <div style="font-size:0.8rem; color:#8c9ba5;">Relatos Gravados nas Rochas do Clã (${edition.country})</div>
                </div>
                ${edition.items.map(item => `
                    <div style="background:rgba(0,0,0,0.3); border-left:4px solid #d27d2d; padding:12px; margin-bottom:12px; border-radius:6px;">
                        <span style="font-size:0.75rem; background:#d27d2d; color:#000; padding:2px 6px; border-radius:4px; font-weight:bold;">${item.category}</span>
                        <h4 style="color:#f7fafc; margin:8px 0 4px 0; font-size:1.1rem;">${item.headline}</h4>
                        <p style="font-size:0.9rem; color:#cbd5e0; line-height:1.4;">${item.summary}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    static _renderMiddleAges(edition) {
        return `
            <div style="background:#1c222e; border:2px solid #ecc94b; border-radius:12px; padding:24px; color:#f7fafc; font-family:'Cinzel', serif; box-shadow:0 8px 24px rgba(0,0,0,0.6);">
                <div style="text-align:center; border-bottom:2px solid #ecc94b; padding-bottom:12px; margin-bottom:16px;">
                    <div style="font-size:2.8rem;">📜</div>
                    <h2 style="color:#ecc94b; font-size:1.6rem; margin:4px 0;">PROCLAMAÇÃO DO FEUDO · ${edition.dateKey}</h2>
                    <div style="font-size:0.8rem; color:#8c9ba5;">Crônicas e Anúncios da Província de ${edition.country}</div>
                </div>
                ${edition.items.map(item => `
                    <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(236,201,75,0.3); padding:14px; margin-bottom:12px; border-radius:8px;">
                        <span style="color:#ecc94b; font-size:0.75rem; font-weight:bold;">${item.category}</span>
                        <h4 style="color:#fff; margin:6px 0; font-size:1.15rem;">${item.headline}</h4>
                        <p style="font-size:0.9rem; color:#cbd5e0; font-family:sans-serif; line-height:1.5;">${item.summary}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    static _renderAgeOfExploration(edition) {
        return `
            <div style="background:#201a15; border:2px solid #e67e22; border-radius:12px; padding:24px; color:#f7fafc; font-family:serif; box-shadow:0 8px 24px rgba(0,0,0,0.6);">
                <div style="text-align:center; border-bottom:2px double #e67e22; padding-bottom:12px; margin-bottom:16px;">
                    <div style="font-size:2.8rem;">🗺️</div>
                    <h2 style="color:#e67e22; font-size:1.6rem; margin:4px 0;">DIÁRIO DE BORDO E CARTAS DE NAVEGAÇÃO</h2>
                    <div style="font-size:0.8rem; color:#8c9ba5;">Porto de ${edition.country} · ${edition.dateKey}</div>
                </div>
                ${edition.items.map(item => `
                    <div style="background:rgba(0,0,0,0.4); border-left:4px solid #e67e22; padding:14px; margin-bottom:12px; border-radius:6px;">
                        <span style="color:#e67e22; font-size:0.75rem; font-weight:bold;">${item.category}</span>
                        <h4 style="color:#fff; margin:6px 0; font-size:1.15rem;">${item.headline}</h4>
                        <p style="font-size:0.9rem; color:#cbd5e0; line-height:1.5;">${item.summary}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    static _renderIndustrialAge(edition) {
        return `
            <div style="background:#f4f1ea; color:#111; border:3px double #111; border-radius:4px; padding:24px; font-family:'Times New Roman', serif; box-shadow:0 8px 24px rgba(0,0,0,0.5);">
                <div style="text-align:center; border-bottom:3px double #111; padding-bottom:10px; margin-bottom:16px;">
                    <h1 style="font-size:2.2rem; text-transform:uppercase; letter-spacing:2px; margin:0;">THE CHRONICLE & IMPERIAL GAZETTE</h1>
                    <div style="display:flex; justify-content:space-between; font-size:0.8rem; border-top:1px solid #111; margin-top:8px; padding-top:4px;">
                        <span>EDIÇÃO IMPRESSA VINTAGE</span>
                        <span style="flex:1; text-align:center;">${edition.country.toUpperCase()}</span>
                        <span>${edition.dateKey}</span>
                    </div>
                </div>
                ${edition.items.map(item => `
                    <div style="border-bottom:1px solid #666; padding-bottom:12px; margin-bottom:12px;">
                        <span style="font-size:0.7rem; font-weight:bold; text-transform:uppercase; background:#111; color:#fff; padding:2px 4px;">${item.category}</span>
                        <h3 style="font-size:1.3rem; margin:6px 0; text-transform:uppercase;">${item.headline}</h3>
                        <p style="font-size:0.95rem; line-height:1.4; color:#222;">${item.summary}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    static _renderWarEdition(edition) {
        return `
            <div style="background:#1b1e23; border:3px solid #e74c3c; border-radius:10px; padding:20px; color:#fff; font-family:sans-serif; box-shadow:0 8px 24px rgba(0,0,0,0.7);">
                <div style="background:#e74c3c; color:#fff; text-align:center; padding:8px; font-weight:bold; font-size:1.3rem; letter-spacing:2px; text-transform:uppercase; border-radius:4px; margin-bottom:16px;">
                    🚨 EDIÇÃO EXTRAORDINÁRIA DE GUERRA 🚨
                </div>
                <div style="text-align:center; font-size:0.85rem; color:#a0aec0; margin-bottom:14px;">
                    Boletim do Front · ${edition.country} · ${edition.dateKey}
                </div>
                ${edition.items.map(item => `
                    <div style="background:rgba(231,76,60,0.1); border:1px solid rgba(231,76,60,0.4); padding:14px; margin-bottom:12px; border-radius:8px;">
                        <span style="color:#e74c3c; font-size:0.75rem; font-weight:bold;">${item.category}</span>
                        <h3 style="color:#fff; margin:6px 0; font-size:1.2rem;">${item.headline}</h3>
                        <p style="font-size:0.9rem; color:#cbd5e0; line-height:1.4;">${item.summary}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    static _renderModernDigital(edition) {
        return `
            <div style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:16px; padding:20px; color:var(--text-title); box-shadow:var(--shadow-card);">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:12px; margin-bottom:16px;">
                    <div>
                        <h2 style="color:var(--accent-gold); font-size:1.4rem; margin:0;">🌐 Portal de Notícias Digital</h2>
                        <div style="font-size:0.8rem; color:var(--text-muted);">${edition.country} · ${edition.dateKey}</div>
                    </div>
                    <span class="badge" style="background:var(--accent-gold); color:#000; font-weight:700;">Edição Atual</span>
                </div>
                ${edition.items.map(item => `
                    <div style="background:rgba(255,255,255,0.04); border:1px solid var(--border-color); padding:14px; margin-bottom:12px; border-radius:10px;">
                        <span style="font-size:0.75rem; background:var(--accent-gold); color:#000; padding:2px 8px; border-radius:12px; font-weight:bold;">${item.category}</span>
                        <h3 style="color:var(--text-title); margin:8px 0 4px 0; font-size:1.15rem;">${item.headline}</h3>
                        <p style="font-size:0.9rem; color:var(--text-body); line-height:1.5;">${item.summary}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }
}

// Suporte para Node.js e Navegador
if (typeof window !== 'undefined') {
    window.NewsRelevanceScorer = NewsRelevanceScorer;
    window.HistoricalNewsGenerator = HistoricalNewsGenerator;
    window.HistoricalNewsManager = HistoricalNewsManager;
    window.HistoricalNewsRenderer = HistoricalNewsRenderer;

    // Manter compatibilidade legada
    window.HistoricalNewsEngine = HistoricalNewsManager;
}

if (typeof module !== 'undefined') {
    module.exports = {
        NewsRelevanceScorer,
        HistoricalNewsGenerator,
        HistoricalNewsManager,
        HistoricalNewsRenderer,
        HistoricalNewsEngine: HistoricalNewsManager
    };
}
