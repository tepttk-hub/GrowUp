// GROWUP - Layered 2D Canvas Portrait System (6 Eras & Historical Figures)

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

        // 1. Fundo do Retrato (Gradiente radial por Era)
        const bgGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, w / 2);
        const eraColors = this.getEraBgColor();
        bgGrad.addColorStop(0, eraColors.inner);
        bgGrad.addColorStop(1, eraColors.outer);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(centerX, centerY);

        const age = this.config.ageYears;
        const isBaby = age < 4;
        const isChild = age >= 4 && age < 13;
        const isElderly = age >= 60;
        const headScale = isBaby ? 0.7 : (isChild ? 0.8 : (isElderly ? 0.95 : 1.0));

        // 2. Camada de Roupa por Era & Profissão
        ctx.fillStyle = this.getClothingColor();
        ctx.beginPath();
        ctx.roundRect(-30 * headScale, 10 * headScale, 60 * headScale, 60 * headScale, 10);
        ctx.fill();

        // 3. Camada do Rosto (Tom de Pele)
        ctx.fillStyle = this.config.skinColor || '#FFE0BD';
        ctx.beginPath();
        ctx.arc(0, -25 * headScale, 32 * headScale, 0, Math.PI * 2);
        ctx.fill();

        // Linhas de expressão para idosos
        if (isElderly) {
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-14, -34); ctx.lineTo(-7, -31);
            ctx.moveTo(7, -31); ctx.lineTo(14, -34);
            ctx.stroke();
        }

        // 4. Cabelo & Acessórios de Cabeça por Era
        this.drawHairAndHeadwear(ctx, headScale, isElderly);

        // 5. Olhos
        ctx.fillStyle = '#11141d';
        ctx.beginPath();
        ctx.arc(-10 * headScale, -28 * headScale, 4, 0, Math.PI * 2);
        ctx.arc(10 * headScale, -28 * headScale, 4, 0, Math.PI * 2);
        ctx.fill();

        // 6. Boca & Expressão
        ctx.strokeStyle = '#11141d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (this.config.mood === 'happy') {
            ctx.arc(0, -18 * headScale, 10 * headScale, 0.1 * Math.PI, 0.9 * Math.PI, false);
        } else if (this.config.mood === 'sick') {
            ctx.arc(0, -10 * headScale, 8 * headScale, 1.1 * Math.PI, 1.9 * Math.PI, false);
        } else {
            ctx.moveTo(-8 * headScale, -15 * headScale);
            ctx.lineTo(8 * headScale, -15 * headScale);
        }
        ctx.stroke();

        // 7. Overlay de Bebê no Colo (Família)
        if (this.config.hasChild && age >= 18 && age <= 42) {
            ctx.fillStyle = this.config.skinColor || '#FFE0BD';
            ctx.beginPath();
            ctx.arc(22, 16, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#E2E8F0';
            ctx.beginPath();
            ctx.arc(22, 16, 9, Math.PI, Math.PI * 2);
            ctx.fill();
        }

        // 8. Coroa de Líder / Chapéu de Figura Histórica
        if (this.config.isChief) {
            ctx.fillStyle = '#D27D2D';
            ctx.beginPath();
            ctx.moveTo(-20, -55);
            ctx.lineTo(-10, -45);
            ctx.lineTo(0, -60);
            ctx.lineTo(10, -45);
            ctx.lineTo(20, -55);
            ctx.lineTo(15, -42);
            ctx.lineTo(-15, -42);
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

    drawHairAndHeadwear(ctx, headScale, isElderly) {
        ctx.fillStyle = isElderly ? '#E2E8F0' : '#3E2723';
        
        // Desenhar chapéus/capacetes por era
        if (this.config.era === 'WorldWar1' || this.config.era === 'WorldWar2') {
            ctx.fillStyle = '#4A5568'; // Capacete militar
            ctx.beginPath();
            ctx.arc(0, -32 * headScale, 36 * headScale, Math.PI, Math.PI * 2);
            ctx.fill();
        } else if (this.config.era === 'IndustrialAge') {
            ctx.fillStyle = '#1A202C'; // Cartola / Chapéu industrial
            ctx.fillRect(-22, -62, 44, 26);
            ctx.fillRect(-30, -38, 60, 6);
        } else {
            ctx.beginPath();
            if (this.config.gender === 'feminino') {
                ctx.arc(0, -32 * headScale, 36 * headScale, Math.PI * 0.8, Math.PI * 2.2);
            } else {
                ctx.arc(0, -32 * headScale, 34 * headScale, Math.PI, Math.PI * 2);
            }
            ctx.fill();
        }
    }
}

window.PortraitManager = PortraitManager;
