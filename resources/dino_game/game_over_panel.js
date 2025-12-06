import { IS_HIDPI, IS_RTL } from './constants.js';
import { spriteDefinitionByType } from './offline-sprite-definitions.js';
import { getTimeStamp } from './utils.js';

export class GameOverPanel {
  /**
   * Game over panel.
   * @param {!HTMLCanvasElement} canvas
   * @param {Object} textImgPos
   * @param {Object} restartImgPos
   * @param {!Object} dimensions Canvas dimensions.
   * @param {Object=} opt_altGameEndImgPos
   * @param {boolean=} opt_altGameActive
   */
  constructor(
    canvas,
    textImgPos,
    restartImgPos,
    dimensions,
    opt_altGameEndImgPos,
    opt_altGameActive
  ) {
    this.canvas = canvas;
    this.canvasCtx = /** @type {CanvasRenderingContext2D} */ (
      canvas.getContext('2d')
    );
    this.canvasDimensions = dimensions;
    this.textImgPos = textImgPos;
    this.restartImgPos = restartImgPos;
    this.altGameEndImgPos = opt_altGameEndImgPos;
    this.altGameModeActive = opt_altGameActive;

    // Retry animation.
    this.frameTimeStamp = 0;
    this.animTimer = 0;
    this.currentFrame = 0;

    this.gameOverRafId = null;

    this.flashTimer = 0;
    this.flashCounter = 0;
    this.originalText = true;
  }

  /**
   * Update the panel dimensions.
   * @param {number} width New canvas width.
   * @param {number} opt_height Optional new canvas height.
   */
  updateDimensions(width, opt_height) {
    this.canvasDimensions.WIDTH = width;
    if (opt_height) {
      this.canvasDimensions.HEIGHT = opt_height;
    }
    this.currentFrame = GameOverPanel.animConfig.frames.length - 1;
  }

  drawGameOverText(dimensions, opt_useAltText) {
    const centerX = this.canvasDimensions.WIDTH / 2;
    let textSourceX = dimensions.TEXT_X;
    let textSourceY = dimensions.TEXT_Y;
    let textSourceWidth = dimensions.TEXT_WIDTH;
    let textSourceHeight = dimensions.TEXT_HEIGHT;

    const textTargetX = Math.round(centerX - dimensions.TEXT_WIDTH / 2);
    const textTargetY = Math.round((this.canvasDimensions.HEIGHT - 25) / 3);
    const textTargetWidth = dimensions.TEXT_WIDTH;
    const textTargetHeight = dimensions.TEXT_HEIGHT;

    if (IS_HIDPI) {
      textSourceY *= 2;
      textSourceX *= 2;
      textSourceWidth *= 2;
      textSourceHeight *= 2;
    }

    if (!opt_useAltText) {
      textSourceX += this.textImgPos.x;
      textSourceY += this.textImgPos.y;
    }

    const spriteSource = opt_useAltText
      ? window.Runner.altCommonImageSprite
      : window.Runner.origImageSprite;

    this.canvasCtx.save();

    if (IS_RTL) {
      this.canvasCtx.translate(this.canvasDimensions.WIDTH, 0);
      this.canvasCtx.scale(-1, 1);
    }

    // ========== TEXT COLOR BASED ON CURRENT GAME THEME ==========
    // Check body background color to determine theme
    const bodyBgColor = document.body.style.backgroundColor;
    const isWhiteTheme = bodyBgColor === '#FFFFFF' || bodyBgColor === 'rgb(255, 255, 255)';
    
    // White theme (after 500 score): no filter needed - text shows black
    // Black theme (default): invert to make text white
    if (!isWhiteTheme) {
      this.canvasCtx.filter = 'invert(1)';
    }
    // ==============================================================

    // Game over text from sprite.
    this.canvasCtx.drawImage(
      spriteSource,
      textSourceX,
      textSourceY,
      textSourceWidth,
      textSourceHeight,
      textTargetX,
      textTargetY,
      textTargetWidth,
      textTargetHeight
    );

    this.canvasCtx.filter = 'none';
    this.canvasCtx.restore();
  }

  /**
   * Draw additional adornments for alternative game types.
   */
  drawAltGameElements(tRex) {
    // Additional adornments.
    if (
      this.altGameModeActive &&
      window.Runner.spriteDefinition.ALT_GAME_END_CONFIG
    ) {
      const altGameEndConfig =
        window.Runner.spriteDefinition.ALT_GAME_END_CONFIG;

      let altGameEndSourceWidth = altGameEndConfig.WIDTH;
      let altGameEndSourceHeight = altGameEndConfig.HEIGHT;
      const altGameEndTargetX = tRex.xPos + altGameEndConfig.X_OFFSET;
      const altGameEndTargetY = tRex.yPos + altGameEndConfig.Y_OFFSET;

      if (IS_HIDPI) {
        altGameEndSourceWidth *= 2;
        altGameEndSourceHeight *= 2;
      }

      this.canvasCtx.drawImage(
        window.Runner.altCommonImageSprite,
        this.altGameEndImgPos.x,
        this.altGameEndImgPos.y,
        altGameEndSourceWidth,
        altGameEndSourceHeight,
        altGameEndTargetX,
        altGameEndTargetY,
        altGameEndConfig.WIDTH,
        altGameEndConfig.HEIGHT
      );
    }
  }

