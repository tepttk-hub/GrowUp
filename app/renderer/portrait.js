// GROWUP - Layered 2D Canvas Portrait System (Bebês 0-4 Anos & Encaixe Dinâmico de Chapéus)

class PortraitManager {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.config = {
            ageYears: 20,
            gender: 'masculino',
            skinColor: '#FFE0BD',
            job: 'Nenhum',
            era: 'StoneAge',
            isMarried: false,
            hasChild: false,
            isChief: false,
            isHistorical: false,
            figureId: null,
            mood: 'happy'
        };

        this.resize();
        this.render();
    }

    resize() {
        if (!this.canvas || !this.canvas.parentElement) return;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width || 160;
        this.canvas.height = rect.height || 160;
    }

    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        this.render();
    }

    render() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const centerX = w / 2;
        const centerY = h * 0.55;

        ctx.clearRect(0, 0, w, h);

        // 1. Fundo do Retrato por Era
        const bgGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, w / 2);
        const eraColors = this.getEraBgColor();
        bgGrad.addColorStop(0, eraColors.inner);
        bgGrad.addColorStop(1, eraColors.outer);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(centerX, centerY);

        const age = this.config.ageYears || 0;
        const isBaby0 = age === 0;
        const isToddler1 = age === 1;
        const isToddler2 = age === 2;
        const isToddler3 = age === 3;
        const isToddler4 = age === 4;
        const isYoungChild = age >= 5 && age < 13;
        const isElderly = age >= 60;

        // Escalonamento contínuo por idade
        let headScale = 1.0;
        if (isBaby0) headScale = 0.50;
        else if (isToddler1) headScale = 0.58;
        else if (isToddler2) headScale = 0.65;
        else if (isToddler3) headScale = 0.72;
        else if (isToddler4) headScale = 0.78;
        else if (isYoungChild) headScale = 0.85;
        else if (isElderly) headScale = 0.95;

        // 2. Camada do Corpo / Roupinha (Com diferenciação para Bebês 0-4 anos)
        if (isBaby0) {
            // Manta de Bebê Recém-Nascido em enxoval
            ctx.fillStyle = '#E2E8F0';
            ctx.beginPath();
            ctx.arc(0, 15, 32, 0, Math.PI);
            ctx.fill();
        } else {
            // Roupa Padrão da Era/Profissão
            ctx.fillStyle = this.getClothingColor();
            ctx.beginPath();
            ctx.roundRect(-30 * headScale, 10 * headScale, 60 * headScale, 60 * headScale, 10);
            ctx.fill();
        }

        // 3. Camada do Rosto (Tom de Pele)
        const headRadius = 32 * headScale;
        const headCenterY = -25 * headScale;

        ctx.fillStyle = this.config.skinColor || '#FFE0BD';
        ctx.beginPath();
        ctx.arc(0, headCenterY, headRadius, 0, Math.PI * 2);
        ctx.fill();

        // Bochechas rosadas em bebês e crianças pequenas (0 a 4 anos)
        if (age <= 4) {
            ctx.fillStyle = 'rgba(235, 110, 128, 0.4)';
            ctx.beginPath();
            ctx.arc(-14 * headScale, headCenterY + 4 * headScale, 6 * headScale, 0, Math.PI * 2);
            ctx.arc(14 * headScale, headCenterY + 4 * headScale, 6 * headScale, 0, Math.PI * 2);
            ctx.fill();
        }

        // Linhas de expressão para idosos
        if (isElderly) {
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-14, headCenterY - 8); ctx.lineTo(-7, headCenterY - 5);
            ctx.moveTo(7, headCenterY - 5); ctx.lineTo(14, headCenterY - 8);
            ctx.stroke();
        }

        // 4. Cabelo & Encaixe Dinâmico de Chapéus/Capacetes
        this.drawHairAndHeadwear(ctx, headScale, headCenterY, headRadius, isElderly, age);

        // 5. Olhos (Expressivos para bebês)
        ctx.fillStyle = '#11141d';
        const eyeRadius = age <= 2 ? 5 * headScale : 4 * headScale;
        ctx.beginPath();
        ctx.arc(-10 * headScale, headCenterY - 3 * headScale, eyeRadius, 0, Math.PI * 2);
        ctx.arc(10 * headScale, headCenterY - 3 * headScale, eyeRadius, 0, Math.PI * 2);
        ctx.fill();

        // Brilho nos olhos do bebê
        if (age <= 2) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(-9 * headScale, headCenterY - 4 * headScale, 1.5, 0, Math.PI * 2);
            ctx.arc(11 * headScale, headCenterY - 4 * headScale, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // 6. Boca & Expressão
        ctx.strokeStyle = '#11141d';
        ctx.lineWidth = 3 * headScale;
        ctx.beginPath();
        if (this.config.mood === 'happy') {
            ctx.arc(0, headCenterY + 8 * headScale, 8 * headScale, 0.1 * Math.PI, 0.9 * Math.PI, false);
        } else if (this.config.mood === 'sick') {
            ctx.arc(0, headCenterY + 12 * headScale, 6 * headScale, 1.1 * Math.PI, 1.9 * Math.PI, false);
        } else {
            ctx.moveTo(-6 * headScale, headCenterY + 8 * headScale);
            ctx.lineTo(6 * headScale, headCenterY + 8 * headScale);
        }
        ctx.stroke();

        // Chupeta para recém-nascidos (0 Anos)
        if (isBaby0) {
            ctx.fillStyle = '#38B2AC';
            ctx.beginPath();
            ctx.arc(0, headCenterY + 9 * headScale, 6 * headScale, 0, Math.PI * 2);
            ctx.fill();
        }

        // 7. Overlay de Bebê no Colo
        if (this.config.hasChild && age >= 18 && age <= 42) {
            ctx.fillStyle = this.config.skinColor || '#FFE0BD';
            ctx.beginPath();
            ctx.arc(22 * headScale, 16 * headScale, 9 * headScale, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#E2E8F0';
            ctx.beginPath();
            ctx.arc(22 * headScale, 16 * headScale, 9 * headScale, Math.PI, Math.PI * 2);
            ctx.fill();
        }

        // 8. Coroa de Líder / Tribo
        if (this.config.isChief && age >= 15) {
            ctx.fillStyle = '#D27D2D';
            ctx.beginPath();
            const crownY = headCenterY - headRadius;
            ctx.moveTo(-20 * headScale, crownY);
            ctx.lineTo(-10 * headScale, crownY + 10 * headScale);
            ctx.lineTo(0, crownY - 15 * headScale);
            ctx.lineTo(10 * headScale, crownY + 10 * headScale);
            ctx.lineTo(20 * headScale, crownY);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }

    getEraBgColor() {
        switch (this.config.era) {
            case 'StoneAge': return { inner: '#4a3222', outer: '#1c1511' };
            case 'MiddleAges': return { inner: '#2c3e50', outer: '#131720' };
            case 'IndustrialAge': return { inner: '#34495e', outer: '#15181e' };
            case 'WorldWar1': return { inner: '#2f3542', outer: '#1b1e23' };
            case 'WorldWar2': return { inner: '#2b2b2b', outer: '#121212' };
            case 'ModernAge':
            default: return { inner: '#1e293b', outer: '#0d1b2a' };
        }
    }

    getClothingColor() {
        const job = this.config.job;
        if (job === 'Caçador de Mamutes' || job === 'Construtor de Abrigos') return '#5C3D24';
        if (job === 'Alquimista Real') return '#6A1B9A';
        if (job === 'Cavaleiro Feudal') return '#78909C';
        if (job === 'Operário de Fábrica') return '#3E2723';
        if (job === 'Soldado de Trincheira' || job === 'Piloto de Caça') return '#33691E';
        if (job === 'Desenvolvedor de IA' || job === 'Engenheiro de Software') return '#0277BD';
        return '#455A64';
    }

    // ENCAIXE DINÂMICO DE CHAPÉUS E CAPACETES BASEADO NO SCALP TOP
    drawHairAndHeadwear(ctx, headScale, headCenterY, headRadius, isElderly, age) {
        ctx.fillStyle = isElderly ? '#E2E8F0' : '#3E2723';
        
        // Ponto de Ancoragem Exato no Topo do Crânio
        const scalpTopY = headCenterY - headRadius;

        // Crianças muito novas (0 a 2 anos) não usam chapéus de adulto
        if (age < 3) {
            ctx.beginPath();
            ctx.arc(0, headCenterY - 4 * headScale, headRadius + 2 * headScale, Math.PI * 0.9, Math.PI * 2.1);
            ctx.fill();
            return;
        }

        // Desenhar chapéus/capacetes perfeitamente ancorados no scalpTopY com escala headScale
        if (this.config.era === 'WorldWar1' || this.config.era === 'WorldWar2') {
            ctx.fillStyle = '#4A5568'; // Capacete militar cobrindo o topo
            ctx.beginPath();
            ctx.arc(0, headCenterY, headRadius + 3 * headScale, Math.PI * 0.85, Math.PI * 2.15);
            ctx.fill();

            // Aba do Capacete
            ctx.fillStyle = '#2D3748';
            const brimWidth = headRadius * 2 + 8 * headScale;
            ctx.fillRect(-brimWidth / 2, headCenterY - 4 * headScale, brimWidth, 4 * headScale);
        } else if (this.config.era === 'IndustrialAge') {
            ctx.fillStyle = '#1A202C'; // Cartola perfeitamente ancorada
            const hatWidth = headRadius * 1.6;
            const hatHeight = 24 * headScale;
            ctx.fillRect(-hatWidth / 2, scalpTopY - hatHeight + 4 * headScale, hatWidth, hatHeight);
            const brimWidth = headRadius * 2 + 12 * headScale;
            ctx.fillRect(-brimWidth / 2, scalpTopY + 2 * headScale, brimWidth, 5 * headScale);
        } else {
            // Cabelo Padrão
            ctx.beginPath();
            if (this.config.gender === 'feminino') {
                ctx.arc(0, headCenterY, headRadius + 2 * headScale, Math.PI * 0.8, Math.PI * 2.2);
            } else {
                ctx.arc(0, headCenterY, headRadius + 2 * headScale, Math.PI, Math.PI * 2);
            }
            ctx.fill();
        }
    }
}

window.PortraitManager = PortraitManager;
