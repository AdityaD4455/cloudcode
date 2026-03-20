// ─────────────────────────────────────────
// editor.js  —  CloudCode Enhanced
// Features: 5 languages, Find/Replace, History,
// Themes, Font size, Download, Copy, Snippets,
// Auto-brackets, Word wrap, Fullscreen, Stats
// ─────────────────────────────────────────

// ── CONFIG ────────────────────────────────
const GROQ_API_KEY = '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';

// ── STATE ─────────────────────────────────
let currentLang     = 'python';
let currentUser     = null;
let wordWrap        = false;
let currentFontSize = 13;
let isFullscreen    = false;
let outputHeight    = 220;
let findMatches     = [];
let findIndex       = 0;
let isLightTheme    = false;

// ── LANGUAGE DEFINITIONS ──────────────────
const LANG = {
  python:     { ext: 'py',   label: '🐍 Python',     icon: '🐍', comment: '#'  },
  javascript: { ext: 'js',   label: '🟨 JavaScript', icon: '🟨', comment: '//' },
  java:       { ext: 'java', label: '☕ Java',        icon: '☕', comment: '//' },
  cpp:        { ext: 'cpp',  label: '⚙ C++',         icon: '⚙',  comment: '//' },
  c:          { ext: 'c',    label: '🔵 C',           icon: '🔵', comment: '//' },
};

// ── STARTER CODE ──────────────────────────
const STARTER = {
  python: `# CloudCode — Python
print("Hello, World! 🌍")

name = "CloudCoder"
for i in range(1, 4):
    print(f"Step {i}: Welcome, {name}!")

nums = [10, 20, 30, 40, 50]
print(f"Sum = {sum(nums)}, Avg = {sum(nums)/len(nums)}")
`,
  javascript: `// CloudCode — JavaScript
console.log("Hello, World! 🌍");

const name = "CloudCoder";
for (let i = 1; i <= 3; i++) {
    console.log(\`Step \${i}: Welcome, \${name}!\`);
}

const nums = [10, 20, 30, 40, 50];
const sum = nums.reduce((a, b) => a + b, 0);
console.log(\`Sum = \${sum}, Avg = \${sum / nums.length}\`);
`,
  java: `// CloudCode — Java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World! 🌍");

        String name = "CloudCoder";
        for (int i = 1; i <= 3; i++) {
            System.out.println("Step " + i + ": Welcome, " + name + "!");
        }

        int[] nums = {10, 20, 30, 40, 50};
        int sum = 0;
        for (int n : nums) sum += n;
        System.out.println("Sum = " + sum + ", Avg = " + (sum / nums.length));
    }
}
`,
  cpp: `// CloudCode — C++
#include <iostream>
#include <vector>
#include <numeric>
using namespace std;

int main() {
    cout << "Hello, World! 🌍" << endl;

    string name = "CloudCoder";
    for (int i = 1; i <= 3; i++) {
        cout << "Step " << i << ": Welcome, " << name << "!" << endl;
    }

    vector<int> nums = {10, 20, 30, 40, 50};
    int sum = accumulate(nums.begin(), nums.end(), 0);
    cout << "Sum = " << sum << ", Avg = " << sum / (int)nums.size() << endl;

    return 0;
}
`,
  c: `// CloudCode — C
#include <stdio.h>

int main() {
    printf("Hello, World!\\n");

    char name[] = "CloudCoder";
    for (int i = 1; i <= 3; i++) {
        printf("Step %d: Welcome, %s!\\n", i, name);
    }

    int nums[] = {10, 20, 30, 40, 50};
    int sum = 0;
    int len = sizeof(nums) / sizeof(nums[0]);
    for (int i = 0; i < len; i++) sum += nums[i];
    printf("Sum = %d, Avg = %d\\n", sum, sum / len);

    return 0;
}
`,
};

