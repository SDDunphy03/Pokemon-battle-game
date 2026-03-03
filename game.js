const $ = {
  playerImg: document.getElementById("playerImage"),
  enemyImg: document.getElementById("opponentImage"),
  playerName: document.getElementById("playerName"),
  enemyName: document.getElementById("opponentName"),
  playerHP: document.getElementById("playerHPText"),
  enemyHP: document.getElementById("opponentHPText"),
  playerBar: document.getElementById("playerHPBarFill"),
  enemyBar: document.getElementById("opponentHPBarFill"),
  attackBtn: document.getElementById("attackBtn"),
  specialBtn: document.getElementById("specialAttackBtn"),
  logBox: document.getElementById("battleLog"),
  playAgainBtn: document.getElementById("playAgainBtn"),
};

let playerTeam = [];
let enemyTeam = [];
let currentPlayerIndex = 0;
let currentEnemyIndex = 0;
let myPokemon = {};
let enemyPokemon = {};
let allPokemonList = [];
let isUsed = false;
let playerTurn = true;

function logMessage(msg) {
  const p = document.createElement("p");
  p.textContent = msg;
  $.logBox.appendChild(p);
  $.logBox.scrollTop = $.logBox.scrollHeight;
}

const ATTACK_DURATION = 800;

function initMon(data) {
  return { ...data, maxHP: +data.hp, currentHP: +data.hp };
}

function loadPokemonData() {
  const playerData = JSON.parse(localStorage.getItem("playerTeam") || "[]");
  allPokemonList = JSON.parse(localStorage.getItem("allPokemonData") || "[]");

  if (playerData.length < 3 || allPokemonList.length < 3) {
    logMessage("Missing team data or Pokémon list.");
    disable();
    return;
  }

  playerTeam = playerData.map(initMon);
  myPokemon = playerTeam[0];

  for (let i = 0; i < 3; i++) {
    const rand = Math.floor(Math.random() * allPokemonList.length);
    enemyTeam.push(initMon(allPokemonList[rand]));
  }

  enemyPokemon = enemyTeam[0];
  logMessage("Battle Begins!");
  updateUI();
}

function updateUI() {
  myPokemon = playerTeam[currentPlayerIndex];
  enemyPokemon = enemyTeam[currentEnemyIndex];

  if (!myPokemon || !enemyPokemon) {
    logMessage("Error with logs");
    disable();
    return;
  }

  $.playerName.textContent = myPokemon.name;
  $.playerHP.textContent = `${myPokemon.currentHP}/${myPokemon.maxHP}`;
  $.playerBar.style.width = `${(myPokemon.currentHP / myPokemon.maxHP) * 100}%`;
  $.playerImg.src = myPokemon.image_url;
  $.playerImg.alt = myPokemon.name;

  $.enemyName.textContent = enemyPokemon.name;
  $.enemyHP.textContent = `${enemyPokemon.currentHP}/${enemyPokemon.maxHP}`;
  $.enemyBar.style.width = `${(enemyPokemon.currentHP / enemyPokemon.maxHP) * 100}%`;
  $.enemyImg.src = enemyPokemon.image_url;
  $.enemyImg.alt = enemyPokemon.name;

  $.attackBtn.disabled = isUsed;
  $.specialBtn.disabled = isUsed;
}

function disable() {
  $.attackBtn.disabled = true;
  $.specialBtn.disabled = true;
  isUsed = true;
}

function getSpecialAttackAnimationClass(type) {
  return "player-attack-animation";
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function playAttackAnimation(spriteElement, animationClass) {
  if (animationClass) spriteElement.classList.add(animationClass);
  return wait(ATTACK_DURATION).then(() => {
    if (animationClass) spriteElement.classList.remove(animationClass);
  });
}

function playDamageAnimation(spriteElement) {
  spriteElement.classList.add("damage-animation");
  return wait(500).then(() => {
    spriteElement.classList.remove("damage-animation");
  });
}

function logAttack(attacker, defender, type, dmg) {
  const verb = type === "special" ? "unleashes a special attack on" : "attacks";
  logMessage(`${attacker.name} ${verb} ${defender.name} for ${dmg} damage!`);
}

function applyDamage(target, dmg) {
  target.currentHP = Math.max(0, target.currentHP - dmg);
}

async function isFaint(target) {
  logMessage(`${target.name} fainted!`);
  await wait(1000);
  const isPlayerTarget = target === myPokemon;
  
  const canSwitch = switchPokemon(isPlayerTarget);

  if (!canSwitch) {
    endBattle(!isPlayerTarget); 
    return; 
  }

  if (isPlayerTarget) {
    playerTurn = false;
    isUsed = false; 
    setTimeout(opponentTurn, 1500);
  } else {
    playerTurn = true;
    isUsed = false; 
    updateUI(); 
  }
}

function switchTurn(wasPlayerTurn) {
  playerTurn = !wasPlayerTurn;
  isUsed = false;

  if (!playerTurn) {
    setTimeout(opponentTurn, 1000);
  } 
  else {
    updateUI();
  }
}

async function performAttack(attacker, defender, attackerSprite, defenderSprite, type, animationClass) {
  const damage = +attacker.attack_power;
  const isPlayer = attacker === myPokemon;
  const finalClass =
    type === "normal"
      ? isPlayer
        ? "player-attack-animation"
        : "opponent-attack-animation"
      : animationClass;

  logAttack(attacker, defender, type, damage);
  await playAttackAnimation(attackerSprite, finalClass);
  applyDamage(defender, damage);
  updateUI();
  await playDamageAnimation(defenderSprite);

  if (defender.currentHP === 0) {
    await isFaint(defender); 
    return; 
  }
  switchTurn(isPlayer);
}

function switchPokemon(isPlayer) {
  if (isPlayer) {
    currentPlayerIndex++;
    if (currentPlayerIndex < playerTeam.length) {
      myPokemon = playerTeam[currentPlayerIndex];
      logMessage(`Go, ${myPokemon.name}!`);
      updateUI();
      return true;
    }
    logMessage("You're out of Pokémon!");
    return false;
  } else {
    currentEnemyIndex++;
    if (currentEnemyIndex < enemyTeam.length) {
      enemyPokemon = enemyTeam[currentEnemyIndex];
      logMessage(`Opponent sends out ${enemyPokemon.name}!`);
      updateUI();
      return true;
    }
    logMessage("Opponent is out of Pokémon!");
    return false;
  }
}

function endBattle(playerWins) {
  isUsed = true;
  disable();
  logMessage(playerWins ? "You win!" : "You lost… Player blacks out!");
  $.playAgainBtn.style.display = "block";
}

function chooseAttack(type) {
  if (isUsed || !playerTurn) return;
  isUsed = true;
  disable();

  let anim = "";
  if (type === "special") {
    anim = getSpecialAttackAnimationClass(myPokemon.type);
    logMessage(`${myPokemon.name} is charging a ${myPokemon.type} special attack!`);
  }
  performAttack(myPokemon, enemyPokemon, $.playerImg, $.enemyImg, type, anim);
}

function opponentTurn() {
  if (isUsed || playerTurn) {
    return;
  }

  logMessage(`${enemyPokemon.name} attacks!`);
  isUsed = true;
  disable();

  performAttack(
    enemyPokemon,
    myPokemon,
    $.enemyImg,
    $.playerImg,
    "normal",
    "opponent-attack-animation"
  );
}

$.attackBtn?.addEventListener("click", () => chooseAttack("normal"));
$.specialBtn?.addEventListener("click", () => chooseAttack("special"));
$.playAgainBtn?.addEventListener("click", () => (window.location.href = "index.html"));

loadPokemonData();
