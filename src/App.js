import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState('');
  const [taskFilter, setTaskFilter] = useState('all');
  const [taskSearch, setTaskSearch] = useState('');
  const [taskCategory, setTaskCategory] = useState('personal');
  const [notes, setNotes] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState('work'); // work, break
  const [completedSessions, setCompletedSessions] = useState(0);

  // Load data from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    const savedNotes = localStorage.getItem('notes');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedNotes) setNotes(JSON.parse(savedNotes));
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Save notes to localStorage
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  // Pomodoro timer
  useEffect(() => {
    let interval = null;
    if (isTimerRunning && pomodoroTime > 0) {
      interval = setInterval(() => {
        setPomodoroTime(time => time - 1);
      }, 1000);
    } else if (pomodoroTime === 0) {
      setIsTimerRunning(false);
      // Play notification sound (browser notification)
      new Notification('Pomodoro Timer', {
        body: timerMode === 'work' ? 'Time for a break!' : 'Back to work!',
      });
      // Switch mode
      if (timerMode === 'work') {
        setTimerMode('break');
        setPomodoroTime(5 * 60);
      } else {
        setTimerMode('work');
        setPomodoroTime(25 * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, pomodoroTime, timerMode]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Task functions
  const addTask = () => {
    if (taskInput.trim()) {
      setTasks([...tasks, { 
        id: Date.now(), 
        text: taskInput, 
        completed: false, 
        priority: 'medium',
        category: taskCategory,
        createdAt: new Date().toISOString()
      }]);
      setTaskInput('');
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const setPriority = (id, priority) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, priority } : task
    ));
  };

  // Note functions
  const addNote = () => {
    if (noteInput.trim()) {
      setNotes([...notes, { 
        id: Date.now(), 
        title: noteTitle || 'Untitled Note',
        text: noteInput, 
        timestamp: new Date().toLocaleString() 
      }]);
      setNoteInput('');
      setNoteTitle('');
    }
  };

  const deleteNote = (id) => {
    setNotes(notes.filter(note => note.id !== id));
  };

  // Timer functions
  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setPomodoroTime(timerMode === 'work' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Timer session tracking
  useEffect(() => {
    if (pomodoroTime === 0 && timerMode === 'work') {
      setCompletedSessions(prev => prev + 1);
    }
  }, [pomodoroTime, timerMode]);

  // Get filtered tasks
  const filteredTasks = tasks.filter(task => {
    const matchesFilter = 
      taskFilter === 'all' ? true :
      taskFilter === 'active' ? !task.completed :
      taskFilter === 'completed' ? task.completed : true;
    
    const matchesSearch = task.text.toLowerCase().includes(taskSearch.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Get statistics
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const tasksByCategory = {
    personal: tasks.filter(t => t.category === 'personal').length,
    work: tasks.filter(t => t.category === 'work').length,
    shopping: tasks.filter(t => t.category === 'shopping').length,
    other: tasks.filter(t => t.category === 'other').length,
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-left">
          <h1>📋 Productivity Hub</h1>
          <span className="app-subtitle">Manage your day efficiently</span>
        </div>
        <div className="stats">
          <div className="stat-card">
            <span className="stat-value">{completedTasks}/{totalTasks}</span>
            <span className="stat-label">Tasks</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{notes.length}</span>
            <span className="stat-label">Notes</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{completedSessions}</span>
            <span className="stat-label">Pomodoros</span>
          </div>
        </div>
      </header>

      <nav className="tabs">
        <button 
          className={`tab ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          ✓ Tasks
        </button>
        <button 
          className={`tab ${activeTab === 'pomodoro' ? 'active' : ''}`}
          onClick={() => setActiveTab('pomodoro')}
        >
          ⏱️ Pomodoro
        </button>
        <button 
          className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          📝 Notes
        </button>
      </nav>

      <main className="content">
        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="section">
            <div className="section-header">
              <h2>My Tasks</h2>
              <div className="filter-group">
                <button 
                  className={`filter-btn ${taskFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('all')}
                >
                  All
                </button>
                <button 
                  className={`filter-btn ${taskFilter === 'active' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('active')}
                >
                  Active
                </button>
                <button 
                  className={`filter-btn ${taskFilter === 'completed' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('completed')}
                >
                  Completed
                </button>
              </div>
            </div>

            <div className="search-bar">
              <input
                type="text"
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                placeholder="🔍 Search tasks..."
                className="search-input"
              />
            </div>

            <div className="input-group">
              <select 
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="category-select"
              >
                <option value="personal">👤 Personal</option>
                <option value="work">💼 Work</option>
                <option value="shopping">🛒 Shopping</option>
                <option value="other">📌 Other</option>
              </select>
              <input
                type="text"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTask()}
                placeholder="Add a new task..."
                className="task-input"
              />
              <button onClick={addTask} className="btn btn-primary">+ Add Task</button>
            </div>

            <div className="task-list">
              {filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">📭</span>
                  <p>No tasks found</p>
                  <span className="empty-subtext">Add a task to get started!</span>
                </div>
              ) : (
                filteredTasks.map(task => (
                  <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''} priority-${task.priority}`}>
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="task-checkbox"
                    />
                    <div className="task-content">
                      <span className="task-text">{task.text}</span>
                      <span className="task-meta">
                        {task.category === 'personal' && '👤'}
                        {task.category === 'work' && '💼'}
                        {task.category === 'shopping' && '🛒'}
                        {task.category === 'other' && '📌'}
                        {task.category}
                      </span>
                    </div>
                    <div className="task-actions">
                      <select
                        value={task.priority}
                        onChange={(e) => setPriority(task.id, e.target.value)}
                        className={`priority-select priority-${task.priority}`}
                      >
                        <option value="low">🟢 Low</option>
                        <option value="medium">🟡 Medium</option>
                        <option value="high">🔴 High</option>
                      </select>
                      <button onClick={() => deleteTask(task.id)} className="btn-delete">🗑️</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {totalTasks > 0 && (
              <>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${(completedTasks / totalTasks) * 100}%` }}></div>
                  <span className="progress-text">{Math.round((completedTasks / totalTasks) * 100)}% Complete</span>
                </div>
                <div className="category-stats">
                  <div className="category-stat">
                    <span>👤 Personal</span>
                    <span className="category-count">{tasksByCategory.personal}</span>
                  </div>
                  <div className="category-stat">
                    <span>💼 Work</span>
                    <span className="category-count">{tasksByCategory.work}</span>
                  </div>
                  <div className="category-stat">
                    <span>🛒 Shopping</span>
                    <span className="category-count">{tasksByCategory.shopping}</span>
                  </div>
                  <div className="category-stat">
                    <span>📌 Other</span>
                    <span className="category-count">{tasksByCategory.other}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Pomodoro Tab */}
        {activeTab === 'pomodoro' && (
          <div className="section pomodoro-section">
            <div className="timer-container">
              <div className={`timer-mode ${timerMode}`}>
                {timerMode === 'work' ? '💼 Work Time' : '☕ Break Time'}
              </div>
              <div className="timer-display">
                {formatTime(pomodoroTime)}
              </div>
              <div className="timer-controls">
                <button onClick={toggleTimer} className="btn btn-large">
                  {isTimerRunning ? '⏸️ Pause' : '▶️ Start'}
                </button>
                <button onClick={resetTimer} className="btn btn-secondary">🔄 Reset</button>
              </div>
              <div className="timer-presets">
                <button onClick={() => { setPomodoroTime(25 * 60); setTimerMode('work'); setIsTimerRunning(false); }} className="btn-preset">
                  25 min
                </button>
                <button onClick={() => { setPomodoroTime(15 * 60); setTimerMode('work'); setIsTimerRunning(false); }} className="btn-preset">
                  15 min
                </button>
                <button onClick={() => { setPomodoroTime(5 * 60); setTimerMode('break'); setIsTimerRunning(false); }} className="btn-preset">
                  5 min
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="section">
            <div className="section-header">
              <h2>Quick Notes</h2>
            </div>

            <div className="note-input-group">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title..."
                className="note-title-input"
              />
              <textarea
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Write your note here..."
                className="note-input"
                rows="4"
              />
              <button onClick={addNote} className="btn btn-primary">💾 Save Note</button>
            </div>

            <div className="notes-grid">
              {notes.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">📝</span>
                  <p>No notes yet</p>
                  <span className="empty-subtext">Create your first note!</span>
                </div>
              ) : (
                notes.map(note => (
                  <div key={note.id} className="note-card">
                    <div className="note-header">
                      <h3 className="note-title">{note.title}</h3>
                      <button onClick={() => deleteNote(note.id)} className="btn-delete">🗑️</button>
                    </div>
                    <p className="note-text">{note.text}</p>
                    <div className="note-footer">
                      <span className="note-time">🕐 {note.timestamp}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