// ── CODE SNIPPETS ─────────────────────────
const SNIPPETS = {
  python: [
    { label: 'for loop',  code: 'for i in range(10):\n    print(i)' },
    { label: 'function',  code: 'def my_func(x):\n    return x * 2' },
    { label: 'list comp', code: 'result = [x**2 for x in range(10)]' },
    { label: 'try/except',code: 'try:\n    pass\nexcept Exception as e:\n    print(e)' },
    { label: 'class',     code: 'class MyClass:\n    def __init__(self):\n        pass' },
  ],
  javascript: [
    { label: 'arrow fn',  code: 'const fn = (x) => x * 2;' },
    { label: 'async fn',  code: 'async function fetchData() {\n    const res = await fetch(url);\n    return res.json();\n}' },
    { label: 'array map', code: 'const result = arr.map(x => x * 2);' },
    { label: 'class',     code: 'class MyClass {\n    constructor() {}\n    method() {}\n}' },
    { label: 'promise',   code: 'new Promise((resolve, reject) => {\n    resolve(42);\n});' },
  ],
  java: [
    { label: 'for loop',  code: 'for (int i = 0; i < 10; i++) {\n    System.out.println(i);\n}' },
    { label: 'method',    code: 'public static int add(int a, int b) {\n    return a + b;\n}' },
    { label: 'ArrayList', code: 'ArrayList<Integer> list = new ArrayList<>();\nlist.add(1);' },
    { label: 'try/catch', code: 'try {\n    // code\n} catch (Exception e) {\n    e.printStackTrace();\n}' },
  ],
  cpp: [
    { label: 'for loop',  code: 'for (int i = 0; i < 10; i++) {\n    cout << i << endl;\n}' },
    { label: 'function',  code: 'int add(int a, int b) {\n    return a + b;\n}' },
    { label: 'vector',    code: 'vector<int> v = {1, 2, 3};\nfor (auto x : v) cout << x;' },
    { label: 'struct',    code: 'struct Point {\n    int x, y;\n};' },
  ],
  c: [
    { label: 'for loop',  code: 'for (int i = 0; i < 10; i++) {\n    printf("%d\\n", i);\n}' },
    { label: 'function',  code: 'int add(int a, int b) {\n    return a + b;\n}' },
    { label: 'scanf',     code: 'int n;\nscanf("%d", &n);' },
    { label: 'struct',    code: 'struct Point {\n    int x, y;\n};' },
  ],
};

// ── AUTO BRACKET PAIRS ────────────────────
const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
const CLOSE_CHARS = new Set([')', ']', '}', '"', "'"]);

// ── INIT ──────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  currentUser = localStorage.getItem('cc_user');
  if (!currentUser) { window.location.href = 'index.html'; return; }

  const users = getUsers();
  document.getElementById('user-name').textContent = currentUser;
  document.getElementById('user-avatar').textContent = currentUser[0].toUpperCase();

  // Restore preferences
  const prefs = users[currentUser] || {};
  currentFontSize = prefs.fontSize || 13;
  isLightTheme    = prefs.theme === 'light';
  applyFontSize();
  applyTheme();

  setLang('python');
  loadProgramsList();
  renderSnippets();

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key === 'Enter') { e.preventDefault(); runCode(); }
    if (ctrl && e.key === 's')     { e.preventDefault(); saveProgram(); }
    if (ctrl && e.key === 'h')     { e.preventDefault(); toggleFindReplace(); }
    if (ctrl && e.key === '?')     { e.preventDefault(); showShortcuts(); }
    if (e.key === 'Escape')        { closePanels(); }
  });

  document.getElementById('editor').addEventListener('scroll', syncScroll);

  // Close user dropdown on outside click
  document.addEventListener('click', e => {
    const dd = document.getElementById('user-dropdown');
    if (!e.target.closest('.user-pill') && !e.target.closest('.user-dropdown')) {
      dd.classList.remove('open');
    }
    if (e.target === document.getElementById('stdin-modal'))    hideStdin();
    if (e.target === document.getElementById('shortcuts-modal')) hideShortcuts();
    if (e.target === document.getElementById('history-modal')) {
      document.getElementById('history-modal').classList.remove('open');
    }
  });
});

// ── LANGUAGE ──────────────────────────────
function setLang(lang) {
  currentLang = lang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('lang-' + lang).classList.add('active');

  const filename = `main.${LANG[lang].ext}`;
  document.getElementById('file-name').value = filename;
  document.getElementById('tab-label').textContent = filename;
  document.getElementById('sb-lang').textContent = LANG[lang].label;
  document.getElementById('editor').value = STARTER[lang];

  renderSnippets();
  updateLineNums();
  updateStats();
}

