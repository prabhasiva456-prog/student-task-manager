import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [task, setTask] = useState('')
  const [tasks, setTasks] = useState([])
  

  // Load tasks from the backend when the page opens
  useEffect(() => {
    fetch('http://localhost:5000/tasks')
      .then(response => response.json())
      .then(data => setTasks(data))
      .catch(error => console.log('Error loading tasks:', error))
  }, [])

  // Add a task
  async function addTask() {
    if (task.trim() === '') return

    try {
      const response = await fetch('http://localhost:5000/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title: task.trim() })
      })

      if (!response.ok) throw new Error('Could not add task')

      const newTask = await response.json()
      setTasks([...tasks, newTask])
      setTask('')
    } catch (error) {
      console.log(error)
      alert('Error adding task')
    }
  }

  // Complete or undo a task
  async function toggleTask(item) {
    try {
      const response = await fetch(
        `http://localhost:5000/tasks/${item.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ completed: !item.completed })
        }
      )

      if (!response.ok) throw new Error('Could not update task')

      const updatedTask = await response.json()

      setTasks(tasks.map(t =>
        t.id === item.id ? updatedTask : t
      ))
    } catch (error) {
      console.log(error)
      alert('Error updating task')
    }
  }

  // Delete a task
  async function deleteTask(id) {
    try {
      const response = await fetch(
        `http://localhost:5000/tasks/${id}`,
        { method: 'DELETE' }
      )

      if (!response.ok) throw new Error('Could not delete task')

      setTasks(tasks.filter(item => item.id !== id))
    } catch (error) {
      console.log(error)
      alert('Error deleting task')
    }
  }

  // Edit a task
  async function editTask(item) {
    const updatedText = prompt('Edit task', item.title)

    if (!updatedText || updatedText.trim() === '') return

    try {
      const response = await fetch(
        `http://localhost:5000/tasks/${item.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ title: updatedText.trim() })
        }
      )

      if (!response.ok) throw new Error('Could not edit task')

      const updatedTask = await response.json()

      setTasks(tasks.map(t =>
        t.id === item.id ? updatedTask : t
      ))
    } catch (error) {
      console.log(error)
      alert('Error editing task')
    }
  }

 return (
  <div>
    <h1>Student Task Manager</h1>

    <div className="stats">
      <div className="stat-card">
        <h2>{tasks.length}</h2>
        <p>Total Tasks</p>
      </div>

      <div className="stat-card">
        <h2>{tasks.filter(t => t.completed).length}</h2>
        <p>Completed</p>
      </div>

      <div className="stat-card">
        <h2>{tasks.filter(t => !t.completed).length}</h2>
        <p>Pending</p>
      </div>
    </div>

      <input
        type="text"
        placeholder="Enter your task"
        value={task}
        onChange={(e) => setTask(e.target.value)}
      />

      <button onClick={addTask}>
        Add Task
      </button>

      <ul>
        {tasks.map(item => (
          <li key={item.id}>
            <span
              style={{
                textDecoration: item.completed
                  ? 'line-through'
                  : 'none'
              }}
            >
              {item.title}
            </span>

            <button onClick={() => toggleTask(item)}>
              {item.completed ? 'Undo' : 'Complete'}
            </button>

            <button onClick={() => deleteTask(item.id)}>
              Delete
            </button>

            <button onClick={() => editTask(item)}>
              Edit
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App