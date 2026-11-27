(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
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
      pageTitle:'The Universal Approximator', brandEyebrow:'MATH FORGE / 01', brandTitle:'THE UNIVERSAL APPROXIMATOR', heroEyebrow:'ONE HIDDEN LAYER · ONE BIG IDEA', heroTitleOne:'Any continuous curve.', heroTitleTwo:'One network.', heroLead:'Explore the constructive intuition behind the universal approximation theorem. Draw a target function, widen the hidden layer, and watch a sum of simple nonlinear responses converge on it.', theoremIndex:'01 / THEOREM', theoremTitle:'Density, not magic.', theoremText:'A feed-forward network with a non-linear activation can approximate every continuous function on a compact interval to arbitrary accuracy — given enough hidden units.', specifyEyebrow:'A / SPECIFY', chooseFunction:'Choose your function', targetExpression:'Target expression', expressionHelp:'Use x ∈ [−1, 1]. Functions: sin, cos, tan, exp, log, abs, sqrt.', presetAria:'Example target functions', presetWave:'TRIGONOMETRIC', presetCubic:'CUBIC POLYNOMIAL', presetBump:'GAUSSIAN', presetKink:'ABSOLUTE-VALUE CUSP', keyboardAria:'Function editor keyboard', clear:'CLEAR', capacityEyebrow:'B / CAPACITY', shapeNetwork:'Shape the network', hiddenUnits:'Hidden units', coarse:'4 · coarse', dense:'64 · dense', activation:'Activation', weightDecay:'Weight decay', light:'light', balanced:'balanced', strong:'strong', fitNetwork:'FIT NETWORK', keyboardHint:'Tip: press <kbd>Space</kbd> to refit · <kbd>R</kbd> to randomize hidden units', liveReadout:'LIVE READOUT', approximationTitle:'Approximation in function space', targetLegend:'target f(x)', networkLegend:'network f̂(x)', chartAria:'Chart comparing the target function and neural network approximation', outputAxis:'OUTPUT', inputAxis:'INPUT x', chartNote:'compact domain · 161 evaluation points', metricsAria:'Approximation metrics', rmseCaption:'root mean square error', maxError:'MAX ERROR', maxErrorCaption:'worst point on domain', parameters:'PARAMETERS', parametersCaption:'learned coefficients', fitQuality:'FIT QUALITY', ready:'READY', pressFit:'press fit to begin', internalMechanism:'INTERNAL MECHANISM', fromInput:'From input to approximation', networkAria:'Diagram of the one hidden layer neural network', networkCaption:'line opacity = learned output weight · hover a neuron to inspect its parameters', mathView:'THE MATHEMATICAL VIEW', theoremExplainerOne:'What the theorem', theoremExplainerTwo:'actually says.', mathIntroOne:'A continuous function has no jumps: if you move x a little, the output moves a little too. We look only at the compact interval [−1, 1], so the problem has a clear, bounded stage.', mathIntroTwo:'Each hidden neuron makes one simple feature, such as a soft step or a smooth bend. The output layer scales these features and adds them together. With enough features, their weighted sum can get as close as we want to the target curve.', promiseTitle:'The approximation promise', promiseText:'In plain language: choose an accuracy bar ε, then a wide-enough network exists that stays below that error across the entire interval.', walkthroughEyebrow:'THE PROMISE, UNPACKED', walkthroughText:'Read this as a recipe: each neuron transforms x, each aᵢ decides how loudly that feature speaks, and c shifts the whole curve up or down.', conceptOneTitle:'Nonlinearity creates vocabulary', conceptOneText:'Without σ, stacked linear maps collapse to one straight-line map. The activation is what lets the network carve bends into the curve.', conceptTwoTitle:'Width controls resolution', conceptTwoText:'More units give the model more basis functions to combine. Slide from coarse to dense and watch the error respond.', conceptThreeTitle:'Approximate, never memorize', conceptThreeText:'The goal is small error everywhere on [−1, 1], not only at the sampled points. That is why the domain is compact and continuous.', conceptFourTitle:'ε measures “close enough”', conceptFourText:'The theorem does not promise a perfect copy with finite width. It promises that any chosen tolerance can be reached by adding enough hidden units.', footerTitle:'THE UNIVERSAL APPROXIMATOR', footerMade:'BUILT FOR CURIOSITY · 2026', footerTag:'CONTINUITY IS A SUPERPOWER', canvasInput:'INPUT', canvasHidden:'HIDDEN LAYER', canvasOutput:'OUTPUT', neuron:'neuron', excellent:'EXCELLENT', good:'GOOD', learning:'LEARNING', coarseQuality:'COARSE', denseApproximation:'dense approximation', fitComplete:'{units} units · refit complete', checkInput:'CHECK INPUT', finiteError:'The expression must stay finite on [−1, 1].'
    },
    uk: {
      networkFormulaAria:'Формула наближення нейронною мережею', proofFormulaAria:'Для кожного додатного епсилон існують нейрони та ваги, для яких максимальна похибка менша за епсилон',
      pageTitle:'Універсальний апроксиматор', brandEyebrow:'MATH FORGE / 01', brandTitle:'УНІВЕРСАЛЬНИЙ АПРОКСИМАТОР', heroEyebrow:'ОДИН ПРИХОВАНИЙ ШАР · ОДНА ВЕЛИКА ІДЕЯ', heroTitleOne:'Будь-яка неперервна крива.', heroTitleTwo:'Одна мережа.', heroLead:'Дослідіть конструктивну інтуїцію теореми про універсальну апроксимацію. Задайте цільову функцію, збільшіть прихований шар і спостерігайте, як сума простих нелінійних відгуків наближається до неї.', theoremIndex:'01 / ТЕОРЕМА', theoremTitle:'Щільність, а не магія.', theoremText:'Мережа прямого поширення з нелінійною активацією може наблизити будь-яку неперервну функцію на компактному відрізку з довільною точністю — якщо прихований шар достатньо широкий.', specifyEyebrow:'A / ЗАДАЙТЕ', chooseFunction:'Оберіть функцію', targetExpression:'Цільовий вираз', expressionHelp:'Використовуйте x ∈ [−1, 1]. Функції: sin, cos, tan, exp, log, abs, sqrt.', presetAria:'Приклади цільових функцій', presetWave:'ТРИГОНОМЕТРИЧНА', presetCubic:'КУБІЧНИЙ ПОЛІНОМ', presetBump:'ГАУСОВА', presetKink:'КУСПА З МОДУЛЕМ', keyboardAria:'Клавіатура редактора функцій', clear:'ОЧИСТИТИ', capacityEyebrow:'B / МІСТКІСТЬ', shapeNetwork:'Налаштуйте мережу', hiddenUnits:'Приховані нейрони', coarse:'4 · грубо', dense:'64 · щільно', activation:'Активація', weightDecay:'Регуляризація ваг', light:'слабка', balanced:'збалансована', strong:'сильна', fitNetwork:'НАВЧИТИ МЕРЕЖУ', keyboardHint:'Порада: натисніть <kbd>Space</kbd>, щоб перенавчити · <kbd>R</kbd>, щоб змінити приховані ваги', liveReadout:'ЖИВИЙ РЕЗУЛЬТАТ', approximationTitle:'Наближення у просторі функцій', targetLegend:'цільова f(x)', networkLegend:'мережева f̂(x)', chartAria:'Графік порівнює цільову функцію та наближення нейронної мережі', outputAxis:'ВИХІД', inputAxis:'ВХІД x', chartNote:'компактний відрізок · 161 точка', metricsAria:'Метрики наближення', rmseCaption:'середньоквадратична похибка', maxError:'МАКС. ПОХИБКА', maxErrorCaption:'найгірша точка відрізка', parameters:'ПАРАМЕТРИ', parametersCaption:'вивчені коефіцієнти', fitQuality:'ЯКІСТЬ', ready:'ГОТОВО', pressFit:'натисніть «навчити»', internalMechanism:'ВНУТРІШНІЙ МЕХАНІЗМ', fromInput:'Від входу до наближення', networkAria:'Діаграма нейронної мережі з одним прихованим шаром', networkCaption:'прозорість лінії = вивчена вихідна вага · наведіть на нейрон, щоб побачити параметри', mathView:'МАТЕМАТИЧНИЙ ПОГЛЯД', theoremExplainerOne:'Що насправді', theoremExplainerTwo:'стверджує теорема.', mathIntroOne:'Неперервна функція не має стрибків: якщо трохи змінити x, вихід теж зміниться трохи. Ми працюємо лише на компактному відрізку [−1, 1], тож задача має чітку, обмежену сцену.', mathIntroTwo:'Кожен прихований нейрон створює просту ознаку — наприклад, м’який поріг або плавний згин. Вихідний шар масштабує ці ознаки й додає їх. Якщо ознак достатньо, їхня зважена сума може бути як завгодно близькою до цільової кривої.', promiseTitle:'Обіцянка наближення', promiseText:'Простими словами: оберіть допустиму похибку ε — і знайдеться достатньо широка мережа, яка не перевищить її на всьому відрізку.', walkthroughEyebrow:'ОБІЦЯНКА ПРОСТИМИ СЛОВАМИ', walkthroughText:'Читайте формулу як рецепт: кожен нейрон перетворює x, кожен aᵢ визначає гучність цієї ознаки, а c зсуває всю криву вгору або вниз.', conceptOneTitle:'Нелінійність створює словник форм', conceptOneText:'Без σ композиція лінійних перетворень зводиться до однієї прямої. Активація дає змогу мережі вирізати вигини в кривій.', conceptTwoTitle:'Ширина керує роздільністю', conceptTwoText:'Більше нейронів дає більше базисних функцій для комбінування. Пересувайте повзунок і спостерігайте, як змінюється похибка.', conceptThreeTitle:'Наближаємо, а не зазубрюємо', conceptThreeText:'Мета — мала похибка всюди на [−1, 1], а не лише в окремих точках. Тому важливі компактний відрізок і неперервність.', conceptFourTitle:'ε вимірює «достатню близькість»', conceptFourText:'Теорема не обіцяє ідеальної копії при скінченній ширині. Вона каже, що будь-якої обраної точності можна досягти, додавши нейрони.', footerTitle:'УНІВЕРСАЛЬНИЙ АПРОКСИМАТОР', footerMade:'СТВОРЕНО З ЦІКАВОСТІ · 2026', footerTag:'НЕПЕРЕРВНІСТЬ — ЦЕ СИЛА', canvasInput:'ВХІД', canvasHidden:'ПРИХОВАНИЙ ШАР', canvasOutput:'ВИХІД', neuron:'нейрон', excellent:'ВІДМІННО', good:'ДОБРЕ', learning:'НАВЧАЄТЬСЯ', coarseQuality:'ГРУБО', denseApproximation:'щільне наближення', fitComplete:'{units} нейронів · перенавчання завершено', checkInput:'ПЕРЕВІРТЕ ВВІД', finiteError:'Вираз має залишатися скінченним на [−1, 1].'
    }
  };
  Object.assign(translations.en, {
    expressionHelp:'Work on x ∈ [−1, 1]. Available continuous-function building blocks: sin, cos, tan, sinh, cosh, tanh, asin, acos, atan, exp, log, ln, log10, abs, sqrt, cbrt, sigmoid, min, max.',
    fitComplete:'{units} units · {epochs} training passes complete', epochs:'Training passes', quick:'50 · quick', careful:'1200 · careful', epochsHelp:'More passes give the weights more chances to reduce the error.', keyboardTabsAria:'Keyboard pages', keyboardCommon:'COMMON', keyboardAdvanced:'ADVANCED', keyboardSymbols:'SYMBOLS', advancedKeyboardNote:'min and max take two arguments, e.g. min(x, 0).', symbolsKeyboardNote:'The power key opens a superscript; the next operator closes it.', graphControlsAria:'Graph controls', panLeftAria:'Move graph left', panRightAria:'Move graph right', zoomInAria:'Zoom in', zoomOutAria:'Zoom out', resetView:'RESET', pointInspector:'POINT INSPECTOR', chartNote:'compact domain · 161 evaluation points · hover or drag to inspect'
  });
  Object.assign(translations.uk, {
    pageTitle:'Універсальний апроксиматор', heroEyebrow:'ОДИН ПРИХОВАНИЙ ШАР · ОДНА ВАЖЛИВА ІДЕЯ', heroTitleOne:'Будь-яка неперервна крива.', heroTitleTwo:'Одна мережа.', heroLead:'Дослідіть, як працює теорема про універсальну апроксимацію. Задайте цільову функцію, збільшіть прихований шар і спостерігайте, як сума простих нелінійних відгуків наближається до неї.', theoremIndex:'01 / ТЕОРЕМА', theoremTitle:'Не магія, а щільність.', theoremText:'Нейронна мережа прямого поширення з нелінійною функцією активації може з довільною точністю наблизити будь-яку неперервну функцію на компактному відрізку, якщо прихований шар має достатню ширину.', specifyEyebrow:'A / ЗАДАЙТЕ', chooseFunction:'Оберіть функцію', targetExpression:'Вираз цільової функції', expressionHelp:'Працюємо на x ∈ [−1, 1]. Доступні будівельні блоки неперервних функцій: sin, cos, tan, sinh, cosh, tanh, asin, acos, atan, exp, log, ln, log10, abs, sqrt, cbrt, sigmoid, min, max.', presetAria:'Приклади цільових функцій', presetWave:'ТРИГОНОМЕТРИЧНА', presetCubic:'КУБІЧНИЙ ПОЛІНОМ', presetBump:'ГАУСОВА', presetKink:'КУСПА З МОДУЛЕМ', keyboardAria:'Клавіатура редактора функцій', clear:'ОЧИСТИТИ', capacityEyebrow:'B / МІСТКІСТЬ', shapeNetwork:'Налаштуйте мережу', hiddenUnits:'Приховані нейрони', coarse:'4 · грубо', dense:'64 · детально', activation:'Функція активації', weightDecay:'Штраф за великі ваги', light:'слабкий', balanced:'збалансований', strong:'сильний', fitNetwork:'НАВЧИТИ МЕРЕЖУ', keyboardHint:'Порада: натисніть <kbd>Space</kbd>, щоб повторити навчання, або <kbd>R</kbd>, щоб змінити початкові параметри.', liveReadout:'ПОТОЧНИЙ РЕЗУЛЬТАТ', approximationTitle:'Наближення у просторі функцій', targetLegend:'цільова f(x)', networkLegend:'мережева f̂(x)', chartAria:'Графік порівнює цільову функцію з наближенням нейронної мережі', outputAxis:'ВИХІД', inputAxis:'ВХІД x', chartNote:'компактний відрізок · 161 точка для перевірки · наведіть курсор або перетягніть графік', metricsAria:'Метрики наближення', rmseCaption:'середньоквадратична похибка', maxError:'НАЙБІЛЬША ПОХИБКА', maxErrorCaption:'найгірша точка на відрізку', parameters:'ПАРАМЕТРИ', parametersCaption:'вивчені коефіцієнти', fitQuality:'ЯКІСТЬ НАБЛИЖЕННЯ', ready:'ГОТОВО', pressFit:'натисніть «Навчити мережу»', internalMechanism:'ЯК ПРАЦЮЄ МЕРЕЖА', fromInput:'Від входу до наближення', networkAria:'Діаграма нейронної мережі з одним прихованим шаром', networkCaption:'прозорість лінії відповідає вихідній вазі · наведіть на нейрон, щоб побачити параметри', mathView:'МАТЕМАТИЧНИЙ ПОГЛЯД', theoremExplainerOne:'Що насправді', theoremExplainerTwo:'стверджує теорема.', mathIntroOne:'Неперервна функція не має стрибків: якщо трохи змінити x, значення функції теж зміниться трохи. Ми розглядаємо компактний відрізок [−1, 1], тому задача має чіткі межі.', mathIntroTwo:'Кожен прихований нейрон створює просту ознаку — наприклад, м’який поріг або плавний згин. Вихідний шар масштабує ці ознаки й додає їх. Якщо ознак достатньо, їхня зважена сума може бути як завгодно близькою до цільової кривої.', promiseTitle:'Гарантія наближення', promiseText:'Простими словами: оберіть допустиму похибку ε — і знайдеться достатньо широка мережа, яка не перевищить її на всьому відрізку.', walkthroughEyebrow:'ТЕОРЕМА — ПРОСТИМИ СЛОВАМИ', walkthroughText:'Сприймайте формулу як рецепт: кожен нейрон перетворює x, кожен коефіцієнт aᵢ визначає внесок цієї ознаки, а c зсуває всю криву вгору або вниз.', conceptOneTitle:'Нелінійність додає нові форми', conceptOneText:'Без σ послідовність лінійних перетворень зводиться до однієї прямої. Функція активації дає мережі змогу створювати вигини.', conceptTwoTitle:'Ширина визначає деталізацію', conceptTwoText:'Більше нейронів — більше базисних функцій для комбінування. Пересувайте повзунок і спостерігайте, як змінюється похибка.', conceptThreeTitle:'Наближаємо, а не запам’ятовуємо', conceptThreeText:'Мета — мала похибка на всьому [−1, 1], а не лише в окремих точках. Саме тому важливі неперервність і компактний відрізок.', conceptFourTitle:'ε задає допустиму похибку', conceptFourText:'Теорема не обіцяє ідеальної копії при скінченній ширині. Вона стверджує, що будь-якої наперед заданої точності можна досягти, додавши достатньо нейронів.', footerTitle:'УНІВЕРСАЛЬНИЙ АПРОКСИМАТОР', footerMade:'СТВОРЕНО З ЦІКАВОСТІ · 2026', footerTag:'НЕПЕРЕРВНІСТЬ — ЦЕ СИЛА', canvasInput:'ВХІД', canvasHidden:'ПРИХОВАНИЙ ШАР', canvasOutput:'ВИХІД', neuron:'нейрон', excellent:'ВІДМІННО', good:'ДОБРЕ', learning:'НАВЧАЄТЬСЯ', coarseQuality:'ГРУБО', denseApproximation:'точне наближення', fitComplete:'{units} нейронів · {epochs} проходів навчання завершено', epochs:'Кількість проходів', quick:'50 · швидко', careful:'1200 · ретельно', epochsHelp:'Більше проходів дає вагам більше можливостей зменшити похибку.', checkInput:'ПЕРЕВІРТЕ ВВІД', finiteError:'Вираз має залишатися скінченним на всьому відрізку [−1, 1].', keyboardTabsAria:'Сторінки клавіатури', keyboardCommon:'ОСНОВНІ', keyboardAdvanced:'РОЗШИРЕНІ', keyboardSymbols:'СИМВОЛИ', advancedKeyboardNote:'min і max приймають два аргументи, наприклад min(x, 0).', symbolsKeyboardNote:'Кнопка степеня відкриває верхній індекс; наступний оператор завершує його.', graphControlsAria:'Керування графіком', panLeftAria:'Перемістити графік ліворуч', panRightAria:'Перемістити графік праворуч', zoomInAria:'Збільшити масштаб', zoomOutAria:'Зменшити масштаб', resetView:'СКИНУТИ', pointInspector:'ТОЧКА НА ГРАФІКУ'
  });
  Object.assign(translations.en, {
    heroLead: 'Enter a target function, choose how wide the hidden layer should be, and watch the network learn a close match.',
    theoremTitle: 'A useful promise, not magic.',
    theoremText: 'With a nonlinear activation and enough hidden units, a feed-forward network can get arbitrarily close to any continuous function on a closed, bounded interval.',
    chooseFunction: 'Choose a target function',
    shapeNetwork: 'Tune the network',
    mathIntroOne: 'A continuous function has no sudden jumps: nudge x a little, and the output moves a little too. We work on the closed interval [−1, 1], which keeps the experiment focused and measurable.',
    mathIntroTwo: 'Each hidden neuron turns x into a small reusable shape. The output layer scales those shapes and adds them together. With enough of them, the sum can follow the target curve closely across the whole interval.',
    promiseText: 'In other words, pick an error limit ε. With enough hidden units, the network can stay within that limit across the whole interval.',
    epochs: 'Epochs'
  });
  Object.assign(translations.uk, {
    heroLead: 'Введіть цільову функцію, оберіть ширину прихованого шару й подивіться, як мережа навчається відтворювати її форму.',
    theoremTitle: 'Обіцянка, а не магія.',
    theoremText: 'Якщо використати нелінійну активацію та достатньо прихованих нейронів, мережа може як завгодно близько наблизити будь-яку неперервну функцію на замкненому обмеженому відрізку.',
    chooseFunction: 'Оберіть цільову функцію',
    shapeNetwork: 'Налаштуйте мережу',
    mathIntroOne: 'Неперервна функція не має раптових стрибків: трохи змініть x — і значення функції теж зміниться трохи. Ми працюємо на замкненому відрізку [−1, 1], тому експеримент має чіткі межі й вимірюваний результат.',
    mathIntroTwo: 'Кожен прихований нейрон перетворює x на просту форму, яку можна використати повторно. Вихідний шар масштабує ці форми та додає їх. Якщо форм достатньо, їхня сума добре відтворює цільову криву на всьому відрізку.',
    promiseText: 'Інакше кажучи, задайте допустиму похибку ε. Якщо прихованих нейронів достатньо, мережа залишатиметься в межах цієї похибки на всьому відрізку.',
    epochs: 'Епохи навчання'
  });
  translations.en.proofFormulaAria = 'For every x in I sub n, the pointwise error |G(x) − f(x)| is less than epsilon';
  translations.uk.proofFormulaAria = 'Для кожного x ∈ Iₙ поточкова похибка |G(x) − f(x)| менша за епсилон';
  translations.en.epochsHelp = 'The app fits the output weights first, then uses these passes to fine-tune every weight.';
  translations.uk.epochsHelp = 'Спочатку мережа підбирає вихідні ваги, а потім цими проходами уточнює всі параметри.';
  translations.en.targetExpressionAria='Target expression f(x)';
  translations.uk.targetExpressionAria='Вираз цільової функції f(x)';

  // Keep the interface explanatory, but use short, direct wording in both
  // languages. These final values intentionally replace the older, more
  // figurative labels above.
  Object.assign(translations.en, {
    networkFormulaAria: 'One-hidden-layer neural network formula',
    heroEyebrow: 'ONE HIDDEN LAYER',
    heroTitleOne: 'Approximate a function.',
    heroTitleTwo: 'With a neural network.',
    heroLead: 'Choose a target function, set the network size, and see how closely the network matches it.',
    theoremTitle: 'What the theorem says',
    theoremText: 'A neural network with a nonlinear activation can approximate any continuous function on a closed interval if it has enough hidden units.',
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
    fitNetwork: 'TRAIN NETWORK',
    keyboardHint: '',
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
    theoremExplainerOne: 'What the theorem',
    theoremExplainerTwo: 'says.',
    mathIntroOne: 'A continuous function changes without jumps. Here we use the interval [−1, 1], so the input range is fixed.',
    mathIntroTwo: 'Each hidden neuron computes one simple feature. The output layer multiplies these features by learned weights and adds them. With enough neurons, the result can be close to the target function.',
    promiseTitle: 'The approximation guarantee',
    promiseText: 'For any error limit ε > 0, there is a network wide enough to stay within that limit on the whole interval.',
    walkthroughEyebrow: 'THE FORMULA',
    walkthroughText: 'G is the network output. Each neuron computes σ(yⱼᵀx + θⱼ), and αⱼ controls its contribution.',
    conceptOneTitle: 'Nonlinearity adds flexibility',
    conceptOneText: 'If every layer were linear, the network could only represent a linear function. The activation function lets it model curves.',
    conceptTwoTitle: 'More units give more detail',
    conceptTwoText: 'Adding hidden units gives the network more features to combine.',
    conceptThreeTitle: 'The goal is a good fit',
    conceptThreeText: 'The network is trained on sample points, then checked across the interval.',
    conceptFourTitle: 'ε is the error limit',
    conceptFourText: 'The theorem says the error can be made as small as needed by using enough hidden units.',
    footerMade: '2026',
    canvasHidden: 'HIDDEN LAYER'
  });
  Object.assign(translations.uk, {
    networkFormulaAria: 'Формула нейронної мережі з одним прихованим шаром',
    heroEyebrow: 'ОДИН ПРИХОВАНИЙ ШАР',
    heroTitleOne: 'Наближення функції.',
    heroTitleTwo: 'За допомогою нейронної мережі.',
    heroLead: 'Оберіть цільову функцію, задайте розмір мережі та подивіться, наскільки добре вона її наближає.',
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
    theoremExplainerOne: 'Що стверджує',
    theoremExplainerTwo: 'теорема.',
    mathIntroOne: 'Неперервна функція змінюється без стрибків. Тут ми працюємо на відрізку [−1, 1], тому діапазон входу фіксований.',
    mathIntroTwo: 'Кожен прихований нейрон обчислює просту ознаку. Вихідний шар множить ці ознаки на вивчені ваги й додає їх. Якщо нейронів достатньо, результат може бути близьким до цільової функції.',
    promiseTitle: 'Гарантія наближення',
    promiseText: 'Для будь-якої допустимої похибки ε > 0 існує достатньо широка мережа, яка не виходить за цю похибку на всьому відрізку.',
    walkthroughEyebrow: 'ФОРМУЛА',
    walkthroughText: 'G — це вихід мережі. Кожен нейрон обчислює σ(yⱼᵀx + θⱼ), а αⱼ визначає його внесок.',
    conceptOneTitle: 'Нелінійність додає гнучкість',
    conceptOneText: 'Якби всі шари були лінійними, мережа могла б описувати лише лінійну функцію. Функція активації дає змогу моделювати криві.',
    conceptTwoTitle: 'Більше нейронів — більше деталей',
    conceptTwoText: 'Додаткові приховані нейрони дають мережі більше ознак для комбінування.',
    conceptThreeTitle: 'Мета — добре наближення',
    conceptThreeText: 'Мережа навчається на точках, а потім перевіряється на всьому відрізку.',
    conceptFourTitle: 'ε — це межа похибки',
    conceptFourText: 'Теорема стверджує, що похибку можна зробити як завгодно малою, якщо використати достатньо прихованих нейронів.',
    footerMade: '2026',
    canvasHidden: 'ПРИХОВАНИЙ ШАР'
  });
  // Keep the preset names short and shape-based across all translation overrides.
  Object.assign(translations.en, { presetCubic: 'CUBIC', presetKink: 'RIPPLED W-CURVE' });
  Object.assign(translations.uk, { presetCubic: 'КУБІЧНА', presetKink: 'ХВИЛЯСТА W-КРИВА' });
  const requestedLanguage = new URLSearchParams(window.location.search).get('lang');
  let language = requestedLanguage === 'uk' ? 'uk' : (() => { try { return localStorage.getItem('ua-language') || 'en'; } catch { return 'en'; } })();
  const tr = (key) => translations[language][key] || translations.en[key] || key;
  function applyLanguage(next) { language = next; document.documentElement.lang = language; document.title = tr('pageTitle'); document.querySelectorAll('[data-i18n]').forEach((el) => { const key = el.dataset.i18n; el[key === 'keyboardHint' ? 'innerHTML' : 'textContent'] = tr(key); }); document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => el.setAttribute('aria-label', tr(el.dataset.i18nAriaLabel))); const button=$('#language-toggle'); button.innerHTML=language==='en'?'<b>EN</b> <span>/</span> UA':'EN <span>/</span> <b>UA</b>'; button.setAttribute('aria-pressed', String(language==='uk')); button.setAttribute('aria-label', language==='en'?'Switch to Ukrainian':'Перемкнути українською'); if(state.model)renderAll(); }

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
      if (/[a-zA-Zπ]/.test(c)) { const match = source.slice(i).match(/^(?:[a-zA-Z]+|π)/); raw.push({type:'name', value:match[0].toLowerCase()}); i += match[0].length; continue; }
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
    const precedence = {'+':1,'-':1,'*':2,'/':2,'^':3,'u+':4,'u-':4};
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
        while (ops.length && (ops.at(-1).type === 'func' || (ops.at(-1).type !== '(' && (precedence[ops.at(-1).value] > precedence[operator] || (precedence[ops.at(-1).value] === precedence[operator] && !rightAssociative.has(operator)))))) output.push(ops.pop());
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
  // ── Network model display ────────────────────────────────────────────────
  // Training happens in neural_network.py. The browser only evaluates the
  // returned weights while drawing the chart and network diagram.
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

  // The Python service is the normal training path. This small browser copy
  // keeps the page usable when index.html is opened directly or served by a
  // static preview server that does not expose /api/fit.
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
    const hiddenRate = ['relu', 'leaky_relu', 'elu'].includes(model.activation) ? 0.006 : 0.012;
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
      update(model.a, gradients.a, first.a, second.a, 0.018);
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
    const button = $('#train-button');
    button.disabled = true;
    try {
      let result;
      try {
        const response = await fetch('/api/fit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            expression: cleanExpression,
            units: state.units,
            epochs: state.epochs,
            activation: state.activation,
            decay: state.decay,
            samples: state.samples,
            seed: state.seed
          })
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          const error = new Error(payload.error || 'Training failed');
          error.serviceUnavailable = [404, 405, 500, 501, 502, 503].includes(response.status);
          throw error;
        }
        result = payload;
      } catch (error) {
        if (!error.serviceUnavailable && !(error instanceof TypeError)) throw error;
        result = fitLocally(targetFunction);
      }
      if (requestId !== fitRequest) return;
      state.expression = cleanExpression;
      state.model = result.model;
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
    $('#quality-caption').textContent = tr('fitComplete')
      .replace('{units}', state.units)
      .replace('{epochs}', state.epochs);
  }
  // ── Chart and network visualisation ──────────────────────────────────────
  function resizeCanvas(c){const rect=c.getBoundingClientRect(),d=window.devicePixelRatio||1;c.width=Math.max(1,rect.width*d);c.height=Math.max(1,rect.height*d);return [rect.width,rect.height,d];}
  const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
  const chartBounds = () => { const center=clamp(state.viewCenter,-1+state.viewHalf,1-state.viewHalf); return [center-state.viewHalf,center+state.viewHalf]; };
  const targetAt = (x) => state.targetFn ? state.targetFn(x) : 0;
  const numberLabel = (value) => Math.abs(value)<0.0005 ? '0' : value.toFixed(3).replace(/\.000$/,'');
  function updateInspector(){const x=clamp(state.cursorX,-1,1),target=targetAt(x),model=predict(x),error=Math.abs(target-model);$('#cursor-x').textContent=numberLabel(x);$('#cursor-target').textContent=numberLabel(target);$('#cursor-model').textContent=numberLabel(model);$('#cursor-error').textContent=numberLabel(error);$('#zoom-value').textContent=`${(1/state.viewHalf).toFixed(1).replace('.0','')}×`;}
  function chartXFromPointer(event){const rect=chart.getBoundingClientRect(),pad={l:30,r:14},ratio=clamp((event.clientX-rect.left-pad.l)/(rect.width-pad.l-pad.r),0,1),[left,right]=chartBounds();return left+ratio*(right-left);}
  function drawChart(){
    const [w,h,d]=resizeCanvas(chart),ctx=chart.getContext('2d');ctx.scale(d,d);const pad={l:30,r:14,t:12,b:20},cw=w-pad.l-pad.r,ch=h-pad.t-pad.b,[left,right]=chartBounds();ctx.clearRect(0,0,w,h);
    const sample=[];for(let i=0;i<161;i++){const x=left+(right-left)*i/160;sample.push({x,y:targetAt(x),model:predict(x)});}
    const values=sample.flatMap(point=>[point.y,point.model]);let lo=Math.min(-1,...values),hi=Math.max(1,...values);const margin=Math.max((hi-lo)*.12,.08);lo-=margin;hi+=margin;const X=x=>pad.l+(x-left)/(right-left)*cw,Y=y=>pad.t+(hi-y)/(hi-lo)*ch;
    ctx.strokeStyle='#e8edf0';ctx.lineWidth=1;for(let i=0;i<=4;i++){const ratio=i/4,x=pad.l+ratio*cw;ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,h-pad.b);ctx.stroke();const y=pad.t+ratio*ch;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();}
    const line=(color,get)=>{ctx.beginPath();sample.forEach((point,i)=>{const xx=X(point.x),yy=Y(get(point));i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)});ctx.strokeStyle=color;ctx.lineWidth=2.3;ctx.lineJoin='round';ctx.stroke();};line('#f06452',point=>point.y);line('#2e6fff',point=>point.model);
    if(state.cursorX>=left&&state.cursorX<=right){const x=X(state.cursorX),target=targetAt(state.cursorX),model=predict(state.cursorX);ctx.setLineDash([4,4]);ctx.strokeStyle='#8d9aa8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,h-pad.b);ctx.stroke();ctx.setLineDash([]);[[target,'#f06452'],[model,'#2e6fff']].forEach(([value,color])=>{ctx.fillStyle='#fff';ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,Y(value),4.5,0,Math.PI*2);ctx.fill();ctx.stroke();});}
    $('#axis-left').textContent=numberLabel(left);$('#axis-center').textContent=numberLabel((left+right)/2);$('#axis-right').textContent=numberLabel(right);updateInspector();
  }
  function drawNetwork(){const [w,h,d]=resizeCanvas(networkCanvas),ctx=networkCanvas.getContext('2d');ctx.scale(d,d);ctx.clearRect(0,0,w,h);if(!state.model)return;const m=state.model, maxDraw=Math.min(m.units,24), xs=[45,w*.34,w-65], yIn=h/2;const hy=i=>18+i*(h-45)/Math.max(1,maxDraw-1);networkCanvas._layout={w,h,xs,hy,maxDraw};ctx.font='11px DM Mono';ctx.textAlign='center';ctx.fillStyle='#8b99a7';ctx.fillText(tr('canvasInput'),xs[0],h-8);ctx.fillText(tr('canvasHidden'),xs[1],h-8);ctx.fillText(tr('canvasOutput'),xs[2],h-8);ctx.strokeStyle='#dce3e8';ctx.lineWidth=1;for(let i=0;i<maxDraw;i++){const alpha=.12+.7*Math.min(1,Math.abs(m.a[i+1])/(Math.max(...m.a.slice(1).map(Math.abs))||1));ctx.strokeStyle=`rgba(240,100,82,${alpha})`;ctx.beginPath();ctx.moveTo(xs[0]+9,yIn);ctx.lineTo(xs[1]-9,hy(i));ctx.stroke();ctx.strokeStyle=`rgba(46,111,255,${alpha})`;ctx.beginPath();ctx.moveTo(xs[1]+9,hy(i));ctx.lineTo(xs[2]-9,yIn);ctx.stroke();} [[xs[0],yIn,8,'#2e6fff'],[xs[2],yIn,10,'#ffc94e']].forEach(([x,y,r,c])=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();});for(let i=0;i<maxDraw;i++){ctx.fillStyle='#fff';ctx.strokeStyle='#f06452';ctx.lineWidth=2;ctx.beginPath();ctx.arc(xs[1],hy(i),7,0,Math.PI*2);ctx.fill();ctx.stroke();}if(m.units>maxDraw){ctx.fillStyle='#9aa6b2';ctx.font='11px DM Mono';ctx.fillText(`+ ${m.units-maxDraw} more`,xs[1],h-8);}}
  // ── Pointer, keyboard, and control interactions ──────────────────────────
  let chartDrag=null;
  function moveView(direction){state.viewCenter=clamp(state.viewCenter+direction*state.viewHalf*.35,-1+state.viewHalf,1-state.viewHalf);state.cursorX=clamp(state.cursorX,-1,1);drawChart();}
  function setZoom(factor){const oldHalf=state.viewHalf,newHalf=clamp(oldHalf*factor,.125,1),focus=clamp(state.cursorX,-1,1);state.viewHalf=newHalf;state.viewCenter=clamp(focus-(focus-state.viewCenter)*(newHalf/oldHalf),-1+newHalf,1-newHalf);drawChart();}
  chart.addEventListener('pointermove',(event)=>{const x=chartXFromPointer(event);if(chartDrag){const rect=chart.getBoundingClientRect(),delta=(event.clientX-chartDrag.startX)/(rect.width-44)*(state.viewHalf*2);state.viewCenter=clamp(chartDrag.center-delta,-1+state.viewHalf,1-state.viewHalf);}state.cursorX=x;drawChart();});
  chart.addEventListener('pointerdown',(event)=>{chart.setPointerCapture(event.pointerId);chartDrag={startX:event.clientX,center:state.viewCenter};state.cursorX=chartXFromPointer(event);drawChart();});
  chart.addEventListener('pointerup',(event)=>{chart.releasePointerCapture(event.pointerId);chartDrag=null;});
  chart.addEventListener('keydown',(event)=>{if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;event.preventDefault();const [left,right]=chartBounds(),step=(right-left)/80;state.cursorX=clamp(state.cursorX+(event.key==='ArrowRight'?step:-step),-1,1);drawChart();});
  chart.addEventListener('wheel',(event)=>{event.preventDefault();if(event.ctrlKey||event.metaKey){state.cursorX=chartXFromPointer(event);setZoom(event.deltaY>0?1.18:.85);}else{state.viewCenter=clamp(state.viewCenter+event.deltaY*.0015*state.viewHalf,-1+state.viewHalf,1-state.viewHalf);state.cursorX=chartXFromPointer(event);drawChart();}},{passive:false});
  networkCanvas.addEventListener('mousemove',(e)=>{if(!state.model||!networkCanvas._layout)return;const r=networkCanvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,L=networkCanvas._layout;let hit=-1;for(let i=0;i<L.maxDraw;i++)if(Math.hypot(x-L.xs[1],y-L.hy(i))<13){hit=i;break;}const tip=$('#network-tooltip');if(hit<0){tip.style.display='none';networkCanvas.style.cursor='default';return;}const m=state.model;tip.innerHTML=`<strong>${tr('neuron')} ${hit+1}</strong><br>w = ${m.w[hit].toFixed(2)} · b = ${m.b[hit].toFixed(2)}<br>a = ${m.a[hit+1].toFixed(3)}`;tip.style.display='block';networkCanvas.style.cursor='crosshair';});networkCanvas.addEventListener('mouseleave',()=>{$('#network-tooltip').style.display='none';networkCanvas.style.cursor='default';});
  function showError(msg){let display=msg;if(language==='uk'){if(msg.startsWith('Unknown name:'))display=`Невідома назва: ${msg.slice(13)}`;else if(msg.startsWith('Unexpected character:'))display=`Несподіваний символ: ${msg.slice(21)}`;else if(msg==='Unmatched parenthesis')display='Перевірте дужки: одна з них не має пари.';}$('#quality-value').textContent=tr('checkInput');$('#quality-caption').textContent=display;$('#quality-value').style.color='#d94f42';input.setAttribute('aria-invalid','true');}function clearError(){input.removeAttribute('aria-invalid');$('#quality-value').style.color='';}
  document.querySelectorAll('.preset').forEach(btn=>btn.addEventListener('click',()=>{setEditorExpression(btn.dataset.expression);document.querySelectorAll('.preset').forEach(b=>b.classList.remove('active'));btn.classList.add('active');fit();}));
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
  });

  $('#units-range').addEventListener('input', (event) => {
    state.units = Number(event.target.value);
    $('#units-value').textContent = state.units;
  });
  $('#activation-select').addEventListener('change', (event) => { state.activation = event.target.value; });
  $('#decay-select').addEventListener('change', (event) => { state.decay = Number(event.target.value); });
  $('#train-button').addEventListener('click', fit);

  window.addEventListener('resize', () => { if (state.model) renderAll(); });
  formatEditor(input.value, input.value.length, false);
  applyLanguage(language);
  fit();
  renderUatFormula();
})();