// ── SNIPPETS ──────────────────────────────
function renderSnippets() {
  const list = document.getElementById('snippet-list');
  const snips = SNIPPETS[currentLang] || [];
  list.innerHTML = snips.map((s, i) =>
    `<button class="snippet-btn" onclick="insertSnippet(${i})">${s.label}</button>`
  ).join('');
}

function insertSnippet(i) {
  const snip = SNIPPETS[currentLang][i];
  if (!snip) return;
  const el = document.getElementById('editor');
  const start = el.selectionStart;
  el.value = el.value.slice(0, start) + snip.code + el.value.slice(el.selectionEnd);
  el.selectionStart = el.selectionEnd = start + snip.code.length;
  el.focus();
  updateLineNums();
  updateStats();
  showToast(`Snippet inserted: ${snip.label}`, 'success');
}

// ── EDITOR ────────────────────────────────
function onEdit() { updateLineNums(); updateStats(); }

function updateLineNums() {
  const lines = document.getElementById('editor').value.split('\n').length;
  document.getElementById('line-nums').innerHTML =
    Array.from({ length: lines }, (_, i) => i + 1).join('<br>');
  document.getElementById('sb-lines').textContent = `${lines} line${lines !== 1 ? 's' : ''}`;
}

function updateStats() {
  const code = document.getElementById('editor').value;
  const chars = code.length;
  const lines = code.split('\n').length;
  document.getElementById('sb-stats').textContent = `${chars} chars · ${lines} lines`;
}

function syncScroll() {
  document.getElementById('line-nums').scrollTop = document.getElementById('editor').scrollTop;
}

function onKeyDown(e) {
  const el = document.getElementById('editor');
  const start = el.selectionStart;
  const end   = el.selectionEnd;
  const val   = el.value;

  // Tab / Shift+Tab
  if (e.key === 'Tab') {
    e.preventDefault();
    if (e.shiftKey) {
      // Unindent selected lines
      const before = val.slice(0, start);
      const lineStart = before.lastIndexOf('\n') + 1;
      if (val.slice(lineStart, lineStart + 4) === '    ') {
        el.value = val.slice(0, lineStart) + val.slice(lineStart + 4);
        el.selectionStart = el.selectionEnd = Math.max(lineStart, start - 4);
      }
    } else {
      el.value = val.slice(0, start) + '    ' + val.slice(end);
      el.selectionStart = el.selectionEnd = start + 4;
    }
    updateLineNums(); return;
  }

  // Auto-close brackets
  if (PAIRS[e.key]) {
    e.preventDefault();
    const close = PAIRS[e.key];
    if (start !== end) {
      // Wrap selection
      const selected = val.slice(start, end);
      el.value = val.slice(0, start) + e.key + selected + close + val.slice(end);
      el.selectionStart = start + 1;
      el.selectionEnd   = end + 1;
    } else {
      el.value = val.slice(0, start) + e.key + close + val.slice(end);
      el.selectionStart = el.selectionEnd = start + 1;
    }
    updateLineNums(); return;
  }

  // Skip over closing bracket
  if (CLOSE_CHARS.has(e.key) && val[start] === e.key && start === end) {
    e.preventDefault();
    el.selectionStart = el.selectionEnd = start + 1;
    return;
  }

  // Backspace deletes pair
  if (e.key === 'Backspace' && start === end && start > 0) {
    const prev = val[start - 1];
    const next = val[start];
    if (PAIRS[prev] && PAIRS[prev] === next) {
      e.preventDefault();
      el.value = val.slice(0, start - 1) + val.slice(start + 1);
      el.selectionStart = el.selectionEnd = start - 1;
      updateLineNums(); return;
    }
  }

  // Enter: auto-indent
  if (e.key === 'Enter') {
    const before    = val.slice(0, start);
    const lineStart = before.lastIndexOf('\n') + 1;
    const curLine   = before.slice(lineStart);
    const indent    = curLine.match(/^(\s*)/)[1];
    const openExtra = curLine.trimEnd().slice(-1);
    const extraIndent = (openExtra === '{' || openExtra === '(' || openExtra === '[') ? '    ' : '';
    e.preventDefault();
    const inserted = '\n' + indent + extraIndent;
    el.value = val.slice(0, start) + inserted + val.slice(end);
    el.selectionStart = el.selectionEnd = start + inserted.length;
    syncScroll(); updateLineNums(); return;
  }

  // Ctrl+D: duplicate line
  if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
    e.preventDefault();
    const before    = val.slice(0, start);
    const lineStart = before.lastIndexOf('\n') + 1;
    const lineEnd   = val.indexOf('\n', start);
    const line      = val.slice(lineStart, lineEnd === -1 ? undefined : lineEnd);
    const insPos    = lineEnd === -1 ? val.length : lineEnd;
    el.value = val.slice(0, insPos) + '\n' + line + val.slice(insPos);
    el.selectionStart = el.selectionEnd = insPos + 1 + (start - lineStart);
    updateLineNums(); return;
  }

  // Ctrl+Shift+K: delete line
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'K') {
    e.preventDefault();
    const before    = val.slice(0, start);
    const lineStart = before.lastIndexOf('\n') + 1;
    let   lineEnd   = val.indexOf('\n', start);
    if (lineEnd === -1) lineEnd = val.length;
    else lineEnd++;
    el.value = val.slice(0, lineStart) + val.slice(lineEnd);
    el.selectionStart = el.selectionEnd = lineStart;
    updateLineNums(); return;
  }

  // Ctrl+/: toggle comment
  if ((e.ctrlKey || e.metaKey) && e.key === '/') {
    e.preventDefault();
    const commentChar = LANG[currentLang].comment;
    const before    = val.slice(0, start);
    const lineStart = before.lastIndexOf('\n') + 1;
    const lineEnd   = val.indexOf('\n', start);
    const lineText  = val.slice(lineStart, lineEnd === -1 ? undefined : lineEnd);
    if (lineText.trimStart().startsWith(commentChar)) {
      const newLine = lineText.replace(commentChar + ' ', '').replace(commentChar, '');
      el.value = val.slice(0, lineStart) + newLine + (lineEnd === -1 ? '' : val.slice(lineEnd));
      el.selectionStart = el.selectionEnd = Math.max(lineStart, start - commentChar.length - 1);
    } else {
      el.value = val.slice(0, lineStart) + commentChar + ' ' + lineText + (lineEnd === -1 ? '' : val.slice(lineEnd));
      el.selectionStart = el.selectionEnd = start + commentChar.length + 1;
    }
    updateLineNums(); return;
  }
}

