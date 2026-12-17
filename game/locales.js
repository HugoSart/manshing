export const languages = [
  { id: "en", name: "English" },
  { id: "pt-BR", name: "Português (Brasil)" },
  { id: "es", name: "Español" },
];

const storageKey = "manshing.locale";

export function preferredLocale(preferences) {
  for (const tag of preferences) {
    const language = tag.split("-")[0].toLowerCase();
    if (language === "pt") return "pt-BR";
    if (language === "en" || language === "es") return language;
  }
  return "en";
}

export function loadLocale(storage, preferences) {
  try {
    const saved = storage().getItem(storageKey);
    if (languages.some(({ id }) => id === saved)) return saved;
  } catch {
    // Storage can be unavailable even when the browser exposes localStorage.
  }
  return preferredLocale(preferences);
}

export function saveLocale(storage, locale) {
  try {
    storage().setItem(storageKey, locale);
  } catch {
    // The active locale still applies for this session.
  }
}

export const locales = {
  en: {
    subtitle: "The Revenge",
    controls: "Manshing. WASD to swim. Click sand or the sky above the beach and road to cast, and click on tug to reel. E to grab or drop, Q near the counter. Tow a human into the $ bay to sell automatically. On touch, tap water to swim, sand or beachside sky to cast, the tug cue to reel, a catch to grab, the bay or $ while towing to sell, or the counter to shop.",
    play: "Play", resume: "Resume", reset: "Reset", menu: "Menu", ok: "OK",
    close: "Close", tutorialTitle: "Tutorial", tutorialButton: "Tutorial", reveal: "Reveal", continue: "Continue", enter: "Enter",
    tutorial: ["Click on the beach to throw the bait", "Tow the human into the $ bay to sell automatically", "Buy new baits to catch healthier humans", "HINT: If you do a perfect catch (catch while in the inner window), you get extra pearls."],
    fullscreen: "Fullscreen", exitFullscreen: "Exit Fullscreen",
    rotateHint: "Rotate your device to landscape for a larger view.",
    hideToolbar: "For more room, open Safari's Page Menu (aA on older versions), then choose Hide Toolbar, under More if needed.",
    fullscreenUnavailable: "Fullscreen is unavailable in this browser window.",
    fullscreenFailed: "Couldn't enter fullscreen. You can keep playing here.",
    exitFullscreenFailed: "Couldn't exit fullscreen. Try your browser's exit control.",
    legend: [
      ["WASD", "Swim"], ["Mouse", "Aim at sand / sky"], ["Left click", "Cast / reel"],
      ["E", "Grab / drop"], ["Tow into $ bay", "Sell automatically"], ["Q", "Shop (near counter)"],
    ],
    touchLegend: [
      ["Tap water", "Swim"], ["Tap sand / sky", "Cast"], ["Tap tug cue", "Reel"],
      ["Tap catch", "Grab"], ["Tap bay or $", "Tow to sell"], ["Tap counter", "Shop"],
    ],
    objective: ["Objective: Go to the clouds", "Buy the Balloon"],
    failure: "Too late", blocked: "Drop catch to cast", drop: "Dropped",
    critical: "Critical Catch", clickReel: "Click to reel", tapReel: "Tap to reel",
    tapSell: "Tap bay or $ to sell", keyDrop: "E · Drop", tapGrab: "Tap to grab", keyGrab: "E · Grab",
    tapShop: "Tap to shop", keyShop: "Q · Shop",
    shopkeeper: "Shopkeeper", lineReward: "Manshing Line",
    shop: "Shop", baits: "Baits", transport: "Transport", balance: "Balance",
    pearls: amount => amount + " pearls",
    items: { hamburguer: "Hamburguer", sneaker: "Sneaker", brolex_watch: "Brolex Watch", balloon: "Balloon" },
    bought: "Bought", buy: "Buy", need: amount => "Need " + amount,
    victory: ["On your way up, a seagull", "caught and ate you. So now you're dead.", "But you won the game!"],
    loadError: "Could not load Manshing. Serve the repository over HTTP.",
    dialogue: [
      "Hey fish, are you tired of eating baits from humans?",
      "Guess what, up there in the clouds, there's water! And I heard that the life there is waaay better ...",
      "This special manshing line catches humans. Tow a catch into the bay under the $ and I'll pay you in pearls.",
      "I will pay 4 pearls for regular folks, and I give a bonus for rich folks, but you'll have to use better baits for the rich. I also have baits to sell ...",
      "After you have a lot of pearls, you can buy the balloon from me, and go live in the clouds.",
      "Here, take the manshing line and give me some humans.",
    ],
  },
  "pt-BR": {
    subtitle: "A Vingança",
    controls: "Manshing. Use WASD para nadar, clique na areia ou no céu acima da praia e da estrada para lançar a linha e na fisgada para puxar. E para pegar ou soltar, Q perto do balcão. Leve a captura até a área com $ para vender automaticamente. Na tela de toque, toque na água para nadar, na areia ou no céu junto à praia para lançar, no aviso para puxar, na captura para pegar, na área ou no $ enquanto reboca para vender, ou no balcão para abrir a loja.",
    play: "Jogar", resume: "Retomar", reset: "Reiniciar", menu: "Menu", ok: "OK",
    close: "Fechar", tutorialTitle: "Tutorial", tutorialButton: "Tutorial", reveal: "Revelar", continue: "Continuar", enter: "Enter",
    tutorial: ["Clique na praia para lançar a isca", "Reboque a captura até a área com $ para vender automaticamente", "Compre novas iscas para pescar humanos mais saudáveis", "DICA: Se você fizer uma captura perfeita (pescar dentro da janela interna), ganha pérolas extras."],
    fullscreen: "Tela cheia", exitFullscreen: "Sair da tela cheia",
    rotateHint: "Gire o dispositivo para a posição horizontal para ampliar a tela.",
    hideToolbar: "Para ganhar espaço, abra o Menu da Página do Safari (aA em versões antigas) e escolha Ocultar Barra de Ferramentas, em Mais se necessário.",
    fullscreenUnavailable: "A tela cheia não está disponível nesta janela do navegador.",
    fullscreenFailed: "Não foi possível entrar em tela cheia. Você pode continuar jogando aqui.",
    exitFullscreenFailed: "Não foi possível sair da tela cheia. Use o controle de saída do navegador.",
    legend: [
      ["WASD", "Nadar"], ["Mouse", "Mirar na areia / céu"], ["Clique esquerdo", "Lançar / puxar"],
      ["E", "Pegar / soltar"], ["Reboque até $", "Venda automática"], ["Q", "Loja (no balcão)"],
    ],
    touchLegend: [
      ["Toque na água", "Nadar"], ["Toque areia / céu", "Lançar"], ["Toque no aviso", "Puxar"],
      ["Toque na captura", "Pegar"], ["Área ou $", "Rebocar e vender"], ["Toque no balcão", "Loja"],
    ],
    objective: ["Objetivo: Ir para as nuvens", "Compre o balão"],
    failure: "Tarde demais", blocked: "Solte a captura para lançar", drop: "Captura solta",
    critical: "Captura crítica", clickReel: "Clique para puxar", tapReel: "Toque para puxar",
    tapSell: "Toque na área ou no $", keyDrop: "E · Soltar", tapGrab: "Toque para pegar", keyGrab: "E · Pegar",
    tapShop: "Toque para abrir a loja", keyShop: "Q · Loja",
    shopkeeper: "Lojista", lineReward: "Linha de pescar humanos",
    shop: "Loja", baits: "Iscas", transport: "Transporte", balance: "Saldo",
    pearls: amount => amount + (amount === 1 ? " pérola" : " pérolas"),
    items: { hamburguer: "Hambúrguer", sneaker: "Tênis", brolex_watch: "Relógio Brolex", balloon: "Balão" },
    bought: "Já tem", buy: "Comprar", need: amount => "Faltam " + amount,
    victory: ["Na subida, uma gaivota te pegou", "e te comeu. Agora você está morto.", "Mas você ganhou o jogo!"],
    loadError: "Não foi possível carregar Manshing. Sirva o repositório por HTTP.",
    dialogue: [
      "Ei, peixe! Cansou de comer as iscas dos humanos?",
      "Sabia que tem água lá em cima, nas nuvens? Dizem que a vida lá é bem melhor...",
      "Fiz uma linha especial para pescar humanos. Reboque a captura até a área sob o $ e eu pago em pérolas.",
      "Pago 4 pérolas por pessoa comum e um bônus pelos ricos. Para fisgar os ricos, use iscas melhores. Também vendo iscas!",
      "Quando juntar muitas pérolas, compre meu balão e vá morar nas nuvens.",
      "Aqui está a linha de pesca. Traga alguns humanos!",
    ],
  },
  es: {
    subtitle: "La venganza",
    controls: "Manshing. Usa WASD para nadar, haz clic en la arena o en el cielo sobre la playa y la carretera para lanzar, y en el tirón para recoger el sedal. E para agarrar o soltar, Q cerca del mostrador. Lleva la captura a la zona con $ para venderla automáticamente. En pantalla táctil, toca el agua para nadar, la arena o el cielo junto a la playa para lanzar, el aviso para tirar, la captura para agarrarla, la zona o el $ mientras remolcas para vender, o el mostrador para abrir la tienda.",
    play: "Jugar", resume: "Reanudar", reset: "Reiniciar", menu: "Menú", ok: "OK",
    close: "Cerrar", tutorialTitle: "Tutorial", tutorialButton: "Tutorial", reveal: "Revelar", continue: "Continuar", enter: "Intro",
    tutorial: ["Haz clic en la playa para lanzar el cebo", "Remolca la captura a la zona con $ para venderla automáticamente", "Compra cebos nuevos para pescar humanos más sanos", "PISTA: Si haces una captura perfecta (pescas dentro de la ventana interior), obtienes perlas extra."],
    fullscreen: "Pantalla completa", exitFullscreen: "Salir de pantalla completa",
    rotateHint: "Gira el dispositivo a la posición horizontal para ampliar la vista.",
    hideToolbar: "Para ganar espacio, abre el Menú de página de Safari (aA en versiones anteriores) y elige Ocultar barra de herramientas, en Más si hace falta.",
    fullscreenUnavailable: "La pantalla completa no está disponible en esta ventana del navegador.",
    fullscreenFailed: "No se pudo activar la pantalla completa. Puedes seguir jugando aquí.",
    exitFullscreenFailed: "No se pudo salir de la pantalla completa. Usa el control de salida del navegador.",
    legend: [
      ["WASD", "Nadar"], ["Ratón", "Apuntar a arena / cielo"], ["Clic izquierdo", "Lanzar / tirar"],
      ["E", "Agarrar / soltar"], ["Remolca hasta $", "Venta automática"], ["Q", "Tienda (mostrador)"],
    ],
    touchLegend: [
      ["Toca el agua", "Nadar"], ["Toca arena / cielo", "Lanzar"], ["Toca el aviso", "Tirar"],
      ["Toca la captura", "Agarrar"], ["Zona o $", "Remolcar y vender"], ["Toca el puesto", "Tienda"],
    ],
    objective: ["Objetivo: Ir a las nubes", "Compra el globo"],
    failure: "Demasiado tarde", blocked: "Suelta la captura para lanzar", drop: "Captura liberada",
    critical: "Captura crítica", clickReel: "Haz clic para tirar", tapReel: "Toca para tirar",
    tapSell: "Toca la zona o el $", keyDrop: "E · Soltar", tapGrab: "Toca para agarrar", keyGrab: "E · Agarrar",
    tapShop: "Toca para comprar", keyShop: "Q · Tienda",
    shopkeeper: "Tendero", lineReward: "Sedal para pescar humanos",
    shop: "Tienda", baits: "Cebos", transport: "Transporte", balance: "Saldo",
    pearls: amount => amount + (amount === 1 ? " perla" : " perlas"),
    items: { hamburguer: "Hamburguesa", sneaker: "Zapatilla", brolex_watch: "Reloj Brolex", balloon: "Globo" },
    bought: "Comprado", buy: "Comprar", need: amount => "Faltan " + amount,
    victory: ["Mientras subías, una gaviota te atrapó", "y te comió. Ahora estás muerto.", "¡Pero ganaste el juego!"],
    loadError: "No se pudo cargar Manshing. Sirve el repositorio mediante HTTP.",
    dialogue: [
      "¡Eh, pez! ¿Te cansaste de comer el cebo de los humanos?",
      "¿Sabías que hay agua allá arriba, en las nubes? Dicen que la vida allí es mucho mejor...",
      "Hice un sedal especial para pescar humanos. Remolca la captura a la zona bajo el $ y te pagaré en perlas.",
      "Pago 4 perlas por persona común y un extra por los ricos. Para pescar ricos, usa mejores cebos. ¡También vendo cebos!",
      "Cuando juntes muchas perlas, compra mi globo y vete a vivir a las nubes.",
      "Aquí tienes el sedal. ¡Tráeme algunos humanos!",
    ],
  },
};
