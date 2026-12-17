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
    controls: "Manshing. WASD to swim, click sand to cast, click on tug to reel, E to grab or drop, Q near the counter. On touch, tap water to swim, sand to cast, the tug cue to reel, a catch to grab, the marked bay to sell, or the counter to shop.",
    play: "Play", resume: "Resume", reset: "Reset", menu: "Menu", ok: "OK",
    close: "Close", reveal: "Reveal", continue: "Continue", enter: "Enter",
    fullscreen: "Fullscreen", exitFullscreen: "Exit Fullscreen",
    rotateHint: "Rotate your device to landscape for a larger view.",
    hideToolbar: "For more room, open Safari's Page Menu (aA on older versions), then choose Hide Toolbar, under More if needed.",
    fullscreenUnavailable: "Fullscreen is unavailable in this browser window.",
    fullscreenFailed: "Couldn't enter fullscreen. You can keep playing here.",
    exitFullscreenFailed: "Couldn't exit fullscreen. Try your browser's exit control.",
    legend: [
      ["WASD", "Swim"], ["Mouse", "Aim at sand"], ["Left click", "Cast / reel"],
      ["E", "Grab / drop"], ["Q", "Shop (near counter)"],
    ],
    touchLegend: [
      ["Tap water", "Swim"], ["Tap sand", "Cast"], ["Tap tug cue", "Reel"],
      ["Tap catch / bay", "Grab / sell"], ["Tap counter", "Shop"],
    ],
    objective: ["Objective: Go to the clouds", "Buy the Balloon"],
    failure: "Too late", blocked: "Drop catch to cast", drop: "Dropped",
    critical: "Critical Catch", clickReel: "Click to reel", tapReel: "Tap to reel",
    sell: amount => "Sell human for $" + amount,
    tapSell: "Tap bay to sell", keyDrop: "E · Drop", tapGrab: "Tap to grab", keyGrab: "E · Grab",
    tapShop: "Tap to shop", keyShop: "Q · Shop",
    shopkeeper: "Shopkeeper", lineReward: "Manshing Line",
    shop: "Shop", baits: "Baits", transport: "Transport", balance: "Balance",
    pearls: amount => amount + " pearls",
    items: { hamburguer: "Hamburguer", sneaker: "Sneaker", brolex_watch: "Brolex Watch", balloon: "Balloon" },
    bought: "Bought", buy: "Buy", need: amount => "Need " + amount,
    victory: ["You're now a", "cloud citizen!"],
    loadError: "Could not load Manshing. Serve the repository over HTTP.",
    dialogue: [
      "Hey fish, are you tired of eating baits from humans?",
      "Guess what, up there in the clouds, there's water! And I heard that the life there is waaay better ...",
      "I created this special manshing line that you can use to catch humans. If you catch any, I can give you some pearls in exchange ...",
      "I will pay 4 pearls for regular folks, and I give a bonus for rich folks, but you'll have to use better baits for the rich. I also have baits to sell ...",
      "After you have a lot of pearls, you can buy the balloon from me, and go live in the clouds.",
      "Here, take the manshing line and give me some humans.",
    ],
  },
  "pt-BR": {
    subtitle: "A Vingança",
    controls: "Manshing. Use WASD para nadar, clique na areia para lançar a linha e na fisgada para puxar. E para pegar ou soltar, Q perto do balcão. Na tela de toque, toque na água para nadar, na areia para lançar, no aviso para puxar, na captura para pegar, na área marcada para vender ou no balcão para abrir a loja.",
    play: "Jogar", resume: "Retomar", reset: "Reiniciar", menu: "Menu", ok: "OK",
    close: "Fechar", reveal: "Revelar", continue: "Continuar", enter: "Enter",
    fullscreen: "Tela cheia", exitFullscreen: "Sair da tela cheia",
    rotateHint: "Gire o dispositivo para a posição horizontal para ampliar a tela.",
    hideToolbar: "Para ganhar espaço, abra o Menu da Página do Safari (aA em versões antigas) e escolha Ocultar Barra de Ferramentas, em Mais se necessário.",
    fullscreenUnavailable: "A tela cheia não está disponível nesta janela do navegador.",
    fullscreenFailed: "Não foi possível entrar em tela cheia. Você pode continuar jogando aqui.",
    exitFullscreenFailed: "Não foi possível sair da tela cheia. Use o controle de saída do navegador.",
    legend: [
      ["WASD", "Nadar"], ["Mouse", "Mirar na areia"], ["Clique esquerdo", "Lançar / puxar"],
      ["E", "Pegar / soltar"], ["Q", "Loja (no balcão)"],
    ],
    touchLegend: [
      ["Toque na água", "Nadar"], ["Toque na areia", "Lançar"], ["Toque no aviso", "Puxar"],
      ["Captura / área", "Pegar / vender"], ["Toque no balcão", "Loja"],
    ],
    objective: ["Objetivo: Ir para as nuvens", "Compre o balão"],
    failure: "Tarde demais", blocked: "Solte a captura para lançar", drop: "Captura solta",
    critical: "Captura crítica", clickReel: "Clique para puxar", tapReel: "Toque para puxar",
    sell: amount => "Venda por " + amount + " pérolas",
    tapSell: "Toque na área de venda", keyDrop: "E · Soltar", tapGrab: "Toque para pegar", keyGrab: "E · Pegar",
    tapShop: "Toque para abrir a loja", keyShop: "Q · Loja",
    shopkeeper: "Lojista", lineReward: "Linha de pescar humanos",
    shop: "Loja", baits: "Iscas", transport: "Transporte", balance: "Saldo",
    pearls: amount => amount + (amount === 1 ? " pérola" : " pérolas"),
    items: { hamburguer: "Hambúrguer", sneaker: "Tênis", brolex_watch: "Relógio Brolex", balloon: "Balão" },
    bought: "Já tem", buy: "Comprar", need: amount => "Faltam " + amount,
    victory: ["Você agora mora", "nas nuvens!"],
    loadError: "Não foi possível carregar Manshing. Sirva o repositório por HTTP.",
    dialogue: [
      "Ei, peixe! Cansou de comer as iscas dos humanos?",
      "Sabia que tem água lá em cima, nas nuvens? Dizem que a vida lá é bem melhor...",
      "Fiz uma linha especial para pescar humanos. Se você pegar algum, troco a captura por pérolas.",
      "Pago 4 pérolas por pessoa comum e um bônus pelos ricos. Para fisgar os ricos, use iscas melhores. Também vendo iscas!",
      "Quando juntar muitas pérolas, compre meu balão e vá morar nas nuvens.",
      "Aqui está a linha de pesca. Traga alguns humanos!",
    ],
  },
  es: {
    subtitle: "La venganza",
    controls: "Manshing. Usa WASD para nadar, haz clic en la arena para lanzar y en el tirón para recoger el sedal. E para agarrar o soltar, Q cerca del mostrador. En pantalla táctil, toca el agua para nadar, la arena para lanzar, el aviso para tirar, la captura para agarrarla, la zona marcada para vender o el mostrador para abrir la tienda.",
    play: "Jugar", resume: "Reanudar", reset: "Reiniciar", menu: "Menú", ok: "OK",
    close: "Cerrar", reveal: "Revelar", continue: "Continuar", enter: "Intro",
    fullscreen: "Pantalla completa", exitFullscreen: "Salir de pantalla completa",
    rotateHint: "Gira el dispositivo a la posición horizontal para ampliar la vista.",
    hideToolbar: "Para ganar espacio, abre el Menú de página de Safari (aA en versiones anteriores) y elige Ocultar barra de herramientas, en Más si hace falta.",
    fullscreenUnavailable: "La pantalla completa no está disponible en esta ventana del navegador.",
    fullscreenFailed: "No se pudo activar la pantalla completa. Puedes seguir jugando aquí.",
    exitFullscreenFailed: "No se pudo salir de la pantalla completa. Usa el control de salida del navegador.",
    legend: [
      ["WASD", "Nadar"], ["Ratón", "Apuntar a la arena"], ["Clic izquierdo", "Lanzar / tirar"],
      ["E", "Agarrar / soltar"], ["Q", "Tienda (mostrador)"],
    ],
    touchLegend: [
      ["Toca el agua", "Nadar"], ["Toca la arena", "Lanzar"], ["Toca el aviso", "Tirar"],
      ["Captura / zona", "Agarrar / vender"], ["Toca el puesto", "Tienda"],
    ],
    objective: ["Objetivo: Ir a las nubes", "Compra el globo"],
    failure: "Demasiado tarde", blocked: "Suelta la captura para lanzar", drop: "Captura liberada",
    critical: "Captura crítica", clickReel: "Haz clic para tirar", tapReel: "Toca para tirar",
    sell: amount => "Vende por " + amount + " perlas",
    tapSell: "Toca la zona de venta", keyDrop: "E · Soltar", tapGrab: "Toca para agarrar", keyGrab: "E · Agarrar",
    tapShop: "Toca para comprar", keyShop: "Q · Tienda",
    shopkeeper: "Tendero", lineReward: "Sedal para pescar humanos",
    shop: "Tienda", baits: "Cebos", transport: "Transporte", balance: "Saldo",
    pearls: amount => amount + (amount === 1 ? " perla" : " perlas"),
    items: { hamburguer: "Hamburguesa", sneaker: "Zapatilla", brolex_watch: "Reloj Brolex", balloon: "Globo" },
    bought: "Comprado", buy: "Comprar", need: amount => "Faltan " + amount,
    victory: ["¡Ya vives en", "las nubes!"],
    loadError: "No se pudo cargar Manshing. Sirve el repositorio mediante HTTP.",
    dialogue: [
      "¡Eh, pez! ¿Te cansaste de comer el cebo de los humanos?",
      "¿Sabías que hay agua allá arriba, en las nubes? Dicen que la vida allí es mucho mejor...",
      "Hice un sedal especial para pescar humanos. Si pescas alguno, te daré perlas a cambio.",
      "Pago 4 perlas por persona común y un extra por los ricos. Para pescar ricos, usa mejores cebos. ¡También vendo cebos!",
      "Cuando juntes muchas perlas, compra mi globo y vete a vivir a las nubes.",
      "Aquí tienes el sedal. ¡Tráeme algunos humanos!",
    ],
  },
};
