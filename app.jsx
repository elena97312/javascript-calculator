const DIGITS = [
  { id: 'seven', label: '7' },
  { id: 'eight', label: '8' },
  { id: 'nine', label: '9' },
  { id: 'four', label: '4' },
  { id: 'five', label: '5' },
  { id: 'six', label: '6' },
  { id: 'one', label: '1' },
  { id: 'two', label: '2' },
  { id: 'three', label: '3' },
  { id: 'zero', label: '0' }
];

const OPS = [
  { id: 'divide', label: '/' },
  { id: 'multiply', label: '*' },
  { id: 'subtract', label: '-' },
  { id: 'add', label: '+' }
];

function sanitizeExpression(expr) {
  // Rimuove operatori finali ripetuti (mantiene l'ultimo, eccetto il meno per negativo)
  return expr.replace(/([+*/]-?)?([+*/])$/,'$2');
}

function evaluateExpression(expr) {
  try {
    // Evita operatori finali
    let sanitized = expr.replace(/([+\-*/])+$/,'');
    // Calcola con precisione ragionevole
    // eslint-disable-next-line no-new-func
    let result = Function('return ' + sanitized)();
    if (!isFinite(result)) return 'Error';
    // Arrotonda a 10 decimali, poi rimuovi zeri finali
    const rounded = Math.round(result * 1e10) / 1e10;
    return String(rounded).replace(/\.0+$/,'').replace(/(\.\d*?)0+$/,'$1');
  } catch (e) {
    return 'Error';
  }
}

function App() {
  const [display, setDisplay] = React.useState('0');
  const [expr, setExpr] = React.useState('0');
  const [justEvaluated, setJustEvaluated] = React.useState(false);

  const clearAll = () => {
    setDisplay('0');
    setExpr('0');
    setJustEvaluated(false);
  };

  const handleDigit = (d) => {
    if (justEvaluated) {
      setExpr(d === '0' ? '0' : d);
      setDisplay(d);
      setJustEvaluated(false);
      return;
    }
    const parts = expr.split(/([+\-*/])/);
    const last = parts[parts.length - 1];
    if (/^[+\-*/]$/.test(last)) {
      // iniziando un nuovo numero dopo un operatore
      if (d === '0') {
        setExpr(expr + '0');
        setDisplay('0');
      } else {
        setExpr(expr + d);
        setDisplay(d);
      }
      return;
    }
    // Siamo nel contesto di un numero
    if (last === '0') {
      // evita zeri iniziali multipli
      if (d === '0') {
        setExpr(expr); // nessun cambiamento
        setDisplay('0');
      } else {
        // rimpiazza lo 0
        const newExpr = expr.replace(/0$/,'') + d;
        setExpr(newExpr);
        setDisplay(d);
      }
    } else {
      const newExpr = expr + d;
      setExpr(newExpr);
      setDisplay(last + d);
    }
  };

  const handleDecimal = () => {
    if (justEvaluated) {
      setExpr('0.');
      setDisplay('0.');
      setJustEvaluated(false);
      return;
    }
    const parts = expr.split(/([+\-*/])/);
    const last = parts[parts.length - 1];
    if (/^[+\-*/]$/.test(last)) {
      // inizia nuovo numero decimale dopo un operatore
      setExpr(expr + '0.');
      setDisplay('0.');
      return;
    }
    if (last.includes('.')) return; // non permettere due punti decimali nello stesso numero
    const newExpr = expr + '.';
    setExpr(newExpr);
    setDisplay(last + '.');
  };

  const handleOperator = (op) => {
    if (justEvaluated) {
      setJustEvaluated(false);
    }
    let e = expr;
    // Se l'espressione è solo 0, consenti solo il meno per iniziare con negativo
    if (e === '0') {
      if (op === '-') {
        setExpr('-');
        setDisplay('-');
      }
      return;
    }
    // Gestisci operatori consecutivi: consenti pattern come *- per negativi, altrimenti sostituisci con l'ultimo
    if (/[+\-*/]$/.test(e)) {
      if (op === '-' && !/[-]$/.test(e)) {
        setExpr(e + '-');
        setDisplay('-');
        return;
      }
      // sostituisci l'ultimo/i operatori con quello corrente
      e = e.replace(/([+\-*/])+-?$/,'');
      e += op;
      setExpr(e);
      setDisplay(op);
      return;
    }
    const newExpr = e + op;
    setExpr(newExpr);
    setDisplay(op);
  };

  const handleEquals = () => {
    const val = evaluateExpression(expr);
    setDisplay(String(val));
    setExpr(String(val));
    setJustEvaluated(true);
  };

  return (
    <div className="calculator" id="calculator">
      <div className="brand"><h1>JS Calculator</h1><button id="clear" className="btn op" onClick={clearAll}>AC</button></div>
      <div id="display">{display}</div>
      <div className="grid">
        {/* Operatori */}
        <button id="divide" className="btn op" onClick={() => handleOperator('/')}>/</button>
        <button id="multiply" className="btn op" onClick={() => handleOperator('*')}>*</button>
        <button id="subtract" className="btn op" onClick={() => handleOperator('-')}>-</button>
        <button id="add" className="btn op" onClick={() => handleOperator('+')}>+</button>

        {/* Cifre 7 8 9 4 5 6 1 2 3 0 */}
        {DIGITS.filter(d => ['7','8','9','4','5','6','1','2','3'].includes(d.label)).map(d => (
          <button key={d.id} id={d.id} className="btn" onClick={() => handleDigit(d.label)}>{d.label}</button>
        ))}

        {/* zero e punto */}
        <button id="zero" className="btn wide" onClick={() => handleDigit('0')}>0</button>
        <button id="decimal" className="btn" onClick={handleDecimal}>.</button>

        {/* uguale */}
        <button id="equals" className="btn equals tall" onClick={handleEquals}>=</button>
      </div>
      <div className="footer">freeCodeCamp – JavaScript Calculator</div>
    </div>
  );
}

ReactDOM.render(<App />, document.getElementById('root'));
