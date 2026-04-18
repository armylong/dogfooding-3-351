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
        // 使用五边形布局计算5个玩家的位置
        // 中心点坐标
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        // 布局半径，根据画布大小调整
        const radius = Math.min(this.canvas.width, this.canvas.height) * 0.38;

        // 5个玩家的位置（均匀分布在圆周上）
        // 索引0在底部（玩家自己），其他按顺时针排列
        const positions = [];
        for (let i = 0; i < 5; i++) {
            // 从底部开始，顺时针排列，每个玩家间隔72度（360/5）
            // 底部是 90度（PI/2），顺时针递减角度
            const angle = Math.PI / 2 - (i * 2 * Math.PI / 5);
            positions.push({
                x: centerX + radius * Math.cos(angle),
                y: centerY + radius * Math.sin(angle)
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

            // 计算标签和剩余张数的位置
            // 所有玩家的标签统一显示在牌背上方，保持视觉一致性
            let labelY, countY;
            if (i === 0) {
                // 玩家自己在底部，标签在手牌上方
                labelY = pos.y - CARD_HEIGHT - 35;
                countY = labelY + 18;
            } else {
                // 其他玩家，标签在牌背上方
                labelY = pos.y - CARD_HEIGHT - 35;
                countY = labelY + 18;
            }

            this.ctx.fillStyle = roleColor;
            this.ctx.font = 'bold 14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';

            let label = player.name + roleText;
            if (currentIndex === i) {
                label = '▶ ' + label;
            }

            // 绘制玩家名称
            this.ctx.fillText(label, pos.x, labelY);
            // 绘制剩余张数
            this.ctx.font = '12px Arial';
            this.ctx.fillText(`剩余: ${player.cards.length}张`, pos.x, countY);

            // 绘制其他玩家的牌背（玩家自己不绘制）
            if (i !== 0 && player.cards.length > 0) {
                const cardCount = Math.min(player.cards.length, 8);
                const startX = pos.x - (cardCount * 6) / 2;
                // 牌背位置统一在标签下方，避免与剩余张数重叠
                const cardY = pos.y - CARD_HEIGHT / 2;
                for (let j = 0; j < cardCount; j++) {
                    this.drawCard(startX + j * 6, cardY, null, false);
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
        // 使用与 drawPlayers 相同的五边形布局计算
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = Math.min(this.canvas.width, this.canvas.height) * 0.38;

        // 计算玩家位置，出牌位置在玩家位置内侧（靠近中心）
        const angle = Math.PI / 2 - (playerIndex * 2 * Math.PI / 5);
        // 出牌位置在玩家和中心之间，距离中心约 0.45 倍半径
        const playRadius = radius * 0.45;
        const pos = {
            x: centerX + playRadius * Math.cos(angle),
            y: centerY + playRadius * Math.sin(angle)
        };

        const startX = pos.x - (cards.length * CARD_OVERLAP) / 2;

        for (let i = 0; i < cards.length; i++) {
            this.drawCard(startX + i * CARD_OVERLAP, pos.y - CARD_HEIGHT / 2, cards[i], true);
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
