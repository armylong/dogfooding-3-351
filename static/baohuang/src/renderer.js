import { COLORS, CARD_WIDTH, CARD_HEIGHT, CARD_OVERLAP, ROLES } from './config.js';

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
    }

    clear() {
        this.ctx.fillStyle = COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawBackground() {
        this.ctx.fillStyle = COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawTitle(text) {
        this.ctx.fillStyle = COLORS.TEXT;
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(text, this.canvas.width / 2, this.canvas.height / 2 - 80);
    }

    drawInfo(text) {
        this.ctx.fillStyle = COLORS.TEXT;
        this.ctx.font = '18px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(text, this.canvas.width / 2, this.canvas.height / 2 - 40);
    }

    drawCard(x, y, card, faceUp = true, selected = false) {
        const drawY = selected ? y - 20 : y;

        this.ctx.fillStyle = faceUp ? COLORS.CARD : COLORS.CARD_BACK;
        this.ctx.fillRect(x, drawY, CARD_WIDTH, CARD_HEIGHT);

        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x, drawY, CARD_WIDTH, CARD_HEIGHT);

        if (faceUp && card) {
            const isRed = card.suit === '♥' || card.suit === '♦' || card.rank === '大王';
            this.ctx.fillStyle = isRed ? COLORS.RED : COLORS.BLACK;
            this.ctx.font = 'bold 14px Arial';
            this.ctx.textAlign = 'left';
            this.ctx.textBaseline = 'top';

            const displayRank = card.rank === '小王' ? '小' : card.rank === '大王' ? '大' : card.rank;
            this.ctx.fillText(displayRank, x + 3, drawY + 3);

            if (card.suit) {
                this.ctx.font = '16px Arial';
                this.ctx.fillText(card.suit, x + 3, drawY + 18);
            }
        }
    }

    drawPlayers(players, currentIndex, emperorIndex, guardIndex) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2 - 50;
        const radius = 280;

        const positions = [];
        for (let i = 0; i < 5; i++) {
            const angle = (i * 72 - 90) * Math.PI / 180;
            let x = centerX + radius * Math.cos(angle);
            let y = centerY + radius * Math.sin(angle);
            let labelY;
            let cardY;

            if (i === 0) {
                y = this.canvas.height - 130;
                x = centerX;
                labelY = y - 55;
                cardY = y;
            } else {
                labelY = y - 65;
                cardY = y + 15;
            }

            positions.push({
                x: x,
                y: y,
                labelY: labelY,
                cardY: cardY
            });
        }

        for (let i = 0; i < players.length; i++) {
            const player = players[i];
            const pos = positions[i];

            let roleColor = COLORS.REBEL;
            let roleText = '';
            if (i === emperorIndex) {
                roleColor = COLORS.EMPEROR;
                roleText = ' [皇]';
            } else if (i === guardIndex) {
                roleColor = COLORS.GUARD;
                roleText = ' [保]';
            }

            this.ctx.fillStyle = roleColor;
            this.ctx.font = 'bold 14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';

            let label = player.name + roleText;
            if (currentIndex === i) {
                label = '▶ ' + label;
            }

            this.ctx.fillText(label, pos.x, pos.labelY);
            this.ctx.font = '12px Arial';
            this.ctx.fillText(`剩余: ${player.cards.length}张`, pos.x, pos.labelY + 18);

            if (i !== 0 && player.cards.length > 0) {
                const cardCount = Math.min(player.cards.length, 8);
                const startX = pos.x - (cardCount * 6) / 2;
                for (let j = 0; j < cardCount; j++) {
                    this.drawCard(startX + j * 6, pos.cardY - CARD_HEIGHT / 2, null, false);
                }
            }
        }
    }

    drawPlayerCards(cards, startX, y, selectedIndices) {
        for (let i = 0; i < cards.length; i++) {
            const isSelected = selectedIndices.includes(i);
            this.drawCard(startX + i * CARD_OVERLAP, y, cards[i], true, isSelected);
        }
    }

    drawLastPlay(cards, playerIndex) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2 - 50;
        const radius = 90;

        const positions = [];
        for (let i = 0; i < 5; i++) {
            const angle = (i * 72 - 90) * Math.PI / 180;
            let x = centerX + radius * Math.cos(angle);
            let y = centerY + radius * Math.sin(angle);

            if (i === 0) {
                y = this.canvas.height - 220;
            }

            positions.push({ x, y });
        }

        const pos = positions[playerIndex];
        const startX = pos.x - (cards.length * CARD_OVERLAP) / 2;

        for (let i = 0; i < cards.length; i++) {
            this.drawCard(startX + i * CARD_OVERLAP, pos.y, cards[i], true);
        }
    }

    drawButton(x, y, width, height, text) {
        this.ctx.fillStyle = COLORS.BUTTON;
        this.ctx.fillRect(x, y, width, height);
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y, width, height);

        this.ctx.fillStyle = COLORS.TEXT;
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(text, x + width / 2, y + height / 2);
    }

    drawGameOver(message) {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = '#f1c40f';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(message, this.canvas.width / 2, this.canvas.height / 2 - 20);
    }
}
