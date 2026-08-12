/**
 * GameHUD.js
 * Central HUD component displaying state parameters permanently.
 */

export class GameHUD {
  static updateHUD(gameState) {
    if (!gameState) return;

    const dateElem = document.getElementById("hud-date");
    const ageElem = document.getElementById("hud-exact-age");
    const moneyElem = document.getElementById("hud-money");
    const healthElem = document.getElementById("hud-health");
    const energyElem = document.getElementById("hud-energy");
    const jobElem = document.getElementById("hud-job");
    const eventBadge = document.getElementById("hud-pending-badge");

    if (dateElem) {
      dateElem.innerText = `Ano: ${gameState.currentDate.year}`;
    }

    if (ageElem) {
      ageElem.innerText = `Idade: ${gameState.exactAge.formattedString}`;
    }

    if (moneyElem) {
      moneyElem.innerText = `$${gameState.money}`;
    }

    if (healthElem) {
      healthElem.innerText = `${gameState.character.attributes.health}%`;
    }

    if (energyElem) {
      energyElem.innerText = `${gameState.character.attributes.energy}%`;
    }

    if (jobElem) {
      jobElem.innerText = gameState.job ? gameState.job.title : "Desempregado";
    }

    if (eventBadge) {
      eventBadge.style.display = gameState.pendingEvent ? "inline-block" : "none";
    }

    // Disable time buttons if pending event exists or character is dead
    const timeButtons = document.querySelectorAll(".btn-time-advance");
    timeButtons.forEach(btn => {
      btn.disabled = gameState.pendingEvent !== null || !gameState.isAlive;
    });
  }
}