function updateCursor() {
  const el = document.getElementById('editor');
  const text = el.value.slice(0, el.selectionStart);
  const lines = text.split('\n');
  document.getElementById('cursor-info').textContent =
    `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
}

// ── RUN CODE ──────────────────────────────
async function runCode() {
  const code = document.getElementById('editor').value.trim();
  if (!code) { showToast('Write some code first!', 'error'); return; }

  const stdin  = document.getElementById('stdin-val').value;
  const runBtn = document.getElementById('run-btn');
  const bar    = document.getElementById('progress-bar');
  const langName = { python: 'Python 3', javascript: 'JavaScript (Node.js)', java: 'Java', cpp: 'C++', c: 'C' }[currentLang];

  runBtn.disabled = true;
  runBtn.textContent = '⏳ Running';
  bar.classList.add('active');
  setStatus('running', 'Running...');

  switchOutputTab('output');

  setOutput([
    { t: 'sys', v: `☁  CloudCode — ${LANG[currentLang].label}` },
    { t: 'sys', v: `⟶  Executing ${langName} via Groq LLaMA 3.3...` },
    { t: 'sep', v: '─────────────────────────────────────────' },
  ]);

  const startTime = Date.now();

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0,
        max_tokens: 2048,
        messages: [
          {
            role: 'system',
            content: `You are a precise ${langName} code execution engine. Execute the given code and return ONLY the exact stdout output. No markdown, no explanation, no code fences. If there is a compile or runtime error output only: ERROR: <detailed error message>`
          },
          {
            role: 'user',
            content: `Execute this ${langName} code.\nStdin input (use if the code reads input, one value per line): ${stdin || 'none'}\n\nCode:\n${code}`
          }
        ]
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `API error ${res.status}`);

    const output  = data.choices?.[0]?.message?.content?.trimEnd() || '';
    const isErr   = output.startsWith('ERROR:') || output.includes('Exception in thread') || output.includes('error:');
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    const ts      = new Date().toLocaleTimeString();

    bar.classList.remove('active');
    setStatus(isErr ? 'error' : 'success', isErr ? `Error (${elapsed}s)` : `Done (${elapsed}s)`);

    const outputLines = [
      { t: 'sys', v: `✓  Execution complete  |  ${elapsed}s  |  ${ts}` },
      { t: 'sep', v: '─────────────────────────────────────────' },
      ...output.split('\n').map(v => ({ t: isErr ? 'err' : '', v })),
      { t: 'sep', v: '─────────────────────────────────────────' },
      { t: 'sep', v: `☁ Groq LLaMA 3.3 70B  |  ${isErr ? '✗ Failed' : '✓ OK'}` },
    ];
    setOutput(outputLines);

    // Save to history
    saveToHistory({
      lang: currentLang,
      code: code.slice(0, 300),
      output: output.slice(0, 500),
      success: !isErr,
      elapsed,
      ts,
    });

  } catch (err) {
    bar.classList.remove('active');
    setStatus('error', 'Failed');
    setOutput([
      { t: 'err', v: `⚠ ${err.message}` },
      { t: 'sep', v: 'Check your Groq API key and internet connection.' },
    ]);
  }

  runBtn.disabled = false;
  runBtn.textContent = '▶ Run';
}

// ── EXECUTION HISTORY ─────────────────────
function saveToHistory(entry) {
  const users = getUsers();
  if (!users[currentUser].history) users[currentUser].history = [];
  users[currentUser].history.unshift(entry);
  if (users[currentUser].history.length > 50) users[currentUser].history.pop();
  saveUsers(users);
  renderHistoryTab();
}

function renderHistoryTab() {
  const users   = getUsers();
  const history = users[currentUser]?.history || [];
  const el      = document.getElementById('history-body');
  if (!history.length) { el.innerHTML = '<span class="output-hint">No execution history yet...</span>'; return; }
  el.innerHTML = history.map(h => `
    <div class="history-entry ${h.success ? '' : 'hist-err'}">
      <span class="hist-badge">${LANG[h.lang]?.icon || '📄'} ${h.lang}</span>
      <span class="hist-time">${h.ts}</span>
      <span class="hist-elapsed">${h.elapsed}s</span>
      <span class="hist-status">${h.success ? '✓' : '✗'}</span>
      <div class="hist-code">${esc(h.code.slice(0, 80))}${h.code.length > 80 ? '…' : ''}</div>
    </div>
  `).join('');
}

function showHistory() {
  const users   = getUsers();
  const history = users[currentUser]?.history || [];
  const list    = document.getElementById('history-list');
  if (!history.length) { list.innerHTML = '<div class="no-programs">No history yet. Run some code!</div>'; }
  else {
    list.innerHTML = history.map((h, i) => `
      <div class="hist-modal-row">
        <span>${LANG[h.lang]?.icon} ${h.lang}</span>
        <span class="hist-time">${h.ts}</span>
        <span>${h.success ? '✓ OK' : '✗ Error'}</span>
        <span>${h.elapsed}s</span>
        <button class="find-btn" onclick="loadHistoryItem(${i})">Load</button>
      </div>
    `).join('');
  }
  document.getElementById('history-modal').classList.add('open');
  document.getElementById('user-dropdown').classList.remove('open');
}

function loadHistoryItem(i) {
  const users   = getUsers();
  const history = users[currentUser]?.history || [];
  const h = history[i];
  if (!h) return;
  setLang(h.lang);
  document.getElementById('editor').value = h.code;
  updateLineNums();
  document.getElementById('history-modal').classList.remove('open');
  showToast('Code loaded from history', 'success');
}

function clearHistory() {
  if (!confirm('Clear all run history?')) return;
  const users = getUsers();
  users[currentUser].history = [];
  saveUsers(users);
  document.getElementById('history-modal').classList.remove('open');
  showToast('History cleared', '');
}

// ── OUTPUT TABS ───────────────────────────
function switchOutputTab(tab) {
  document.getElementById('output-body').style.display  = tab === 'output'  ? 'block' : 'none';
  document.getElementById('history-body').style.display = tab === 'history' ? 'block' : 'none';
  document.getElementById('out-tab-output').classList.toggle('active',  tab === 'output');
  document.getElementById('out-tab-history').classList.toggle('active', tab === 'history');
  if (tab === 'history') renderHistoryTab();
}

// ── OUTPUT RESIZE ─────────────────────────
function resizeOutput() {
  outputHeight = outputHeight === 220 ? 380 : 220;
  document.getElementById('output-panel').style.height = outputHeight + 'px';
}

// ── FIND & REPLACE ────────────────────────
function toggleFindReplace() {
  const bar = document.getElementById('find-bar');
  bar.classList.toggle('open');
  if (bar.classList.contains('open')) {
    document.getElementById('find-input').focus();
    const sel = document.getElementById('editor');
    const selText = sel.value.slice(sel.selectionStart, sel.selectionEnd);
    if (selText) document.getElementById('find-input').value = selText;
    findNext();
  }
}

function findKeydown(e) {
  if (e.key === 'Enter') e.shiftKey ? findPrev() : findNext();
  if (e.key === 'Escape') toggleFindReplace();
}

function findNext() {
  const query  = document.getElementById('find-input').value;
  const el     = document.getElementById('editor');
  const useCase= document.getElementById('find-case').checked;
  const useReg = document.getElementById('find-regex').checked;
  const wrap   = document.getElementById('find-wrap').checked;
  const count  = document.getElementById('find-count');

  if (!query) { count.textContent = ''; return; }
  const text = el.value;
  let matches = [];
  try {
    const flags = useCase ? 'g' : 'gi';
    const re    = useReg ? new RegExp(query, flags) : new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);
    let m;
    while ((m = re.exec(text)) !== null) matches.push({ start: m.index, end: m.index + m[0].length });
  } catch { count.textContent = 'Invalid regex'; return; }

  findMatches = matches;
  count.textContent = matches.length ? `${Math.min(findIndex + 1, matches.length)}/${matches.length}` : '0 results';
  if (!matches.length) return;

  findIndex = findIndex % matches.length;
  const m = matches[findIndex];
  el.focus();
  el.setSelectionRange(m.start, m.end);
  findIndex = (findIndex + 1) % matches.length;
}

function findPrev() {
  findIndex = Math.max(0, findIndex - 2);
  findNext();
}

function replaceOne() {
  const query   = document.getElementById('find-input').value;
  const replace = document.getElementById('replace-input').value;
  const el      = document.getElementById('editor');
  if (!query) return;
  const start = el.selectionStart, end = el.selectionEnd;
  if (el.value.slice(start, end).toLowerCase() === query.toLowerCase()) {
    el.value = el.value.slice(0, start) + replace + el.value.slice(end);
    el.setSelectionRange(start, start + replace.length);
    updateLineNums(); updateStats();
  }
  findNext();
}

function replaceAll() {
  const query   = document.getElementById('find-input').value;
  const replace = document.getElementById('replace-input').value;
  const el      = document.getElementById('editor');
  const useCase = document.getElementById('find-case').checked;
  if (!query) return;
  const flags = useCase ? 'g' : 'gi';
  const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);
  const count = (el.value.match(re) || []).length;
  el.value = el.value.replace(re, replace);
  updateLineNums(); updateStats();
  showToast(`Replaced ${count} occurrence${count !== 1 ? 's' : ''}`, 'success');
}

// ── WORD WRAP ─────────────────────────────
function toggleWordWrap() {
  wordWrap = !wordWrap;
  const el = document.getElementById('editor');
  el.style.whiteSpace = wordWrap ? 'pre-wrap' : 'pre';
  el.style.overflowX  = wordWrap ? 'hidden' : 'auto';
  document.getElementById('wrap-btn').classList.toggle('active', wordWrap);
  showToast(`Word wrap ${wordWrap ? 'on' : 'off'}`, '');
}

// ── FONT SIZE ─────────────────────────────
function changeFontSize(delta) {
  currentFontSize = Math.min(22, Math.max(10, currentFontSize + delta));
  applyFontSize();
  savePref('fontSize', currentFontSize);
}

function applyFontSize() {
  const el = document.getElementById('editor');
  const ln = document.getElementById('line-nums');
  el.style.fontSize = currentFontSize + 'px';
  ln.style.fontSize = currentFontSize + 'px';
  el.style.lineHeight = '1.75';
  ln.style.lineHeight = '1.75';
  document.getElementById('font-size-label').textContent = currentFontSize;
}

// ── THEME ─────────────────────────────────
function toggleTheme() {
  isLightTheme = !isLightTheme;
  applyTheme();
  savePref('theme', isLightTheme ? 'light' : 'dark');
}

function applyTheme() {
  document.body.classList.toggle('light-theme', isLightTheme);
  document.getElementById('theme-btn').textContent = isLightTheme ? '🌙 Dark' : '☀ Light';
}

// ── FULLSCREEN ────────────────────────────
function toggleFullscreen() {
  isFullscreen = !isFullscreen;
  document.getElementById('sidebar').style.display  = isFullscreen ? 'none' : '';
  document.getElementById('editor-area').style.flex  = isFullscreen ? '1' : '';
  showToast(isFullscreen ? 'Fullscreen on (Esc to exit)' : 'Fullscreen off', '');
}

// ── COPY / DOWNLOAD ───────────────────────
async function copyCode() {
  const code = document.getElementById('editor').value;
  await navigator.clipboard.writeText(code);
  showToast('📋 Code copied to clipboard!', 'success');
}

function downloadCode() {
  const code     = document.getElementById('editor').value;
  const filename = document.getElementById('file-name').value || `main.${LANG[currentLang].ext}`;
  const blob     = new Blob([code], { type: 'text/plain' });
  const a        = document.createElement('a');
  a.href         = URL.createObjectURL(blob);
  a.download     = filename;
  a.click();
  URL.revokeObjectURL(a.href);
  showToast(`⬇ Downloaded ${filename}`, 'success');
}

// ── CLEAR EDITOR ──────────────────────────
function clearEditor() {
  if (!confirm('Clear the editor?')) return;
  document.getElementById('editor').value = '';
  updateLineNums(); updateStats();
}

// ── CLOSE PANELS ─────────────────────────
function closePanels() {
  document.getElementById('find-bar').classList.remove('open');
  document.getElementById('shortcuts-modal').classList.remove('open');
  document.getElementById('history-modal').classList.remove('open');
  document.getElementById('stdin-modal').classList.remove('open');
  document.getElementById('user-dropdown').classList.remove('open');
  if (isFullscreen) { isFullscreen = false; toggleFullscreen(); }
}

// ── SAVE / LOAD ───────────────────────────
function saveProgram() {
  const code = document.getElementById('editor').value;
  const name = document.getElementById('file-name').value.trim() || `main.${LANG[currentLang].ext}`;
  const users = getUsers();
  if (!users[currentUser].programs) users[currentUser].programs = [];
  const idx  = users[currentUser].programs.findIndex(p => p.name === name);
  const prog = { name, lang: currentLang, code, at: new Date().toISOString() };
  if (idx >= 0) users[currentUser].programs[idx] = prog;
  else users[currentUser].programs.unshift(prog);
  saveUsers(users);
  loadProgramsList();
  showToast(`💾 Saved "${name}"`, 'success');
}

function loadProgramsList() {
  const users  = getUsers();
  const progs  = users[currentUser]?.programs || [];
  const listEl = document.getElementById('programs-list');
  if (!progs.length) { listEl.innerHTML = '<div class="no-programs">No saved programs</div>'; return; }
  listEl.innerHTML = progs.map((p, i) => `
    <div class="prog-item" onclick="loadProgram(${i})">
      <span class="prog-icon">${LANG[p.lang]?.icon || '📄'}</span>
      <div class="prog-info">
        <div class="prog-name">${esc(p.name)}</div>
        <div class="prog-lang">${p.lang} · ${new Date(p.at).toLocaleDateString()}</div>
      </div>
      <button class="prog-del" onclick="delProgram(event,${i})">✕</button>
    </div>
  `).join('');
}

function loadProgram(i) {
  const users = getUsers();
  const p = users[currentUser].programs[i];
  if (!p) return;
  setLang(p.lang);
  document.getElementById('editor').value = p.code;
  document.getElementById('file-name').value = p.name;
  document.getElementById('tab-label').textContent = p.name;
  updateLineNums(); updateStats();
  showToast(`📂 Loaded "${p.name}"`, 'success');
}

function delProgram(e, i) {
  e.stopPropagation();
  const users = getUsers();
  const name  = users[currentUser].programs[i]?.name;
  if (!confirm(`Delete "${name}"?`)) return;
  users[currentUser].programs.splice(i, 1);
  saveUsers(users);
  loadProgramsList();
  showToast('Deleted', '');
}

function clearAllPrograms() {
  if (!confirm('Delete ALL saved programs?')) return;
  const users = getUsers();
  users[currentUser].programs = [];
  saveUsers(users);
  loadProgramsList();
  showToast('All programs deleted', '');
}

// ── EXPORT / IMPORT ───────────────────────
function exportPrograms() {
  const users = getUsers();
  const progs = users[currentUser]?.programs || [];
  const json  = JSON.stringify({ user: currentUser, programs: progs }, null, 2);
  const blob  = new Blob([json], { type: 'application/json' });
  const a     = document.createElement('a');
  a.href      = URL.createObjectURL(blob);
  a.download  = `cloudcode-${currentUser}-${Date.now()}.json`;
  a.click();
  document.getElementById('user-dropdown').classList.remove('open');
  showToast(`📤 Exported ${progs.length} programs`, 'success');
}

function importPrograms() {
  document.getElementById('import-file').click();
  document.getElementById('user-dropdown').classList.remove('open');
}

function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data  = JSON.parse(reader.result);
      const users = getUsers();
      if (!users[currentUser].programs) users[currentUser].programs = [];
      const merged = [...data.programs, ...users[currentUser].programs];
      const seen   = new Set();
      users[currentUser].programs = merged.filter(p => {
        if (seen.has(p.name)) return false;
        seen.add(p.name); return true;
      });
      saveUsers(users);
      loadProgramsList();
      showToast(`📥 Imported ${data.programs.length} programs`, 'success');
    } catch { showToast('Invalid file format', 'error'); }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// ── STDIN / SHORTCUTS / HISTORY MODALS ───
function showStdin()     { document.getElementById('stdin-modal').classList.add('open'); }
function hideStdin()     { document.getElementById('stdin-modal').classList.remove('open'); }
function showShortcuts() { document.getElementById('shortcuts-modal').classList.add('open'); }
function hideShortcuts() { document.getElementById('shortcuts-modal').classList.remove('open'); }

function showUserMenu() {
  document.getElementById('user-dropdown').classList.toggle('open');
}

// ── OUTPUT HELPERS ────────────────────────
function setOutput(lines) {
  document.getElementById('output-body').innerHTML = lines
    .map(l => `<span class="out-line ${l.t}">${esc(l.v) || '&nbsp;'}</span>`)
    .join('\n');
}

function clearOutput() {
  document.getElementById('output-body').innerHTML =
    '<span class="output-hint">Press ▶ Run or Ctrl+Enter to execute your code...</span>';
  setStatus('', 'Ready');
}

function setStatus(type, text) {
  const dot = document.getElementById('status-dot');
  const txt = document.getElementById('status-text');
  dot.className = 'status-dot' + (type ? ' ' + type : '');
  txt.className  = type || '';
  txt.textContent = text;
}

function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── PREFS ─────────────────────────────────
function savePref(key, val) {
  const users = getUsers();
  if (!users[currentUser]) return;
  users[currentUser][key] = val;
  saveUsers(users);
}

// ── TOAST ─────────────────────────────────
let toastT;
function showToast(msg, type) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 2600);
}

// ── STORAGE ───────────────────────────────
function getUsers()       { return JSON.parse(localStorage.getItem('cc_users') || '{}'); }
function saveUsers(users) { localStorage.setItem('cc_users', JSON.stringify(users)); }

// ── LOGOUT ────────────────────────────────
function logout() {
  if (!confirm('Logout?')) return;
  localStorage.removeItem('cc_user');
  window.location.href = 'index.html';
}