  /**
   * Draw restart button.
   */
  drawRestartButton() {
    const centerX = this.canvasDimensions.WIDTH / 2;
    const centerY = this.canvasDimensions.HEIGHT / 2 + 16;
    const radius = 12;

    this.canvasCtx.save();

    // ========== ICON COLOR BASED ON CURRENT GAME THEME ==========
    // Check body background color to determine theme
    const bodyBgColor = document.body.style.backgroundColor;
    const isWhiteTheme = bodyBgColor === '#FFFFFF' || bodyBgColor === 'rgb(255, 255, 255)';
    
    // White theme: black icon | Black theme: white icon
    const iconColor = isWhiteTheme ? '#000000' : '#FFFFFF';
    // ==============================================================

    // Draw circular arrow (restart icon)
    this.canvasCtx.strokeStyle = iconColor;
    this.canvasCtx.fillStyle = iconColor;
    this.canvasCtx.lineWidth = 2;

    // Draw arc (circular part)
    this.canvasCtx.beginPath();
    this.canvasCtx.arc(centerX, centerY, radius, Math.PI * 0.65, Math.PI * 2.35);
    this.canvasCtx.stroke();

    // Draw arrow head
    const arrowX = centerX + radius * Math.cos(Math.PI * 0.65);
    const arrowY = centerY + radius * Math.sin(Math.PI * 0.65);
    
    this.canvasCtx.beginPath();
    this.canvasCtx.moveTo(arrowX - 6, arrowY - 2);
    this.canvasCtx.lineTo(arrowX, arrowY + 5);
    this.canvasCtx.lineTo(arrowX + 4, arrowY - 4);
    this.canvasCtx.closePath();
    this.canvasCtx.fill();

    this.canvasCtx.restore();
  }

  /**
   * Draw the panel.
   * @param {boolean} opt_altGameModeActive
   * @param {!Trex} opt_tRex
   */
  draw(opt_altGameModeActive, opt_tRex) {
    if (opt_altGameModeActive) {
      this.altGameModeActive = opt_altGameModeActive;
    }

    this.drawGameOverText(GameOverPanel.dimensions, false);
    this.drawRestartButton();
    this.drawAltGameElements(opt_tRex);
    this.update();
  }

  /**
   * Update animation frames.
   */
  update() {
    const now = getTimeStamp();
    const deltaTime = now - (this.frameTimeStamp || now);

    this.frameTimeStamp = now;
    this.animTimer += deltaTime;
    this.flashTimer += deltaTime;

    // Restart Button
    if (
      this.currentFrame === 0 &&
      this.animTimer > GameOverPanel.LOGO_PAUSE_DURATION
    ) {
      this.animTimer = 0;
      this.currentFrame++;
      this.drawRestartButton();
    } else if (
      this.currentFrame > 0 &&
      this.currentFrame < GameOverPanel.animConfig.frames.length
    ) {
      if (this.animTimer >= GameOverPanel.animConfig.msPerFrame) {
        this.currentFrame++;
        this.drawRestartButton();
      }
    } else if (
      !this.altGameModeActive &&
      this.currentFrame === GameOverPanel.animConfig.frames.length
    ) {
      this.reset();
      return;
    }

    // Game over text
    if (
      this.altGameModeActive &&
      spriteDefinitionByType.original.ALT_GAME_OVER_TEXT_CONFIG
    ) {
      const altTextConfig =
        spriteDefinitionByType.original.ALT_GAME_OVER_TEXT_CONFIG;

      if (altTextConfig.FLASHING) {
        if (
          this.flashCounter < GameOverPanel.FLASH_ITERATIONS &&
          this.flashTimer > altTextConfig.FLASH_DURATION
        ) {
          this.flashTimer = 0;
          this.originalText = !this.originalText;

          this.clearGameOverTextBounds();
          if (this.originalText) {
            this.drawGameOverText(GameOverPanel.dimensions, false);
            this.flashCounter++;
          } else {
            this.drawGameOverText(altTextConfig, true);
          }
        } else if (this.flashCounter >= GameOverPanel.FLASH_ITERATIONS) {
          this.reset();
          return;
        }
      } else {
        this.clearGameOverTextBounds(altTextConfig);
        this.drawGameOverText(altTextConfig, true);
      }
    }

    this.gameOverRafId = requestAnimationFrame(this.update.bind(this));
  }

  /**
   * Clear game over text.
   * @param {Object} dimensions Game over text config.
   */
  clearGameOverTextBounds(dimensions) {
    this.canvasCtx.save();

    this.canvasCtx.clearRect(
      Math.round(this.canvasDimensions.WIDTH / 2 - dimensions.TEXT_WIDTH / 2),
      Math.round((this.canvasDimensions.HEIGHT - 25) / 3),
      dimensions.TEXT_WIDTH,
      dimensions.TEXT_HEIGHT + 4
    );
    this.canvasCtx.restore();
  }

  reset() {
    if (this.gameOverRafId) {
      cancelAnimationFrame(this.gameOverRafId);
      this.gameOverRafId = null;
    }
    this.animTimer = 0;
    this.frameTimeStamp = 0;
    this.currentFrame = 0;
    this.flashTimer = 0;
    this.flashCounter = 0;
    this.originalText = true;
  }
}

GameOverPanel.RESTART_ANIM_DURATION = 875;
GameOverPanel.LOGO_PAUSE_DURATION = 875;
GameOverPanel.FLASH_ITERATIONS = 5;

/**
 * Animation frames spec.
 */
GameOverPanel.animConfig = {
  frames: [0, 36, 72, 108, 144, 180, 216, 252],
  msPerFrame: GameOverPanel.RESTART_ANIM_DURATION / 8,
};

/**
 * Dimensions used in the panel.
 * @enum {number}
 */
GameOverPanel.dimensions = {
  TEXT_X: 0,
  TEXT_Y: 13,
  TEXT_WIDTH: 191,
  TEXT_HEIGHT: 11,
  RESTART_WIDTH: 36,
  RESTART_HEIGHT: 32,
};