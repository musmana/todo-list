import { useState, useEffect } from 'react'
import './App.css'

function App() {
  // State management
  const [tasks, setTasks] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [filter, setFilter] = useState('all') // 'all', 'active', 'completed'
  const [theme, setTheme] = useState('light')
  const [toast, setToast] = useState({ show: false, message: '', type: '' })

  // Show toast notification
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000)
  }

  // Load data from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('todo-tasks')
    const savedTheme = localStorage.getItem('todo-theme')
    
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks))
    }
    
    if (savedTheme) {
      setTheme(savedTheme)
    }
  }, [])

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks))
  }, [tasks])

  // Save theme to localStorage whenever theme changes
  useEffect(() => {
    localStorage.setItem('todo-theme', theme)
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Add new task
  const addTask = (e) => {
    e.preventDefault()
    if (inputValue.trim() === '') return

    const newTask = {
      id: Date.now().toString(),
      title: inputValue.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    }

    setTasks(prev => [newTask, ...prev])
    setInputValue('')
    showToast('Task added successfully!', 'success')
  }

  // Delete task
  const deleteTask = (id) => {
    setTasks(prev => prev.filter(task => task.id !== id))
    showToast('Task deleted!', 'error')
  }

  // Toggle task completion
  const toggleTask = (id) => {
    setTasks(prev => prev.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  // Edit task title
  const editTask = (id, newTitle) => {
    if (newTitle.trim() === '') return
    
    setTasks(prev => prev.map(task =>
      task.id === id ? { ...task, title: newTitle.trim() } : task
    ))
    showToast('Task updated!', 'info')
  }

  // Clear all completed tasks
  const clearCompleted = () => {
    const completedCount = tasks.filter(task => task.completed).length
    setTasks(prev => prev.filter(task => !task.completed))
    showToast(`Cleared ${completedCount} completed tasks!`, 'info')
  }

  // Filter tasks based on current filter
  const filteredTasks = tasks.filter(task => {
    switch (filter) {
      case 'active':
        return !task.completed
      case 'completed':
        return task.completed
      default:
        return true
    }
  })

  // Task statistics
  const taskStats = {
    total: tasks.length,
    active: tasks.filter(task => !task.completed).length,
    completed: tasks.filter(task => task.completed).length
  }

  // Toggle theme
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  return (
    <div className={`app ${theme}`}>
      {/* Toast Notification */}
      {toast.show && (
        <div className={`toast ${toast.type}`}>
          <span className="toast-message">{toast.message}</span>
          <button 
            className="toast-close"
            onClick={() => setToast({ show: false, message: '', type: '' })}
          >
            ✕
          </button>
        </div>
      )}

      <div className="container">
        {/* Header */}
        <header className="header">
          <div className="header-content">
            <h1>📝 Todo List</h1>
            <p>Stay organized and productive</p>
          </div>
          <button 
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </header>

        <main className="main-content">
          {/* Add Task Form */}
          <section className="add-task-section">
            <form onSubmit={addTask} className="task-form">
              <div className="input-group">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="What needs to be done?"
                  className="task-input"
                  maxLength={100}
                />
                <button 
                  type="submit" 
                  className="add-btn"
                  disabled={!inputValue.trim()}
                >
                  Add Task
                </button>
              </div>
              {inputValue.length > 0 && (
                <div className="character-count">
                  {inputValue.length}/100
                </div>
              )}
            </form>
          </section>

          {/* Task Statistics */}
          {tasks.length > 0 && (
            <section className="stats-section">
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total</h3>
                  <p className="stat-number">{taskStats.total}</p>
                </div>
                <div className="stat-card">
                  <h3>Active</h3>
                  <p className="stat-number active">{taskStats.active}</p>
                </div>
                <div className="stat-card">
                  <h3>Completed</h3>
                  <p className="stat-number completed">{taskStats.completed}</p>
                </div>
                <div className="stat-card">
                  <h3>Progress</h3>
                  <p className="stat-number">
                    {taskStats.total > 0 
                      ? Math.round((taskStats.completed / taskStats.total) * 100) 
                      : 0
                    }%
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${taskStats.total > 0 ? (taskStats.completed / taskStats.total) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </section>
          )}

          {/* Filter Controls */}
          {tasks.length > 0 && (
            <section className="filter-section">
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  All ({taskStats.total})
                </button>
                <button 
                  className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
                  onClick={() => setFilter('active')}
                >
                  Active ({taskStats.active})
                </button>
                <button 
                  className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                  onClick={() => setFilter('completed')}
                >
                  Completed ({taskStats.completed})
                </button>
              </div>
              
              {taskStats.completed > 0 && (
                <button 
                  className="clear-completed"
                  onClick={clearCompleted}
                >
                  Clear Completed
                </button>
              )}
            </section>
          )}

          {/* Task List */}
          <section className="tasks-section">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  {filter === 'all' ? '📝' : filter === 'active' ? '🎯' : '✅'}
                </div>
                <h3>
                  {filter === 'all' 
                    ? 'No tasks yet!' 
                    : filter === 'active' 
                    ? 'No active tasks!' 
                    : 'No completed tasks!'
                  }
                </h3>
                <p>
                  {filter === 'all' 
                    ? 'Add your first task above to get started!' 
                    : filter === 'active' 
                    ? 'All tasks are completed! Great job! 🎉' 
                    : 'Complete some tasks to see them here!'
                  }
                </p>
              </div>
            ) : (
              <div className="tasks-list">
                {filteredTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={toggleTask}
                    onDelete={deleteTask}
                    onEdit={editTask}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Quick Actions */}
          {tasks.length > 0 && (
            <section className="quick-actions">
              <h3>Quick Actions</h3>
              <div className="action-buttons">
                <button 
                  className="action-btn"
                  onClick={() => setTasks(prev => prev.map(task => ({ ...task, completed: true })))}
                  disabled={taskStats.completed === taskStats.total}
                >
                  Mark All Complete
                </button>
                <button 
                  className="action-btn"
                  onClick={() => setTasks(prev => prev.map(task => ({ ...task, completed: false })))}
                  disabled={taskStats.active === taskStats.total}
                >
                  Mark All Active
                </button>
                <button 
                  className="action-btn danger"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete all tasks?')) {
                      setTasks([])
                      showToast('All tasks deleted!', 'error')
                    }
                  }}
                  disabled={tasks.length === 0}
                >
                  Delete All
                </button>
              </div>
            </section>
          )}

          {/* Features */}
          <section className="features-section">
            <h3>Features</h3>
            <div className="features-grid">
              <div className="feature">
                <span className="feature-icon">💾</span>
                <h4>Auto-Save</h4>
                <p>Tasks automatically saved to browser storage</p>
              </div>
              <div className="feature">
                <span className="feature-icon">🎨</span>
                <h4>Dark Mode</h4>
                <p>Toggle between light and dark themes</p>
              </div>
              <div className="feature">
                <span className="feature-icon">🔔</span>
                <h4>Smart Notifications</h4>
                <p>Get feedback for all actions</p>
              </div>
              <div className="feature">
                <span className="feature-icon">📊</span>
                <h4>Progress Tracking</h4>
                <p>Visual progress and statistics</p>
              </div>
            </div>
          </section>
        </main>

        <footer className="footer">
          <p>
            Built with React & Vite • 
            Data persists in localStorage • 
            {tasks.length > 0 ? ` ${taskStats.active} tasks remaining` : ' No tasks'}
          </p>
        </footer>
      </div>
    </div>
  )
}

// Task Item Component
function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(task.title)

  const handleEdit = () => {
    if (isEditing && editValue.trim() !== task.title) {
      onEdit(task.id, editValue)
    }
    setIsEditing(!isEditing)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleEdit()
    } else if (e.key === 'Escape') {
      setEditValue(task.title)
      setIsEditing(false)
    }
  }

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-content">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          className="task-checkbox"
        />
        
        <div className="task-details">
          {isEditing ? (
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleEdit}
              onKeyDown={handleKeyPress}
              className="edit-input"
              autoFocus
              maxLength={100}
            />
          ) : (
            <span 
              className="task-title"
              onDoubleClick={() => setIsEditing(true)}
            >
              {task.title}
            </span>
          )}
          
          <div className="task-meta">
            <span className="task-date">
              Added: {new Date(task.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button 
          className="action-btn edit"
          onClick={handleEdit}
          aria-label={isEditing ? 'Save changes' : 'Edit task'}
        >
          {isEditing ? '💾' : '✏️'}
        </button>
        <button 
          className="action-btn delete"
          onClick={() => onDelete(task.id)}
          aria-label="Delete task"
        >
          🗑️
        </button>
      </div>
    </div>
  )
}

export default App