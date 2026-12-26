
import { useState } from "react";

const sampleQuery = `SELECT department, AVG(salary)
FROM employees
GROUP BY department;`;

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function App() {
  const [query, setQuery] = useState(sampleQuery);
  const [dialect] = useState("PostgreSQL");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState("Dashboard");

  const [history, setHistory] = useState(() =>
    readStorage("sqlQueryHistory")
  );

  const [saved, setSaved] = useState(() =>
    readStorage("sqlSavedExplanations")
  );

  function updateHistory(items) {
    setHistory(items);
    localStorage.setItem("sqlQueryHistory", JSON.stringify(items));
  }

  function updateSaved(items) {
    setSaved(items);
    localStorage.setItem("sqlSavedExplanations", JSON.stringify(items));
  }

  function explainQuery() {
    setError("");
    setResult(null);

    if (!query.trim()) {
      setError("Please enter an SQL query first.");
      return;
    }

    const upper = query.toUpperCase();

    if (!upper.includes("SELECT")) {
      setError("This query needs a SELECT statement for this demo.");
      return;
    }

    const tables = query.match(/FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)/i);
    const hasGroup = upper.includes("GROUP BY");
    const hasJoin = upper.includes("JOIN");
    const hasWhere = upper.includes("WHERE");
    const hasOrder = upper.includes("ORDER BY");
    const hasAvg = upper.includes("AVG(");
    const hasCount = upper.includes("COUNT(");

    const newResult = {
      summary: hasGroup
        ? "This query groups records and calculates results for each group."
        : "This query retrieves information from a database table.",
      table: tables ? tables[1] : "Not identified in this preview",
      components: [
        "SELECT",
        ...(hasWhere ? ["WHERE"] : []),
        ...(hasJoin ? ["JOIN"] : []),
        ...(hasGroup ? ["GROUP BY"] : []),
        ...(hasOrder ? ["ORDER BY"] : []),
        ...(hasAvg ? ["AVG aggregation"] : []),
        ...(hasCount ? ["COUNT aggregation"] : [])
      ],
      steps: [
        "The SELECT clause specifies the information to retrieve.",
        "The FROM clause identifies the source table.",
        ...(hasWhere ? ["The WHERE clause filters records."] : []),
        ...(hasJoin ? ["The JOIN clause combines related tables."] : []),
        ...(hasGroup ? ["The GROUP BY clause groups records."] : []),
        ...(hasAvg ? ["AVG calculates an average value."] : []),
        ...(hasCount ? ["COUNT calculates the number of records."] : [])
      ]
    };

    setResult(newResult);

    const newEntry = {
      id: Date.now(),
      query: query,
      dialect: dialect,
      result: newResult,
      date: new Date().toLocaleString()
    };

    updateHistory([newEntry, ...history]);
    setPage("SQL Explanation");
  }

  function clearQuery() {
    setQuery("");
    setResult(null);
    setError("");
  }

  function saveExplanation() {
    if (!result) return;

    const alreadySaved = saved.some(
      item => item.query === query
    );

    if (alreadySaved) {
      setError("This explanation is already saved.");
      return;
    }

    const newEntry = {
      id: Date.now(),
      query: query,
      dialect: dialect,
      result: result,
      date: new Date().toLocaleString()
    };

    updateSaved([newEntry, ...saved]);
    setError("Explanation saved successfully!");
  }

  function openEntry(entry) {
    setQuery(entry.query);
    setResult(entry.result);
    setError("");
    setPage("SQL Explanation");
  }

  function deleteSaved(id) {
    updateSaved(saved.filter(item => item.id !== id));
  }

  const navItems = [
    "Dashboard",
    "SQL Explanation",
    "Query History",
    "Saved Explanations",
    "Documentation",
    "Settings"
  ];

  const currentTitle =
    page === "Dashboard" ? "Dashboard Overview" : page;

  return (
    <div className="app">
      <style>{`
        * { box-sizing: border-box; }
        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background: #f4f6fb;
        }
        .app { min-height: 100vh; color: #20283b; }
        .sidebar {
          position: fixed;
          width: 230px;
          height: 100vh;
          background: #17233d;
          color: white;
          padding: 27px 18px;
          overflow-y: auto;
        }
        .brand {
          font-size: 20px;
          font-weight: bold;
          margin-bottom: 45px;
        }
        .brand span { color: #8c9cff; }
        .nav-title {
          color: #93a1bb;
          font-size: 11px;
          margin: 25px 10px 12px;
          text-transform: uppercase;
        }
        .nav-item {
          display: block;
          width: 100%;
          text-align: left;
          background: transparent;
          padding: 13px 12px;
          border-radius: 8px;
          margin: 5px 0;
          color: #d3d9e8;
          font-size: 14px;
          font-weight: normal;
          cursor: pointer;
        }
        .nav-item:hover { background: #263858; }
        .nav-item.active {
          background: #34466c;
          color: white;
        }
        .main {
          margin-left: 230px;
          padding: 32px 38px;
        }
        .topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }
        h1 { font-size: 27px; margin: 0 0 8px; }
        .muted { color: #788398; font-size: 13px; }
        .profile {
          background: white;
          padding: 11px 16px;
          border-radius: 9px;
          font-size: 13px;
        }
        .stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 17px;
          margin-bottom: 25px;
        }
        .card {
          background: white;
          border: 1px solid #e8ebf2;
          border-radius: 12px;
          padding: 22px;
          margin-bottom: 18px;
        }
        .stat-number {
          font-size: 28px;
          font-weight: bold;
          margin: 12px 0 5px;
        }
        .section-title {
          font-size: 17px;
          font-weight: bold;
          margin-bottom: 18px;
        }
        .workspace {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }
        textarea {
          width: 100%;
          min-height: 230px;
          resize: vertical;
          background: #17233d;
          color: #e4eaff;
          border: 0;
          border-radius: 8px;
          padding: 17px;
          font-family: Consolas, monospace;
          font-size: 13px;
          line-height: 1.8;
          outline: none;
        }
        select {
          padding: 10px;
          border: 1px solid #dce1eb;
          border-radius: 7px;
          background: white;
        }
        button {
          border: 0;
          border-radius: 7px;
          padding: 11px 17px;
          cursor: pointer;
          font-weight: bold;
        }
        .primary { background: #5267d9; color: white; }
        .secondary { background: #edf0f8; color: #34415e; }
        .actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 15px;
        }
        .result-box {
          background: #f6f7fc;
          border-radius: 8px;
          padding: 15px;
          margin-top: 13px;
          font-size: 13px;
          line-height: 1.7;
        }
        .tag {
          display: inline-block;
          padding: 6px 9px;
          background: #e9edff;
          color: #4056bd;
          border-radius: 5px;
          margin: 4px;
          font-size: 12px;
        }
        .notice {
          color: #82621d;
          background: #fff8e6;
          padding: 11px;
          border-radius: 7px;
          font-size: 12px;
          margin-top: 15px;
        }
        .error {
          color: #b42318;
          margin-top: 12px;
          font-size: 13px;
        }
        .entry {
          background: #f7f8fc;
          padding: 17px;
          border-radius: 8px;
          margin-bottom: 12px;
          border: 1px solid #e8ebf2;
        }
        .entry-actions {
          display: flex;
          gap: 10px;
          margin-top: 12px;
          flex-wrap: wrap;
        }
        .empty {
          color: #788398;
          background: #f6f7fc;
          padding: 22px;
          border-radius: 8px;
          font-size: 13px;
        }
        @media(max-width: 850px) {
          .sidebar { width: 175px; }
          .main { margin-left: 175px; padding: 22px 15px; }
          .workspace { grid-template-columns: 1fr; }
          .stats { grid-template-columns: 1fr; }
        }
        @media(max-width: 550px) {
          .sidebar { display: none; }
          .main { margin-left: 0; }
        }
      `}</style>

      <aside className="sidebar">
        <div className="brand">SQL <span>EXPLAIN</span></div>
        <div className="nav-title">Workspace</div>

        {navItems.map(item => (
          <button
            key={item}
            className={`nav-item ${
              page === item ? "active" : ""
            }`}
            onClick={() => {
              setPage(item);
              setError("");
            }}
          >
            {item}
          </button>
        ))}
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{currentTitle}</h1>
            <div className="muted">
              Understand your SQL queries with clarity.
            </div>
          </div>
          <div className="profile">SQL Assistant</div>
        </header>

        {page === "Dashboard" && (
          <>
            <section className="stats">
              <div className="card">
                <div className="muted">Total Queries Analyzed</div>
                <div className="stat-number">{history.length}</div>
                <div className="muted">Your analysis activity</div>
              </div>

              <div className="card">
                <div className="muted">Saved Explanations</div>
                <div className="stat-number">{saved.length}</div>
                <div className="muted">Your saved results</div>
              </div>

              <div className="card">
                <div className="muted">SQL Dialect</div>
                <div className="stat-number" style={{fontSize: 23}}>
                  PostgreSQL
                </div>
                <div className="muted">Current supported preview</div>
              </div>
            </section>

            <div className="card">
              <div className="section-title">Welcome to SQL Explain</div>
              <p className="muted">
                Write SQL queries, generate explanations, and
                access your previous work.
              </p>
              <button
                className="primary"
                onClick={() => setPage("SQL Explanation")}
              >
                Start Explaining Queries
              </button>
            </div>

            <div className="card">
              <div className="section-title">Recent Queries</div>
              {history.length === 0 ? (
                <div className="empty">
                  Your recent queries will appear here.
                </div>
              ) : (
                history.slice(0, 3).map(item => (
                  <div className="entry" key={item.id}>
                    <div>{item.query}</div>
                    <div className="muted">{item.date}</div>
                    <button
                      className="secondary"
                      onClick={() => openEntry(item)}
                    >
                      View Explanation
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {page === "SQL Explanation" && (
          <section className="workspace">
            <div className="card">
              <div className="section-title">SQL Query Editor</div>
              <div className="muted" style={{marginBottom: 12}}>
                Select SQL dialect
              </div>

              <select value={dialect} disabled>
                <option>PostgreSQL</option>
              </select>

              <div style={{marginTop: 16}}>
                <textarea
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  spellCheck="false"
                />
              </div>

              <div className="actions">
                <button className="primary" onClick={explainQuery}>
                  Explain Query
                </button>
                <button className="secondary" onClick={clearQuery}>
                  Clear
                </button>
              </div>

              {error && <div className="error">{error}</div>}
            </div>

            <div className="card">
              <div className="section-title">Explanation Results</div>

              {!result && (
                <div className="result-box">
                  Your SQL explanation will appear here.
                  <p className="muted">
                    Enter a query and select Explain Query.
                  </p>
                </div>
              )}

              {result && (
                <>
                  <div className="muted">Overall Explanation</div>
                  <div className="result-box">{result.summary}</div>

                  <div className="muted" style={{marginTop: 17}}>
                    Table Identified
                  </div>
                  <div className="result-box">{result.table}</div>

                  <div className="muted" style={{marginTop: 17}}>
                    SQL Components
                  </div>
                  <div>
                    {result.components.map(item => (
                      <span className="tag" key={item}>{item}</span>
                    ))}
                  </div>

                  <div className="muted" style={{marginTop: 17}}>
                    Step-by-Step Explanation
                  </div>
                  <div className="result-box">
                    {result.steps.map((step, index) => (
                      <p key={index}>
                        {index + 1}. {step}
                      </p>
                    ))}
                  </div>

                  <button
                    className="primary"
                    style={{marginTop: 15}}
                    onClick={saveExplanation}
                  >
                    Save Explanation
                  </button>
                </>
              )}
            </div>
          </section>
        )}

        {page === "Query History" && (
          <section className="card">
            <div className="section-title">Your Query History</div>

            {history.length === 0 ? (
              <div className="empty">
                No queries yet. Explain an SQL query to see it here.
              </div>
            ) : (
              history.map(item => (
                <div className="entry" key={item.id}>
                  <div className="muted">{item.date}</div>
                  <pre>{item.query}</pre>
                  <div className="muted">
                    Dialect: {item.dialect}
                  </div>
                  <div className="entry-actions">
                    <button
                      className="primary"
                      onClick={() => openEntry(item)}
                    >
                      View Explanation
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {page === "Saved Explanations" && (
          <section className="card">
            <div className="section-title">Your Saved Explanations</div>

            {saved.length === 0 ? (
              <div className="empty">
                No saved explanations yet.
                Explain a query and click Save Explanation.
              </div>
            ) : (
              saved.map(item => (
                <div className="entry" key={item.id}>
                  <div className="muted">{item.date}</div>
                  <pre>{item.query}</pre>
                  <div className="result-box">
                    {item.result.summary}
                  </div>
                  <div className="entry-actions">
                    <button
                      className="primary"
                      onClick={() => openEntry(item)}
                    >
                      View Explanation
                    </button>
                    <button
                      className="secondary"
                      onClick={() => deleteSaved(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {page === "Documentation" && (
          <section className="card">
            <div className="section-title">Documentation</div>
            <p>SQL Explain helps users understand SQL queries.</p>
            <p>1. Open SQL Explanation.</p>
            <p>2. Enter a SELECT query.</p>
            <p>3. Select Explain Query.</p>
            <p>4. Read the generated explanation.</p>
            <p>5. Save explanations for future reference.</p>
            <p>6. Access previous queries through Query History.</p>
            <div className="notice">
              This preview uses basic browser-side SQL checks.
              It does not execute SQL against a real database.
            </div>
          </section>
        )}

        {page === "Settings" && (
          <section className="card">
            <div className="section-title">Settings</div>
            <p>Current SQL Dialect: PostgreSQL</p>
            <p className="muted">
              Query history and saved explanations are stored
              in this browser.
            </p>
            <button
              className="secondary"
              onClick={() => {
                if (window.confirm(
                  "Delete all query history and saved explanations?"
                )) {
                  updateHistory([]);
                  updateSaved([]);
                }
              }}
            >
              Clear All Stored Data
            </button>
          </section>
        )}

        <div className="notice">
          Preview mode: These explanations use basic browser-side
          checks, not an AI model. Verify SQL suggestions before
          production use.
        </div>
      </main>
    </div>
  );
}

export default App;
