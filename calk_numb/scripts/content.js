const observer = new MutationObserver(() => {
  attachWidgets();
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});


function attachWidgets() {
  const subjectWrappers = document.querySelectorAll(
    'div.MuiBox-root.diary-emotion-cache-z0ib9y-wrapper'
  );

  subjectWrappers.forEach(wrapper => {
    if (wrapper.querySelector('.grades-widget')) return;

    const gradesContainer = wrapper.querySelector(
      '.diary-emotion-cache-19h8344-marksItems'
    );
    if (!gradesContainer) return;

    const grades = parseGrades(gradesContainer);

    const widget = createWidget(grades);
    gradesContainer.insertAdjacentElement('afterend', widget);
  });
}


function parseGrades(container) {
  const gradeBlocks = container.children;
  const grades = [];

  [...gradeBlocks].forEach(block => {
    const valueEl = block.querySelector('p');
    if (!valueEl) return;

    const value = Number(valueEl.textContent.trim());
    if (isNaN(value)) return;

    const weightEl = block.querySelector('span');
    const weight = weightEl ? Number(weightEl.textContent.trim()) : 1;

    grades.push({ value, weight });
  });

  return grades;
}


function calculateAverage(grades) {
  if (!grades.length) return 0;

  let sum = 0;
  let weights = 0;

  grades.forEach(g => {
    sum += g.value * g.weight;
    weights += g.weight;
  });

  return sum / weights;
}


function createWidget(realGrades) {
  let virtualGrades = [];

  const el = document.createElement('div');
  el.className = 'grades-widget';
  el.style.cssText = `
    // border: 2px solid #1976d2;
    border-radius: 12px;
    padding: 8px;
    margin-top: 6px;
    font-size: 16px;
    background: #f5faff;
    width: fit-content;
    // margin-left: 0;
  `;

  el.innerHTML = `
    <div><b>Текущий средний:</b> <span class="cur"></span></div>
    <div style="margin-top:4px">Добавить оценку:</div>
    <div>
      <button data-v="2">2</button>
      <button data-v="3">3</button>
      <button data-v="4">4</button>
      <button data-v="5">5</button>
    </div>
    <div style="margin-top:4px">
      <b>Возможный средний:</b> <span class="next"></span> <button style="margin-left:10px" class="reset">Сброс</button>
    </div>
    <div class="virtual" style="opacity:.7"></div>
  `;


  const curEl = el.querySelector('.cur');
  const nextEl = el.querySelector('.next');
  const virtualEl = el.querySelector('.virtual');


  function render() {
    curEl.textContent = calculateAverage(realGrades).toFixed(2);
    nextEl.textContent = calculateAverage([...realGrades, ...virtualGrades]).toFixed(2);
    virtualEl.textContent =
      virtualGrades.length
        ? 'Виртуальные оценки: ' + virtualGrades.map(g => `${g.value}×${g.weight}`).join(', ')
        : '';
  }

  el.querySelectorAll('button[data-v]').forEach(btn => {
    btn.onclick = () => {
      virtualGrades.push({ value: Number(btn.dataset.v), weight: 1 });
      render();
    };
  });

  el.querySelector('.reset').onclick = () => {
    virtualGrades = [];
    render();
  };



  render();
  return el;
}
