(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const workspace = $('#workspace');
  const physicsStudio = $('#engineering-lab');
  workspace.insertBefore($('.explain-grid'), physicsStudio);
  workspace.insertBefore($('#ocr-lab'), physicsStudio);
  const input = $('#function-input');
  const editor = $('#function-editor');
  const chart = $('#function-chart');
  const networkCanvas = $('#network-canvas');
  const queryExpression = new URLSearchParams(window.location.search).get('f');
  if (queryExpression) input.value = queryExpression;
  editor.textContent = input.value;
  const state = {
    expression: input.value,
    units: 24,
    epochs: 400,
    activation: 'tanh',
    decay: 0.001,
    learningRate: 1,
    model: null,
    target: null,
    targetFn: null,
    samples: 161,
    range: [-1, 1],
    viewCenter: 0,
    viewHalf: 1,
    cursorX: 0,
    seed: 42
  };
  const translations = {
    en: {
      networkFormulaAria:'Neural network approximation formula', proofFormulaAria:'For every positive epsilon, there exist hidden units and weights such that the maximum error is less than epsilon',
      pageTitle:'The Universal Approximator', brandEyebrow:'MATH FORGE / 01', brandTitle:'THE UNIVERSAL APPROXIMATOR', heroEyebrow:"INTERACTIVE NEURAL NETWORK DEMO", heroTitleOne:"Pick a function.", heroTitleTwo:"The network will approximate it.", heroLead:"Choose a target function and the number of hidden neurons, train the network, and check the error at any point.", theoremIndex:'01 / THEOREM', theoremTitle:"One hidden layer is enough", theoremText:"A network with one hidden layer can approximate any continuous function on a closed interval as closely as you like, provided it has enough neurons.", specifyEyebrow:'A / SPECIFY', chooseFunction:'Choose your function', targetExpression:'Target expression', expressionHelp:'Use x ∈ [−1, 1]. Functions: sin, cos, tan, exp, log, abs, sqrt.', presetAria:'Example target functions', presetWave:'TRIGONOMETRIC', presetCubic:'CUBIC POLYNOMIAL', presetBump:'GAUSSIAN', presetKink:'ABSOLUTE-VALUE CUSP', keyboardAria:'Function editor keyboard', clear:'CLEAR', capacityEyebrow:'B / CAPACITY', shapeNetwork:'Shape the network', hiddenUnits:'Hidden units', coarse:'4 · coarse', dense:'64 · dense', activation:'Activation', weightDecay:'Weight decay', light:'light', balanced:'balanced', strong:'strong', fitNetwork:"TRAIN NETWORK", keyboardHint:"Tip: press <kbd>Space</kbd> to retrain or <kbd>R</kbd> to change the initial weights.", liveReadout:'LIVE READOUT', approximationTitle:'Approximation in function space', targetLegend:'target f(x)', networkLegend:'network f̂(x)', chartAria:'Chart comparing the target function and neural network approximation', outputAxis:'OUTPUT', inputAxis:'INPUT x', chartNote:'compact domain · 161 evaluation points', metricsAria:'Approximation metrics', rmseCaption:'root mean square error', maxError:'MAX ERROR', maxErrorCaption:'worst point on domain', parameters:'PARAMETERS', parametersCaption:'learned coefficients', fitQuality:'FIT QUALITY', ready:'READY', pressFit:"press “Train network” to begin", internalMechanism:'INTERNAL MECHANISM', fromInput:'From input to approximation', networkAria:'Diagram of the one hidden layer neural network', networkCaption:'line opacity = learned output weight · hover a neuron to inspect its parameters', mathView:'THE MATHEMATICAL VIEW', theoremExplainerOne:"What the theorem", theoremExplainerTwo:"says.", mathIntroOne:'A continuous function has no jumps: if you move x a little, the output moves a little too. We look only at the compact interval [−1, 1], so the problem has a clear, bounded stage.', mathIntroTwo:"Each hidden neuron computes a simple nonlinear function. The output layer multiplies these by weights and adds them up. The theorem says a suitable combination exists; training searches for it.", promiseTitle:"Approximation guarantee", promiseText:'In plain language: choose an accuracy bar ε, then a wide-enough network exists that stays below that error across the entire interval.', walkthroughEyebrow:"THE FORMULA", walkthroughText:"G(x) is the network output. Each neuron computes σ(yⱼᵀx + θⱼ), and the weight αⱼ sets how much it contributes.", conceptOneTitle:"Nonlinearity makes curves possible", conceptOneText:"Without a nonlinear activation, any number of layers still gives a straight line. With it, the network can model curves.", conceptTwoTitle:"More neurons, more detail", conceptTwoText:"Each neuron adds one more simple function to combine. More neurons let the model represent more complex shapes, but don’t guarantee better training.", conceptThreeTitle:'Approximate, never memorize', conceptThreeText:"A small error at the training points doesn’t guarantee a good fit between them. Use the chart to check the whole interval.", conceptFourTitle:"ε is the allowed error", conceptFourText:"You choose how accurate the fit must be. A smaller ε may require more neurons and make training harder.", footerTitle:'THE UNIVERSAL APPROXIMATOR', footerMade:'BUILT FOR CURIOSITY · 2026', footerTag:'CONTINUITY IS A SUPERPOWER', canvasInput:'INPUT', canvasHidden:'HIDDEN LAYER', canvasOutput:'OUTPUT', neuron:'neuron', excellent:'EXCELLENT', good:'GOOD', learning:'LEARNING', coarseQuality:'COARSE', denseApproximation:'dense approximation', fitComplete:'{units} units · refit complete', checkInput:'CHECK INPUT', finiteError:'The expression must stay finite on [−1, 1].'
    },
    uk: {
      networkFormulaAria:'Формула наближення нейронною мережею', proofFormulaAria:'Для кожного додатного епсилон існують нейрони та ваги, для яких максимальна похибка менша за епсилон',
      pageTitle:'Універсальний апроксиматор', brandEyebrow:'MATH FORGE / 01', brandTitle:'УНІВЕРСАЛЬНИЙ АПРОКСИМАТОР', heroEyebrow:"ІНТЕРАКТИВНА ДЕМОНСТРАЦІЯ НЕЙРОМЕРЕЖІ", heroTitleOne:"Оберіть функцію.", heroTitleTwo:"Нейромережа її наблизить.", heroLead:"Задайте цільову функцію та кількість прихованих нейронів, навчіть мережу й перевірте похибку в будь-якій точці.", theoremIndex:'01 / ТЕОРЕМА', theoremTitle:'Щільність, а не магія.', theoremText:'Мережа прямого поширення з нелінійною активацією може наблизити будь-яку неперервну функцію на компактному відрізку з довільною точністю — якщо прихований шар достатньо широкий.', specifyEyebrow:'A / ЗАДАЙТЕ', chooseFunction:'Оберіть функцію', targetExpression:'Цільовий вираз', expressionHelp:'Використовуйте x ∈ [−1, 1]. Функції: sin, cos, tan, exp, log, abs, sqrt.', presetAria:'Приклади цільових функцій', presetWave:'ТРИГОНОМЕТРИЧНА', presetCubic:'КУБІЧНИЙ ПОЛІНОМ', presetBump:'ГАУСОВА', presetKink:'КУСПА З МОДУЛЕМ', keyboardAria:'Клавіатура редактора функцій', clear:'ОЧИСТИТИ', capacityEyebrow:'B / МІСТКІСТЬ', shapeNetwork:'Налаштуйте мережу', hiddenUnits:'Приховані нейрони', coarse:'4 · грубо', dense:'64 · щільно', activation:'Активація', weightDecay:'Регуляризація ваг', light:'слабка', balanced:'збалансована', strong:'сильна', fitNetwork:'НАВЧИТИ МЕРЕЖУ', keyboardHint:'Порада: натисніть <kbd>Space</kbd>, щоб перенавчити · <kbd>R</kbd>, щоб змінити приховані ваги', liveReadout:'ЖИВИЙ РЕЗУЛЬТАТ', approximationTitle:'Наближення у просторі функцій', targetLegend:'цільова f(x)', networkLegend:'мережева f̂(x)', chartAria:'Графік порівнює цільову функцію та наближення нейронної мережі', outputAxis:'ВИХІД', inputAxis:'ВХІД x', chartNote:'компактний відрізок · 161 точка', metricsAria:'Метрики наближення', rmseCaption:'середньоквадратична похибка', maxError:'МАКС. ПОХИБКА', maxErrorCaption:'найгірша точка відрізка', parameters:'ПАРАМЕТРИ', parametersCaption:'вивчені коефіцієнти', fitQuality:'ЯКІСТЬ', ready:'ГОТОВО', pressFit:"Натисніть «Навчити мережу», щоб почати", internalMechanism:'ВНУТРІШНІЙ МЕХАНІЗМ', fromInput:'Від входу до наближення', networkAria:'Діаграма нейронної мережі з одним прихованим шаром', networkCaption:'прозорість лінії = вивчена вихідна вага · наведіть на нейрон, щоб побачити параметри', mathView:'МАТЕМАТИЧНИЙ ПОГЛЯД', theoremExplainerOne:"Що стверджує", theoremExplainerTwo:"теорема.", mathIntroOne:'Неперервна функція не має стрибків: якщо трохи змінити x, вихід теж зміниться трохи. Ми працюємо лише на компактному відрізку [−1, 1], тож задача має чітку, обмежену сцену.', mathIntroTwo:"Кожен прихований нейрон обчислює просту нелінійну функцію. Вихідний шар множить ці значення на ваги й додає. Теорема стверджує, що потрібна комбінація існує, а навчання її шукає.", promiseTitle:'Обіцянка наближення', promiseText:'Простими словами: оберіть допустиму похибку ε — і знайдеться достатньо широка мережа, яка не перевищить її на всьому відрізку.', walkthroughEyebrow:"ЩО ОЗНАЧАЄ ФОРМУЛА", walkthroughText:"G(x) — вихід мережі. Кожен нейрон обчислює σ(yⱼᵀx + θⱼ), а вага αⱼ визначає його внесок у результат.", conceptOneTitle:"Нелінійність дає змогу будувати криві", conceptOneText:"Без нелінійної функції активації мережа з будь-якою кількістю шарів дає лише пряму лінію. З нею вона може відтворювати криві.", conceptTwoTitle:"Більше нейронів — більше деталей", conceptTwoText:"Кожен нейрон додає ще одну просту функцію. Що їх більше, то складніші форми може відтворити модель, хоча це не гарантує кращого навчання.", conceptThreeTitle:'Наближаємо, а не зазубрюємо', conceptThreeText:"Мала похибка в точках навчання ще не означає, що між ними наближення теж добре. Перевіряйте за графіком увесь відрізок.", conceptFourTitle:"ε — допустима похибка", conceptFourText:"Ви самі задаєте потрібну точність. Що менше ε, то більше нейронів може знадобитися і то складніше навчання.", footerTitle:'УНІВЕРСАЛЬНИЙ АПРОКСИМАТОР', footerMade:'СТВОРЕНО З ЦІКАВОСТІ · 2026', footerTag:'НЕПЕРЕРВНІСТЬ — ЦЕ СИЛА', canvasInput:'ВХІД', canvasHidden:'ПРИХОВАНИЙ ШАР', canvasOutput:'ВИХІД', neuron:'нейрон', excellent:'ВІДМІННО', good:'ДОБРЕ', learning:'НАВЧАЄТЬСЯ',             coarseQuality:'НЕТОЧНО', denseApproximation:'щільне наближення', fitComplete:'{units} нейронів · перенавчання завершено', checkInput:'ПЕРЕВІРТЕ ВВІД', finiteError:'Вираз має залишатися скінченним на [−1, 1].'
    }
  };
  Object.assign(translations.en, {
    expressionHelp:'Work on x ∈ [−1, 1]. Available continuous-function building blocks: sin, cos, tan, sinh, cosh, tanh, asin, acos, atan, exp, log, ln, log10, abs, sqrt, cbrt, sigmoid, min, max.',
    fitComplete:'{units} units · {epochs} training passes complete', epochs:'Training passes', quick:'50 · quick', careful:'1200 · careful', epochsHelp:"The output weights are fitted first; the epochs then fine-tune all weights.", keyboardTabsAria:'Keyboard pages', keyboardCommon:'COMMON', keyboardAdvanced:'ADVANCED', keyboardSymbols:'SYMBOLS', advancedKeyboardNote:'min and max take two arguments, e.g. min(x, 0).', symbolsKeyboardNote:'The power key opens a superscript; the next operator closes it.', graphControlsAria:'Graph controls', panLeftAria:'Move graph left', panRightAria:'Move graph right', zoomInAria:'Zoom in', zoomOutAria:'Zoom out', resetView:'RESET', pointInspector:'POINT INSPECTOR', chartNote:'compact domain · 161 evaluation points · hover or drag to inspect'
  });
  Object.assign(translations.uk, {
    pageTitle:'Універсальний апроксиматор', heroEyebrow:"ІНТЕРАКТИВНА ДЕМОНСТРАЦІЯ НЕЙРОМЕРЕЖІ", heroTitleOne:"Оберіть функцію.", heroTitleTwo:"Нейромережа її наблизить.", heroLead:"Задайте цільову функцію та кількість прихованих нейронів, навчіть мережу й перевірте похибку в будь-якій точці.", theoremIndex:'01 / ТЕОРЕМА', theoremTitle:'Не магія, а щільність.', theoremText:'Нейронна мережа прямого поширення з нелінійною функцією активації може з довільною точністю наблизити будь-яку неперервну функцію на компактному відрізку, якщо прихований шар має достатню ширину.', specifyEyebrow:'A / ЗАДАЙТЕ', chooseFunction:'Оберіть функцію', targetExpression:'Вираз цільової функції', expressionHelp:'Працюємо на x ∈ [−1, 1]. Доступні будівельні блоки неперервних функцій: sin, cos, tan, sinh, cosh, tanh, asin, acos, atan, exp, log, ln, log10, abs, sqrt, cbrt, sigmoid, min, max.', presetAria:'Приклади цільових функцій', presetWave:'ТРИГОНОМЕТРИЧНА', presetCubic:'КУБІЧНИЙ ПОЛІНОМ', presetBump:'ГАУСОВА', presetKink:'КУСПА З МОДУЛЕМ', keyboardAria:'Клавіатура редактора функцій', clear:'ОЧИСТИТИ', capacityEyebrow:'B / МІСТКІСТЬ', shapeNetwork:'Налаштуйте мережу', hiddenUnits:'Приховані нейрони', coarse:'4 · грубо', dense:'64 · детально', activation:'Функція активації', weightDecay:'Штраф за великі ваги', light:'слабкий', balanced:'збалансований', strong:'сильний', fitNetwork:'НАВЧИТИ МЕРЕЖУ', keyboardHint:'Порада: натисніть <kbd>Space</kbd>, щоб повторити навчання, або <kbd>R</kbd>, щоб змінити початкові параметри.', liveReadout:'ПОТОЧНИЙ РЕЗУЛЬТАТ', approximationTitle:'Наближення у просторі функцій', targetLegend:'цільова f(x)', networkLegend:'мережева f̂(x)', chartAria:'Графік порівнює цільову функцію з наближенням нейронної мережі', outputAxis:'ВИХІД', inputAxis:'ВХІД x', chartNote:'компактний відрізок · 161 точка для перевірки · наведіть курсор або перетягніть графік', metricsAria:'Метрики наближення', rmseCaption:'середньоквадратична похибка', maxError:'НАЙБІЛЬША ПОХИБКА', maxErrorCaption:'найгірша точка на відрізку', parameters:'ПАРАМЕТРИ', parametersCaption:'вивчені коефіцієнти', fitQuality:'ЯКІСТЬ НАБЛИЖЕННЯ', ready:'ГОТОВО', pressFit:"Натисніть «Навчити мережу», щоб почати", internalMechanism:'ЯК ПРАЦЮЄ МЕРЕЖА', fromInput:'Від входу до наближення', networkAria:'Діаграма нейронної мережі з одним прихованим шаром', networkCaption:'прозорість лінії відповідає вихідній вазі · наведіть на нейрон, щоб побачити параметри', mathView:'МАТЕМАТИЧНИЙ ПОГЛЯД', theoremExplainerOne:"Що стверджує", theoremExplainerTwo:"теорема.", mathIntroOne:'Неперервна функція не має стрибків: якщо трохи змінити x, значення функції теж зміниться трохи. Ми розглядаємо компактний відрізок [−1, 1], тому задача має чіткі межі.', mathIntroTwo:"Кожен прихований нейрон обчислює просту нелінійну функцію. Вихідний шар множить ці значення на ваги й додає. Теорема стверджує, що потрібна комбінація існує, а навчання її шукає.", promiseTitle:'Гарантія наближення', promiseText:'Простими словами: оберіть допустиму похибку ε — і знайдеться достатньо широка мережа, яка не перевищить її на всьому відрізку.', walkthroughEyebrow:"ЩО ОЗНАЧАЄ ФОРМУЛА", walkthroughText:"G(x) — вихід мережі. Кожен нейрон обчислює σ(yⱼᵀx + θⱼ), а вага αⱼ визначає його внесок у результат.", conceptOneTitle:"Нелінійність дає змогу будувати криві", conceptOneText:"Без нелінійної функції активації мережа з будь-якою кількістю шарів дає лише пряму лінію. З нею вона може відтворювати криві.", conceptTwoTitle:"Більше нейронів — більше деталей", conceptTwoText:"Кожен нейрон додає ще одну просту функцію. Що їх більше, то складніші форми може відтворити модель, хоча це не гарантує кращого навчання.", conceptThreeTitle:'Наближаємо, а не запам’ятовуємо', conceptThreeText:"Мала похибка в точках навчання ще не означає, що між ними наближення теж добре. Перевіряйте за графіком увесь відрізок.", conceptFourTitle:"ε — допустима похибка", conceptFourText:"Ви самі задаєте потрібну точність. Що менше ε, то більше нейронів може знадобитися і то складніше навчання.", footerTitle:'УНІВЕРСАЛЬНИЙ АПРОКСИМАТОР', footerMade:'СТВОРЕНО З ЦІКАВОСТІ · 2026', footerTag:'НЕПЕРЕРВНІСТЬ — ЦЕ СИЛА', canvasInput:'ВХІД', canvasHidden:'ПРИХОВАНИЙ ШАР', canvasOutput:'ВИХІД', neuron:'нейрон', excellent:'ВІДМІННО', good:'ДОБРЕ', learning:'НАВЧАЄТЬСЯ', coarseQuality:'ГРУБО', denseApproximation:'точне наближення', fitComplete:'{units} нейронів · {epochs} проходів навчання завершено', epochs:'Кількість проходів', quick:'50 · швидко', careful:'1200 · ретельно', epochsHelp:"Спочатку підбираються вихідні ваги, а потім протягом заданих епох уточнюються всі.", checkInput:'ПЕРЕВІРТЕ ВВІД', finiteError:'Вираз має залишатися скінченним на всьому відрізку [−1, 1].', keyboardTabsAria:'Сторінки клавіатури', keyboardCommon:'ОСНОВНІ', keyboardAdvanced:'РОЗШИРЕНІ', keyboardSymbols:'СИМВОЛИ', advancedKeyboardNote:'min і max приймають два аргументи, наприклад min(x, 0).', symbolsKeyboardNote:'Кнопка степеня відкриває верхній індекс; наступний оператор завершує його.', graphControlsAria:'Керування графіком', panLeftAria:'Перемістити графік ліворуч', panRightAria:'Перемістити графік праворуч', zoomInAria:'Збільшити масштаб', zoomOutAria:'Зменшити масштаб', resetView:'СКИНУТИ', pointInspector:'ТОЧКА НА ГРАФІКУ'
  });
  Object.assign(translations.en, {
    heroLead: "Choose a target function and the number of hidden neurons, train the network, and check the error at any point.",
    theoremTitle: "One hidden layer is enough",
    theoremText: "A network with one hidden layer can approximate any continuous function on a closed interval as closely as you like, provided it has enough neurons.",
    chooseFunction: 'Choose a target function',
    shapeNetwork: 'Tune the network',
    mathIntroOne: 'A continuous function has no sudden jumps: nudge x a little, and the output moves a little too. We work on the closed interval [−1, 1], which keeps the experiment focused and measurable.',
    mathIntroTwo: "Each hidden neuron computes a simple nonlinear function. The output layer multiplies these by weights and adds them up. The theorem says a suitable combination exists; training searches for it.",
    promiseText: 'In other words, pick an error limit ε. With enough hidden units, the network can stay within that limit across the whole interval.',
    epochs: 'Epochs'
  });
  Object.assign(translations.uk, {
    heroLead: "Задайте цільову функцію та кількість прихованих нейронів, навчіть мережу й перевірте похибку в будь-якій точці.",
    theoremTitle: 'Обіцянка, а не магія.',
    theoremText: 'Якщо використати нелінійну активацію та достатньо прихованих нейронів, мережа може як завгодно близько наблизити будь-яку неперервну функцію на замкненому обмеженому відрізку.',
    chooseFunction: 'Оберіть цільову функцію',
    shapeNetwork: 'Налаштуйте мережу',
    mathIntroOne: 'Неперервна функція не має раптових стрибків: трохи змініть x — і значення функції теж зміниться трохи. Ми працюємо на замкненому відрізку [−1, 1], тому експеримент має чіткі межі й вимірюваний результат.',
    mathIntroTwo: "Кожен прихований нейрон обчислює просту нелінійну функцію. Вихідний шар множить ці значення на ваги й додає. Теорема стверджує, що потрібна комбінація існує, а навчання її шукає.",
    promiseText: 'Інакше кажучи, задайте допустиму похибку ε. Якщо прихованих нейронів достатньо, мережа залишатиметься в межах цієї похибки на всьому відрізку.',
    epochs: 'Епохи навчання'
  });
  translations.en.proofFormulaAria = 'For every x in I sub n, the pointwise error |G(x) − f(x)| is less than epsilon';
  translations.uk.proofFormulaAria = 'Для кожного x ∈ Iₙ поточкова похибка |G(x) − f(x)| менша за епсилон';
  translations.en.epochsHelp = "The output weights are fitted first; the epochs then fine-tune all weights.";
  translations.uk.epochsHelp = "Спочатку підбираються вихідні ваги, а потім протягом заданих епох уточнюються всі.";
  translations.en.targetExpressionAria='Target expression f(x)';
  translations.uk.targetExpressionAria='Вираз цільової функції f(x)';

  // Keep the interface explanatory, but use short, direct wording in both
  // languages. These final values intentionally replace the older, more
  // figurative labels above.
  Object.assign(translations.en, {
    networkFormulaAria: 'One-hidden-layer neural network formula',
    heroEyebrow: "INTERACTIVE NEURAL NETWORK DEMO",
    heroTitleOne: "Pick a function.",
    heroTitleTwo: "The network will approximate it.",
    heroLead: "Choose a target function and the number of hidden neurons, train the network, and check the error at any point.",
    theoremTitle: "One hidden layer is enough",
    theoremText: "A network with one hidden layer can approximate any continuous function on a closed interval as closely as you like, provided it has enough neurons.",
    specifyEyebrow: 'A / TARGET',
    chooseFunction: 'Choose a function',
    targetExpression: 'Target function',
    expressionHelp: 'Use x ∈ [−1, 1]. Available functions include sin, cos, tan, exp, log, abs, sqrt, and more.',
    capacityEyebrow: 'B / NETWORK',
    shapeNetwork: 'Set the network',
    coarse: '4 · fewer',
    dense: '64 · more',
    activation: 'Activation function',
    light: 'low',
    balanced: 'medium',
    strong: 'high',
    fitNetwork: "TRAIN NETWORK",
    keyboardHint: "Tip: press <kbd>Space</kbd> to retrain or <kbd>R</kbd> to change the initial weights.",
    closedInterval: 'closed interval',
    anyErrorLimit: 'any error limit',
    enoughUnits: 'enough hidden units',
    liveReadout: 'RESULT',
    approximationTitle: 'Target and network output',
    networkLegend: 'network G(x)',
    chartNote: '161 points · hover or drag to inspect',
    internalMechanism: 'NETWORK',
    fromInput: 'How the network is built',
    networkCaption: 'Line opacity shows the output weight · hover a neuron to inspect it',
    mathView: 'THE THEOREM',
    theoremExplainerOne: "What the theorem",
    theoremExplainerTwo: "says.",
    mathIntroOne: 'A continuous function changes without jumps. Here we use the interval [−1, 1], so the input range is fixed.',
    mathIntroTwo: "Each hidden neuron computes a simple nonlinear function. The output layer multiplies these by weights and adds them up. The theorem says a suitable combination exists; training searches for it.",
    promiseTitle: "Approximation guarantee",
    promiseText: 'For any error limit ε > 0, there is a network wide enough to stay within that limit on the whole interval.',
    walkthroughEyebrow: "THE FORMULA",
    walkthroughText: "G(x) is the network output. Each neuron computes σ(yⱼᵀx + θⱼ), and the weight αⱼ sets how much it contributes.",
    conceptOneTitle: "Nonlinearity makes curves possible",
    conceptOneText: "Without a nonlinear activation, any number of layers still gives a straight line. With it, the network can model curves.",
    conceptTwoTitle: "More neurons, more detail",
    conceptTwoText: "Each neuron adds one more simple function to combine. More neurons let the model represent more complex shapes, but don’t guarantee better training.",
    conceptThreeTitle: 'The goal is a good fit',
    conceptThreeText: "A small error at the training points doesn’t guarantee a good fit between them. Use the chart to check the whole interval.",
    conceptFourTitle: "ε is the allowed error",
    conceptFourText: "You choose how accurate the fit must be. A smaller ε may require more neurons and make training harder.",
    footerMade: '2026',
    canvasHidden: 'HIDDEN LAYER'
  });
  Object.assign(translations.uk, {
    networkFormulaAria: 'Формула нейронної мережі з одним прихованим шаром',
    heroEyebrow: "ІНТЕРАКТИВНА ДЕМОНСТРАЦІЯ НЕЙРОМЕРЕЖІ",
    heroTitleOne: "Оберіть функцію.",
    heroTitleTwo: "Нейромережа її наблизить.",
    heroLead: "Задайте цільову функцію та кількість прихованих нейронів, навчіть мережу й перевірте похибку в будь-якій точці.",
    theoremTitle: 'Що стверджує теорема',
    theoremText: 'Нейронна мережа з нелінійною функцією активації може наблизити будь-яку неперервну функцію на замкненому відрізку, якщо має достатньо прихованих нейронів.',
    specifyEyebrow: 'A / ЦІЛЬ',
    chooseFunction: 'Оберіть функцію',
    targetExpression: 'Цільова функція',
    expressionHelp: 'Працюємо на x ∈ [−1, 1]. Доступні sin, cos, tan, exp, log, abs, sqrt та інші функції.',
    capacityEyebrow: 'B / МЕРЕЖА',
    shapeNetwork: 'Налаштуйте мережу',
    coarse: '4 · менше',
    dense: '64 · більше',
    activation: 'Функція активації',
    light: 'низька',
    balanced: 'середня',
    strong: 'висока',
    fitNetwork: 'НАВЧИТИ МЕРЕЖУ',
    keyboardHint: '',
    closedInterval: 'замкнений відрізок',
    anyErrorLimit: 'будь-яка межа похибки',
    enoughUnits: 'достатньо прихованих нейронів',
    liveReadout: 'РЕЗУЛЬТАТ',
    approximationTitle: 'Цільова функція та результат мережі',
    networkLegend: 'мережа G(x)',
    chartNote: '161 точка · наведіть курсор або перетягніть графік',
    internalMechanism: 'МЕРЕЖА',
    fromInput: 'Як побудована мережа',
    networkCaption: 'Прозорість лінії показує вихідну вагу · наведіть курсор на нейрон',
    mathView: 'ТЕОРЕМА',
    theoremExplainerOne: "Що стверджує",
    theoremExplainerTwo: "теорема.",
    mathIntroOne: 'Неперервна функція змінюється без стрибків. Тут ми працюємо на відрізку [−1, 1], тому діапазон входу фіксований.',
    mathIntroTwo: "Кожен прихований нейрон обчислює просту нелінійну функцію. Вихідний шар множить ці значення на ваги й додає. Теорема стверджує, що потрібна комбінація існує, а навчання її шукає.",
    promiseTitle: 'Гарантія наближення',
    promiseText: 'Для будь-якої допустимої похибки ε > 0 існує достатньо широка мережа, яка не виходить за цю похибку на всьому відрізку.',
    walkthroughEyebrow: "ЩО ОЗНАЧАЄ ФОРМУЛА",
    walkthroughText: "G(x) — вихід мережі. Кожен нейрон обчислює σ(yⱼᵀx + θⱼ), а вага αⱼ визначає його внесок у результат.",
    conceptOneTitle: "Нелінійність дає змогу будувати криві",
    conceptOneText: "Без нелінійної функції активації мережа з будь-якою кількістю шарів дає лише пряму лінію. З нею вона може відтворювати криві.",
    conceptTwoTitle: "Більше нейронів — більше деталей",
    conceptTwoText: "Кожен нейрон додає ще одну просту функцію. Що їх більше, то складніші форми може відтворити модель, хоча це не гарантує кращого навчання.",
    conceptThreeTitle: 'Мета — добре наближення',
    conceptThreeText: "Мала похибка в точках навчання ще не означає, що між ними наближення теж добре. Перевіряйте за графіком увесь відрізок.",
    conceptFourTitle: "ε — допустима похибка",
    conceptFourText: "Ви самі задаєте потрібну точність. Що менше ε, то більше нейронів може знадобитися і то складніше навчання.",
    footerMade: '2026',
    canvasHidden: 'ПРИХОВАНИЙ ШАР'
  });
  Object.assign(translations.en, {
    learningRate:'Learning-rate multiplier',samplePoints:'Training points',randomSeed:'Random seed',recommendedRate:'1× · recommended',recommendedSamples:'161 · recommended',
    engineeringLead:"A PINN is trained on both measurements and a physical equation. This helps it recover unknown fields and parameters from sparse or noisy data.",heatTab:'03 · INVERSE PINN',
    pinnEyebrow:"PHYSICS-INFORMED NEURAL NETWORK",pinnTitle:'Infer physics from observations',pinnDescription:'Fit a neural field to measured u(x,t) values while constraining it with a known PDE. Viscous Burgers is the recommended inverse benchmark: unlike full Navier–Stokes, it is compact enough to train and validate in this demo.',
    pinnProblem:'Physics problem',pinnDataSource:'Training data',pinnBuiltin:'Built-in benchmark',pinnUpload:'Upload CSV',pinnTrainingFile:'Training CSV',pinnValidationFile:'Validation CSV (optional)',pinnValidationSplit:'Validation reserve',pinnWidth:'Hidden units',pinnEpochs:'Training epochs',pinnLearningRate:'Learning rate',recommendedTwenty:'20% · recommended',pinnRecommendedProblem:'Burgers · recommended',pinnRecommendedWidth:'32 · recommended',pinnRecommendedEpochs:'1200 · recommended',pinnRecommendedRate:'0.008 · recommended',pinnRecommendedActivation:'tanh · recommended',
    pinnCsvHelp:'CSV columns: x,t,u (optional header). If no validation file is selected, the chosen percent is held out from training.',pinnReady:'Load a built-in benchmark or upload your own measurements.',pinnParameter:'Learned PDE parameter',validationRmseLabel:'VALIDATION RMSE',temperatureField:'RECONSTRUCTED FIELD',heatMapTitle:"Solution u(x,t)",sensorLocations:'training observations',normalizedTemp:"predicted solution",pinnFootnote:'A synthetic teaching benchmark; validate uploaded-data results independently before real-world use.',
    ocrEyebrow:"02 / DIRECT APPLICATION",ocrTitle:"Handwriting recognition",ocrLead:"Write English words or numbers, or upload an image. Recognition runs in your browser, and the image stays on your device.",ocrClear:'CLEAR CANVAS',ocrUpload:'UPLOAD IMAGE',ocrRead:'READ TEXT',ocrReady:'First use trains a tiny character network in your browser. No image or model is uploaded.',ocrResult:'RECOGNIZED TEXT',ocrHowTitle:"One model, two modes",ocrHowText:'The model learns from locally rendered glyphs (digits, operators, Latin and Cyrillic letters). It classifies segmented characters; it is a lightweight teaching prototype, best with clear, separated writing.',ocrPrivacy:'Images stay on your device. The trained weights are cached locally for next time.'
  });
  Object.assign(translations.uk, {
    learningRate:'Множник швидкості навчання',samplePoints:'Точки навчання',randomSeed:'Початкове число',recommendedRate:'1× · рекомендовано',recommendedSamples:'161 · рекомендовано',
    engineeringLead:"PINN навчається і на вимірюваннях, і на фізичному рівнянні. Це допомагає відновлювати невідомі поля та параметри, коли даних мало або вони зашумлені.",heatTab:'03 · ОБЕРНЕНА PINN',
    pinnEyebrow:"НЕЙРОМЕРЕЖА З УРАХУВАННЯМ ФІЗИКИ",pinnTitle:'Визначайте фізику за вимірами',pinnDescription:'Наблизьте виміряні значення u(x,t) нейронним полем, обмеженим відомим рівнянням. В’язке рівняння Бюргерса — рекомендована обернена задача: на відміну від повних рівнянь Нав’є—Стокса, її можна навчати й перевіряти в цьому демо.',
    pinnProblem:'Фізична задача',pinnDataSource:'Дані навчання',pinnBuiltin:'Вбудований приклад',pinnUpload:'Завантажити CSV',pinnTrainingFile:'CSV навчання',pinnValidationFile:'CSV перевірки (необов’язково)',pinnValidationSplit:'Частка перевірки',pinnWidth:'Приховані нейрони',pinnEpochs:'Епохи навчання',pinnLearningRate:'Швидкість навчання',recommendedTwenty:'20% · рекомендовано',pinnRecommendedProblem:'Бюргерс · рекомендовано',pinnRecommendedWidth:'32 · рекомендовано',pinnRecommendedEpochs:'1200 · рекомендовано',pinnRecommendedRate:'0.008 · рекомендовано',pinnRecommendedActivation:'tanh · рекомендовано',
    pinnCsvHelp:'Стовпці CSV: x,t,u (заголовок необов’язковий). Якщо файл перевірки не задано, вказана частка резервується з навчальних даних.',pinnReady:'Завантажте вбудований набір або власні виміри.',pinnParameter:'Вивчений параметр PDE',validationRmseLabel:'RMSE ПЕРЕВІРКИ',temperatureField:'ВІДНОВЛЕНЕ ПОЛЕ',heatMapTitle:"Розв’язок u(x,t)",sensorLocations:'навчальні виміри',normalizedTemp:"прогнозований розв’язок",pinnFootnote:'Синтетичний навчальний приклад; незалежно перевіряйте результати на завантажених даних перед реальним використанням.',
    ocrEyebrow:"02 / ПРЯМЕ ЗАСТОСУВАННЯ",ocrTitle:"Розпізнавання рукописного тексту",ocrLead:"Напишіть від руки англійський текст чи число або завантажте зображення. Розпізнавання відбувається у браузері, зображення залишається на вашому пристрої.",ocrClear:'ОЧИСТИТИ ПОЛОТНО',ocrUpload:'ЗАВАНТАЖИТИ ЗОБРАЖЕННЯ',ocrRead:'РОЗПІЗНАТИ ТЕКСТ',ocrReady:'Під час першого запуску браузер навчає невелику мережу символів. Зображення й модель нікуди не надсилаються.',ocrResult:'РОЗПІЗНАНИЙ ТЕКСТ',ocrHowTitle:"Одна модель, два режими",ocrHowText:'Модель навчається на локально відрендерених символах (цифрах, операторах, латиниці й кирилиці). Вона класифікує сегментовані символи; це легкий навчальний прототип, найкраще працює з чітким розділеним текстом.',ocrPrivacy:'Зображення залишаються на пристрої. Навчені ваги кешуються локально.'
  });
  // Keep the preset names short and shape-based across all translation overrides.
  Object.assign(translations.en, { presetCubic: 'CUBIC', presetKink: 'RIPPLED W-CURVE' });
  Object.assign(translations.uk, { presetCubic: 'КУБІЧНА', presetKink: 'ХВИЛЯСТА W-КРИВА' });
  Object.assign(translations.en, {
    engineeringEyebrow:"03 / PHYSICS-INFORMED NETWORKS", engineeringTitle:"Adding physics for engineering problems", engineeringLead:"A PINN is trained on both measurements and a physical equation. This helps it recover unknown fields and parameters from sparse or noisy data.", heatTab:'01 · INVERSE HEAT PINN', bearingTab:'02 · NETWORK BUILDER', heatEyebrow:'SPARSE SENSOR INVERSION', heatTitle:'Recover heat flow through a slab', heatDescription:'A small sensor set rarely determines a full temperature field by itself. This PINN also minimizes the transient heat-equation residual, matches the initial temperature, enforces insulation at x = 0, and estimates the unknown heat flux at x = 1.', heatMethod:'The inverse fit starts from a first-mode profile, then trains the neural field with the PDE and boundary losses.', sensorCount:'Temperature sensors', sensorNoise:'Sensor noise', runPinn:'TRAIN INVERSE PINN', pinnReady:'Synthetic slab benchmark · nondimensional x,t ∈ [0,1]', temperatureField:'RECONSTRUCTED FIELD', heatMapTitle:"Solution u(x,t)", sensorLocations:'sparse temperature sensors', normalizedTemp:"predicted solution", estimatedDiffusivity:'ESTIMATED DIFFUSIVITY α', estimatedFlux:'SURFACE FLUX q₀', reference:'reference', noNoise:'none', pinnFootnote:'A teaching benchmark with manufactured sensor data; not a validated design or safety analysis tool.', builderEyebrow:'CONFIGURABLE CLASSIFIER', builderTitle:'Screen bearing condition from sensor features', builderDescription:'Configure a small feed-forward network and train it to distinguish healthy operation, rotor imbalance, and bearing faults using vibration and temperature indicators.', hiddenNeurons:'Hidden neurons', trainingEpochs:'Training epochs', trainClassifier:'BUILD AND TRAIN NETWORK', builderReady:'Generated benchmark · 3 sensor features · 3 conditions', testReadout:'HELD-OUT TEST SET', confusionTitle:'Classification results', builderPlaceholder:'Train the network to see its confusion matrix.', learnedParams:'LEARNED PARAMETERS', configuredArchitecture:'configured one-hidden-layer network', testSamples:'TEST SAMPLES', syntheticData:'synthetic, reproducible benchmark', builderFootnote:'Synthetic teaching data illustrate the workflow; validate on labeled machine data before operational use.', featureRms:'RMS vibration', featureCrest:'Crest factor', featureTemp:'Temperature rise', conditionHealthy:'Healthy', conditionImbalance:'Imbalance', conditionBearing:'Bearing fault', predictedAxis:'predicted →', actualAxis:'actual ↓', pinnTraining:'Training the inverse heat model…', classifierTraining:'Building and training the classifier…', trainingDone:'Training complete', accuracyLabel:'TEST ACCURACY'
  });
  Object.assign(translations.uk, {
    engineeringEyebrow:"03 / НЕЙРОМЕРЕЖІ З ФІЗИЧНИМИ ЗАКОНАМИ", engineeringTitle:"Фізичні закони для інженерних задач", engineeringLead:"PINN навчається і на вимірюваннях, і на фізичному рівнянні. Це допомагає відновлювати невідомі поля та параметри, коли даних мало або вони зашумлені.", heatTab:'01 · ОБЕРНЕНА ТЕПЛОВА PINN', bearingTab:'02 · КОНСТРУКТОР МЕРЕЖІ', heatEyebrow:'ВІДНОВЛЕННЯ ЗА РІДКИМИ ДАНИМИ', heatTitle:'Визначте тепловий потік крізь плиту', heatDescription:'Невеликої кількості датчиків зазвичай недостатньо для відновлення всього температурного поля. PINN також мінімізує нев’язку рівняння теплопровідності, враховує початкову температуру, теплоізоляцію при x = 0 та оцінює невідомий тепловий потік при x = 1.', heatMethod:'Спочатку рідкі виміри задають початковий профіль першої моди, потім нейронне поле навчається з рівнянням PDE та граничними умовами.', sensorCount:'Датчики температури', sensorNoise:'Шум датчиків', runPinn:'НАВЧИТИ ОБЕРНЕНУ PINN', pinnReady:'Синтетична модель плити · безрозмірні x,t ∈ [0,1]', temperatureField:'ВІДНОВЛЕНЕ ПОЛЕ', heatMapTitle:"Розв’язок u(x,t)", sensorLocations:'рідкі виміри температури', normalizedTemp:"прогнозований розв’язок", estimatedDiffusivity:'ОЦІНЕНА ДИФУЗІЯ α', estimatedFlux:'ПОТІК НА ПОВЕРХНІ q₀', reference:'еталон', noNoise:'немає', pinnFootnote:'Навчальний приклад зі штучними вимірами; це не перевірений інструмент для проєктування чи аналізу безпеки.', builderEyebrow:'НАЛАШТОВУВАНИЙ КЛАСИФІКАТОР', builderTitle:'Визначайте стан підшипника за датчиками', builderDescription:'Налаштуйте невелику мережу прямого поширення та навчіть її розрізняти нормальну роботу, дисбаланс ротора й дефекти підшипника за вібрацією та температурою.', hiddenNeurons:'Приховані нейрони', trainingEpochs:'Епохи навчання', trainClassifier:'ПОБУДУВАТИ Й НАВЧИТИ МЕРЕЖУ', builderReady:'Згенерований набір · 3 ознаки датчиків · 3 стани', testReadout:'ТЕСТОВА ВИБІРКА', confusionTitle:'Результат класифікації', builderPlaceholder:'Навчіть мережу, щоб побачити матрицю помилок.', learnedParams:'НАВЧЕНІ ПАРАМЕТРИ', configuredArchitecture:'налаштовувана мережа з одним шаром', testSamples:'ТЕСТОВІ ПРИКЛАДИ', syntheticData:'синтетичний відтворюваний набір', builderFootnote:'Синтетичні дані демонструють процес; для роботи використовуйте перевірені вимірювання машин.', featureRms:'СКЗ вібрації', featureCrest:'Коефіцієнт амплітуди', featureTemp:'Зростання температури', conditionHealthy:'Норма', conditionImbalance:'Дисбаланс', conditionBearing:'Дефект підшипника', predictedAxis:'прогноз →', actualAxis:'факт ↓', pinnTraining:'Навчаємо обернену теплову модель…', classifierTraining:'Створюємо й навчаємо класифікатор…', trainingDone:'Навчання завершено', accuracyLabel:'ТОЧНІСТЬ ТЕСТУ'
  });
  Object.assign(translations.en, { engineeringLead:"A PINN is trained on both measurements and a physical equation. This helps it recover unknown fields and parameters from sparse or noisy data.", heatTab:'03 · INVERSE PINN', bearingTab:'04 · NETWORK BUILDER', heatMapTitle:"Solution u(x,t)", sensorLocations:'training observations', normalizedTemp:"predicted solution", estimatedDiffusivity:'ESTIMATED DIFFUSIVITY α', estimatedViscosity:'ESTIMATED VISCOSITY ν', pinnHeatProblem:'Transient heat', pinnBurgersProblem:'Viscous Burgers', pinnTraining:'Training the inverse PDE model…', validationAutoSplit:'automatic validation split', trainingSamples:'train', validationSamples:'validation', pinnFootnote:'A synthetic teaching benchmark; validate uploaded-data results independently before real-world use.' });
  Object.assign(translations.uk, { engineeringLead:"PINN навчається і на вимірюваннях, і на фізичному рівнянні. Це допомагає відновлювати невідомі поля та параметри, коли даних мало або вони зашумлені.", heatTab:'03 · ОБЕРНЕНА PINN', bearingTab:'04 · КОНСТРУКТОР МЕРЕЖІ', heatMapTitle:"Розв’язок u(x,t)", sensorLocations:'навчальні виміри', normalizedTemp:"прогнозований розв’язок", estimatedDiffusivity:'ОЦІНЕНА ДИФУЗІЯ α', estimatedViscosity:'ОЦІНЕНА В’ЯЗКІСТЬ ν', pinnHeatProblem:'Нестаціонарна теплопровідність', pinnBurgersProblem:'В’язке рівняння Бюргерса', pinnTraining:'Навчаємо обернену PDE-модель…', validationAutoSplit:'автоматичне розділення перевірки', trainingSamples:'навчання', validationSamples:'перевірка', pinnFootnote:'Синтетичний навчальний приклад; незалежно перевіряйте результати на завантажених даних перед реальним використанням.' });
  Object.assign(translations.en, {
    chartNote:'{samples} evaluation points · hover or drag to inspect',
    ocrCanvasAria:'Draw or paint text here for recognition',ocrScriptLabel:'Ambiguous script',ocrScriptAuto:'Auto · Latin when ambiguous',ocrScriptLatin:'Latin',ocrScriptCyrillic:'Cyrillic',ocrTraining:'Training the small character network locally. This may take a few seconds…',ocrTrainingProgress:'Training the local character network… {percent}%',ocrModelTrained:'Local model trained and saved ({accuracy}% synthetic training accuracy).',ocrReadyLocal:'Local character model ready. Images stay on this device.',ocrRecognitionDone:"Recognition complete · confidence {confidence}%. Check ambiguous characters.",ocrAccuracy:' Synthetic training accuracy: {accuracy}%.',
    ocrFileTooLarge:'Choose an image smaller than 10 MB.',ocrImageTooLarge:'Image dimensions must be below 20 megapixels.',ocrImageUnreadable:'The selected file is not a readable image.',ocrImageLoaded:'Image loaded locally. Choose READ TEXT to recognize it.',ocrNoText:'No text was found. Draw or upload a clear line of characters.',
    ocrStorageUnsupported:'This browser does not support local model storage.',ocrStorageOpenFailed:'Could not open local model storage.',ocrStorageReadFailed:'Could not read the saved character model.',ocrStorageSaveFailed:'Could not save the trained model on this device.',ocrStorageCancelled:'Saving the trained model was cancelled.'
  });
  Object.assign(translations.uk, {
    chartNote:'{samples} точок обчислення · наведіть курсор або перетягніть графік',
    ocrCanvasAria:'Намалюйте тут текст для розпізнавання',ocrScriptLabel:'Неоднозначна абетка',ocrScriptAuto:'Авто · латиниця для неоднозначних',ocrScriptLatin:'Латиниця',ocrScriptCyrillic:'Кирилиця',ocrTraining:'Навчаємо малу мережу символів локально. Це може тривати кілька секунд…',ocrTrainingProgress:'Навчання локальної мережі символів… {percent}%',ocrModelTrained:'Локальну модель навчено й збережено (точність на синтетичних даних {accuracy}%).',ocrReadyLocal:'Локальна модель символів готова. Зображення залишаються на пристрої.',ocrRecognitionDone:"Розпізнавання завершено · упевненість {confidence}%. Перевірте неоднозначні символи.",ocrAccuracy:' Точність на синтетичних даних: {accuracy}%.',
    ocrFileTooLarge:'Оберіть зображення розміром до 10 МБ.',ocrImageTooLarge:'Розмір зображення має бути меншим за 20 мегапікселів.',ocrImageUnreadable:'Не вдалося прочитати вибране зображення.',ocrImageLoaded:'Зображення завантажено локально. Натисніть «РОЗПІЗНАТИ ТЕКСТ».',ocrNoText:'Текст не знайдено. Намалюйте або завантажте чіткий рядок символів.',
    ocrStorageUnsupported:'Браузер не підтримує локальне збереження моделі.',ocrStorageOpenFailed:'Не вдалося відкрити локальне сховище моделі.',ocrStorageReadFailed:'Не вдалося прочитати збережену модель символів.',ocrStorageSaveFailed:'Не вдалося зберегти навчену модель на цьому пристрої.',ocrStorageCancelled:'Збереження навченої моделі скасовано.'
  });
  Object.assign(translations.en, { ocrHowText:'The model learns from locally rendered glyphs (digits, operators, Latin and Cyrillic letters). It classifies segmented characters; this lightweight prototype works best with clear, separated writing. If a word contains only shapes shared by both alphabets, choose the intended script above.' });
  Object.assign(translations.uk, { ocrHowText:'Модель навчається на локально відрендерених символах (цифрах, операторах, латиниці й кирилиці). Вона класифікує сегментовані символи; легкий прототип найкраще працює з чітким розділеним текстом. Якщо слово складається лише з однакових символів обох абеток, оберіть потрібну абетку вище.' });
  Object.assign(translations.en, {
    engineeringLead:"A PINN is trained on both measurements and a physical equation. This helps it recover unknown fields and parameters from sparse or noisy data.",
    pinnReady:'Choose a case and train its inverse model, or upload measurements.',
    pinnTraining:'Training the inverse physics model…',
    problemBurgersTab:'Fluid flow',problemHeatTab:'Heat conduction',problemTransportTab:'Groundwater transport',problemWaveTab:'Structural vibration',
    problemBurgersTitle:'Viscous flow and parameter discovery',
    problemBurgersDescription:'Recover viscosity from sparse velocity observations while enforcing nonlinear advection and diffusion.',
    problemHeatTitle:'Transient heat conduction',
    problemHeatDescription:'Infer thermal diffusivity from transient temperature measurements while respecting the heat equation.',
    problemTransportTitle:'Groundwater contaminant transport',
    problemTransportDescription:'Estimate effective dispersion from concentration observations in a one-dimensional advection-dispersion model.',
    problemWaveTitle:'Structural vibration and wave speed',
    problemWaveDescription:'Recover wave speed from displacement samples using the one-dimensional elastic wave equation.',
    pinnTransportProblem:'Groundwater transport',pinnWaveProblem:'Structural vibration',
    estimatedDispersion:'ESTIMATED DISPERSION D',estimatedWaveSpeed:'ESTIMATED WAVE SPEED c',
    physicsApiUnavailable:'The local physics API is not reachable. Run "python server.py", then open http://127.0.0.1:8000 (not the HTML file or a static preview).',
    ocrEyebrow:"02 / DIRECT APPLICATION",ocrTitle:"Handwriting recognition",
    ocrLead:"Write English words or numbers, or upload an image. Recognition runs in your browser, and the image stays on your device.",
    ocrReady:'The on-device handwriting model is ready; your image stays on this device.',
    ocrScriptLabel:'Recognition language',ocrScriptAuto:'English + Ukrainian',ocrScriptLatin:'English',ocrScriptCyrillic:'Ukrainian',
    ocrLoadingEngine:'Loading OCR engine and language data…',ocrProgress:'Recognizing text… {percent}%',
    ocrRecognitionDone:"Recognition complete · confidence {confidence}%. Check ambiguous characters.",
    ocrNoText:'No text was found. Draw or upload a clear line of text.',
    ocrEngineUnavailable:'Could not load the OCR engine or language data. Check your internet connection and try again.',
    ocrImageLoaded:'Image loaded locally. Choose READ TEXT to recognize it.',
    ocrHowTitle:"One model, two modes",
    ocrHowText:'The pretrained handwriting model runs with median denoising, thresholding, crop-to-ink, and upscaling. Clear, separated writing works best; uncertain results should be checked.',
    ocrPrivacy:'Recognition runs in your browser. OCR code and language data download from the CDN on first use; your image is never uploaded.'
  });
  Object.assign(translations.uk, {
    engineeringLead:"PINN навчається і на вимірюваннях, і на фізичному рівнянні. Це допомагає відновлювати невідомі поля та параметри, коли даних мало або вони зашумлені.",
    pinnReady:'Оберіть задачу й навчіть обернену модель або завантажте вимірювання.',
    pinnTraining:'Навчаємо обернену фізичну модель…',
    problemBurgersTab:'Потік рідини',problemHeatTab:'Теплопровідність',problemTransportTab:'Перенесення у ґрунтових водах',problemWaveTab:'Коливання конструкції',
    problemBurgersTitle:'В’язкий потік і визначення параметрів',
    problemBurgersDescription:'Визначайте в’язкість за розрідженими вимірами швидкості з урахуванням нелінійної конвекції та дифузії.',
    problemHeatTitle:'Нестаціонарна теплопровідність',
    problemHeatDescription:'Визначайте температуропровідність за вимірами температури з урахуванням рівняння теплопровідності.',
    problemTransportTitle:'Перенесення забруднювачів у ґрунтових водах',
    problemTransportDescription:'Оцінюйте ефективну дисперсію за концентраціями у одновимірній моделі адвекції-дисперсії.',
    problemWaveTitle:'Коливання конструкції та швидкість хвилі',
    problemWaveDescription:'Визначайте швидкість хвилі за вимірами переміщення з одновимірного рівняння пружної хвилі.',
    pinnTransportProblem:'Перенесення у ґрунтових водах',pinnWaveProblem:'Коливання конструкції',
    estimatedDispersion:'ОЦІНЕНА ДИСПЕРСІЯ D',estimatedWaveSpeed:'ОЦІНЕНА ШВИДКІСТЬ ХВИЛІ c',
    physicsApiUnavailable:'Немає зв’язку з локальним API фізичних задач. Запустіть "python server.py" і відкрийте http://127.0.0.1:8000 (не HTML-файл і не статичний попередній перегляд).',
    ocrEyebrow:"02 / ПРЯМЕ ЗАСТОСУВАННЯ",ocrTitle:"Розпізнавання рукописного тексту",
    ocrLead:"Напишіть від руки англійський текст чи число або завантажте зображення. Розпізнавання відбувається у браузері, зображення залишається на вашому пристрої.",
    ocrReady:'Модель розпізнавання працює на пристрої; зображення не залишає ваш пристрій.',
    ocrScriptLabel:'Мова розпізнавання',ocrScriptAuto:'Англійська + українська',ocrScriptLatin:'Англійська',ocrScriptCyrillic:'Українська',
    ocrLoadingEngine:'Завантажуємо OCR і мовні дані…',ocrProgress:'Розпізнавання тексту… {percent}%',
    ocrRecognitionDone:"Розпізнавання завершено · упевненість {confidence}%. Перевірте неоднозначні символи.",
    ocrNoText:'Текст не знайдено. Намалюйте або завантажте чіткий рядок.',
    ocrEngineUnavailable:'Не вдалося завантажити OCR або мовні дані. Перевірте з’єднання з інтернетом і повторіть спробу.',
    ocrImageLoaded:'Зображення завантажено локально. Натисніть «РОЗПІЗНАТИ ТЕКСТ».',
    ocrHowTitle:"Одна модель, два режими",
    ocrHowText:'Попередньо навчена модель працює разом із медіанним фільтром, пороговою обробкою, обрізанням до штрихів і збільшенням. Найкраще розпізнається чіткий текст із проміжками між символами; сумнівний результат варто перевірити.',
    ocrPrivacy:'Розпізнавання виконується у браузері. Код OCR і мовні дані завантажуються з CDN під час першого використання; зображення не надсилається.'
  });
  Object.assign(translations.en, {
    ocrEyebrow:"02 / DIRECT APPLICATION",ocrTitle:"Handwriting recognition",
    ocrLead:"Write English words or numbers, or upload an image. Recognition runs in your browser, and the image stays on your device.",
    ocrModeLabel:'Read mode',ocrModeEnglish:'English',ocrModeNumbers:'Numbers',
    ocrReady:'English uses a handwriting model; Numbers uses constrained OCR. Models download on first use; your image stays on this device.',
    ocrHowTitle:"One model, two modes",
    ocrHowText:'The pretrained TrOCR model reads handwritten English and numbers. Median denoising, thresholding, crop-to-ink, and upscaling prepare drawings locally; clear, separated writing works best.',
    ocrPrivacy:'The quantized English model downloads about 65 MB on first use and is cached by the browser. The image is never sent to an inference API.',
    ocrLoadingHandwriting:'Loading the handwriting model in your browser (about 65 MB on first use)…',
    ocrHandwritingDone:'Handwriting recognition finished locally. Review uncertain characters.',
    ocrHandwritingUnavailable:'Could not load the local handwriting model. Check your internet connection and try again.',
    ocrMathEyebrow:"02 / THE THEOREM IN PRACTICE",ocrMathTitle:"From image to text",
    ocrMathIntro:"Here a neural network maps an image I to a text y, with no physics involved. The universal approximation theorem explains why networks can approximate complex mappings. The recognition itself is done by the pretrained TrOCR model, and its accuracy depends on its training data and on image quality.",
    ocrMathFormulaLabel:'A SIMPLE VIEW',ocrMathFormulaText:'I is the input image; fθ scores possible characters, and the recognizer picks the strongest match. Real OCR also uses sequence context to decide how characters fit together as a line.',
    ocrMathNetworkTitle:'Features become a vocabulary',ocrMathNetworkText:'Early computations respond to edges and curves; later ones combine them into character patterns. Training adjusts the weights from examples, while image cleanup reduces distracting specks.',
    ocrMathLimitTitle:'A theorem is not an accuracy score',ocrMathLimitText:"The theorem says a suitable network exists. It does not promise that every handwriting style will be read correctly. Only English and numbers are supported, because quality for Ukrainian handwriting would be noticeably lower.",
    pinnMathEyebrow:"03 / ADDING PHYSICS",pinnMathTitle:"A neural network guided by physical laws",
    pinnMathIntro:'A PINN uses a neural network as a flexible approximation for an unknown field, then trains it to match measurements and obey a physical equation. This extends the UAT idea to real-world inverse problems: the physics helps guide the fit when observations are sparse or noisy.',
    pinnMathModelLabel:"THE MODEL",pinnMathModelText:"The weights θ define the approximate field in space and time. Training adjusts them to agree with both the data and the equation.",
    pinnMathLossLabel:"THE LOSS FUNCTION",pinnMathLossText:'Huber loss limits the influence of extreme measurement errors. The PDE residual R is the equation’s leftover when we substitute the network’s field; boundary terms enforce the problem’s edge behavior.',
    pinnMathInverseTitle:"Find unknown parameters",pinnMathInverseText:"In the Burgers example, the model learns the velocity field and the viscosity together, checking the equation at extra points between sensors.",
    pinnMathLimitTitle:"Limitations",pinnMathLimitText:"Robust fitting reduces the effect of isolated noise, but it cannot fix a wrong equation or recover missing measurements. Check the validation error and your assumptions before trusting a result.",
    pinnTraining:'Training the inverse PDE model in your browser…',
    pinnTrainingProgress:'Training in this browser… {epoch}/{total}',
    noiseFiltered:'robust noise filtering enabled',
    pinnFootnote:'A synthetic teaching benchmark; robust loss reduces outlier influence but does not replace independent validation of uploaded-data results.'
  });
  Object.assign(translations.uk, {
    ocrEyebrow:"02 / ПРЯМЕ ЗАСТОСУВАННЯ",ocrTitle:"Розпізнавання рукописного тексту",
    ocrLead:"Напишіть від руки англійський текст чи число або завантажте зображення. Розпізнавання відбувається у браузері, зображення залишається на вашому пристрої.",
    ocrModeLabel:'Режим розпізнавання',ocrModeEnglish:'Англійська',ocrModeNumbers:'Числа',
    ocrReady:'Для англійської використовується модель рукопису, для чисел — вузький OCR. Моделі завантажуються під час першого використання; зображення залишається на пристрої.',
    ocrHowTitle:"Одна модель, два режими",
    ocrHowText:'Модель TrOCR розпізнає рукописну англійську й числа. Медіанний фільтр прибирає шум, порогова обробка відділяє штрихи від тла, а обрізання й збільшення готують зображення. Найкраще розпізнається чіткий текст із проміжками між символами.',
    ocrPrivacy:'Квантизована англійська модель завантажує приблизно 65 МБ під час першого використання та кешується браузером. Зображення не надсилається до API розпізнавання.',
    ocrLoadingHandwriting:'Завантажуємо модель рукопису в браузер (приблизно 65 МБ уперше)…',
    ocrHandwritingDone:'Розпізнавання рукопису завершено локально. Перевірте сумнівні символи.',
    ocrHandwritingUnavailable:'Не вдалося завантажити локальну модель рукопису. Перевірте інтернет і спробуйте ще раз.',
    ocrMathEyebrow:"02 / ТЕОРЕМА НА ПРАКТИЦІ",ocrMathTitle:"Від зображення до тексту",
    ocrMathIntro:"Тут нейромережа перетворює зображення I на текст y без жодних фізичних обмежень. Теорема про універсальну апроксимацію пояснює, чому мережі здатні наближати складні залежності. Саме розпізнавання виконує попередньо навчена модель TrOCR, а його точність залежить від її навчальних даних і якості зображення.",
    ocrMathFormulaLabel:'ПРОСТА МОДЕЛЬ',ocrMathFormulaText:'I — зображення на вході; fθ оцінює можливі символи, а розпізнавач обирає найкращий збіг. Реальна система OCR також використовує контекст послідовності, щоб складати символи в рядок.',
    ocrMathNetworkTitle:'Ознаки складаються у словник',ocrMathNetworkText:'Перші обчислення реагують на краї та вигини; наступні поєднують їх у форми символів. Навчання змінює ваги на прикладах, а очищення зображення прибирає зайві цятки.',
    ocrMathLimitTitle:'Теорема — не показник точності',ocrMathLimitText:"Теорема стверджує лише, що відповідна мережа існує. Вона не гарантує правильного розпізнавання будь-якого почерку. Підтримуються тільки англійська мова та числа, бо для українського рукопису якість була б помітно нижчою.",
    pinnMathEyebrow:"03 / ДОДАЄМО ФІЗИКУ",pinnMathTitle:"Нейромережа, що враховує фізичні закони",
    pinnMathIntro:'PINN використовує нейромережу як гнучке наближення невідомого поля, а потім навчає її узгоджуватися з вимірами та фізичним рівнянням. Так ідея ТУА пристосовується до обернених задач реального світу: фізика допомагає, коли дані рідкі або зашумлені.',
    pinnMathModelLabel:"МОДЕЛЬ",pinnMathModelText:"Ваги θ визначають наближене поле в просторі й часі. Під час навчання вони підбираються так, щоб воно узгоджувалося і з даними, і з рівнянням.",
    pinnMathLossLabel:"ФУНКЦІЯ ВТРАТ",pinnMathLossText:'Функція втрат Губера обмежує вплив дуже помилкових вимірів. Нев’язка PDE — це залишок рівняння після підстановки поля мережі; граничні доданки задають поведінку на краях.',
    pinnMathInverseTitle:"Пошук невідомих параметрів",pinnMathInverseText:"У прикладі з рівнянням Бюргерса модель одночасно визначає поле швидкості та в’язкість, перевіряючи рівняння в додаткових точках між датчиками.",
    pinnMathLimitTitle:"Обмеження",pinnMathLimitText:"Стійка функція втрат зменшує вплив окремих викидів, але не виправить хибне рівняння й не замінить відсутніх вимірювань. Перш ніж довіряти результату, перевірте похибку на контрольних даних і свої припущення.",
    pinnTraining:'Навчаємо обернену PDE-модель у браузері…',
    pinnTrainingProgress:'Навчання у браузері… {epoch}/{total}',
    noiseFiltered:'стійке фільтрування шуму увімкнено',
    pinnFootnote:'Синтетичний навчальний приклад; стійка функція втрат зменшує вплив викидів, але не замінює незалежної перевірки завантажених даних.'
  });
  Object.assign(translations.en, {
    brandEyebrow:'FIELD NOTES / 01',
    sectionNavigation:'Page sections',
    navLab:'THE LAB', navIdea:'THE IDEA', navOcr:'OCR', navPhysics:'PHYSICS',
    heroEyebrow:"INTERACTIVE NEURAL NETWORK DEMO",
    heroTitleOne:"Pick a function.", heroTitleTwo:"The network will approximate it.",
    heroLead:"Choose a target function and the number of hidden neurons, train the network, and check the error at any point.",
    heroPrimary:"TRY IT", heroSecondary:"THE THEORY IN BRIEF",
    theoremIndex:'THE IDEA / 01', theoremTitle:"One hidden layer is enough",
    theoremText:"A network with one hidden layer can approximate any continuous function on a closed interval as closely as you like, provided it has enough neurons.",
    theoremGraphicLabel:"A weighted sum of simple functions",
    theoremCaveat:"The theorem says such a network exists. Training is how we look for it.",
    experimentEyebrow:"01 / EXPERIMENT", experimentTitle:"Approximate a function",
    experimentLead:"Choose a function, set up the network, and train it. Then move along the chart to compare the two curves.",
    specifyEyebrow:'01 / SET THE TARGET', chooseFunction:'Choose a curve',
    capacityEyebrow:'02 / TUNE CAPACITY', shapeNetwork:'Adjust the network',
    shuffleFunction:"Random function",
    fitNetwork:"TRAIN NETWORK",
    networkCaption:'Focus a neuron, then use the arrow keys to inspect its weights.',
    engineeringEyebrow:"03 / PHYSICS-INFORMED NETWORKS",
    engineeringTitle:"Adding physics for engineering problems",
    engineeringLead:"A PINN is trained on both measurements and a physical equation. This helps it recover unknown fields and parameters from sparse or noisy data.",
    ocrEyebrow:"02 / DIRECT APPLICATION",
    ocrTitle:"Handwriting recognition",
    ocrLead:"Write English words or numbers, or upload an image. Recognition runs in your browser, and the image stays on your device.",
    ocrReady:'One handwriting model reads both modes. It downloads on first use; images stay on this device.',
    ocrHowTitle:"One model, two modes",
    ocrHowText:'The same pretrained TrOCR model reads handwritten English and numbers. In number mode, the output is restricted to digits and common numeric punctuation. Median denoising, thresholding, cropping, and upscaling help suppress background noise. Clear, separated writing works best; check uncertain results.',
    ocrPrivacy:'The quantized model downloads about 65 MB on first use and is cached by the browser. Recognition runs on this device; the image is never sent to an inference API.',
    ocrMathEyebrow:"02 / THE THEOREM IN PRACTICE",
    ocrMathTitle:"From image to text",
    ocrMathIntro:"Here a neural network maps an image I to a text y, with no physics involved. The universal approximation theorem explains why networks can approximate complex mappings. The recognition itself is done by the pretrained TrOCR model, and its accuracy depends on its training data and on image quality.",
    ocrMathFormulaLabel:'THE DECODING RULE',
    ocrMathFormulaAria:'The recognized text is the most probable text sequence given the input image',
    ocrMathFormulaText:'I is the image, y is a possible text sequence, and ŷ is the sequence the model considers most likely. The recognizer reads the line as a whole, not as isolated character scores.',
    ocrDiagramImage:'image', ocrDiagramModel:'recognizer', ocrDiagramText:'text',
    ocrLoadingHandwriting:'Loading the on-device handwriting model…',
    ocrHandwritingUnavailable:'Could not load the handwriting model. Check your connection and try again.',
    ocrHandwritingDone:'Recognition complete. Review the result.',
    ocrNumbersDone:'Number recognition complete. Review the result.',
    ocrNoText:'No clear text found. Write a larger, darker line and try again.',
    ocrMathNetworkTitle:'From image features to text',
    ocrMathNetworkText:'Denoising removes isolated specks and thresholding separates ink from paper. The model then combines visual features across the line to predict a sequence of characters.',
    pinnMathEyebrow:"03 / ADDING PHYSICS",
    pinnEyebrow:"PHYSICS-INFORMED NEURAL NETWORK",
    pinnTitle:'Infer a hidden physical parameter',
    mathView:'01 / THE THEORY',
    pinnMathTitle:"A neural network guided by physical laws",
    pinnMathIntro:'A PINN keeps the neural network’s flexible function approximation, then adds a physical equation to the training objective. It can use that extra constraint to infer a field or hidden parameter from sparse, noisy observations.',
    pinnMathLossText:'Huber loss reduces the influence of extreme measurement errors. The PDE residual measures how far the predicted field falls short of satisfying the equation; boundary terms enforce the stated edge conditions.',
    pinnMathLimitTitle:"Limitations",
    pinnMathLimitText:"Robust fitting reduces the effect of isolated noise, but it cannot fix a wrong equation or recover missing measurements. Check the validation error and your assumptions before trusting a result.",
    theoremExplainerOne:"What the theorem", theoremExplainerTwo:"says.",
    mathIntroOne:'A continuous function has no jumps. On a closed interval such as [−1, 1], a one-hidden-layer network can get arbitrarily close to it when the hidden layer is wide enough.',
    mathIntroTwo:"Each hidden neuron computes a simple nonlinear function. The output layer multiplies these by weights and adds them up. The theorem says a suitable combination exists; training searches for it.",
    promiseTitle:"Approximation guarantee",
    promiseText:'Pick any tolerance ε > 0. For a continuous target on a closed interval, there is a network wide enough to stay within that error everywhere on the interval.',
    conceptOneTitle:"Nonlinearity makes curves possible",
    conceptOneText:"Without a nonlinear activation, any number of layers still gives a straight line. With it, the network can model curves.",
    conceptTwoTitle:"More neurons, more detail",
    conceptTwoText:"Each neuron adds one more simple function to combine. More neurons let the model represent more complex shapes, but don’t guarantee better training.",
    conceptThreeTitle:'Fit the whole interval',
    conceptThreeText:"A small error at the training points doesn’t guarantee a good fit between them. Use the chart to check the whole interval.",
    conceptFourTitle:"ε is the allowed error",
    conceptFourText:"You choose how accurate the fit must be. A smaller ε may require more neurons and make training harder."
  });
  Object.assign(translations.uk, {
    brandEyebrow:'ПОЛЬОВІ НОТАТКИ / 01',
    sectionNavigation:'Розділи сторінки',
    navLab:'ЛАБОРАТОРІЯ', navIdea:'ІДЕЯ', navOcr:'OCR', navPhysics:'ФІЗИКА',
    heroEyebrow:"ІНТЕРАКТИВНА ДЕМОНСТРАЦІЯ НЕЙРОМЕРЕЖІ",
    heroTitleOne:"Оберіть функцію.", heroTitleTwo:"Нейромережа її наблизить.",
    heroLead:"Задайте цільову функцію та кількість прихованих нейронів, навчіть мережу й перевірте похибку в будь-якій точці.",
    heroPrimary:"СПРОБУВАТИ", heroSecondary:"КОРОТКО ПРО ТЕОРІЮ",
    theoremIndex:'ІДЕЯ / 01', theoremTitle:'Гарантія можливостей.',
    theoremText:'Будь-яку неперервну криву на замкненому відрізку можна наблизити з довільною точністю мережею з одним прихованим шаром, якщо він достатньо широкий.',
    theoremGraphicLabel:'Зважена сума простих функцій',
    theoremCaveat:"Теорема гарантує, що така мережа існує. Знайти її ваги допомагає навчання.",
    experimentEyebrow:"01 / ЕКСПЕРИМЕНТ",
    experimentTitle:"Наблизьте функцію",
    experimentLead:"Оберіть функцію, налаштуйте мережу та навчіть її. Потім проведіть курсором по графіку, щоб порівняти криві.",
    specifyEyebrow:'01 / ЗАДАЙТЕ ЦІЛЬ', chooseFunction:'Оберіть криву',
    capacityEyebrow:'02 / НАЛАШТУЙТЕ РОЗМІР МЕРЕЖІ', shapeNetwork:'Налаштуйте мережу',
    shuffleFunction:"Випадкова функція",
    fitNetwork:'НАБЛИЗИТИ ЦЮ КРИВУ',
    networkCaption:'Перейдіть до нейрона клавішею Tab, а стрілками переглядайте його ваги.',
    engineeringEyebrow:"03 / НЕЙРОМЕРЕЖІ З ФІЗИЧНИМИ ЗАКОНАМИ",
    engineeringTitle:"Фізичні закони для інженерних задач",
    engineeringLead:"PINN навчається і на вимірюваннях, і на фізичному рівнянні. Це допомагає відновлювати невідомі поля та параметри, коли даних мало або вони зашумлені.",
    ocrEyebrow:"02 / ПРЯМЕ ЗАСТОСУВАННЯ",
    ocrTitle:"Розпізнавання рукописного тексту",
    ocrLead:"Напишіть від руки англійський текст чи число або завантажте зображення. Розпізнавання відбувається у браузері, зображення залишається на вашому пристрої.",
    ocrReady:'Одна модель розпізнає англійський рукопис і числа. Після першого завантаження вона працює на вашому пристрої.',
    ocrHowTitle:"Одна модель, два режими",
    ocrHowText:'Попередньо навчена модель TrOCR розпізнає рукописний англійський текст і числа. У числовому режимі залишаються лише цифри та поширені математичні знаки. Медіанний фільтр прибирає дрібний шум, порогова обробка відділяє штрихи від тла, а обрізання й збільшення готують зображення. Пишіть чітко й залишайте проміжки між символами; сумнівний результат варто перевірити.',
    ocrPrivacy:'Квантизована модель завантажується один раз (близько 65 МБ) і зберігається в кеші браузера. Розпізнавання відбувається на пристрої; зображення не надсилається до API.',
    ocrMathEyebrow:"02 / ТЕОРЕМА НА ПРАКТИЦІ",
    ocrMathTitle:"Від зображення до тексту",
    ocrMathIntro:"Тут нейромережа перетворює зображення I на текст y без жодних фізичних обмежень. Теорема про універсальну апроксимацію пояснює, чому мережі здатні наближати складні залежності. Саме розпізнавання виконує попередньо навчена модель TrOCR, а його точність залежить від її навчальних даних і якості зображення.",
    ocrMathFormulaLabel:'ЯК МОДЕЛЬ ОБИРАЄ ТЕКСТ',
    ocrMathFormulaAria:'Розпізнаний текст — це найімовірніша послідовність символів для вхідного зображення',
    ocrMathFormulaText:'I — зображення, y — один із можливих текстів, а ŷ — послідовність, яку модель вважає найімовірнішою. Вона аналізує весь рядок, а не розпізнає кожен символ окремо.',
    ocrDiagramImage:'зображення', ocrDiagramModel:'модель', ocrDiagramText:'текст',
    ocrLoadingHandwriting:'Завантажуємо модель рукописного тексту…',
    ocrHandwritingUnavailable:'Не вдалося завантажити модель. Перевірте з’єднання й спробуйте ще раз.',
    ocrHandwritingDone:'Розпізнавання завершено. Перевірте результат.',
    ocrNumbersDone:'Числа розпізнано. Перевірте результат.',
    ocrNoText:'Не вдалося чітко розпізнати текст. Напишіть більшими й темнішими символами та спробуйте ще раз.',
    ocrMathNetworkTitle:'Від ознак зображення до тексту',
    ocrMathNetworkText:'Фільтр прибирає дрібні цятки, а порогова обробка відділяє штрихи від тла. Потім модель аналізує весь рядок і передбачає послідовність символів.',
    mathView:'01 / ТЕОРЕТИЧНА ОСНОВА',
    pinnMathEyebrow:"03 / ДОДАЄМО ФІЗИКУ",
    pinnEyebrow:"НЕЙРОМЕРЕЖА З УРАХУВАННЯМ ФІЗИКИ",
    pinnTitle:'Відновіть невідомий фізичний параметр',
    pinnMathTitle:"Нейромережа, що враховує фізичні закони",
    pinnMathIntro:'PINN використовує нейромережу як гнучку апроксимацію невідомого поля й доповнює навчання фізичним рівнянням. Так можна оцінювати поле чи невідомий параметр, маючи мало вимірювань або дані з шумом.',
    pinnMathLossText:'Функція втрат Губера зменшує вплив вимірювань із великою похибкою. Нев’язка показує, наскільки передбачене мережею поле не задовольняє рівняння; крайові умови задають поведінку на межах.',
    pinnMathLimitTitle:"Обмеження",
    pinnMathLimitText:"Стійка функція втрат зменшує вплив окремих викидів, але не виправить хибне рівняння й не замінить відсутніх вимірювань. Перш ніж довіряти результату, перевірте похибку на контрольних даних і свої припущення.",
    theoremExplainerOne:"Що стверджує", theoremExplainerTwo:"теорема.",
    mathIntroOne:'Неперервна функція не має стрибків. На замкненому відрізку, наприклад [−1, 1], мережа з одним прихованим шаром може наблизити її як завгодно близько, якщо шар достатньо широкий.',
    mathIntroTwo:"Кожен прихований нейрон обчислює просту нелінійну функцію. Вихідний шар множить ці значення на ваги й додає. Теорема стверджує, що потрібна комбінація існує, а навчання її шукає.",
    promiseTitle:'Гарантія існування',
    promiseText:'Оберіть допустиму похибку ε > 0. Для неперервної функції на замкненому відрізку існує достатньо широка мережа, що залишатиметься в межах цієї похибки всюди.',
    conceptOneTitle:"Нелінійність дає змогу будувати криві",
    conceptOneText:"Без нелінійної функції активації мережа з будь-якою кількістю шарів дає лише пряму лінію. З нею вона може відтворювати криві.",
    conceptTwoTitle:"Більше нейронів — більше деталей",
    conceptTwoText:"Кожен нейрон додає ще одну просту функцію. Що їх більше, то складніші форми може відтворити модель, хоча це не гарантує кращого навчання.",
    conceptThreeTitle:'Перевіряйте весь відрізок',
    conceptThreeText:"Мала похибка в точках навчання ще не означає, що між ними наближення теж добре. Перевіряйте за графіком увесь відрізок.",
    conceptFourTitle:"ε — допустима похибка",
    conceptFourText:"Ви самі задаєте потрібну точність. Що менше ε, то більше нейронів може знадобитися і то складніше навчання."
  });
  Object.assign(translations.uk, {
    heroEyebrow:"ІНТЕРАКТИВНА ДЕМОНСТРАЦІЯ НЕЙРОМЕРЕЖІ",
    heroTitleOne:"Оберіть функцію.",
    heroTitleTwo:"Нейромережа її наблизить.",
    heroLead:"Задайте цільову функцію та кількість прихованих нейронів, навчіть мережу й перевірте похибку в будь-якій точці.",
    theoremTitle:'Одного прихованого шару достатньо',
    theoremText:'Мережа з одним прихованим шаром і нелінійною функцією активації може наблизити будь-яку неперервну функцію на замкненому відрізку з довільною точністю — якщо в шарі достатньо нейронів.',
    specifyEyebrow:'01 / ЗАДАЙТЕ ФУНКЦІЮ',
    chooseFunction:'Оберіть функцію',
    targetExpression:'Вираз цільової функції',
    expressionHelp:'Працюємо на відрізку x ∈ [−1, 1]. Доступні функції: sin, cos, tan, sinh, cosh, tanh, asin, acos, atan, exp, log, ln, log10, abs, sqrt, cbrt, sigmoid, min, max.',
    presetCubic:'КУБІЧНА ФУНКЦІЯ',
    presetBump:'ФУНКЦІЯ ГАУСА',
    presetKink:'W-ПОДІБНА КРИВА',
    capacityEyebrow:'02 / НАЛАШТУЙТЕ МЕРЕЖУ',
    dense:'64 · багато',
    activation:'Функція активації',
    weightDecay:'Регуляризація ваг',
    light:'слабка',
    strong:'сильна',
    fitNetwork:'НАВЧИТИ МЕРЕЖУ',
    keyboardHint:'Порада: натисніть <kbd>Space</kbd>, щоб повторити навчання, або <kbd>R</kbd>, щоб змінити початкові параметри.',
    liveReadout:'ПОТОЧНИЙ РЕЗУЛЬТАТ',
    chartNote:'Точок для перевірки: {samples} · наведіть курсор або перетягніть графік',
    maxError:'НАЙБІЛЬША ПОХИБКА',
    maxErrorCaption:'найбільше відхилення на відрізку',
    parametersCaption:'підібрані параметри',
    fitQuality:'ЯКІСТЬ НАБЛИЖЕННЯ',
    coarseQuality:'НЕТОЧНО',
    pressFit:"Натисніть «Навчити мережу», щоб почати",
    networkCaption:'Перейдіть до нейрона клавішею Tab, а стрілками переглядайте його ваги.',
    mathView:'01 / ТЕОРЕТИЧНА ОСНОВА',
    mathIntroOne:'Неперервна функція не має стрибків: невелика зміна x спричиняє невелику зміну значення функції. Ми розглядаємо замкнений відрізок [−1, 1], тож область задачі чітко обмежена.',
    mathIntroTwo:"Кожен прихований нейрон обчислює просту нелінійну функцію. Вихідний шар множить ці значення на ваги й додає. Теорема стверджує, що потрібна комбінація існує, а навчання її шукає.",
    promiseTitle:'Гарантія наближення',
    promiseText:'Оберіть допустиму похибку ε > 0. Для будь-якої неперервної функції на замкненому відрізку знайдеться достатньо широка мережа, похибка якої всюди буде меншою за ε.',
    walkthroughEyebrow:"ЩО ОЗНАЧАЄ ФОРМУЛА",
    walkthroughText:"G(x) — вихід мережі. Кожен нейрон обчислює σ(yⱼᵀx + θⱼ), а вага αⱼ визначає його внесок у результат.",
    conceptOneTitle:"Нелінійність дає змогу будувати криві",
    conceptOneText:"Без нелінійної функції активації мережа з будь-якою кількістю шарів дає лише пряму лінію. З нею вона може відтворювати криві.",
    conceptTwoTitle:"Більше нейронів — більше деталей",
    conceptTwoText:"Кожен нейрон додає ще одну просту функцію. Що їх більше, то складніші форми може відтворити модель, хоча це не гарантує кращого навчання.",
    conceptThreeTitle:'Перевіряйте весь відрізок',
    conceptThreeText:"Мала похибка в точках навчання ще не означає, що між ними наближення теж добре. Перевіряйте за графіком увесь відрізок.",
    conceptFourTitle:"ε — допустима похибка",
    conceptFourText:"Ви самі задаєте потрібну точність. Що менше ε, то більше нейронів може знадобитися і то складніше навчання.",
    footerTag:'НЕПЕРЕРВНІСТЬ — ЦЕ СУПЕРСИЛА',
    fitComplete:'Навчання завершено: {units} нейронів, {epochs} проходів.',
    epochs:'Кількість епох',
    epochsHelp:"Спочатку підбираються вихідні ваги, а потім протягом заданих епох уточнюються всі.",
    learningRate:'Коефіцієнт швидкості навчання',
    randomSeed:'Початкове значення генератора',
    recommendedRate:'1× · рекомендовано',
    recommendedSamples:'161 · рекомендовано',
    engineeringEyebrow:"03 / НЕЙРОМЕРЕЖІ З ФІЗИЧНИМИ ЗАКОНАМИ",
    engineeringTitle:"Фізичні закони для інженерних задач",
    engineeringLead:"PINN навчається і на вимірюваннях, і на фізичному рівнянні. Це допомагає відновлювати невідомі поля та параметри, коли даних мало або вони зашумлені.",
    pinnEyebrow:"НЕЙРОМЕРЕЖА З УРАХУВАННЯМ ФІЗИКИ",
    pinnTitle:'Оцініть фізичний параметр за вимірюваннями',
    heatEyebrow:'ВІДНОВЛЕННЯ ЗА НЕЧИСЛЕННИМИ ДАНИМИ',
    heatTitle:'Оцініть тепловий потік крізь плиту',
    heatDescription:'Невеликої кількості датчиків зазвичай недостатньо, щоб відновити все температурне поле. PINN також зменшує нев’язку рівняння теплопровідності, враховує початкову температуру й теплоізоляцію на межі x = 0 та оцінює невідомий тепловий потік на межі x = 1.',
    heatMethod:'Модель починає з простої оцінки температурного поля, узгодженої з вимірюваннями. Під час навчання вона також враховує рівняння теплопровідності та граничні умови.',
    runPinn:'НАВЧИТИ PINN',
    pinnReady:'Оберіть задачу й навчіть модель або завантажте власні вимірювання.',
    pinnParameter:'Параметр рівняння, який оцінює модель',
    validationRmseLabel:'RMSE НА ДАНИХ ПЕРЕВІРКИ',
    temperatureField:'ВІДНОВЛЕНЕ ПОЛЕ',
    heatMapTitle:"Розв’язок u(x,t)",
    sensorLocations:'місця вимірювань',
    normalizedTemp:"прогнозований розв’язок",
    estimatedDiffusivity:'ОЦІНЕНА ТЕМПЕРАТУРОПРОВІДНІСТЬ α',
    estimatedFlux:'ТЕПЛОВИЙ ПОТІК НА МЕЖІ q₀',
    reference:'еталонне значення',
    noNoise:'без шуму',
    pinnDescription:'Модель наближує виміряне поле u(x,t), водночас враховуючи обране фізичне рівняння. У цій зворотній задачі вона відновлює поле та оцінює невідомий параметр.',
    pinnCsvHelp:'У CSV мають бути стовпці x, t, u; рядок заголовків необов’язковий. Якщо окремий файл для перевірки не вказано, вибрану частку навчальних даних буде відкладено для перевірки.',
    pinnTrainingFile:'Файл навчальних даних (CSV)',
    pinnValidationFile:'Файл для перевірки (CSV, необов’язково)',
    pinnValidationSplit:'Частка даних для перевірки',
    pinnRecommendedProblem:'Рівняння Бюргерса · рекомендовано',
    pinnHeatProblem:'Нестаціонарне рівняння теплопровідності',
    pinnBurgersProblem:'В’язке рівняння Бюргерса',
    pinnTraining:'Навчаємо модель з урахуванням фізичних рівнянь…',
    validationAutoSplit:'автоматичне відокремлення даних для перевірки',
    trainingSamples:'навчальні дані',
    validationSamples:'дані для перевірки',
    estimatedViscosity:'ОЦІНЕНА В’ЯЗКІСТЬ ν',
    pinnFootnote:'Стійка функція втрат зменшує вплив окремих шумових викидів, але не замінює перевірки на незалежних даних.',
    pinnMathEyebrow:"03 / ДОДАЄМО ФІЗИКУ",
    pinnMathTitle:"Нейромережа, що враховує фізичні закони",
    pinnMathIntro:'PINN використовує нейромережу для наближення невідомого поля й доповнює навчання фізичним рівнянням. Так модель може відновлювати поле чи оцінювати параметр навіть за нечисленних або зашумлених вимірювань.',
    pinnMathLossText:'Робастна функція втрат зменшує вплив окремих вимірювань із великими відхиленнями. Нев’язка показує, наскільки передбачене мережею поле порушує рівняння, а крайові умови задають поведінку на межах області.',
    pinnMathLimitTitle:"Обмеження",
    pinnMathLimitText:"Стійка функція втрат зменшує вплив окремих викидів, але не виправить хибне рівняння й не замінить відсутніх вимірювань. Перш ніж довіряти результату, перевірте похибку на контрольних даних і свої припущення.",
    problemBurgersDescription:'Оцінюйте в’язкість за нечисленними вимірюваннями швидкості, враховуючи нелінійний перенос і дифузію.',
    problemHeatDescription:'Оцінюйте температуропровідність за вимірюваннями температури з урахуванням рівняння теплопровідності.',
    problemTransportDescription:'Оцінюйте ефективний коефіцієнт дисперсії за вимірюваннями концентрації в одновимірній моделі перенесення.',
    problemTransportTab:'Перенесення забруднювачів у підземних водах',
    problemWaveDescription:'Оцінюйте швидкість хвилі за вимірюваннями переміщення в одновимірній моделі пружних коливань.',
    ocrEyebrow:"02 / ПРЯМЕ ЗАСТОСУВАННЯ",
    ocrTitle:"Розпізнавання рукописного тексту",
    ocrLead:"Напишіть від руки англійський текст чи число або завантажте зображення. Розпізнавання відбувається у браузері, зображення залишається на вашому пристрої.",
    ocrClear:'ОЧИСТИТИ ПОЛЕ',
    ocrReady:'Модель розпізнає рукописний текст і числа. Після першого завантаження вона працює на вашому пристрої.',
    ocrHowTitle:"Одна модель, два режими",
    ocrHowText:'Попередньо навчена модель TrOCR розпізнає рукописний текст і числа. У числовому режимі враховуються лише цифри й поширені математичні знаки. Медіанний фільтр прибирає дрібний шум, порогова обробка відокремлює штрихи від фону, а обрізання та збільшення готують зображення. Пишіть чітко й залишайте проміжки між символами; сумнівний результат перевірте.',
    ocrPrivacy:'Модель обсягом близько 65 МБ завантажується один раз і зберігається в кеші браузера. Розпізнавання відбувається на пристрої — зображення нікуди не надсилається.',
    ocrMathEyebrow:"02 / ТЕОРЕМА НА ПРАКТИЦІ",
    ocrMathTitle:"Від зображення до тексту",
    ocrMathIntro:"Тут нейромережа перетворює зображення I на текст y без жодних фізичних обмежень. Теорема про універсальну апроксимацію пояснює, чому мережі здатні наближати складні залежності. Саме розпізнавання виконує попередньо навчена модель TrOCR, а його точність залежить від її навчальних даних і якості зображення.",
    ocrMathFormulaLabel:'ЯК МОДЕЛЬ ОБИРАЄ ТЕКСТ',
    ocrMathFormulaAria:'Найімовірніша для моделі послідовність символів на вхідному зображенні',
    ocrMathFormulaText:'I — вхідне зображення, y — можлива текстова послідовність, а ŷ — та, яку модель вважає найімовірнішою. TrOCR аналізує весь рядок, а не класифікує символи по одному.',
    ocrMathNetworkTitle:'Від очищеного зображення до тексту',
    ocrMathNetworkText:'Медіанний фільтр прибирає дрібні цятки, а порогова обробка відокремлює штрихи від фону. Потім модель аналізує весь рядок і прогнозує послідовність символів.',
    ocrScriptLabel:'Абетка рукописного тексту',
    ocrScriptAuto:'Авто · для неоднозначних символів обирається латиниця',
    ocrCanvasAria:'Намалюйте тут текст для розпізнавання',
    ocrTraining:'Навчаємо модель символів у браузері. Це може тривати кілька секунд…',
    ocrTrainingProgress:'Навчання моделі символів… {percent}%',
    ocrModelTrained:'Модель навчено й збережено. Точність на синтетичних даних: {accuracy}%.',
    ocrReadyLocal:'Модель готова. Зображення залишаються на пристрої.',
    ocrRecognitionDone:"Розпізнавання завершено · упевненість {confidence}%. Перевірте неоднозначні символи.",
    ocrAccuracy:' Точність на синтетичних даних: {accuracy}%.',
    ocrFileTooLarge:'Виберіть зображення обсягом не більш як 10 МБ.',
    ocrImageTooLarge:'Зображення має містити менше ніж 20 мегапікселів.',
    ocrImageUnreadable:'Не вдалося відкрити це зображення. Спробуйте вибрати інший файл.',
    ocrImageLoaded:'Зображення завантажено на пристрій. Натисніть «Розпізнати текст».',
    ocrNoText:'Не вдалося впевнено розпізнати текст. Спробуйте написати символи чіткіше, збільшити їх і залишити більше простору між ними.',
    ocrStorageUnsupported:'Цей браузер не підтримує локальне збереження моделі.',
    ocrStorageOpenFailed:'Не вдалося відкрити сховище моделі.',
    ocrStorageReadFailed:'Не вдалося прочитати збережену модель.',
    ocrStorageSaveFailed:'Не вдалося зберегти навчену модель на цьому пристрої.',
    ocrHandwritingUnavailable:'Не вдалося завантажити модель. Перевірте підключення до інтернету й спробуйте ще раз.',
    ocrNumbersDone:'Розпізнавання чисел завершено. Перевірте результат.'
  });
  const requestedLanguage = new URLSearchParams(window.location.search).get('lang');
  const supportedLanguage = (value) => (value === 'uk' || value === 'en') ? value : null;
  let language = supportedLanguage(requestedLanguage) || (() => { try { return supportedLanguage(localStorage.getItem('ua-language')) || 'en'; } catch { return 'en'; } })();
  const tr = (key, values) => {
    // '' is a legitimate translation (the keyboard hint is intentionally blank), so test
    // for undefined instead of falsiness; otherwise the raw key name leaks onto the page.
    const own = (translations[language] || {})[key];
    const fallback = translations.en[key];
    const message = own !== undefined ? own : fallback !== undefined ? fallback : key;
    return values ? message.replace(/\{(\w+)\}/g, (_match, name) => String(values[name] ?? '')) : message;
  };
  window.uaTranslate = tr;
  function updateChartNote() {
    const note = $('#chart-note');
    if (note) note.textContent = tr('chartNote').replace('{samples}', String(state.samples));
  }
  Object.assign(translations.en, { ocrEqAnswer:'Answer', ocrEqBest:'the most probable text for this image', ocrEqExample:'Example (illustrative numbers): an image of the word “cat”', ocrEqChosen:'chosen', ocrMathFormulaText:'The model estimates how well different texts match the image and picks the most likely one. TrOCR looks at the whole image and writes the text piece by piece.' });
  Object.assign(translations.uk, { ocrEqAnswer:'Відповідь', ocrEqBest:'найімовірніший текст для цього зображення', ocrEqExample:'Приклад (умовні числа): на зображенні слово «cat»', ocrEqChosen:'обрано', ocrMathFormulaText:'Модель оцінює, наскільки різні варіанти тексту відповідають зображенню, і обирає найімовірніший. TrOCR бачить усе зображення й формує текст частинами, одну за одною.' });
  Object.assign(translations.en, {"ocrMathFormulaLabel": "SOFTMAX: PROBABILITY OF EACH OPTION", "ocrSoftIntro": "At each step, softmax turns the model’s scores into the probability pᵢ of each possible next token (a character or part of a word), i = 1, …, K:", "ocrSoftP": "the predicted probability that option i comes next.", "ocrSoftScore": "the raw score of option i: the feature vector x (computed from the image and the text so far) is multiplied by the weights wᵢ, then the bias bᵢ is added.", "ocrSoftExp": "the exponential function, which makes every score positive.", "ocrSoftSum": "the sum over all K options. Dividing by it makes the probabilities add up to 1.", "ocrMathFormulaText": "TrOCR builds the text token by token, using these probabilities to choose what comes next."});
  Object.assign(translations.uk, {"ocrMathFormulaLabel": "SOFTMAX: ЙМОВІРНІСТЬ КОЖНОГО ВАРІАНТА", "ocrSoftIntro": "На кожному кроці softmax перетворює оцінки моделі на ймовірність pᵢ кожного можливого наступного токена (символу або частини слова), i = 1, …, K:", "ocrSoftP": "прогнозована ймовірність того, що наступним буде варіант i.", "ocrSoftScore": "початкова оцінка варіанта i: вектор ознак x (обчислений за зображенням і вже розпізнаним текстом) множиться на ваги wᵢ, після чого додається зсув bᵢ.", "ocrSoftExp": "експонента, завдяки якій кожна оцінка стає додатною.", "ocrSoftSum": "сума за всіма K варіантами. Після ділення на неї всі ймовірності в сумі дають 1.", "ocrMathFormulaText": "TrOCR формує текст токен за токеном і за цими ймовірностями обирає, що буде далі."});
  translations.en.navLab = 'EXPERIMENT';
  translations.uk.navLab = 'ЕКСПЕРИМЕНТ';
  function applyLanguage(next) { language = next; document.documentElement.lang = language; document.title = tr('pageTitle'); document.querySelectorAll('[data-i18n]').forEach((el) => { const key = el.dataset.i18n; el[key === 'keyboardHint' ? 'innerHTML' : 'textContent'] = tr(key); }); document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => el.setAttribute('aria-label', tr(el.dataset.i18nAriaLabel))); const button=$('#language-toggle'); button.innerHTML=language==='en'?'<b>EN</b> <span>/</span> UA':'EN <span>/</span> <b>UA</b>'; button.setAttribute('aria-pressed', String(language==='uk')); button.setAttribute('aria-label', language==='en'?'Switch to Ukrainian':'Перемкнути українською'); renderUatFormula(); if(state.model)renderAll(); }

  function renderUatFormula() {
    const formula = $('.proof-math');
    if (!formula) return;
    const allLabel = language === 'uk' ? 'для всіх' : 'for all';
    formula.innerHTML = `<mrow><mo>|</mo><mi>G</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>−</mo><mi>f</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>|</mo><mo>&lt;</mo><mi>ε</mi><mspace width="0.45em"></mspace><mtext>${allLabel}</mtext><mspace width="0.25em"></mspace><mi>x</mi><mo>∈</mo><msub><mi>I</mi><mi>n</mi></msub></mrow>`;
    formula.setAttribute('aria-label', tr('proofFormulaAria'));
  }

  const editorFunctionTokens = ['log10','sigmoid','tanh','sinh','cosh','asin','acos','atan','sqrt','cbrt','sin','cos','tan','exp','log','ln','abs','min','max'];
  const escapeEditorHtml = (value) => value.replace(/[&<>"']/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  let rememberedSelection = {start:input.value.length,end:input.value.length};
  function selectionOffsets() {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount || !editor.contains(selection.anchorNode)) return rememberedSelection;
    const range = selection.getRangeAt(0), beforeStart = range.cloneRange(), beforeEnd = range.cloneRange();
    beforeStart.selectNodeContents(editor); beforeStart.setEnd(range.startContainer, range.startOffset);
    beforeEnd.selectNodeContents(editor); beforeEnd.setEnd(range.endContainer, range.endOffset);
    rememberedSelection = {start:beforeStart.toString().length,end:beforeEnd.toString().length};
    return rememberedSelection;
  }
  function setCaretOffset(offset, focus=true) {
    const selection = window.getSelection(), range = document.createRange(); let remaining=Math.max(0,offset), found=false;
    const walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){const node=walker.currentNode;if(remaining<=node.nodeValue.length){range.setStart(node,remaining);range.collapse(true);found=true;break;}remaining-=node.nodeValue.length;}
    if(!found){range.selectNodeContents(editor);range.collapse(false);} selection.removeAllRanges();selection.addRange(range);rememberedSelection={start:offset,end:offset};if(focus)editor.focus();
  }
  function formatEditor(text, caret=text.length, focus=true) {
    let html='', i=0;
    while(i<text.length){
      if(text[i]==='^'){
        html+='<span class="power-mark" aria-hidden="true">^</span>'; i++; const start=i;
        if(text[i]==='('){let depth=0;while(i<text.length){if(text[i]==='(')depth++;if(text[i]===')'){depth--;if(depth===0){i++;break;}}i++;}}
        else while(i<text.length && !/[+\-*/(),\s^]/.test(text[i])) i++;
        const exponent=text.slice(start,i); html+=exponent?`<sup>${escapeEditorHtml(exponent)}</sup>`:'<sup class="power-placeholder"></sup>'; continue;
      }
      html+=escapeEditorHtml(text[i]);i++;
    }
    editor.innerHTML=html;setCaretOffset(caret,focus);
  }
  const operatorCharacters = '+-*/^';

  function normalizeExpression(source, { commit = false } = {}) {
    const compact = source.replace(/\s+/g, '');
    let result = '';
    let openBrackets = 0;

    for (const character of compact) {
      if (operatorCharacters.includes(character)) {
        const previous = result.at(-1);
        const isUnaryStart = !previous || previous === '(' || previous === ',';
        const isRepeatedOperator = previous && operatorCharacters.includes(previous);

        // Keep a leading unary sign, but never allow a run such as ++, ** or /−.
        if (isRepeatedOperator || (isUnaryStart && !'+-'.includes(character))) {
          continue;
        }
        result += character;
        continue;
      }

      if (character === '(') {
        openBrackets += 1;
      } else if (character === ')') {
        if (!openBrackets) continue;
        openBrackets -= 1;
      }
      result += character;
    }

    if (commit) {
      // An unfinished operator or comma cannot be evaluated. Remove it before fitting.
      result = result.replace(/[+\-*/^,]+$/, '');
      // Do the same for an empty opening group, e.g. turn `x+(` into `x`.
      while (result.endsWith('(')) {
        result = result.slice(0, -1).replace(/[+\-*/^,]+$/, '');
        openBrackets = Math.max(0, openBrackets - 1);
      }
      result += ')'.repeat(openBrackets);
    }

    return result;
  }

  function setEditorExpression(text, caret = text.length) {
    input.value = text;
    formatEditor(text, Math.min(caret, text.length));
  }

  function insertEditorText(text) {
    const { start, end } = selectionOffsets();
    const current = editor.textContent;
    const next = current.slice(0, start) + text + current.slice(end);
    const clean = normalizeExpression(next);
    setEditorExpression(clean, Math.min(start + text.length, clean.length));
  }

  function deleteEditorBackward() {
    const { start, end } = selectionOffsets();
    const current = editor.textContent;
    if (start !== end) {
      setEditorExpression(current.slice(0, start) + current.slice(end), start);
      return;
    }

    const before = current.slice(0, start);
    const callToken = editorFunctionTokens.find((name) => before.endsWith(`${name}(`));
    const bareToken = editorFunctionTokens.find((name) => before.endsWith(name));
    const token = callToken || bareToken;
    const count = token ? token.length + (callToken ? 1 : 0) : 1;
    const next = current.slice(0, Math.max(0, start - count)) + current.slice(start);
    setEditorExpression(next, Math.max(0, start - count));
  }

  editor.addEventListener('input', () => {
    const { start } = selectionOffsets();
    const clean = normalizeExpression(editor.textContent);
    input.value = clean;
    formatEditor(clean, Math.min(start, clean.length));
  });
  editor.addEventListener('paste', (event) => {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text/plain') || '';
    const plain = pasted
      .replace(/[×·]/g, '*').replace(/[÷]/g, '/').replace(/[−–—]/g, '-')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (power) => `^${[...power].map((char) => ({'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-'}[char])).join('')}`);
    insertEditorText(plain);
  });
  editor.addEventListener('keyup',()=>selectionOffsets());
  editor.addEventListener('mouseup',()=>selectionOffsets());
  editor.addEventListener('keydown',(event)=>{
    if (event.key === 'Enter') {
      event.preventDefault();
      fit();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      deleteEditorBackward();
    }
  });

  // ── Expression parser and editor ────────────────────────────────────────
  const functionNames = new Set(['sin','cos','tan','sinh','cosh','tanh','asin','acos','atan','exp','log','ln','log10','abs','sqrt','cbrt','sigmoid','min','max']);
  function tokenize(source) {
    const raw = []; let i = 0;
    while (i < source.length) {
      const c = source[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/\d|\./.test(c)) { const match = source.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i); raw.push({type:'number', value:Number(match[0])}); i += match[0].length; continue; }
      if (/[a-zA-Zπ]/.test(c)) { const match = source.slice(i).match(/^(?:log10|[a-zA-Z]+|π)/i); /* log10 contains digits, so it must be matched before the letters-only rule */ raw.push({type:'name', value:match[0].toLowerCase()}); i += match[0].length; continue; }
      if ('+-*/^(),'.includes(c)) { raw.push({type:c, value:c}); i++; continue; }
      throw new Error('Unexpected character: ' + c);
    }
    const endsValue = (token) => token && (token.type === 'number' || token.type === 'name' || token.type === ')');
    const startsValue = (token) => token && (token.type === 'number' || token.type === 'name' || token.type === '(');
    const tokens = [];
    raw.forEach((token, index) => {
      const previous = raw[index - 1];
      const isFunctionCall = previous && previous.type === 'name' && functionNames.has(previous.value) && token.type === '(';
      if (endsValue(previous) && startsValue(token) && !isFunctionCall) tokens.push({type:'*', value:'*'});
      tokens.push(token);
    });
    return tokens;
  }
  function compileExpression(source) {
    const tokens = tokenize(source), output = [], ops = [];
    // Unary minus is weaker than ^ (so -x^2 = -(x^2)) but stronger than * and /.
    const precedence = {'+':1,'-':1,'*':2,'/':2,'u+':3,'u-':3,'^':4};
    const rightAssociative = new Set(['^','u+','u-']);
    let previous = null;
    tokens.forEach((token) => {
      if (token.type === 'number') output.push(token);
      else if (token.type === 'name') {
        if (functionNames.has(token.value)) ops.push({type:'func', value:token.value});
        else output.push(token);
      } else if (token.type === '(') ops.push(token);
      else if (token.type === ',') {
        while (ops.length && ops.at(-1).type !== '(') output.push(ops.pop());
        output.push({type:'separator'});
      } else if (token.type === ')') {
        while (ops.length && ops.at(-1).type !== '(') output.push(ops.pop());
        if (!ops.length) throw new Error('Unmatched parenthesis');
        ops.pop();
        if (ops.length && ops.at(-1).type === 'func') output.push(ops.pop());
      } else {
        let operator = token.value;
        if ((operator === '-' || operator === '+') && (!previous || ['(','+','-','*','/','^',','].includes(previous.type))) operator = operator === '-' ? 'u-' : 'u+';
        // A prefix operator has no left operand, so it must never pop anything off the stack.
        const isUnary = operator === 'u-' || operator === 'u+';
        while (!isUnary && ops.length && (ops.at(-1).type === 'func' || (ops.at(-1).type !== '(' && (precedence[ops.at(-1).value] > precedence[operator] || (precedence[ops.at(-1).value] === precedence[operator] && !rightAssociative.has(operator)))))) output.push(ops.pop());
        ops.push({type:'op', value:operator});
      }
      previous = token;
    });
    while (ops.length) { if (ops.at(-1).type === '(') throw new Error('Unmatched parenthesis'); output.push(ops.pop()); }
    const functions = {sin:Math.sin,cos:Math.cos,tan:Math.tan,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,asin:Math.asin,acos:Math.acos,atan:Math.atan,exp:Math.exp,log:Math.log,ln:Math.log,log10:Math.log10,abs:Math.abs,sqrt:Math.sqrt,cbrt:Math.cbrt,sigmoid:(value)=>1/(1+Math.exp(-Math.max(-40,Math.min(40,value))))};
    return (x) => {
      const stack = [];
      for (const token of output) {
        if (token.type === 'number') stack.push(token.value);
        else if (token.type === 'name') {
          if (token.value === 'x') stack.push(x);
          else if (token.value === 'π' || token.value === 'pi') stack.push(Math.PI);
          else if (token.value === 'e') stack.push(Math.E);
          else if (token.value === 'tau') stack.push(Math.PI * 2);
          else if (token.value === 'phi') stack.push((1 + Math.sqrt(5)) / 2);
          else throw new Error('Unknown name: ' + token.value);
        } else if (token.type === 'separator') stack.push({separator:true});
        else if (token.type === 'func') {
          if (token.value === 'min' || token.value === 'max') { const b=stack.pop(), separator=stack.pop(), a=stack.pop(); if(!separator || !Number.isFinite(a) || !Number.isFinite(b)) return NaN; stack.push(token.value === 'min' ? Math.min(a,b) : Math.max(a,b)); }
          else { const value=stack.pop(); if(!Number.isFinite(value)) return NaN; stack.push(functions[token.value](value)); }
        } else {
          const right=stack.pop(); if(token.value==='u-' || token.value==='u+') stack.push(token.value==='u-'?-right:right); else { const left=stack.pop(); stack.push({'+':left+right,'-':left-right,'*':left*right,'/':left/right,'^':Math.pow(left,right)}[token.value]); }
        }
      }
      if (stack.length !== 1 || !Number.isFinite(stack[0])) throw new Error('Expression is not finite here');
      return stack[0];
    };
  }
  // ── Browser-side network training and visualization ─────────────────────
  const gelu = (x) => {
    const inner = Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3);
    return 0.5 * x * (1 + Math.tanh(inner));
  };
  const geluDerivative = (inputValue) => {
    const scale = Math.sqrt(2 / Math.PI);
    const inner = scale * (inputValue + 0.044715 * inputValue ** 3);
    const hyperbolicTangent = Math.tanh(inner);
    const innerDerivative = scale * (1 + 3 * 0.044715 * inputValue ** 2);
    return 0.5 * (1 + hyperbolicTangent) + 0.5 * inputValue * (1 - hyperbolicTangent ** 2) * innerDerivative;
  };
  const activationFns = {
    tanh: {
      f: (x) => Math.tanh(x),
      color: '#f06452'
    },
    relu: {
      f: (x) => Math.max(0, x),
      color: '#f06452'
    },
    leaky_relu: {
      f: (x) => x > 0 ? x : 0.01 * x,
      color: '#f06452'
    },
    sigmoid: {
      f: (x) => 1 / (1 + Math.exp(-Math.max(-40, Math.min(40, x)))),
      color: '#f06452'
    },
    softplus: {
      f: (x) => x > 20 ? x : Math.log1p(Math.exp(x)),
      color: '#f06452'
    },
    gelu: {
      f: gelu,
      color: '#f06452'
    },
    sine: {
      f: (x) => Math.sin(x),
      color: '#f06452'
    },
    elu: {
      f: (x) => x > 0 ? x : Math.expm1(x),
      color: '#f06452'
    }
  };

  function features(model, x) {
    const values = [1];
    const activation = activationFns[model.activation];
    for (let i = 0; i < model.units; i += 1) {
      values.push(activation.f(model.w[i] * x + model.b[i]));
    }
    return values;
  }

  // Keep the experiment self-contained so it also works on a static host.
  const activationDerivatives = {
    tanh: (value) => 1 - value * value,
    relu: (_value, inputValue) => inputValue > 0 ? 1 : 0,
    leaky_relu: (_value, inputValue) => inputValue > 0 ? 1 : 0.01,
    sigmoid: (value) => value * (1 - value),
    softplus: (_value, inputValue) => 1 / (1 + Math.exp(-Math.max(-40, Math.min(40, inputValue)))),
    gelu: (_value, inputValue) => geluDerivative(inputValue),
    sine: (_value, inputValue) => Math.cos(inputValue),
    elu: (value, inputValue) => inputValue > 0 ? 1 : value + 1
  };

  function localRng(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function localSolve(matrix, vector) {
    const size = vector.length;
    for (let i = 0; i < size; i += 1) {
      let pivotRow = i;
      for (let row = i + 1; row < size; row += 1) {
        if (Math.abs(matrix[row][i]) > Math.abs(matrix[pivotRow][i])) pivotRow = row;
      }
      [matrix[i], matrix[pivotRow]] = [matrix[pivotRow], matrix[i]];
      [vector[i], vector[pivotRow]] = [vector[pivotRow], vector[i]];
      const pivot = matrix[i][i] || 1e-10;
      for (let row = i + 1; row < size; row += 1) {
        const ratio = matrix[row][i] / pivot;
        for (let column = i; column < size; column += 1) matrix[row][column] -= ratio * matrix[i][column];
        vector[row] -= ratio * vector[i];
      }
    }
    const solution = new Array(size).fill(0);
    for (let i = size - 1; i >= 0; i -= 1) {
      let remainder = vector[i];
      for (let column = i + 1; column < size; column += 1) remainder -= matrix[i][column] * solution[column];
      solution[i] = remainder / (matrix[i][i] || 1e-10);
    }
    return solution;
  }

  function createLocalModel() {
    const random = localRng(state.seed);
    const model = { units: state.units, activation: state.activation, w: [], b: [], a: new Array(state.units + 1).fill(0) };
    for (let i = 0; i < model.units; i += 1) {
      const baseCenter = -1 + (2 * (i + 0.5)) / model.units;
      const center = Math.max(-1, Math.min(1, baseCenter + (random() - 0.5) * 0.035));
      if (['relu', 'leaky_relu', 'elu'].includes(model.activation)) {
        const direction = i % 2 === 0 ? 1 : -1;
        model.w.push(direction);
        model.b.push(-direction * center);
      } else {
        const slope = [3, 4.5, 6, 8, 10, 12][i % 6] * (0.96 + random() * 0.08);
        model.w.push(slope);
        model.b.push(-slope * center);
      }
    }
    return model;
  }

  function localError(model, points) {
    return Math.sqrt(points.reduce((sum, point) => sum + (features(model, point.x).reduce((total, value, index) => total + value * model.a[index], 0) - point.y) ** 2, 0) / points.length);
  }

  function localFitOutputLayer(model, points) {
    const size = model.units + 1;
    const matrix = Array.from({ length: size }, () => Array(size).fill(0));
    const vector = Array(size).fill(0);
    points.forEach((point) => {
      const row = features(model, point.x);
      for (let i = 0; i < size; i += 1) {
        vector[i] += row[i] * point.y;
        for (let j = 0; j < size; j += 1) matrix[i][j] += row[i] * row[j];
      }
    });
    for (let i = 0; i < size; i += 1) matrix[i][i] += state.decay;
    model.a = localSolve(matrix, vector);
  }

  function trainLocalModel(model, points) {
    localFitOutputLayer(model, points);
    const first = { a: new Array(model.units + 1).fill(0), w: new Array(model.units).fill(0), b: new Array(model.units).fill(0) };
    const second = { a: new Array(model.units + 1).fill(0), w: new Array(model.units).fill(0), b: new Array(model.units).fill(0) };
    const best = { rmse: localError(model, points), a: [...model.a], w: [...model.w], b: [...model.b] };
    const derivative = activationDerivatives[model.activation];
    const hiddenRate = (['relu', 'leaky_relu', 'elu'].includes(model.activation) ? 0.006 : 0.012) * state.learningRate;
    for (let epoch = 1; epoch <= state.epochs; epoch += 1) {
      const gradients = { a: new Array(model.units + 1).fill(0), w: new Array(model.units).fill(0), b: new Array(model.units).fill(0) };
      points.forEach((point) => {
        const pre = model.w.map((weight, index) => weight * point.x + model.b[index]);
        const hidden = pre.map((value) => activationFns[model.activation].f(value));
        const prediction = model.a[0] + hidden.reduce((sum, value, index) => sum + value * model.a[index + 1], 0);
        const error = prediction - point.y;
        gradients.a[0] += error;
        hidden.forEach((value, index) => {
          gradients.a[index + 1] += error * value;
          const hiddenGradient = error * model.a[index + 1] * derivative(value, pre[index]);
          gradients.w[index] += hiddenGradient * point.x;
          gradients.b[index] += hiddenGradient;
        });
      });
      const update = (values, gradient, firstValues, secondValues, rate) => {
        for (let i = 0; i < values.length; i += 1) {
          const g = gradient[i] * (2 / points.length) + state.decay * values[i];
          firstValues[i] = 0.9 * firstValues[i] + 0.1 * g;
          secondValues[i] = 0.999 * secondValues[i] + 0.001 * g * g;
          const firstCorrected = firstValues[i] / (1 - 0.9 ** epoch);
          const secondCorrected = secondValues[i] / (1 - 0.999 ** epoch);
          values[i] -= rate * firstCorrected / (Math.sqrt(secondCorrected) + 1e-8);
        }
      };
      update(model.a, gradients.a, first.a, second.a, 0.018 * state.learningRate);
      update(model.w, gradients.w, first.w, second.w, hiddenRate);
      update(model.b, gradients.b, first.b, second.b, hiddenRate);
      const rmse = localError(model, points);
      if (rmse < best.rmse) Object.assign(best, { rmse, a: [...model.a], w: [...model.w], b: [...model.b] });
    }
    model.a = best.a;
    model.w = best.w;
    model.b = best.b;
    return model;
  }

  function fitLocally(targetFunction) {
    const points = [];
    for (let i = 0; i < state.samples; i += 1) {
      const x = -1 + (2 * i) / (state.samples - 1);
      const y = targetFunction(x);
      if (!Number.isFinite(y)) throw new Error(tr('finiteError'));
      points.push({ x, y });
    }
    return { model: trainLocalModel(createLocalModel(), points), points };
  }

  let fitRequest = 0;
  async function fit() {
    const cleanExpression = normalizeExpression(input.value, { commit: true });
    if (cleanExpression !== input.value) setEditorExpression(cleanExpression, cleanExpression.length);

    let targetFunction;
    try {
      targetFunction = compileExpression(cleanExpression);
    } catch (error) {
      showError(error.message);
      return;
    }

    clearError();
    const requestId = ++fitRequest;
    const fitInfo = { units: state.units, epochs: state.epochs };
    const button = $('#train-button');
    button.disabled = true;
    try {
      const result = fitLocally(targetFunction);
      if (requestId !== fitRequest) return;
      state.expression = cleanExpression;
      state.model = result.model;
      state.fitInfo = fitInfo;
      state.target = result.points;
      state.targetFn = targetFunction;
      state.cursorX = Math.max(-1, Math.min(1, state.cursorX));
      renderAll();
    } catch (error) {
      if (requestId === fitRequest) showError(error.message || 'Training failed');
    } finally {
      if (requestId === fitRequest) button.disabled = false;
    }
  }

  function predict(x) {
    if (!state.model) return 0;
    return features(state.model, x).reduce((sum, value, index) => sum + value * state.model.a[index], 0);
  }

  function renderAll() {
    renderUatFormula();
    drawChart();
    drawNetwork();

    let squaredError = 0;
    let maxError = 0;
    state.target.forEach((point) => {
      const error = Math.abs(point.y - predict(point.x));
      squaredError += error * error;
      maxError = Math.max(maxError, error);
    });

    const rmse = Math.sqrt(squaredError / state.target.length);
    $('#rmse-value').textContent = rmse.toFixed(4);
    $('#max-error-value').textContent = maxError.toFixed(4);
    $('#params-value').textContent = (state.model.units * 3 + 1).toLocaleString();

    const quality = rmse < 0.02 ? 'excellent' : rmse < 0.08 ? 'good' : rmse < 0.18 ? 'learning' : 'coarseQuality';
    $('#quality-value').textContent = tr(quality);
    // Show what the network was trained with, not wherever the sliders are now.
    const fitInfo = state.fitInfo || { units: state.model.units, epochs: state.epochs };
    $('#quality-caption').textContent = tr('fitComplete')
      .replace('{units}', fitInfo.units)
      .replace('{epochs}', fitInfo.epochs);
  }
  // ── Chart and network visualisation ──────────────────────────────────────
  function resizeCanvas(c){const rect=c.getBoundingClientRect(),d=window.devicePixelRatio||1;c.width=Math.max(1,rect.width*d);c.height=Math.max(1,rect.height*d);return [rect.width,rect.height,d];}
  const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
  const chartBounds = () => { const center=clamp(state.viewCenter,-1+state.viewHalf,1-state.viewHalf); return [center-state.viewHalf,center+state.viewHalf]; };
  const targetAt = (x) => { if (!state.targetFn) return 0; try { const y = state.targetFn(x); return Number.isFinite(y) ? y : NaN; } catch { return NaN; } };
  const numberLabel = (value) => !Number.isFinite(value) ? '—' : Math.abs(value)<0.0005 ? '0' : value.toFixed(3).replace(/\.000$/,'');
  function updateInspector(){const x=clamp(state.cursorX,-1,1),target=targetAt(x),model=predict(x),error=Math.abs(target-model);$('#cursor-x').textContent=numberLabel(x);$('#cursor-target').textContent=numberLabel(target);$('#cursor-model').textContent=numberLabel(model);$('#cursor-error').textContent=numberLabel(error);$('#zoom-value').textContent=`${(1/state.viewHalf).toFixed(1).replace('.0','')}×`;}
  function chartXFromPointer(event){const rect=chart.getBoundingClientRect(),pad={l:30,r:14},ratio=clamp((event.clientX-rect.left-pad.l)/(rect.width-pad.l-pad.r),0,1),[left,right]=chartBounds();return left+ratio*(right-left);}
  function drawChart(){
    const [w,h,d]=resizeCanvas(chart),ctx=chart.getContext('2d');ctx.scale(d,d);const pad={l:30,r:14,t:12,b:20},cw=w-pad.l-pad.r,ch=h-pad.t-pad.b,[left,right]=chartBounds();ctx.clearRect(0,0,w,h);
    const sample=[];for(let i=0;i<161;i++){const x=left+(right-left)*i/160;sample.push({x,y:targetAt(x),model:predict(x)});}
    const values=sample.flatMap(point=>[point.y,point.model]).filter(Number.isFinite);let lo=Math.min(-1,...values),hi=Math.max(1,...values);const margin=Math.max((hi-lo)*.12,.08);lo-=margin;hi+=margin;const X=x=>pad.l+(x-left)/(right-left)*cw,Y=y=>pad.t+(hi-y)/(hi-lo)*ch;
    ctx.strokeStyle='#dce3e8';ctx.lineWidth=1;for(let i=0;i<=4;i++){const ratio=i/4,x=pad.l+ratio*cw;ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,h-pad.b);ctx.stroke();const y=pad.t+ratio*ch;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();}
    const line=(color,get)=>{ctx.beginPath();let pen=false;sample.forEach((point)=>{const v=get(point);if(!Number.isFinite(v)){pen=false;return;}const xx=X(point.x),yy=Y(v);pen?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);pen=true;});ctx.strokeStyle=color;ctx.lineWidth=2.3;ctx.lineJoin='round';ctx.stroke();};line('#f06452',point=>point.y);line('#0a8fdc',point=>point.model);
    if(state.cursorX>=left&&state.cursorX<=right){const x=X(state.cursorX),target=targetAt(state.cursorX),model=predict(state.cursorX);ctx.setLineDash([4,4]);ctx.strokeStyle='#6c7a8d';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,h-pad.b);ctx.stroke();ctx.setLineDash([]);[[target,'#f06452'],[model,'#0a8fdc']].forEach(([value,color])=>{if(!Number.isFinite(value))return;ctx.fillStyle='#fff';ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,Y(value),4.5,0,Math.PI*2);ctx.fill();ctx.stroke();});}
    $('#axis-left').textContent=numberLabel(left);$('#axis-center').textContent=numberLabel((left+right)/2);$('#axis-right').textContent=numberLabel(right);updateInspector();
  }
  function drawNetwork() {
    const [w, h, d] = resizeCanvas(networkCanvas);
    const ctx = networkCanvas.getContext('2d');
    ctx.scale(d, d);
    ctx.clearRect(0, 0, w, h);
    if (!state.model) return;

    const model = state.model;
    const maxDraw = Math.min(model.units, 24);
    const xs = [45, w * .34, w - 65];
    const yInput = h / 2;
    const yHidden = (index) => 18 + index * (h - 45) / Math.max(1, maxDraw - 1);
    const selected = Number.isInteger(networkCanvas._selectedNeuron) ? networkCanvas._selectedNeuron : -1;
    const maxWeight = Math.max(...model.a.slice(1).map(Math.abs), 1e-8);
    networkCanvas._layout = { w, h, xs, yHidden, maxDraw };

    ctx.font = '11px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6c7a8d';
    ctx.fillText(tr('canvasInput'), xs[0], h - 8);
    ctx.fillText(tr('canvasHidden'), xs[1], h - 8);
    ctx.fillText(tr('canvasOutput'), xs[2], h - 8);

    for (let index = 0; index < maxDraw; index += 1) {
      const weight = Math.abs(model.a[index + 1]);
      const opacity = .12 + .72 * Math.min(1, weight / maxWeight);
      const isSelected = selected === index;
      const isDimmed = selected >= 0 && !isSelected;
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.strokeStyle = `rgba(240,100,82,${isDimmed ? .06 : opacity})`;
      ctx.beginPath();
      ctx.moveTo(xs[0] + 9, yInput);
      ctx.lineTo(xs[1] - 9, yHidden(index));
      ctx.stroke();
      ctx.strokeStyle = `rgba(10,143,220,${isDimmed ? .06 : opacity})`;
      ctx.beginPath();
      ctx.moveTo(xs[1] + 9, yHidden(index));
      ctx.lineTo(xs[2] - 9, yInput);
      ctx.stroke();
    }

    [[xs[0], yInput, 8, '#6c7a8d'], [xs[2], yInput, 10, '#0a8fdc']].forEach(([x, y, radius, color]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
    for (let index = 0; index < maxDraw; index += 1) {
      const isSelected = selected === index;
      ctx.fillStyle = isSelected ? '#f06452' : '#fff';
      ctx.strokeStyle = '#f06452';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.beginPath();
      ctx.arc(xs[1], yHidden(index), isSelected ? 9 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (model.units > maxDraw) {
      const half = ctx.measureText(tr('canvasHidden')).width / 2;
      ctx.fillStyle = '#6c7a8d';
      ctx.textAlign = 'left';
      ctx.fillText(`+${model.units - maxDraw}`, xs[1] + half + 6, h - 8);
    }
  }
  // ── Pointer, keyboard, and control interactions ──────────────────────────
  let chartDrag=null;
  function moveView(direction){state.viewCenter=clamp(state.viewCenter+direction*state.viewHalf*.35,-1+state.viewHalf,1-state.viewHalf);state.cursorX=clamp(state.cursorX,-1,1);drawChart();}
  function setZoom(factor){const oldHalf=state.viewHalf,newHalf=clamp(oldHalf*factor,.125,1),[left,right]=chartBounds(),center=(left+right)/2,focus=(state.cursorX>=left&&state.cursorX<=right)?state.cursorX:center;state.viewHalf=newHalf;state.viewCenter=clamp(focus-(focus-center)*(newHalf/oldHalf),-1+newHalf,1-newHalf);drawChart();}
  chart.addEventListener('pointermove',(event)=>{const x=chartXFromPointer(event);if(chartDrag){const rect=chart.getBoundingClientRect(),delta=(event.clientX-chartDrag.startX)/(rect.width-44)*(state.viewHalf*2);state.viewCenter=clamp(chartDrag.center-delta,-1+state.viewHalf,1-state.viewHalf);}state.cursorX=x;drawChart();});
  chart.addEventListener('pointerdown',(event)=>{chart.setPointerCapture(event.pointerId);chartDrag={startX:event.clientX,center:state.viewCenter};state.cursorX=chartXFromPointer(event);drawChart();});
  chart.addEventListener('pointerup',(event)=>{try{chart.releasePointerCapture(event.pointerId);}catch{}chartDrag=null;});
  chart.addEventListener('pointercancel',()=>{chartDrag=null;});
  chart.addEventListener('lostpointercapture',()=>{chartDrag=null;});
  chart.addEventListener('keydown',(event)=>{if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;event.preventDefault();const [left,right]=chartBounds(),step=(right-left)/80;state.cursorX=clamp(state.cursorX+(event.key==='ArrowRight'?step:-step),-1,1);drawChart();});
  chart.addEventListener('wheel',(event)=>{const zooming=event.ctrlKey||event.metaKey,horizontal=Math.abs(event.deltaX)>Math.abs(event.deltaY);if(!zooming&&!horizontal&&state.viewHalf>=1)return;event.preventDefault();if(zooming){state.cursorX=chartXFromPointer(event);setZoom(event.deltaY>0?1.18:.85);}else{state.viewCenter=clamp(state.viewCenter+(horizontal?event.deltaX:event.deltaY)*.0015*state.viewHalf,-1+state.viewHalf,1-state.viewHalf);state.cursorX=chartXFromPointer(event);drawChart();}},{passive:false});
  const showNeuron = (index) => {
    if (!state.model || !networkCanvas._layout) return;
    const selected = clamp(index, 0, networkCanvas._layout.maxDraw - 1);
    networkCanvas._selectedNeuron = selected;
    const tooltip = $('#network-tooltip');
    tooltip.innerHTML = `<strong>${tr('neuron')} ${selected + 1}</strong><br>w = ${state.model.w[selected].toFixed(2)} · b = ${state.model.b[selected].toFixed(2)}<br>a = ${state.model.a[selected + 1].toFixed(3)}`;
    tooltip.style.display = 'block';
    drawNetwork();
  };
  networkCanvas.addEventListener('mousemove', (event) => {
    if (!state.model || !networkCanvas._layout) return;
    const rect = networkCanvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const layout = networkCanvas._layout;
    let hit = -1;
    for (let index = 0; index < layout.maxDraw; index += 1) {
      if (Math.hypot(x - layout.xs[1], y - layout.yHidden(index)) < 13) {
        hit = index;
        break;
      }
    }
    if (hit < 0) {
      if (networkCanvas._selectedNeuron === -1) return;
      networkCanvas._selectedNeuron = -1;
      $('#network-tooltip').style.display = 'none';
      networkCanvas.style.cursor = 'default';
      drawNetwork();
      return;
    }
    if (hit === networkCanvas._selectedNeuron) return;
    networkCanvas.style.cursor = 'crosshair';
    showNeuron(hit);
  });
  networkCanvas.addEventListener('mouseleave', () => {
    networkCanvas._selectedNeuron = -1;
    $('#network-tooltip').style.display = 'none';
    networkCanvas.style.cursor = 'default';
    drawNetwork();
  });
  networkCanvas.addEventListener('keydown', (event) => {
    if (!state.model || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const count = Math.min(state.model.units, 24);
    const current = Number.isInteger(networkCanvas._selectedNeuron) ? networkCanvas._selectedNeuron : -1;
    const next = current < 0 ? (event.key === 'ArrowDown' ? 0 : count - 1) :
      (current + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;
    showNeuron(next);
  });
  networkCanvas.addEventListener('blur', () => {
    networkCanvas._selectedNeuron = -1;
    $('#network-tooltip').style.display = 'none';
    drawNetwork();
  });
  function showError(msg){let display=msg;if(language==='uk'){if(msg.startsWith('Unknown name:'))display=`Невідома назва: ${msg.slice(13).trim()}`;else if(msg.startsWith('Unexpected character:'))display=`Несподіваний символ: ${msg.slice(21).trim()}`;else if(msg==='Unmatched parenthesis')display='Перевірте дужки: одна з них не має пари.';else if(msg==='Invalid expression'||msg==='Unsupported expression'||msg==='Expression is empty')display='Некоректний вираз. Перевірте запис.';else if(msg==='Expression is not finite here')display=tr('finiteError');else if(msg==='Expression is too long'||msg==='Expression is too complex')display='Вираз занадто довгий або складний.';else if(msg==='Only numeric constants are allowed')display='Дозволені лише числові константи.';}$('#quality-value').textContent=tr('checkInput');$('#quality-caption').textContent=display;$('#quality-value').style.color='#d94f42';input.setAttribute('aria-invalid','true');editor.setAttribute('aria-invalid','true');}function clearError(){input.removeAttribute('aria-invalid');editor.removeAttribute('aria-invalid');$('#quality-value').style.color='';}
  document.querySelectorAll('.preset').forEach(btn=>btn.addEventListener('click',()=>{setEditorExpression(btn.dataset.expression);document.querySelectorAll('.preset').forEach(b=>b.classList.remove('active'));btn.classList.add('active');fit();}));
  $('#shuffle-function').addEventListener('click', () => {
    const presets = [...document.querySelectorAll('.preset')];
    const activePreset = presets.find((button) => button.classList.contains('active'));
    const alternatives = presets.filter((button) => button !== activePreset);
    const selected = alternatives[Math.floor(Math.random() * alternatives.length)] || presets[0];
    setEditorExpression(selected.dataset.expression);
    presets.forEach((button) => button.classList.toggle('active', button === selected));
    fit();
  });
  document.querySelectorAll('[data-key]').forEach(btn=>btn.addEventListener('click',()=>insertEditorText(btn.dataset.key)));
  document.querySelectorAll('[data-action]').forEach(btn=>btn.addEventListener('click',()=>{if(btn.dataset.action==='clear')setEditorExpression('',0);else if(btn.dataset.action==='backspace')deleteEditorBackward();else if(btn.dataset.action==='power')insertEditorText('^');}));
  // Keep the tab switch independent from the markup details: every panel in
  // the keyboard is a tab panel, so changing the selected tab always updates
  // both visibility and accessibility state.
  document.querySelectorAll('[data-keyboard-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const page = tab.dataset.keyboardTab;
      document.querySelectorAll('[data-keyboard-tab]').forEach((item) => {
        const selected = item === tab;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-selected', String(selected));
      });
      document.querySelectorAll('.keyboard-page').forEach((panel) => {
        const active = panel.id === `keyboard-${page}`;
        panel.classList.toggle('active', active);
        panel.hidden = !active;
      });
    });
  });

  $('#epochs-range').addEventListener('input', (event) => {
    state.epochs = Number(event.target.value);
    $('#epochs-value').textContent = state.epochs;
  });

  $('#pan-left').addEventListener('click', () => moveView(-1));
  $('#pan-right').addEventListener('click', () => moveView(1));
  $('#zoom-in').addEventListener('click', () => setZoom(0.75));
  $('#zoom-out').addEventListener('click', () => setZoom(1.333333));
  $('#zoom-reset').addEventListener('click', () => {
    state.viewCenter = 0;
    state.viewHalf = 1;
    state.cursorX = 0;
    drawChart();
  });

  $('#language-toggle').addEventListener('click', () => {
    const next = language === 'en' ? 'uk' : 'en';
    try { localStorage.setItem('ua-language', next); } catch {}
    applyLanguage(next);
    updateChartNote();
  });

  $('#units-range').addEventListener('input', (event) => {
    state.units = Number(event.target.value);
    $('#units-value').textContent = state.units;
  });
  $('#activation-select').addEventListener('change', (event) => { state.activation = event.target.value; });
  $('#decay-select').addEventListener('change', (event) => { state.decay = Number(event.target.value); });
  $('#learning-rate-select').addEventListener('change', (event) => { state.learningRate = Number(event.target.value); });
  $('#sample-count-select').addEventListener('change', (event) => { state.samples = Number(event.target.value); updateChartNote(); });
  $('#seed-input').addEventListener('change', (event) => {
    const value = Number(event.target.value);
    if (Number.isInteger(value) && value >= 0 && value <= 2147483647) state.seed = value;
    else event.target.value = String(state.seed);
  });
  $('#train-button').addEventListener('click', fit);

  window.addEventListener('resize', () => { if (state.model) renderAll(); });
  const progressFill = $('#scroll-progress-fill');
  let progressFrame = 0;
  const updateScrollProgress = () => {
    progressFrame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressFill.style.transform = `scaleX(${clamp(progress, 0, 1)})`;
  };
  window.addEventListener('scroll', () => {
    if (!progressFrame) progressFrame = window.requestAnimationFrame(updateScrollProgress);
  }, { passive: true });
  window.addEventListener('resize', updateScrollProgress);
  updateScrollProgress();

  const revealTargets = document.querySelectorAll(
    '.intro-grid, .experiment-intro, .experiment-layout, .explain-grid, .ocr-lab, .engineering-lab, .application-learning'
  );
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('has-scroll-reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealTargets.forEach((target) => revealObserver.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add('is-revealed'));
  }

  const sectionLinks = [...document.querySelectorAll('.site-nav a')];
  sectionLinks.forEach((link) => link.addEventListener('click', () => {
    sectionLinks.forEach((item) => {
      if (item === link) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    });
  }));
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!current) return;
      sectionLinks.forEach((link) => {
        if (link.hash === `#${current.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-18% 0px -72% 0px', threshold: 0 });
    sectionLinks.forEach((link) => {
      const target = document.querySelector(link.hash);
      if (target) sectionObserver.observe(target);
    });
  }
  // Browsers (Firefox especially) restore slider/select values after a reload. Read the
  // controls once so the training state matches what the page actually shows.
  (function syncStateFromControls() {
    const numeric = (selector) => { const el = $(selector); if (!el || el.value === '') return null; const value = Number(el.value); return Number.isFinite(value) ? value : null; };
    const units = numeric('#units-range'), epochs = numeric('#epochs-range'), decay = numeric('#decay-select');
    const learningRate = numeric('#learning-rate-select'), samples = numeric('#sample-count-select'), seed = numeric('#seed-input');
    if (units !== null) { state.units = units; const out = $('#units-value'); if (out) out.textContent = units; }
    if (epochs !== null) { state.epochs = epochs; const out = $('#epochs-value'); if (out) out.textContent = epochs; }
    if (decay !== null) state.decay = decay;
    if (learningRate !== null) state.learningRate = learningRate;
    if (samples !== null) state.samples = samples;
    if (seed !== null && Number.isInteger(seed) && seed >= 0 && seed <= 2147483647) state.seed = seed;
    const activation = $('#activation-select');
    if (activation && activationFns[activation.value]) state.activation = activation.value;
  })();
  // Canvas text is drawn once; repaint when the web font arrives so labels do not stay in the fallback face.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (state.model) renderAll(); });
  formatEditor(input.value, input.value.length, false);
  applyLanguage(language);
  updateChartNote();
  fit();
  renderUatFormula();
})();