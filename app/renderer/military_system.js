/**
 * GROWUP — Military & Conscription System
 * Contextual military state machine: civilian -> eligible -> drafted/enlisted -> training -> active_service -> veteran.
 */

class MilitarySystem {
    constructor(engine) {
        this.engine = engine;
    }

    /**
     * Checks if the character has reached draft/enlistment eligibility.
     */
    checkEligibility(state) {
        if (!state || !state.isAlive) return false;
        
        // Se a era não for de guerra, manter civil
        const isWarEra = state.currentEra === 'WorldWar1' || state.currentEra === 'WorldWar2';
        const isWarYear = (state.year >= 1914 && state.year <= 1918) || (state.year >= 1939 && state.year <= 1945);
        if (!isWarEra && !isWarYear) return false;

        // Se já estiver servindo, não re-checar elegibilidade inicial
        if (state.militaryStatus && state.militaryStatus !== 'civilian') return false;

        // REGRA DE CRONOLOGIA: Idade mínima 18 Anos
        if ((state.ageYears || 0) < 18) return false;

        // REGRA ESCOLAR: Se ainda for estudante menor cursando escola, aguardar 18 anos / conclusão
        if (state.schoolState && state.schoolState.isEnrolled && state.schoolState.level !== 'high_school' && state.ageYears < 18) {
            return false;
        }

        return true;
    }

    /**
     * Dispara o evento oficial de Convocação / Alistamento Militar.
     */
    triggerDraftNotice(state) {
        if (!state) return;
        state.militaryStatus = 'drafted';

        const country = state.birthRegion || state.nationality || 'Brasil';
        const msg = `🎖️ ALISTAMENTO MILITAR (${state.year}): Devido ao conflito em ${country}, você atingiu 18 anos e foi oficialmente convocado para o serviço militar!`;

        if (this.engine && this.engine.addTimelineLog) {
            this.engine.addTimelineLog(msg);
        }

        if (typeof window !== 'undefined' && window.gameModal) {
            window.gameModal.show({
                title: '🪖 ORDEM DE CONVOCAÇÃO MILITAR',
                icon: '🎖️',
                description: `Sua pátria em ${country} convocou os cidadãos de 18 anos para o serviço militar durante o conflito de ${state.year}.\nVocê deve se apresentar ao centro de recrutamento para exame e treinamento.`,
                details: 'Próxima etapa: Apresentação para Treinamento Básico.',
                confirmText: 'Apresentar-se ao Serviço'
            });
        }
    }

    /**
     * Processa a progressão diária do estado militar do personagem.
     */
    processMilitaryStep(state, days = 1) {
        if (!state || !state.isAlive) return;

        if (!state.militaryStatus) state.militaryStatus = 'civilian';

        // 1. Desmobilização Automática ao término da Guerra (1945 ou 1918)
        const isPostWar = (state.year > 1945 && state.currentEra === 'WorldWar2') || (state.year > 1918 && state.currentEra === 'WorldWar1');
        if (isPostWar && (state.militaryStatus === 'active_service' || state.militaryStatus === 'training' || state.militaryStatus === 'drafted')) {
            state.militaryStatus = 'veteran';
            const returnMsg = `🕊️ FIM DO CONFLITO (${state.year}): A guerra terminou! Você foi desmobilizado com honras e retornou para a vida civil como veterano.`;
            if (this.engine && this.engine.addTimelineLog) this.engine.addTimelineLog(returnMsg);
            if (typeof window !== 'undefined' && window.gameModal) {
                window.gameModal.show({
                    title: '🕊️ RETORNO AO LAR · DESMOBILIZAÇÃO',
                    icon: '🎖️',
                    description: `Com a assinatura da paz e o fim da guerra em ${state.year}, você recebeu sua baixa militar e retornou em segurança para sua família.`,
                    confirmText: 'Retomar Vida Civil'
                });
            }
            return;
        }

        // 2. Transição: Elegível -> Convocado
        if (state.militaryStatus === 'civilian' && this.checkEligibility(state)) {
            this.triggerDraftNotice(state);
            return;
        }

        // 3. Transição: Convocado -> Treinamento Básico (Bootcamp)
        if (state.militaryStatus === 'drafted') {
            state.militaryStatus = 'training';
            state.militaryTrainingDays = 0;
            if (this.engine && this.engine.addTimelineLog) {
                this.engine.addTimelineLog(`🪖 Treinamento Básico iniciado no centro de recrutamento militar.`);
            }
            return;
        }

        // 4. Progresso do Treinamento Básico (Bootcamp)
        if (state.militaryStatus === 'training') {
            state.militaryTrainingDays = (state.militaryTrainingDays || 0) + days;
            if (state.militaryTrainingDays >= 60) { // 60 dias de treinamento
                state.militaryStatus = 'active_service';
                const deployMsg = `🚢 DESLOCAMENTO PARA O FRONT (${state.year}): Treinamento concluído. Sua unidade recebeu ordens de deslocamento para a zona de combate!`;
                if (this.engine && this.engine.addTimelineLog) this.engine.addTimelineLog(deployMsg);
                if (typeof window !== 'undefined' && window.gameModal) {
                    window.gameModal.show({
                        title: '🚢 ORDENS DE DESLOCAMENTO',
                        icon: '🪖',
                        description: `Seu treinamento militar foi concluído com sucesso. Sua unidade foi designada para serviço ativo em zona de conflito.`,
                        confirmText: 'Seguir com a Unidade'
                    });
                }
            }
            return;
        }

        // 5. Serviço Ativo no Front: Troca de Cartas com a Família
        if (state.militaryStatus === 'active_service') {
            if (Math.random() < 0.10) { // 10% de chance por passo
                this.sendLetterHome(state);
            }
        }
    }

    /**
     * Envia e recebe cartas da família durante o combate no front.
     */
    sendLetterHome(state) {
        if (!state) return;
        const name = `${state.playerName} ${state.playerSurname}`;
        const msg = `✉️ CARTA DO FRONT (${state.year}): ${name} enviou uma missiva confortando a família e contando relatos de companheirismo na unidade.`;

        if (this.engine && this.engine.addTimelineLog) {
            this.engine.addTimelineLog(msg);
        }

        if (state.familyAffinity) {
            Object.keys(state.familyAffinity).forEach(k => {
                state.familyAffinity[k] = Math.min(100, state.familyAffinity[k] + 4);
            });
        }
    }
}

if (typeof window !== 'undefined') {
    window.MilitarySystem = MilitarySystem;
}

if (typeof module !== 'undefined') {
    module.exports = { MilitarySystem };
}
